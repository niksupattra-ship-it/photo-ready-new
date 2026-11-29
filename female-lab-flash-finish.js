import sharp from 'sharp';
import {requestReviewSeedream,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export const LAB_FLASH_PROMPT=`Edit the provided finished photograph in place. Preserve facial identity, natural skin tone, identifying marks, expression, facial features, head size, neck length, shoulders, hairstyle, garment, insignia, background, composition and framing. No zoom, crop, reconstruction or reshaping.

Achieve a retouched, professional-photograph-quality complexion—bright, radiant, and featuring a soft, rosy, Korean-style makeup look.

Brightness refers only to photographic illumination and exposure, not lighter skin pigmentation. Treat rosy makeup as a subtle cosmetic colour accent, not a change of complexion. Keep natural skin texture and permanent identifying marks. No whitening or beauty filter. GARMENT IS READ-ONLY: Preserve the exact existing clothing, collar, seams, pockets, fabric, colour, buttons and existing decorations. Do not add, remove, duplicate, mirror, relocate or invent any emblem, crest, badge, logo, embroidery, insignia, pin, medal, ribbon, lettering, button, pocket or accessory. Plain fabric stays plain. Do not edit the garment or reinterpret it as a uniform. Preserve all other photographic details. Return one PNG with the same canvas size and aspect ratio.`;

export const PRODUCTION_LAB_FLASH_PROMPT=`Apply subtle Korean-style makeup suited to the complexion in the reference photo. Use a sheer base that matches the original skin tone and undertone. Leave the cheeks free of blush or added tint. Preserve their natural color variations, skin texture, and shadows under the original lighting and exposure. Gently groom the brows along their existing shape. Keep the eyes, gaze, expression, and facial features as photographed.`;

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=LAB_FLASH_PROMPT,allowDifferentSize=false}){
 const before=await sharp(png).metadata();
 const {png:edited}=await requestReviewSeedream({key,portrait:png,prompt,singleAttempt:true},{fetchImpl,timeoutMs});
 const after=await sharp(edited).metadata();
 if(after.format!=='png'||(!allowDifferentSize&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
 // Decode fully before accepting. A corrupt response must not replace the V6 result.
 await sharp(edited).stats();
 return edited;
}
