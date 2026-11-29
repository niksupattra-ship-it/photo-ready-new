import sharp from 'sharp';
import {requestReviewSeedream,REVIEW_SEEDREAM_MODEL} from './seedream-review-transport.js';

// Isolated second pass. Keep the completed V6 image, not the guide, as the only reference.
export const LAB_FLASH_MODEL=REVIEW_SEEDREAM_MODEL;
export const LAB_FLASH_PROMPT=`Edit the provided finished photograph in place. Preserve facial identity, natural skin tone, identifying marks, expression, facial features, head size, neck length, shoulders, hairstyle, garment, insignia, background, composition and framing. No zoom, crop, reconstruction or reshaping.

Achieve a retouched, professional-photograph-quality complexion—bright, radiant, and featuring a soft, rosy, Korean-style makeup look.

Brightness refers only to photographic illumination and exposure, not lighter skin pigmentation. Treat rosy makeup as a subtle cosmetic colour accent, not a change of complexion. Keep natural skin texture and permanent identifying marks. No whitening or beauty filter. GARMENT IS READ-ONLY: Preserve the exact existing clothing, collar, seams, pockets, fabric, colour, buttons and existing decorations. Do not add, remove, duplicate, mirror, relocate or invent any emblem, crest, badge, logo, embroidery, insignia, pin, medal, ribbon, lettering, button, pocket or accessory. Plain fabric stays plain. Do not edit the garment or reinterpret it as a uniform. Preserve all other photographic details. Return one PNG with the same canvas size and aspect ratio.`;

export const PRODUCTION_LAB_FLASH_PROMPT=`Give the person in the supplied portrait a fresh, natural Korean makeup look. Use the skin tone along the jaw and neck to choose a sheer base. Let the skin’s natural texture show through. Soften small blemishes locally and keep a soft satin sheen where the light already falls on the skin. Let the cheeks retain their own warmth. If blush is already visible as a pink patch, blend it into the surrounding skin tone.

Gently lift and separate the existing upper lashes with a single light coat of fine brown-black mascara. Keep each lash delicate, with visible space between lashes. Preserve the original eye shape, gaze, and catchlights so the eyes retain their natural sparkle. Brush the brows along their existing shape.

Apply a translucent rose balm close to the person’s natural lip color. Keep the lip texture visible, with a subtle sheen where the light catches the lips.

Preserve facial identity, expression, lighting, and exposure. Refine flat hair texture only within the original hairstyle. Keep the outfit, insignia, background, and framing exactly as supplied. Return one photorealistic ID portrait.`;

export async function finishFemaleLabWithFlash(png,{key,fetchImpl,timeoutMs,prompt=LAB_FLASH_PROMPT,allowDifferentSize=false}){
 const before=await sharp(png).metadata();
 const {png:edited}=await requestReviewSeedream({key,portrait:png,prompt,singleAttempt:true,...(allowDifferentSize?{outputSize:'1728x2304'}:{})},{fetchImpl,timeoutMs});
 const after=await sharp(edited).metadata();
 if(after.format!=='png'||(!allowDifferentSize&&(before.width!==after.width||before.height!==after.height)))throw Error('Flash canvas changed');
 // Decode fully before accepting. A corrupt response must not replace the V6 result.
 await sharp(edited).stats();
 return edited;
}
