import {FEMALE_55_LAB_PROMPT as FEMALE_PRODUCTION_EXPERIMENT_PROMPT} from './female-composite-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT as FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT} from './female-lab-flash-prompt.js';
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
export {FEMALE_PRODUCTION_EXPERIMENT_PROMPT,FEMALE_PRODUCTION_EXPERIMENT_FLASH_PROMPT};
export const productionLabPrompt=()=>FEMALE_PRODUCTION_EXPERIMENT_PROMPT;
export const productionLabPayload=options=>currentFemaleCompositePayload(options,FEMALE_CALIBRATED_GUIDE_OPTIONS);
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

const maleTrialBuzzCutId='seedream-37';
function maleTrialPrompt(id){
 if(id!==maleTrialBuzzCutId)return MALE_LAB_PROMPT;
 return MALE_LAB_PROMPT.replace(/\*\*NATURAL PHOTOREALISTIC HAIRSTYLE\*\*[^]*?(?=\*\*ABSOLUTE NO EXTRA HAIR\*\*)/,
  `**CLOSE-CLIPPED BUZZ CUT — PROTECT THE GUIDE CROWN**

Preserve the guide's compact crown silhouette, exact height and broad hairline with rounded corners. The entire top is evenly clippered matte stubble a few millimetres long, as short as the sides and following the scalp. No lift, part, sweep or fringe. Fill white gaps under the hairline with forehead or temple skin only.

`);
}
function maleTrialFlashPrompt(id){
 if(id!==maleTrialBuzzCutId)return;
 return MALE_LAB_FLASH_PROMPT.replace('Perform photographic retouching and natural facial grooming only.',
  'Perform photographic retouching, natural facial grooming and localized buzz-cut correction only.')
  .replace(/SOFT NATURAL PHOTOREALISTIC HAIR[^]*?(?=CLEAR NATURALLY DEFINED EYEBROWS)/,'')
  .replace('HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY',`CLOSE-CLIPPED BUZZ CUT — REQUIRED BEFORE LIGHTING
Keep an existing buzz cut. If the 5.5 image has a raised, parted or swept top, clip only the scalp hair to matte stubble a few millimetres long. Follow the scalp. Replace excess above the outline with matching background. Keep hairline, ears and forehead fixed.
HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY FOR SKIN`)
  .replace('soft realistic hair and clearly defined eyebrows','an evenly clipped low buzz cut and clearly defined eyebrows');
}
const maleRoute='/api/male-production-lab';
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/catalogue',async(_req,res)=>{
  try{res.set('Cache-Control','no-store').json(await maleTrialCatalogue());}
  catch{res.status(500).json({error:'โหลดตัวเลือกไม่สำเร็จ'});}
 });
 app.get(maleRoute+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(maleTrialPrompt(_req.query?.hairId)));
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
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,flashPromptFor:maleTrialFlashPrompt,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');const payload=await currentMaleCompositePayload(options);return {...payload,prompt:maleTrialPrompt(options.fields?.hairId)};},processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
}
