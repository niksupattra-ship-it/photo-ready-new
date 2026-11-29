import sharp from 'sharp';
import {requestReviewSeedream,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export const LAB_FLASH_PROMPT=`Edit the provided finished photograph in place. Preserve facial identity, natural skin tone, identifying marks, expression, facial features, head size, neck length, shoulders, hairstyle, garment, insignia, background, composition and framing. No zoom, crop, reconstruction or reshaping.

Achieve a retouched, professional-photograph-quality complexion—bright, radiant, and featuring a soft, rosy, Korean-style makeup look.

Brightness refers only to photographic illumination and exposure, not lighter skin pigmentation. Treat rosy makeup as a subtle cosmetic colour accent, not a change of complexion. Keep natural skin texture and permanent identifying marks. No whitening or beauty filter. GARMENT IS READ-ONLY: Preserve the exact existing clothing, collar, seams, pockets, fabric, colour, buttons and existing decorations. Do not add, remove, duplicate, mirror, relocate or invent any emblem, crest, badge, logo, embroidery, insignia, pin, medal, ribbon, lettering, button, pocket or accessory. Plain fabric stays plain. Do not edit the garment or reinterpret it as a uniform. Preserve all other photographic details. Return one PNG with the same canvas size and aspect ratio.`;

export const PRODUCTION_LAB_FLASH_PROMPT=`Apply subtle Korean-style makeup to the supplied portrait. Use a sheer foundation matching the original skin tone and undertone. Preserve pores, natural skin texture, and soft facial shadows. Blend the foundation gradually along the jawline so the face and neck look consistent. Leave the cheeks free of blush or added tint. Keep the original lighting and exposure.

Gently groom the brows along their existing shape. Preserve the original facial proportions, eye shape, gaze, catchlights, and expression.

Refine hair texture only where it looks flat or stiff. Follow the existing direction of growth and fall, with subtle variation in the width and separation of neighboring locks. Match the softness of the hair detail to the focus of the face. Preserve the original part, hairline, crown height, length, silhouette, color, and highlights. Keep all strand detail inside the existing hair boundary. Do not add baby hairs, flyaways, or loose strands.

Preserve the outfit, background, and framing. Return one photorealistic ID portrait.`;

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=LAB_FLASH_PROMPT,allowDifferentSize=false}){
 const before=await sharp(png).metadata();
 const {png:edited}=await requestReviewSeedream({key,portrait:png,prompt,singleAttempt:true,...(allowDifferentSize?{outputSize:'1728x2304'}:{})},{fetchImpl,timeoutMs});
 const after=await sharp(edited).metadata();
 if(after.format!=='png'||(!allowDifferentSize&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
 // Decode fully before accepting. A corrupt response must not replace the V6 result.
 await sharp(edited).stats();
 return edited;
}
