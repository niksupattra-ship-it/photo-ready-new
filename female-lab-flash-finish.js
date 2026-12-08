import sharp from 'sharp';
import {REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';
import {NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=PRODUCTION_LAB_FLASH_PROMPT,allowDifferentSize=false,requestPortrait=requestRunwayCompositePortrait,femaleFinishingVersion}){
 const before=await sharp(png).metadata();
 const {png:edited}=await requestPortrait({key,portrait:png,prompt,singleAttempt:true,...(femaleFinishingVersion?{femaleFinishingVersion}:{}),...(allowDifferentSize?{outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE}:{})},{fetchImpl,timeoutMs});
 const after=await sharp(edited).metadata();
 if(after.format!=='png'||(!allowDifferentSize&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
 // Decode fully before accepting. A corrupt response must not replace the V6 result.
 await sharp(edited).stats();
 return edited;
}
