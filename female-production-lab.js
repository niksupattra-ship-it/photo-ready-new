import {FEMALE_CALIBRATED_GUIDE_OPTIONS,FEMALE_CALIBRATED_GUIDE_REVISION,FEMALE_GUIDE_LAYER_REVISION} from './female-guide-settings.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload,prepareFemaleGuideEarSource} from './female-current-composite.js';
import multer from 'multer';
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT,MALE_FEMALE_STYLE_GUIDE_REVISION} from './male-lab-contract.js';
import {createCurrentMaleGuide,currentMaleCompositePayload} from './male-current-composite.js';
import {maleTrialCatalogue} from './male-trial-catalogue.js';
import {academicUniformTemplateForUpload,academicUniformTemplateForLab} from './academic-uniform-details.js';
export {MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';


export {frameProductionLabFinal} from './female-current-output.js';

const route='/api/female-production-lab';
function sendAcademicTemplate(res, files){
 const template=academicUniformTemplateForUpload(files?.outfit?.[0]);
 if(template)res.set('X-IDPROM-Academic-Uniform',template);
}
export const FEMALE_PRODUCTION_EXPERIMENT_PROMPT=`Transform this composite guide into a single, cohesive, photorealistic studio ID photograph.

Seamlessly integrate the face, hair, ears, neck, and clothing so they appear naturally connected and photographed together in a single exposure, not assembled from separate layers.

Eliminate all visible cutout edges, white gaps, overlapping fragments, abrupt transitions, and artificial compositing boundaries. Create physically realistic contact shadows and continuous skin transitions between the face, ears, neck, hair, and collar.

Preserve the exact original facial identity, hairstyle, hair shape, hair position, head size, and proportions.

**ABSOLUTE FACIAL IDENTITY AND EYE LOCK:**

Preserve the original facial identity and facial geometry exactly. Maintain the exact original face shape, forehead, cheekbones, cheeks, jawline, chin, nose, lips, and facial proportions.

Preserve the original eyes, gaze direction, eye expression, emotional expression, iris color, pupil size, eye shape, eyelids, eye opening, eye spacing, and natural catchlights exactly as supplied.

Do not regenerate, enhance, enlarge, reshape, reposition, or reinterpret the eyes or any facial features. Do not change the original facial expression or perceived identity.

All lighting corrections and skin retouching must preserve the original facial anatomy and authentic expression. Skin enhancement must never alter facial geometry or eye appearance.

Ensure each side has only one anatomically correct ear. Fill missing forehead and neck skin naturally, following the existing hairline and collar boundaries.

Preserve the exact original outfit and all existing insignia. Never introduce additional pins, badges, logos, accessories, or decorations. Plain fabric must remain plain.

**EVEN SKIN TONE AND SOFT FRONTAL LIGHTING:**

Apply soft, evenly distributed frontal studio lighting exclusively to the face, ears, and neck. Neutralize harsh facial shadows, uneven illumination, patchy tonal variations, and unwanted color casts.

Maintain consistent skin tone and exposure across the forehead, temples, cheeks, nose, chin, jawline, ears, and neck while preserving the original natural skin color.

**HIGH-DEFINITION NATURAL SKIN TEXTURE:**

Preserve fine, visible, naturally detailed skin pores and realistic skin micro-texture. Use delicate tonal correction without destroying fine surface details.

Maintain crisp facial contours, clear skin detail, and natural facial depth. Avoid excessive smoothing, waxy skin, plastic texture, artificial pores, blur, and excessive sharpening.

Unify lighting, shadows, color balance, sharpness, and photographic texture across all components. Maintain fine hair detail and sharp fabric texture.

Preserve the original composition, framing, and image dimensions. Blend all elements into one continuous, realistic photograph without redesigning any existing element.`;

export const FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT=`Transform the supplied ID photograph into a premium professional studio portrait with high-end Korean makeup and soft frontal studio flash photography.

**ABSOLUTE FACIAL IDENTITY LOCK**

Preserve the exact original facial identity, facial geometry, face shape, forehead, cheekbones, jawline, chin, nose, lips, eyes, gaze direction, eye shape, pupil size, iris color, catchlights, and facial expression.

Do not reshape, regenerate, enlarge, or modify any facial features.

**HIGH-KEY SOFT FRONTAL STUDIO FLASH**

Apply bright, powerful, soft frontal studio flash illumination evenly across the face and neck.

Create clean, luminous lighting with soft highlight transitions, balanced exposure, gentle shadow fill, and realistic photographic depth.

Eliminate uneven lighting and harsh facial shadows without washing out facial details or changing the natural skin tone.

**PREMIUM PROFESSIONAL KOREAN MAKEUP**

Apply professional makeup in carefully blended cosmetic layers, matching the original natural complexion.

- Foundation: Even, refined satin-finish coverage across the forehead, temples, cheeks, nose, chin, jawline, ears, and neck.
- Concealer: Subtly blend uneven pigmentation and localized discoloration.
- Blush: Soft, clearly visible rosy-pink blush with seamless blending.
- Eyebrows: Precisely defined natural brown eyebrows with delicate individual hair strokes, preserving their original shape.
- Eyeshadow: Soft rose-brown and neutral beige tones with refined blending.
- Eyeliner: Clearly defined, delicate dark-brown eyeliner along the existing upper lash line.
- Eyelashes: Individually defined, softly lifted lashes with visible mascara definition.
- Lips: Rich rose-pink lipstick with a smooth satin finish, preserving the exact original lip shape.
- Highlights: Delicate luminous highlights across the cheeks, nose bridge, forehead, and chin.

Make the makeup clearly visible, professionally blended, polished, and harmonious under bright studio lighting.

**PREMIUM PHOTOREALISTIC SKIN TEXTURE**

Apply delicate photographic retouching with smooth tonal transitions and consistent foundation coverage.

Preserve natural pores, realistic skin texture, dimensional facial details, and the original complexion.

Avoid blotchy foundation, uneven patches, excessive smoothing, plastic-like skin, artificial highlights, and unrealistic color shifts.

**ABSOLUTE HAIR PROTECTION**

Preserve the exact original hairstyle, hairline, silhouette, volume, position, texture, strand direction, and every existing hair detail.

Do not regenerate, reshape, retouch, reposition, or add any hair strands.

**ABSOLUTE GARMENT AND INSIGNIA LOCK**

Preserve the original garment exactly as supplied, including its fabric, color, texture, collar, buttons, seams, shoulder boards, and all existing insignia.

Do not add, remove, replace, resize, reposition, or regenerate any garment detail or decoration.

Keep every undecorated collar, pocket, lapel, and chest area undecorated.

**STRICT LOCAL EDITING ONLY**

Apply makeup, skin retouching, and studio flash enhancement exclusively to the face, ears, and neck.

Keep the hair, clothing, insignia, background, head size, body proportions, image dimensions, composition, and framing completely unchanged.

Return one high-resolution, photorealistic professional studio ID photograph.`;

export const productionLabPrompt=()=>FEMALE_PRODUCTION_EXPERIMENT_PROMPT;
export async function productionLabPayload({prompt,...options}){
 const supplied=typeof prompt==='string'?prompt.replace(/\r\n/g,'\n'):prompt;
 if(supplied!==undefined&&supplied!==FEMALE_PRODUCTION_EXPERIMENT_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
 const payload=await currentFemaleCompositePayload(options,FEMALE_CALIBRATED_GUIDE_OPTIONS);
 return {...payload,prompt:FEMALE_PRODUCTION_EXPERIMENT_PROMPT};
}
export {completeCurrentFemaleResult as productionLabResult} from './female-current-output.js';
export function registerFemaleGuidePreview(app,route,removeBackground,guideOptions){
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:guideOptions?.labAdaptiveRegistration?3:2,parts:guideOptions?.labAdaptiveRegistration?6:5,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(route+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   const person=req.files?.person?.[0]?.buffer;
   if(error||!req.files?.outfit?.[0]||!person)throw Error('Missing references');
   const earSource=await prepareFemaleGuideEarSource(person,removeBackground);
   let method='original';
   const guide=await createCurrentFemaleGuide({files:req.files,fields:req.body},undefined,undefined,undefined,undefined,undefined,{...guideOptions,earSource,onHairFit:fit=>{method=fit.method;}});
   sendAcademicTemplate(res,req.files);
   res.set({'X-IDPROM-Guide-Hair':'native-png-v1','X-IDPROM-Guide-Revision':guideOptions?.labAdaptiveRegistration?FEMALE_CALIBRATED_GUIDE_REVISION:FEMALE_GUIDE_LAYER_REVISION,'X-IDPROM-Hair-Fit':method}).type('png').send(guide);
  }catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
}
export function registerFemaleProductionLab(app,{removeBackground, ...options}={}){
 registerMaleProductionLab(app,{removeBackground,...options});
 app.get('/female-reference-evidence-client.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-reference-evidence-client.js',import.meta.url))));
 app.get(route+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(FEMALE_PRODUCTION_EXPERIMENT_PROMPT));
 app.get(route+'/face-contract.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-preplaced-face-contract.js',import.meta.url))));
 registerFemaleGuidePreview(app,route,removeBackground,FEMALE_CALIBRATED_GUIDE_OPTIONS);
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT,payloadFor:productionLabPayload,processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
}

// Separate male BYOK lab: one composite, followed by male-specific Flash retouch.
const maleRoute='/api/male-production-lab';
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/catalogue',async(_req,res)=>{
  try{res.set('Cache-Control','no-store').json(await maleTrialCatalogue());}
  catch{res.status(500).json({error:'โหลดตัวเลือกไม่สำเร็จ'});}
 });
 app.get(maleRoute+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(MALE_LAB_PROMPT));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:3,parts:6,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(maleRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   const person=req.files?.person?.[0]?.buffer;
   if(error||!person?.length)throw Error('Missing references');
   let report;
   const earSource=await prepareFemaleGuideEarSource(person,removeBackground).catch(()=>null);
   const guide=await createCurrentMaleGuide({files:req.files,fields:req.body,earSource,onHairFit:r=>{report=r;}});
   sendAcademicTemplate(res,req.files);
   res.set({'X-IDPROM-Guide-Revision':MALE_FEMALE_STYLE_GUIDE_REVISION,'X-IDPROM-Hair-Scale':'uniform','X-IDPROM-Hair-Fit':report?.method||'no-hair'});
   if(report?.q)res.set({'X-IDPROM-Hair-Scale-X':String(report.q),'X-IDPROM-Hair-Scale-Y':String(report.q)});
   return res.type('png').send(guide);
  }
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');return currentMaleCompositePayload(options);},processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
}
