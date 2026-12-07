import {seedreamReviewPayload,requestReviewSeedream,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {FEMALE_PORTRAIT_MODEL} from './seedream-pro-payload.js';
import {requestApimart} from './apimart-lab-transport.js';
import {femaleBytesHash} from './female-request-proof.js';
import {usesFemaleExactPrompt} from './female-portrait-prompt.js';
import {usesMaleLabProcess} from './male-lab-contract.js';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';

// Public and private portrait generation share the tested APIMart transport.
// An explicit server-side rollback preserves BytePlus for public jobs only.
export function isPrivatePortraitUsage(usageId){return /^private_full_[a-f0-9]{36}$/.test(String(usageId||''));}
export function portraitProviderForUsage(usageId,{env=process.env,byteplus=requestReviewSeedream,apimart=requestPrivateApimartPortrait,runway=requestRunwayCompositePortrait,fields}={}){
 const rollout=env.IDPROM_COMPOSITE_RUNWAY;
 if(((rollout==='1'||rollout==='female')&&usesFemaleExactPrompt(fields))||((rollout==='1'||rollout==='male')&&usesMaleLabProcess(fields)))return {key:env.RUNWAYML_API_SECRET,keyName:'RUNWAYML_API_SECRET',requestPortrait:runway};
 if(!isPrivatePortraitUsage(usageId)&&env.IDPROM_SEEDREAM_PROVIDER==='byteplus')return {key:env.ARK_API_KEY,keyName:'ARK_API_KEY',requestPortrait:byteplus};
 return {key:env.APIMART_API_KEY,keyName:'APIMART_API_KEY',requestPortrait:apimart};
}
export function privateApimartPayload(options){
 const original=seedreamReviewPayload(options);
 const model=original.model===FEMALE_PORTRAIT_MODEL?'seedream-5-5':original.model===REVIEW_SEEDREAM_MODEL?'seedream-5-0-flash':null;
 if(!model)throw Error('Unsupported private APIMart model');
 const image_urls=Array.isArray(original.image)?original.image:[original.image];
 if(!image_urls.length||image_urls.length>10||image_urls.some(v=>typeof v!=='string'||!v.startsWith('data:image/')))throw Error('Unsupported private APIMart image references');
 // APIMart must match Runway's two-stage resolution for both genders.
 // Only the 5.5 output size changes; the composite guide and Flash stay intact.
 const size=model==='seedream-5-5'?'1344x1792':original.size;
 return {model,prompt:original.prompt,image_urls,size,output_format:'png',watermark:false,n:1};
}
export async function requestPrivateApimartPortrait(options,{generate=requestApimart}={}){
 if(!options.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า APIMART_API_KEY'),{status:503});
 const payload=privateApimartPayload(options);
 console.info('APIMart portrait request:',JSON.stringify({model:payload.model,size:payload.size,promptSha256:femaleBytesHash(payload.prompt),referenceCount:payload.image_urls.length}));
 // No fallback or resubmission: a provider timeout may still be billed.
 try{const png=await generate({key:options.key,payload});return {png,requestId:''};}
 catch(error){
  const detail=/^(APIMart HTTP \d+|APIMart code \d+|APIMart task failed: [a-zA-Z0-9_-]+|Image download HTTP \d+|APIMart returned no image|APIMart did not return task ID)$/.test(error?.message||'')?error.message:error?.name==='TimeoutError'||error?.name==='AbortError'?'APIMart timeout':'APIMart generation failed';
  throw Object.assign(Error(detail),{status:502});
 }
}
