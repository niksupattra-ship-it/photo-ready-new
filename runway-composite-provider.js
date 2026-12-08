import sharp from 'sharp';
import {seedreamReviewPayload,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {FEMALE_LAB_PROCESS_VERSION} from './female-portrait-prompt.js';
import {MALE_LAB_FLASH_PROMPT,MALE_LAB_PROMPT} from './male-lab-contract.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
import {requestRunwayFemaleImage} from './runway-female-lab-transport.js';
import {femaleBytesHash} from './female-request-proof.js';

// Keep the existing validated composite contract; translate all other image
// requests to Runway without changing reference order or silently dropping images.
export async function requestRunwayPayload({key,payload,fetchImpl,timeoutMs,generate=requestRunwayFemaleImage}){
 const refs=Array.isArray(payload.image)?payload.image:[payload.image];
 if(!key||typeof payload.prompt!=='string'||!payload.prompt.trim()||payload.prompt.length>4000||refs.length<1||refs.length>10)throw Object.assign(Error('Runway รองรับ Prompt ไม่เกิน 4000 ตัวอักษร และรูปอ้างอิงไม่เกิน 10 รูป'),{status:400});
 const base=/seedream-5-5|seedream-5-0-pro/.test(payload.model||'');
 const images=[];
 for(const ref of refs){const match=typeof ref==='string'&&ref.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);if(!match)throw Error('Invalid Runway image reference');const bytes=Buffer.from(match[2],'base64');images.push(match[1]==='png'?bytes:await sharp(bytes,{limitInputPixels:33554432}).png().toBuffer());}
 const stage=base?'base':'flash';
 return {png:await generate({key,prompt:payload.prompt,images,stage,...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})}),requestId:''};
}

export async function requestRunwayCompositePortrait(options,{generate=requestRunwayFemaleImage,fetchImpl,timeoutMs}={}){
 if(!options.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า RUNWAYML_API_SECRET'),{status:503});
 const payload=seedreamReviewPayload(options);
 const femaleBase=options.femalePreplacedVersion===FEMALE_LAB_PROCESS_VERSION&&Boolean(options.preparedFemalePayload);
 const maleBase=Boolean(options.preparedMalePayload)&&options.prompt===MALE_LAB_PROMPT;
 const femaleFlash=options.femaleFinishingVersion===FEMALE_LAB_PROCESS_VERSION&&options.prompt===PRODUCTION_LAB_FLASH_PROMPT;
 const maleFlash=options.prompt===MALE_LAB_FLASH_PROMPT&&!options.femaleFinishingVersion;
 const stage=femaleBase||maleBase?'base':femaleFlash||maleFlash?'flash':null;
 const refs=Array.isArray(payload.image)?payload.image:[payload.image];
 if(!stage)return requestRunwayPayload({key:options.key,payload,generate,fetchImpl,timeoutMs});
 if(refs.length!==1||!refs[0]?.startsWith('data:image/png;base64,')||(stage==='flash'&&payload.model!==REVIEW_SEEDREAM_MODEL))throw Object.assign(Error('Invalid Runway composite request'),{status:400});
 const prompt=stage==='base'?payload.prompt:femaleFlash?RUNWAY_FEMALE_FLASH_PROMPT:RUNWAY_MALE_FLASH_PROMPT;
 // The original Buffer carries the provider URL identity for this job.
 const png=stage==='flash'&&Buffer.isBuffer(options.portrait)?options.portrait:Buffer.from(refs[0].split(',')[1],'base64');
 console.info('Runway composite request:',JSON.stringify({stage,gender:femaleBase||femaleFlash?'female':'male',promptSha256:femaleBytesHash(prompt),referenceCount:1}));
 try{return {png:await generate({key:options.key,prompt,png,stage,...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})}),requestId:''};}
 catch(error){
  const detail=/^(Runway HTTP \d+|Runway image HTTP \d+|Runway task (FAILED|CANCELED|CANCELLED)|Runway missing task ID|Runway invalid output URL|Runway image too large|Runway reference outside upload size limit|Runway upload HTTP \d+|Runway invalid upload response|Runway upload failed|Runway timeout)$/.test(error?.message||'')?error.message:error?.name==='TimeoutError'||error?.name==='AbortError'?'Runway timeout':'Runway generation failed';
  throw Object.assign(Error(detail),{status:502});
 }
}
