import sharp from 'sharp';
import {seedreamReviewPayload,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {FEMALE_LAB_PROCESS_VERSION} from './female-portrait-prompt.js';
import {MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';
import {MALE_BUZZ_CUT_FLASH_PROMPT} from './male-composite-hair-prompts.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {requestRunwayFemaleImage,runwayErrorDetail} from './runway-female-lab-transport.js';
import {femaleBytesHash} from './female-request-proof.js';
import {FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_RUNWAY_SETTINGS} from './female-nano-portrait.js';
import {FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_FLASH_PROMPT,FEMALE_MUSE_IMAGE_SETTINGS,FEMALE_MUSE_FLASH_SETTINGS} from './female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_SETTINGS} from './female-seedream-flash-portrait.js';

// Keep the existing validated composite contract; translate all other image
// requests to Runway without changing reference order or silently dropping images.
export async function requestRunwayPayload({key,payload,fetchImpl,timeoutMs,compositeGuide=false,generate=requestRunwayFemaleImage}){
 const refs=Array.isArray(payload.image)?payload.image:[payload.image];
 if(!key||typeof payload.prompt!=='string'||!payload.prompt.trim()||payload.prompt.length>4000||refs.length<1||refs.length>10)throw Object.assign(Error('Runway รองรับ Prompt ไม่เกิน 4000 ตัวอักษร และรูปอ้างอิงไม่เกิน 10 รูป'),{status:400});
 const base=/seedream-5-5|seedream-5-0-pro/.test(payload.model||'');
 const images=[];
 for(const ref of refs){const match=typeof ref==='string'&&ref.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);if(!match)throw Error('Invalid Runway image reference');const bytes=Buffer.from(match[2],'base64');images.push(match[1]==='png'?bytes:await sharp(bytes,{limitInputPixels:33554432}).png().toBuffer());}
 const stage=base?'base':'flash';
 return {png:await generate({key,prompt:payload.prompt,images,stage,...(compositeGuide?{compositeGuide}:{}),...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})}),requestId:''};
}

export async function requestRunwayCompositePortrait(options,{generate=requestRunwayFemaleImage,fetchImpl,timeoutMs}={}){
 if(!options.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า RUNWAYML_API_SECRET'),{status:503});
 if(options.femaleMuseGuide!==undefined||options.femaleMuseFinish!==undefined){
  const muse=options.femaleMuseGuide!==undefined;
  const png=muse?options.femaleMuseGuide:options.femaleMuseFinish;
  const prompt=muse?FEMALE_MUSE_IMAGE_PROMPT:FEMALE_MUSE_FLASH_PROMPT;
  const {model,ratio}=muse?FEMALE_MUSE_IMAGE_SETTINGS:FEMALE_MUSE_FLASH_SETTINGS;
  const stage=muse?'muse':'flash';
  if(muse&&options.femaleMuseFinish!==undefined||!Buffer.isBuffer(png)||!png.length||options.prompt!==prompt||options.singleAttempt!==true){
   throw Object.assign(Error('Invalid Runway female portrait request'),{status:400});
  }
  try{
   const result=await generate({key:options.key,prompt,png,stage,model,ratio,singleTask:true,
    ...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})});
   return {png:result,requestId:''};
  }catch(error){throw Object.assign(Error(runwayErrorDetail(error)),{status:502});}
 }
 if(options.femaleNanoGuide!==undefined){
  if(!Buffer.isBuffer(options.femaleNanoGuide)||!options.femaleNanoGuide.length||
     options.prompt!==FEMALE_NANO_PORTRAIT_PROMPT||options.singleAttempt!==true){
   throw Object.assign(Error('Invalid Runway female portrait guide'),{status:400});
  }
  try{
   const {model,ratio}=FEMALE_NANO_RUNWAY_SETTINGS;
   const png=await generate({key:options.key,prompt:options.prompt,png:options.femaleNanoGuide,stage:'nano',model,ratio,
    ...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})});
   return {png,requestId:''};
  }catch(error){throw Object.assign(Error(runwayErrorDetail(error)),{status:502});}
 }
 const femaleBase=options.femalePreplacedVersion===FEMALE_LAB_PROCESS_VERSION&&Boolean(options.preparedFemalePayload);
 const maleBase=Boolean(options.preparedMalePayload);
 const currentFemaleFlash=options.femaleFinishingVersion===FEMALE_SEEDREAM_FLASH_PROCESS_VERSION;
 const femaleFlash=currentFemaleFlash||options.femaleFinishingVersion===FEMALE_LAB_PROCESS_VERSION&&options.prompt===PRODUCTION_LAB_FLASH_PROMPT;
 const maleFlash=!options.femaleFinishingVersion&&[MALE_LAB_FLASH_PROMPT,MALE_BUZZ_CUT_FLASH_PROMPT].includes(options.prompt);
 const stage=femaleBase||maleBase?'base':femaleFlash||maleFlash?'flash':null;
 const payload=seedreamReviewPayload(options,{keepPortraitBuffer:stage==='flash'});
 if(!stage)return requestRunwayPayload({key:options.key,payload,generate,fetchImpl,timeoutMs});
 const refs=Array.isArray(payload.image)?payload.image:[payload.image];
 const reference=refs[0],nativeFlash=stage==='flash'&&Buffer.isBuffer(reference);
 const pngUri=typeof reference==='string'&&reference.startsWith('data:image/png;base64,');
 if(refs.length!==1||!(nativeFlash||pngUri)||(stage==='flash'&&payload.model!==REVIEW_SEEDREAM_MODEL))throw Object.assign(Error('Invalid Runway composite request'),{status:400});
 const prompt=payload.prompt;
 // The original Buffer carries the provider URL identity for this job.
 const png=nativeFlash?reference:Buffer.from(reference.slice('data:image/png;base64,'.length),'base64');
 console.info('Runway composite request:',JSON.stringify({stage,gender:femaleBase||femaleFlash?'female':'male',promptSha256:femaleBytesHash(prompt),referenceCount:1}));
 const currentFlashOptions=currentFemaleFlash?{model:FEMALE_SEEDREAM_FLASH_SETTINGS.model,ratio:FEMALE_SEEDREAM_FLASH_SETTINGS.ratio,singleTask:true}:{};
 try{return {png:await generate({key:options.key,prompt,png,stage,...currentFlashOptions,
  ...(stage==='base'&&options.compositeGuide?{compositeGuide:true}:{}),...(fetchImpl?{fetchImpl}:{}),...(timeoutMs?{timeoutMs}:{})}),requestId:''};}
 catch(error){throw Object.assign(Error(runwayErrorDetail(error)),{status:502});}
}
