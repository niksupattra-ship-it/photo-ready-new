import {PRODUCTION_LAB_FLASH_PROMPT as FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {FEMALE_CALIBRATED_GUIDE_OPTIONS,FEMALE_CALIBRATED_GUIDE_REVISION,FEMALE_GUIDE_LAYER_REVISION} from './female-guide-settings.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload,prepareFemaleGuideEarSource} from './female-current-composite.js';
import multer from 'multer';
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {MALE_LAB_FLASH_PROMPT,MALE_FEMALE_STYLE_GUIDE_REVISION} from './male-lab-contract.js';
import {maleTrialBasePrompt,maleTrialFlashPrompt} from './male-composite-hair-prompts.js';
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
export {FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT};
export const FEMALE_PRODUCTION_EXPERIMENT_PROMPT=[
 `Edit the supplied composite guide with the smallest possible changes. The existing face is already complete and must be treated as a read-only photographic layer. Preserve its exact geometry, contours, facial width, length, cheek volume, jawline, chin, natural asymmetry, age, expression and distinctive identity.`,
 `Preserve both eyes exactly as photographed, including eyelid folds, eye openings, iris patterns, pupils, gaze, catchlights and surrounding shadows. Do not redraw, retouch, enhance or relight the eyes. Preserve the original eyebrows, eyelashes, nose structure, nostrils, lip contour and all anatomical details. Do not reinterpret the person's appearance.`,
 `Copy the hairstyle exactly as shown. Treat its existing outline as an absolutely fixed boundary. Preserve the original hairline, part, crown height, volume, silhouette, strand direction and hairstyle structure. Straight hair must remain perfectly straight. Curved or wavy hair must retain only its existing curvature and wave pattern.`,
 `Refine only the internal photographic texture of the existing hair, with fine realistic individual strands, soft tonal transitions and natural highlights. Preserve the exact shape, arrangement, direction, curvature and volume. Avoid artificial, plastic-like, rigid or wig-like hair textures. Never add, extend or create hair outside the original boundary. No baby hairs, flyaways, stray hairs or wisps.`,
 `Fill only the white cutout gaps beneath the hairline and around the ears using adjacent skin. Complete the flat neck patch using matching skin color and natural anatomical shading. Preserve the exact original neckline, opening, shape and layer order.`,
 `The only permitted adjustment to existing facial skin is a uniform, low-opacity pink-beige color correction, similar to a translucent photographic adjustment layer. Maintain the original luminance patterns, local contrast, skin texture, facial shadows and three-dimensional structure. Keep the skin naturally clear and softly luminous with a subtle pink undertone evenly distributed across the face, ears and neck. No separate cheek pigment, contouring, facial highlights or localized pink patches.`,
 `Apply a delicate transparent pink tint and subtle gloss to existing lip tissue only, without changing its shape or texture. All cosmetic adjustments must preserve the original facial appearance.`,
 `ABSOLUTE GARMENT SOURCE LOCK: Treat the entire garment as immutable read-only source artwork. Preserve every garment detail, position, proportion, color, texture, lighting, collar, neckline, lapel, pocket, seam, button and insignia. Never add, remove, resize, relocate or regenerate any garment detail. Keep undecorated areas undecorated.`,
 `Preserve original head size, framing, body proportions and background. Return the supplied photograph with only the authorized corrections, not a newly generated interpretation of the person.`,
].join(' ');

export const productionLabPrompt=()=>FEMALE_PRODUCTION_EXPERIMENT_PROMPT;
export async function productionLabPayload({prompt,...options}){
 const supplied=typeof prompt==='string'?prompt.replace(/\r\n/g,'\n'):prompt;
 if(supplied!==undefined&&supplied!==FEMALE_PRODUCTION_EXPERIMENT_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
 const payload=await currentFemaleCompositePayload(options,FEMALE_CALIBRATED_GUIDE_OPTIONS);
 return {...payload,prompt:FEMALE_PRODUCTION_EXPERIMENT_PROMPT};
}
export {completeCurrentFemaleResult as productionLabResult} from './female-current-output.js';
export function registerFemaleGuidePreview(app,guideRoute,removeBackground,guideOptions){
 const files=[{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1},{name:'originalHairMask',maxCount:1}];
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:guideOptions?.labAdaptiveRegistration?3:2,parts:guideOptions?.labAdaptiveRegistration?6:5,fieldSize:12000}}).fields(files);
 app.post(guideRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   const person=req.files?.person?.[0]?.buffer;
   if(error||!req.files?.outfit?.[0]||!person)throw Error('Missing references');
   const originalHairMask=req.files.originalHairMask?.[0]?.buffer;
   if(originalHairMask?.length>1024*1024)throw Error('Original hair mask is too large');
   const earSource=await prepareFemaleGuideEarSource(person,removeBackground);
   let method=originalHairMask?'source-original':'original';
   const guide=await createCurrentFemaleGuide({files:req.files,fields:req.body},undefined,undefined,undefined,undefined,undefined,{...guideOptions,earSource,originalHairMask,onHairFit:fit=>{method=fit.method;}});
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

const maleRoute='/api/male-production-lab';
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/catalogue',async(_req,res)=>{
  try{res.set('Cache-Control','no-store').json(await maleTrialCatalogue());}
  catch{res.status(500).json({error:'โหลดตัวเลือกไม่สำเร็จ'});}
 });
 app.get(maleRoute+'/prompt',(req,res)=>res.set('Cache-Control','no-store').type('text').send(maleTrialBasePrompt(req.query.hairId)));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:3,parts:6,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1},{name:'originalHairMask',maxCount:1}]);
 app.post(maleRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   const person=req.files?.person?.[0]?.buffer;
   if(error||!person?.length)throw Error('Missing references');
   const originalHairMask=req.files.originalHairMask?.[0]?.buffer;
   if(originalHairMask?.length>1024*1024)throw Error('Original hair mask is too large');
   let report;
   const earSource=await prepareFemaleGuideEarSource(person,removeBackground).catch(()=>null);
   const guide=await createCurrentMaleGuide({files:req.files,fields:req.body,earSource,originalHairMask,onHairFit:r=>{report=r;}});
   sendAcademicTemplate(res,req.files);
   res.set({'X-IDPROM-Guide-Revision':MALE_FEMALE_STYLE_GUIDE_REVISION,'X-IDPROM-Hair-Scale':'uniform','X-IDPROM-Hair-Fit':originalHairMask?'source-original':report?.method||'no-hair'});
   if(report?.q)res.set({'X-IDPROM-Hair-Scale-X':String(report.q),'X-IDPROM-Hair-Scale-Y':String(report.q)});
   return res.type('png').send(guide);
  }
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,flashPromptFor:maleTrialFlashPrompt,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');const payload=await currentMaleCompositePayload(options);return {...payload,prompt:maleTrialBasePrompt(options.fields?.hairId)};},processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
}
