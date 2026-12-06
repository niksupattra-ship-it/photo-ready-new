import sharp from 'sharp';
import {setTimeout as delay} from 'node:timers/promises';
export {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_FEMALE_FLASH_ROSY_SOURCE,RUNWAY_FEMALE_FLASH_ULTRA_SHORT_PROMPT,RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
const endpoint='https://api.dev.runwayml.com/v1';
const maxDataUri=5*1024*1024;
async function referenceUri(png){
 const raw='data:image/png;base64,'+png.toString('base64');
 if(raw.length<=maxDataUri)return raw;
 // Lossless PNG is preferred. If the provider's data URI limit is exceeded,
 // high-quality JPEG preserves the same dimensions and framing.
 for(const quality of [100,95,90,85]){
  const jpeg=await sharp(png,{limitInputPixels:16777216}).flatten({background:'#fff'}).jpeg({quality,chromaSubsampling:'4:4:4'}).toBuffer();
  const uri='data:image/jpeg;base64,'+jpeg.toString('base64');
  if(uri.length<=maxDataUri)return uri;
 }
 throw Error('Runway reference exceeds 5 MB');
}
export async function requestRunwayFemaleImage({key,prompt,png,stage,fetchImpl=fetch,timeoutMs=240000,pollMs=5000}){
 if(!key||!Buffer.isBuffer(png)||!prompt||prompt.length>4000||!['base','flash'].includes(stage))throw Error('Invalid Runway request');
 const model=stage==='base'?'seedream5.5':'seedream5_flash',ratio=stage==='base'?'1344:1792':'1728:2304';
 const payload={model,ratio,promptText:prompt,referenceImages:[{uri:await referenceUri(png)}],outputCount:1,outputFormat:'png'};
 const headers={Authorization:'Bearer '+key,'X-Runway-Version':'2024-11-06','Content-Type':'application/json'};
 const signal=AbortSignal.timeout(timeoutMs);
 async function json(url,options){
  const response=await fetchImpl(url,{...options,headers,signal,redirect:'error'});
  if(!response.ok)throw Error('Runway HTTP '+response.status);
  return response.json();
 }
 // No automatic resubmission or paid fallback.
 const task=await json(endpoint+'/text_to_image',{method:'POST',body:JSON.stringify(payload)});
 if(typeof task.id!=='string'||! /^[a-zA-Z0-9_-]{1,150}$/.test(task.id))throw Error('Runway missing task ID');
 while(!signal.aborted){
  await delay(pollMs,undefined,{signal});
  const state=await json(endpoint+'/tasks/'+encodeURIComponent(task.id),{method:'GET'});
  if(['FAILED','CANCELED','CANCELLED'].includes(state.status))throw Error('Runway task '+state.status);
  if(state.status!=='SUCCEEDED')continue;
  const url=new URL(state.output?.[0]);
  if(url.protocol!=='https:'||url.username||url.password||url.port||!/(^|\.)(cloudfront\.net|runwayml\.com|runway\.com)$/.test(url.hostname))throw Error('Runway invalid output URL');
  const response=await fetchImpl(url,{signal,redirect:'error'});
  if(!response.ok)throw Error('Runway image HTTP '+response.status);
  const max=32*1024*1024,chunks=[];let size=0;
  if(Number(response.headers.get('content-length'))>max)throw Error('Runway image too large');
  for await(const chunk of response.body){size+=chunk.length;if(size>max)throw Error('Runway image too large');chunks.push(Buffer.from(chunk));}
  return sharp(Buffer.concat(chunks),{limitInputPixels:16777216}).png().toBuffer();
 }
 throw Error('Runway timeout');
}
