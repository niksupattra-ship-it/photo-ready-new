import sharp from 'sharp';
import {REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';
import {isValidatedRunwayPng} from './runway-female-lab-transport.js';
import {NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_SETTINGS} from './female-seedream-flash-portrait.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=PRODUCTION_LAB_FLASH_PROMPT,allowDifferentSize=false,requestPortrait=requestRunwayCompositePortrait,femaleFinishingVersion}){
 const before=allowDifferentSize?null:await sharp(png).metadata();
 const {png:edited}=await requestPortrait({key,portrait:png,prompt,singleAttempt:true,...(femaleFinishingVersion?{femaleFinishingVersion}:{}),...(allowDifferentSize?{outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE}:{})},{fetchImpl,timeoutMs});
 const validated=isValidatedRunwayPng(edited);
 const requireNativeSize=femaleFinishingVersion===FEMALE_SEEDREAM_FLASH_PROCESS_VERSION;
 if(before||!validated||requireNativeSize){
  const image=sharp(edited),after=await image.metadata();
  if(after.format!=='png'||(before&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
  if(requireNativeSize&&[after.width,after.height].join(':')!==FEMALE_SEEDREAM_FLASH_SETTINGS.ratio){
   throw Object.assign(Error('Seedream Flash ส่งภาพกลับมาไม่ครบขนาด 1728 × 2304'),{status:502});
  }
  // Other transports have not necessarily decoded the complete response.
  if(!validated)await image.stats();
 }
 return edited;
}
