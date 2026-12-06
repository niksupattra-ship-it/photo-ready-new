import {seedreamReviewPayload,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {FEMALE_LAB_PROCESS_VERSION} from './female-portrait-prompt.js';
import {MALE_LAB_FLASH_PROMPT,MALE_LAB_PROMPT} from './male-lab-contract.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
import {requestRunwayFemaleImage} from './runway-female-lab-transport.js';
import {femaleBytesHash} from './female-request-proof.js';

// Only the two validated single-guide composite protocols can enter this adapter.
// Legacy multi-reference jobs and unrelated operations retain their previous provider.
export async function requestRunwayCompositePortrait(options,{generate=requestRunwayFemaleImage}={}){
 if(!options.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า RUNWAYML_API_SECRET'),{status:503});
 const payload=seedreamReviewPayload(options);
 const femaleBase=options.femalePreplacedVersion===FEMALE_LAB_PROCESS_VERSION&&Boolean(options.preparedFemalePayload);
 const maleBase=Boolean(options.preparedMalePayload)&&options.prompt===MALE_LAB_PROMPT;
 const femaleFlash=options.femaleFinishingVersion===FEMALE_LAB_PROCESS_VERSION&&options.prompt===PRODUCTION_LAB_FLASH_PROMPT;
 const maleFlash=options.prompt===MALE_LAB_FLASH_PROMPT&&!options.femaleFinishingVersion;
 const stage=femaleBase||maleBase?'base':femaleFlash||maleFlash?'flash':null;
 const refs=Array.isArray(payload.image)?payload.image:[payload.image];
 if(!stage||refs.length!==1||!refs[0]?.startsWith('data:image/png;base64,')||(stage==='flash'&&payload.model!==REVIEW_SEEDREAM_MODEL))throw Object.assign(Error('Invalid Runway composite request'),{status:400});
 const prompt=stage==='base'?payload.prompt:femaleFlash?RUNWAY_FEMALE_FLASH_PROMPT:RUNWAY_MALE_FLASH_PROMPT;
 // The original Buffer carries the provider URL identity for this job.
 const png=stage==='flash'&&Buffer.isBuffer(options.portrait)?options.portrait:Buffer.from(refs[0].split(',')[1],'base64');
 console.info('Runway composite request:',JSON.stringify({stage,gender:femaleBase||femaleFlash?'female':'male',promptSha256:femaleBytesHash(prompt),referenceCount:1}));
 try{return {png:await generate({key:options.key,prompt,png,stage}),requestId:''};}
 catch(error){
  const detail=/^(Runway HTTP \d+|Runway image HTTP \d+|Runway task (FAILED|CANCELED|CANCELLED)|Runway missing task ID|Runway invalid output URL|Runway image too large|Runway reference outside upload size limit|Runway upload HTTP \d+|Runway invalid upload response|Runway upload failed|Runway timeout)$/.test(error?.message||'')?error.message:error?.name==='TimeoutError'||error?.name==='AbortError'?'Runway timeout':'Runway generation failed';
  throw Object.assign(Error(detail),{status:502});
 }
}
