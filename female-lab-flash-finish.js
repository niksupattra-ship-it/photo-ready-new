import sharp from 'sharp';
import {REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';
import {isValidatedRunwayPng} from './runway-female-lab-transport.js';
import {NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=PRODUCTION_LAB_FLASH_PROMPT,allowDifferentSize=false,requestPortrait=requestRunwayCompositePortrait,femaleFinishingVersion}){
 const before=allowDifferentSize?null:await sharp(png).metadata();
 const {png:edited}=await requestPortrait({key,portrait:png,prompt,singleAttempt:true,...(femaleFinishingVersion?{femaleFinishingVersion}:{}),...(allowDifferentSize?{outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE}:{})},{fetchImpl,timeoutMs});
 const validated=isValidatedRunwayPng(edited);
 if(before||!validated){
  const image=sharp(edited),after=await image.metadata();
  if(after.format!=='png'||(before&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
  // Other transports have not necessarily decoded the complete response.
  if(!validated)await image.stats();
 }
 return edited;
}
