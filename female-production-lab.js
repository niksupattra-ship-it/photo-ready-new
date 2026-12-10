import {FEMALE_CALIBRATED_GUIDE_OPTIONS,FEMALE_CALIBRATED_GUIDE_REVISION,FEMALE_GUIDE_LAYER_REVISION} from './female-guide-settings.js';
import {FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload,prepareFemaleGuideEarSource} from './female-current-composite.js';
import multer from 'multer';
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';
import {currentMaleCompositePayload} from './male-current-composite.js';
import {createMaleTrialGuide,MALE_TRIAL_GUIDE_REVISION} from './male-trial-guide.js';
import {maleTrialCatalogue} from './male-trial-catalogue.js';
import {createMaleFemaleStyleGuide,MALE_FEMALE_STYLE_GUIDE_REVISION} from './male-lab-female-style-guide.js';
import {academicUniformTemplateForUpload,academicUniformTemplateForLab} from './academic-uniform-details.js';
export {MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';


export {frameProductionLabFinal} from './female-current-output.js';

const route='/api/female-production-lab';
function sendAcademicTemplate(res, files){
 const template=academicUniformTemplateForUpload(files?.outfit?.[0]);
 if(template)res.set('X-IDPROM-Academic-Uniform',template);
}
// Keep legacy export names while using the same current contract as production.
export const productionLabPrompt=()=>FEMALE_55_LAB_PROMPT;
export const FEMALE_PRODUCTION_EXPERIMENT_PROMPT=FEMALE_55_LAB_PROMPT;
export const productionLabPayload=options=>currentFemaleCompositePayload(options,FEMALE_CALIBRATED_GUIDE_OPTIONS);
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
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:PRODUCTION_LAB_FLASH_PROMPT,payloadFor:productionLabPayload,processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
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
  try{if(error)throw error;
   // Explicitly selected only by the existing male lab page. Old API callers
   // and the live male pipeline retain their current behavior.
   if(req.query.guideStyle==='female-v6'){
    let report;
    const earSource=await prepareFemaleGuideEarSource(req.files.person[0].buffer,removeBackground);
    const guide=await createMaleFemaleStyleGuide({files:req.files,fields:req.body,earSource,onHairFit:r=>{report=r;}});
    sendAcademicTemplate(res,req.files);
    res.set({'X-IDPROM-Guide-Revision':MALE_FEMALE_STYLE_GUIDE_REVISION,'X-IDPROM-Hair-Scale':'uniform','X-IDPROM-Hair-Fit':report?.method||'no-hair'});
    if(report?.q)res.set({'X-IDPROM-Hair-Scale-X':String(report.q),'X-IDPROM-Hair-Scale-Y':String(report.q)});
    return res.type('png').send(guide);
   }
   const guide=await createMaleTrialGuide({files:req.files,fields:req.body,earSource:await removeBackground(req.files.person[0].buffer),onHairFit:fit=>res.set({'X-IDPROM-Hair-Scale-X':String(fit.q),'X-IDPROM-Hair-Scale-Y':String(fit.q),'X-IDPROM-Forehead-Gap':String(fit.foreheadGap),'X-IDPROM-Hair-Fit':fit.method||'uniform','X-IDPROM-Anchor-Error':String(fit.anchorError||0)}),onForeheadCleanup:({changed,reason})=>res.set({'X-IDPROM-Forehead-Changed':String(changed),'X-IDPROM-Forehead-Reason':reason})});
   sendAcademicTemplate(res,req.files);
   res.set({'X-IDPROM-Guide-Revision':MALE_TRIAL_GUIDE_REVISION,'X-IDPROM-Hair-Scale':'uniform'}).type('png').send(guide);
  }
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');return currentMaleCompositePayload(options);},processResult:(png,context)=>completeCurrentFemaleResult(png,removeBackground,academicUniformTemplateForLab(context))});
}
