import sharp from 'sharp';
import {setTimeout as delay} from 'node:timers/promises';
import {FEMALE_NANO_RUNWAY_SETTINGS} from './female-nano-portrait.js';
import {FEMALE_MUSE_IMAGE_SETTINGS} from './female-muse-flash-portrait.js';
export {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_FEMALE_FLASH_ROSY_SOURCE,RUNWAY_FEMALE_FLASH_ULTRA_SHORT_PROMPT,RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
const endpoint='https://api.dev.runwayml.com/v1';
// Keep all image references lossless. A WeakMap ties a provider URL to the
// exact in-memory PNG from this job; no persistent URL cache or public link.
const maxDataUri=5_000_000,maxUrlBytes=16_000_000,maxUploadBytes=200_000_000;
const originalUrls=new WeakMap();
const validatedPngs=new WeakSet();
const transientReadStatuses=new Set([500,502,503,504]);
export function isValidatedRunwayPng(png){return validatedPngs.has(png);}
function runwayHeaders(key){
 return {Authorization:'Bearer '+key,'X-Runway-Version':'2024-11-06','Content-Type':'application/json'};
}
const portraitModels=['seedream5.5','seedream5_flash',FEMALE_NANO_RUNWAY_SETTINGS.model,FEMALE_MUSE_IMAGE_SETTINGS.model];
async function readRunwayOrganization(key,fetchImpl){
 if(!key)return null;
 try{
  const response=await fetchImpl(endpoint+'/organization',{method:'GET',headers:runwayHeaders(key),signal:AbortSignal.timeout(6000),redirect:'error'});
  if(!response.ok){await response.body?.cancel();return null;}
  return await response.json();
 }catch{return null;}
}
export async function runwayCreditState(key,fetchImpl=fetch,required=3){
 if(!key)return 'unconfigured';
 const data=await readRunwayOrganization(key,fetchImpl);
 const creditBalance=data?.creditBalance;
 if(typeof creditBalance!=='number'||!Number.isFinite(creditBalance))return 'unavailable';
 if(creditBalance<=0)return 'empty';
 return creditBalance<required?'insufficient':'available';
}
export async function runwayPortraitQuota(key,fetchImpl=fetch){
 const data=await readRunwayOrganization(key,fetchImpl);
 if(!data)return null;
 return Object.fromEntries(portraitModels.flatMap(model=>{
  const used=data.usage?.models?.[model]?.dailyGenerations;
  const limit=data.tier?.models?.[model]?.maxDailyGenerations;
  if(!Number.isSafeInteger(used)||used<0||!(limit===null||Number.isSafeInteger(limit)&&limit>=0))return [];
  return [[model,{used,limit}]];
 }));
}
function moderationRejection(text){
 return /SensitiveContentDetected|\b(?:content moderation|moderation policy|safety policy|sensitive content|input image sensitive|safety check|prohibited content)\b/i.test(text);
}
function referenceRejection(text){
 return /(?:invalid|unable|failed|could not|cannot).{0,55}(?:data uri|base64|reference image url)|(?:data uri|base64|reference image url).{0,55}(?:invalid|not supported|too (?:long|large))|(?:failed|could not|unable|cannot) to (?:download|fetch|retrieve|load) (?:the )?(?:(?:reference|input) image|image (?:from|at) (?:the )?(?:given )?url)/i.test(text);
}
function runwayRejection(body){
 const text=[body?.error,body?.message,body?.detail,body?.error?.message,body?.code,body?.error?.code].filter(v=>typeof v==='string').join(' ');
 if(/insufficient.?credits|not (?:have )?enough credits|doesn.?t have enough credits|out of credits|credit balance.*(?:low|insufficient|zero)|billing.?limit/i.test(text))return 'RUNWAY_CREDIT_UNAVAILABLE';
 if(moderationRejection(text))return 'RUNWAY_CONTENT_REJECTED';
 const fieldIssues=Array.isArray(body?.issues)?body.issues:[];
 if(!body?.id&&!body?.taskId&&(fieldIssues.some(issue=>Array.isArray(issue?.path)&&issue.path[0]==='referenceImages'&&issue.path.includes('uri'))||
  referenceRejection(text))){
  return 'RUNWAY_REFERENCE_REJECTED';
 }
 return 'RUNWAY_REQUEST_REJECTED';
}

export function runwayErrorDetail(error){
 if(['TimeoutError','AbortError'].includes(error?.name))return 'Runway timeout';
 if(error?.code==='RUNWAY_ALPHA_INVALID')return 'RUNWAY_ALPHA_INVALID [nano]';
 if(error?.runwayTaskFailure)return `${error.code} [${error.stage}]`;
 const message=error?.message||'';
 if(['RUNWAY_CREDIT_UNAVAILABLE','RUNWAY_CONTENT_REJECTED','RUNWAY_REQUEST_REJECTED','RUNWAY_REFERENCE_REJECTED','RUNWAY_QUOTA_EXHAUSTED'].includes(error?.code))return error.code;
 return /^(Runway HTTP \d+|Runway image HTTP \d+|Runway task (FAILED|CANCELED|CANCELLED)|Runway missing task ID|Runway invalid API response|Runway invalid output URL|Runway image too large|Runway reference outside upload size limit|Runway upload HTTP \d+|Runway invalid upload response|Runway upload failed|Runway timeout)$/.test(message)?message:'Runway generation failed';
}
function runwayTaskFailure(state,{taskId,stage,model}){
 const failureCode=typeof state.failureCode==='string'&&/^(?:SAFETY|INTERNAL|INPUT_PREPROCESSING|ASSET|THIRD_PARTY)(?:\.[A-Z0-9_]{1,24}){0,4}$/.test(state.failureCode)?state.failureCode:null;
 const detail=typeof state.failure==='string'?state.failure:'';
 let code='RUNWAY_TASK_FAILED',inputIssue=null;
 if(state.status!=='FAILED')code='RUNWAY_TASK_CANCELLED';
 else if(/^(?:INPUT_PREPROCESSING\.)?SAFETY\./.test(failureCode??''))code='RUNWAY_CONTENT_REJECTED';
 else if(failureCode==='THIRD_PARTY.UNAVAILABLE')code='RUNWAY_MODEL_UNAVAILABLE';
 else if(failureCode?.startsWith('ASSET.INVALID'))code='RUNWAY_ASSET_INVALID';
 else if(failureCode==='THIRD_PARTY.INPUT_VALIDATION'){
  if(moderationRejection(detail)){code='RUNWAY_CONTENT_REJECTED';inputIssue='moderation';}
  else if(referenceRejection(detail)){code='RUNWAY_REFERENCE_REJECTED';inputIssue='reference';}
  else{
   code='RUNWAY_INPUT_VALIDATION';
   const generic=/^(?:(?:error|400)\s*:\s*)?(?:invalid\s*(?:input|parameters?)|bad request|input validation (?:failed|error)|(?:the )?(?:provided )?input(?: data)? (?:is invalid|failed validation)|(?:the )?(?:third.party model|provider|model) rejected (?:the )?input(?: data)?)?[.!]?$/i;
   inputIssue=generic.test(detail.trim())?'unspecified':'other';
  }
 }
 console.warn('Runway task ended:',JSON.stringify({taskId,stage,model,status:state.status,failureCode,code,inputIssue}));
 return Object.assign(Error('Runway task '+state.status),{runwayTaskFailure:true,code,stage,inputIssue});
}
function acceptedTaskId(task){
 const id=task?.id;
 if(typeof id!=='string'||! /^[a-zA-Z0-9_-]{1,150}$/.test(id))throw Error('Runway missing task ID');
 return id;
}
function retryDelay(response,attempt){
 const value=response.headers.get('retry-after')?.trim();
 if(!value)return 1000*2**attempt;
 if(/^\d+$/.test(value))return Number(value)*1000;
 const at=Date.parse(value);
 return Number.isFinite(at)?Math.max(0,at-Date.now()):1000*2**attempt;
}
function providerUrl(value){
 let url;try{url=new URL(value)}catch{throw Error('Runway invalid output URL')}
 if(url.protocol!=='https:'||url.username||url.password||url.port||!/(^|\.)(cloudfront\.net|runwayml\.com|runway\.com)$/.test(url.hostname))throw Error('Runway invalid output URL');
 return url.href;
}
async function usableOriginalUrl(png,fetchImpl,signal){
 const url=originalUrls.get(png);
 if(!url||png.length>maxUrlBytes||url.length>2048)return null;
 try{
  const response=await fetchImpl(url,{method:'HEAD',signal:AbortSignal.any([signal,AbortSignal.timeout(10000)]),redirect:'error'});
  const length=Number(response.headers.get('content-length'));
  return response.ok&&length===png.length&&response.headers.get('content-type')?.split(';')[0].trim()==='image/png'?url:null;
 }catch{return null}
}
async function uploadReference(bytes,mimeType,json,fetchImpl,signal){
 if(bytes.length<512||bytes.length>maxUploadBytes)throw Error('Runway reference outside upload size limit');
 const filename=mimeType==='image/jpeg'?'portrait.jpg':'portrait.png';
 // The upload URL and its signed form fields are obtained from the
 // authenticated Runway endpoint. Never forward the API bearer to storage.
 const upload=await json(endpoint+'/uploads',{method:'POST',body:JSON.stringify({filename,type:'ephemeral'})});
 let url;try{url=new URL(upload.uploadUrl)}catch{throw Error('Runway invalid upload response')}
 if(url.protocol!=='https:'||url.username||url.password||url.port||typeof upload.runwayUri!=='string'||!upload.runwayUri.startsWith('runway://')||!upload.fields||typeof upload.fields!=='object'||Array.isArray(upload.fields))throw Error('Runway invalid upload response');
 const form=new FormData();
 for(const [name,value] of Object.entries(upload.fields)){
  if(typeof value!=='string'||name==='file')throw Error('Runway invalid upload response');
  form.append(name,value);
 }
 form.append('file',new Blob([bytes],{type:mimeType}),filename);
 const response=await fetchImpl(url.href,{method:'POST',body:form,signal,redirect:'error'});
 if(!response.ok)throw Error('Runway upload HTTP '+response.status);
 return upload.runwayUri;
}
async function referenceUri(bytes,stage,json,fetchImpl,signal,{forceUpload=false,mimeType='image/png'}={}){
 if(!forceUpload&&stage==='flash'){
  const url=await usableOriginalUrl(bytes,fetchImpl,signal);
  if(url)return {uri:url,method:'original-url'};
 }
 const prefix='data:'+mimeType+';base64,';
 const fitsDataUri=prefix.length+4*Math.ceil(bytes.length/3)<=maxDataUri;
 if(!forceUpload&&fitsDataUri)return {uri:prefix+bytes.toString('base64'),method:'original-data-uri'};
 // A fresh ephemeral upload on failure, not a repeat of the signed upload.
 // No generation has started yet, so this cannot create a duplicate AI task.
 for(let attempt=0;attempt<2;attempt++){
  try{return {uri:await uploadReference(bytes,mimeType,json,fetchImpl,signal),method:'original-upload'};}
  catch(error){if(signal.aborted||attempt===1)throw error;await delay(500,undefined,{signal});}
 }
 throw Error('Runway upload failed');
}

async function downloadRunwayResult(url,fetchImpl,signal){
 const max=32*1024*1024;
 for(let attempt=0;;attempt++){
  const readSignal=AbortSignal.any([signal,AbortSignal.timeout(30000)]);
  try{
   const response=await fetchImpl(url,{signal:readSignal,redirect:'error'});
   if(!response.ok){
    await response.body?.cancel().catch(()=>{});
    throw Object.assign(Error('Runway image HTTP '+response.status),{
     status:response.status,
     retryAfter:response.headers.has('Retry-After')?retryDelay(response,attempt):null
    });
   }
   const chunks=[];let size=0;
   if(Number(response.headers.get('content-length'))>max){
    await response.body?.cancel().catch(()=>{});
    throw Error('Runway image too large');
   }
   for await(const chunk of response.body){size+=chunk.length;if(size>max)throw Error('Runway image too large');chunks.push(Buffer.from(chunk));}
   return Buffer.concat(chunks);
  }catch(error){
   if(signal.aborted||attempt>=2||(!readSignal.aborted&&error?.name!=='TypeError'&&!transientReadStatuses.has(error?.status)))throw error;
   const wait=error?.retryAfter??500*2**attempt;
   if(wait>30000)throw error;
   await delay(wait,undefined,{signal});
  }
 }
}

export async function requestRunwayFemaleImage({key,prompt,png,images,stage,compositeGuide=false,singleTask=false,model:requestedModel,ratio:requestedRatio,fetchImpl=fetch,timeoutMs=240000,pollMs=5000,taskReadTimeoutMs=15000}){
 const sources=images??[png];
 const nano=stage==='nano';
 const muse=stage==='muse';
 const guideSettings=nano?FEMALE_NANO_RUNWAY_SETTINGS:muse?FEMALE_MUSE_IMAGE_SETTINGS:null;
 const promptLimit=nano?45000:muse?32000:4000;
 if(!key||!Array.isArray(sources)||sources.length<1||sources.length>10||sources.some(image=>!Buffer.isBuffer(image)||!image.length)||typeof prompt!=='string'||!prompt.trim()||prompt.length>promptLimit||!['base','flash','nano','muse'].includes(stage))throw Error('Invalid Runway request');
 const model=requestedModel??guideSettings?.model??(stage==='base'?'seedream5.5':'seedream5_flash');
 const ratio=requestedRatio??guideSettings?.ratio??(stage==='base'?'1344:1792':'1728:2304');
 if(!portraitModels.includes(model))throw Error('Unsupported Runway model');
 if(nano!==(model===FEMALE_NANO_RUNWAY_SETTINGS.model)||muse!==(model===FEMALE_MUSE_IMAGE_SETTINGS.model)||
    guideSettings&&(sources.length!==1||ratio!==guideSettings.ratio||compositeGuide)){
  throw Error('Invalid Runway single-guide request');
 }
 const headers=runwayHeaders(key);
 const signal=AbortSignal.timeout(timeoutMs);
 const seedreamGuide=compositeGuide&&stage==='base'&&model==='seedream5.5'&&sources.length===1;
 // The composed guide has a white canvas. Supply a plain, opaque sRGB PNG
 // with the same geometry and colors, leaving the guide shown in the UI intact.
 const inputs=seedreamGuide?[await sharp(sources[0],{limitInputPixels:16777216})
  .flatten({background:'#ffffff'}).toColourspace('srgb').png().toBuffer()]:sources;
 async function json(url,options,retry=false,requestSignal=signal){
  for(let attempt=0;;attempt++){
   const response=await fetchImpl(url,{...options,headers,signal:requestSignal,redirect:'error'});
   if(response.ok){
    try{return await response.json();}
    catch(error){if(requestSignal.aborted||error?.name==='TypeError')throw error;throw Error('Runway invalid API response');}
   }
   const error=Object.assign(Error('Runway HTTP '+response.status),{status:502,runwayHttpStatus:response.status});
   if(url===endpoint+'/text_to_image'&&response.status===402)error.code='RUNWAY_CREDIT_UNAVAILABLE';
   if(url===endpoint+'/text_to_image'&&response.status===400){
    const body=await response.json().catch(()=>null);
    const code=runwayRejection(body);
    error.code=code;
   }
   if(url===endpoint+'/text_to_image'&&response.status===429){
    const body=await response.json().catch(()=>null);
    const detail=[body?.error,body?.error?.message,body?.message,body?.detail,body?.code].filter(v=>typeof v==='string').join(' ');
    if(/daily.{0,30}(?:quota|generation|limit)|(?:quota|limit).{0,30}(?:per day|24.?hour|daily)/i.test(detail)){
     error.code='RUNWAY_QUOTA_EXHAUSTED';
     throw error;
    }
   }
   // A 429 rejects creation. A failed status read can safely use the same ID.
   // Never resubmit after a timeout, a 5xx on creation, or an invalid 2xx.
   const canRetry=retry&&(response.status===429||
    options.method==='GET'&&transientReadStatuses.has(response.status));
   if(!canRetry)throw error;
   const wait=retryDelay(response,attempt);
   await response.body?.cancel().catch(()=>{});
   if(wait>30000){error.runwayLongRetryAfter=true;throw error;}
   if(attempt>=2)throw error;
   await delay(wait,undefined,{signal:requestSignal});
  }
 }
 const references=[];
 for(const input of inputs){const reference=await referenceUri(input,stage,json,fetchImpl,signal);references.push({uri:reference.uri});console.info('Runway image reference:',JSON.stringify({stage,method:reference.method,bytes:input.length,...(seedreamGuide?{format:'rgb-png',sourceBytes:sources[0].length}:{})}));}
 const payload=guideSettings
  ?{...guideSettings,promptText:prompt,referenceImages:references}
  :{model,ratio,promptText:prompt,referenceImages:references,outputCount:1,outputFormat:'png'};
 const submit=()=>json(endpoint+'/text_to_image',{method:'POST',body:JSON.stringify(payload)},true);
 let usedReferenceRecovery=false;
 const canChangeReferenceTransport=()=>!usedReferenceRecovery&&payload.referenceImages.some(({uri})=>!uri.startsWith('runway://'));
 const submitUploads=async(bytes=inputs,mimeType='image/png')=>{
  usedReferenceRecovery=true;
  payload.referenceImages=[];
  for(const input of bytes){
   const {uri}=await referenceUri(input,stage,json,fetchImpl,signal,{forceUpload:true,mimeType});
   payload.referenceImages.push({uri});
  }
  return submit();
 };
 let task;
 try{task=await submit();}catch(error){
  if(error.code==='RUNWAY_REQUEST_REJECTED'){
   const minimum=nano?6:muse?1:model==='seedream5_flash'?2:Math.ceil(2+inputs.length*.8);
   const creditState=await runwayCreditState(key,fetchImpl,minimum);
   if(creditState==='empty'||creditState==='insufficient')error.code='RUNWAY_CREDIT_UNAVAILABLE';
   else console.info('Runway account credit status:',creditState);
  }
  if(error.code==='RUNWAY_QUOTA_EXHAUSTED'||error.message==='Runway HTTP 429'){
   const quota=await runwayPortraitQuota(key,fetchImpl);
   const modelQuota=quota?.[model];
   if(modelQuota?.limit!=null&&modelQuota.used>=modelQuota.limit)error.code='RUNWAY_QUOTA_EXHAUSTED';
   console.warn('Runway submission throttled:',JSON.stringify({stage,model,quota:quota??'unavailable'}));
  }
  if(error.code)console.warn('Runway submission rejected:',JSON.stringify({stage,model,code:error.code}));
  // An explicitly rejected reference has no task. Resend the same bytes via
  // an ephemeral provider upload; do not repeat ambiguous or billed requests.
  if(error.code!=='RUNWAY_REFERENCE_REJECTED'||!canChangeReferenceTransport())throw error;
  task=await submitUploads();
 }
 let taskId=acceptedTaskId(task);
 const acceptedAt=Date.now();
 let lastStatus='unread',statusReadRetries=0;
 try{
  for(;;){
   await delay(pollMs,undefined,{signal});
   const requestSignal=AbortSignal.any([signal,AbortSignal.timeout(taskReadTimeoutMs)]);
   let state;
   try{state=await json(endpoint+'/tasks/'+encodeURIComponent(taskId),{method:'GET'},true,requestSignal);}
   catch(error){
    if(signal.aborted||error?.runwayLongRetryAfter||
     (!requestSignal.aborted&&error?.name!=='TypeError'&&!transientReadStatuses.has(error?.runwayHttpStatus)))throw error;
    // Keep polling the accepted task even if one status read stalls or drops.
    statusReadRetries++;
    continue;
   }
   if(typeof state?.status!=='string')throw Error('Runway invalid API response');
   lastStatus=['PENDING','THROTTLED','RUNNING','SUCCEEDED','FAILED','CANCELED','CANCELLED'].includes(state.status)?state.status:'unknown';
   if(['FAILED','CANCELED','CANCELLED'].includes(state.status)){
    const error=runwayTaskFailure(state,{taskId,stage,model});
    if(nano||muse||singleTask)throw error;
    const unspecified=error.inputIssue==='unspecified'&&stage==='base'&&model==='seedream5.5'&&inputs.length===1;
    if(seedreamGuide&&unspecified&&!usedReferenceRecovery){
     // A second delivery of the same PNG can receive the same validation
     // error. Offer a standard JPEG with the same dimensions and composition.
     const jpeg=await sharp(inputs[0]).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer();
     console.info('Runway retrying guide as JPEG:',JSON.stringify({stage,model,bytes:jpeg.length}));
     taskId=acceptedTaskId(await submitUploads([jpeg],'image/jpeg'));
     continue;
    }
    const inlineGuideRejected=unspecified&&payload.referenceImages[0]?.uri.startsWith('data:image/png;base64,');
    if((error.code!=='RUNWAY_REFERENCE_REJECTED'&&!inlineGuideRejected)||!canChangeReferenceTransport())throw error;
    console.info('Runway retrying reference upload:',JSON.stringify({stage,model,inputIssue:error.inputIssue}));
    taskId=acceptedTaskId(await submitUploads());
    continue;
   }
   if(state.status!=='SUCCEEDED')continue;
   const url=providerUrl(state.output?.[0]);
   const original=await downloadRunwayResult(url,fetchImpl,signal);
   const image=sharp(original,{limitInputPixels:16777216}),meta=await image.metadata();
   if(nano){
    const alpha=meta.format==='png'&&meta.hasAlpha?(await image.stats()).channels[meta.channels-1]:null;
    if(!alpha||alpha.min>=250||alpha.max<=5||meta.width*4!==meta.height*3){
     throw Object.assign(Error('Nano Banana returned an invalid transparent portrait'),{code:'RUNWAY_ALPHA_INVALID'});
    }
   }
   // Preserve the actual PNG bytes as well as dimensions; only normalize an
   // unexpected non-PNG response for existing PNG-only consumers.
   const result=meta.format==='png'?original:await image.png().toBuffer();
   if(meta.format==='png'&&!nano){await image.stats();if(stage==='base'||muse)originalUrls.set(result,url);}
   validatedPngs.add(result);
   console.info('Runway native output:',JSON.stringify({stage,width:meta.width,height:meta.height,format:meta.format,bytes:result.length,elapsedAfterAcceptMs:Date.now()-acceptedAt,statusReadRetries}));
   return result;
  }
 }catch(error){
  if(signal.aborted)console.warn('Runway task wait timed out:',JSON.stringify({stage,model,lastStatus,statusReadRetries,elapsedAfterAcceptMs:Date.now()-acceptedAt}));
  throw error;
 }
}
