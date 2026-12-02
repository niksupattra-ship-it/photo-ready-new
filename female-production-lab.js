import {female55LabPayloadFrom,FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload} from './female-current-composite.js';
import sharp from 'sharp';
import multer from 'multer';
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';
import {currentMaleCompositePayload} from './male-current-composite.js';
import {createMaleTrialGuide,MALE_TRIAL_GUIDE_REVISION} from './male-trial-guide.js';
import {maleTrialCatalogue} from './male-trial-catalogue.js';
export {MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';


// Lab-only white matte cleanup. Preserve alpha and all non-edge pixels.
// Only neutral bright fringe pixels with a darker, solid foreground neighbour qualify.
export async function defringeProductionLab(png){
 const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info,src=Buffer.from(data),radius=Math.max(2,Math.min(4,Math.round(w/512)));
 const lum=i=>.2126*src[i]+.7152*src[i+1]+.0722*src[i+2];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=(y*w+x)*4,a=src[i+3];if(a<8)continue;
  const hi=Math.max(src[i],src[i+1],src[i+2]),lo=Math.min(src[i],src[i+1],src[i+2]);
  if(lo<145||hi-lo>48)continue;
  let nearBackground=false,best=-1,bestScore=Infinity;
  for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
   const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;
   const j=(yy*w+xx)*4,d=dx*dx+dy*dy;if(d>radius*radius)continue;
   if(src[j+3]<96)nearBackground=true;
   if(src[j+3]>=248&&lum(j)<lum(i)-55){
    const score=d+lum(j)/255;
    if(score<bestScore){bestScore=score;best=j;}
   }
  }
  if(!nearBackground||best<0)continue;
  const strength=Math.min(1,(lum(i)-lum(best)-35)/65);
  for(let c=0;c<3;c++)data[i+c]=Math.round(src[i+c]*(1-strength)+src[best+c]*strength);
 }
 return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
}

export {frameProductionLabFinal} from './female-current-output.js';

// Reference implementation of the approved alpha-only gamma for regression tests.
// Runtime MODNet applies this once before returning the matte; do not reapply here.
export async function labGammaMatte(source,removeBackground){
 const matted=await removeBackground(source);
 const {data,info}=await sharp(matted).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<data.length;i+=4){const a=data[i];if(a>0&&a<255)data[i]=Math.round(255*(a/255)**2);}
 return sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
}

const route='/api/female-production-lab';
export const productionLabPrompt=()=>FEMALE_PORTRAIT_PROMPT;
export const FEMALE_PRODUCTION_EXPERIMENT_PROMPT="Use the single supplied composite guide to produce one realistic ID photograph. Preserve the original lighting, exposure, colors, and highlights throughout the image.\n\nCopy the hairstyle exactly as shown. Treat its existing outline as an absolutely fixed boundary. Preserve the original hairline, part, crown height, volume, silhouette, strand direction, and hairstyle structure.\n\nPreserve the exact original hair characteristics. Straight hair must remain perfectly straight. Curved or wavy hair must retain only its existing curvature and wave pattern. Do not introduce new curves, waves, curls, bends, or changes in strand direction.\n\nRefine only the internal photographic texture of the existing hair. Render fine, delicate, realistic individual hair strands with soft tonal transitions, subtle strand separation, natural highlights, and realistic photographic depth.\n\nMake the hair appear naturally soft and smooth without altering its original shape, strand arrangement, direction, curvature, or volume. Softness must come exclusively from realistic texture and gentle tonal transitions, not from changing the physical shape of the hair.\n\nAvoid stiff, rigid, artificial, plastic-like, overly sharp, clumped, or wig-like hair textures.\n\nKeep every existing hair strand within its original position and boundary. Do not add, extend, or create any new hair strands. Do not generate baby hairs, fine hairline hairs, flyaways, stray hairs, loose strands, or wisps anywhere.\n\nDo not create any hair across the forehead, temples, eyebrows, ears, cheeks, neck, shoulders, garment, or background beyond what is explicitly visible in the supplied guide.\n\nPreserve the exact existing hairline without adding any fine hairs along its edge.\n\nFill any white cutout gap beneath the hairline with adjacent forehead skin up to the existing hair edge. Fill missing skin around the ears only within the cutout gaps. Preserve the original face, eyebrows, eyes, gaze, catchlights, expression, and jawline.\n\nComplete any flat neck patch using the adjacent skin as reference. Make the existing neckline sit naturally against the neck while preserving its exact opening, shape, and layer order. Retain every visible garment detail, the original proportions, framing, and background.\n\nReturn one finished photograph.";
export async function productionLabPayload(options){
 const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
 if(prompt!==undefined&&prompt!==FEMALE_PRODUCTION_EXPERIMENT_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
 const payload=await currentFemaleCompositePayload({...options,prompt:FEMALE_55_LAB_PROMPT});
 return {...payload,prompt:FEMALE_PRODUCTION_EXPERIMENT_PROMPT};
}
export {completeCurrentFemaleResult as productionLabResult} from './female-current-output.js';
export function registerFemaleProductionLab(app,{removeBackground, ...options}={}){
 registerMaleProductionLab(app,{removeBackground,...options});
 app.get('/female-reference-evidence-client.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-reference-evidence-client.js',import.meta.url))));
 app.get(route+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(FEMALE_PRODUCTION_EXPERIMENT_PROMPT));
 app.get(route+'/face-contract.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-preplaced-face-contract.js',import.meta.url))));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:1,parts:4,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(route+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   if(error||!req.files?.outfit?.[0]||!req.files?.person?.[0])throw Error('Missing references');
   const earSource=await removeBackground(req.files.person[0].buffer);
   res.type('png').send(await createCurrentFemaleGuide({files:req.files,fields:req.body},undefined,undefined,undefined,undefined,undefined,{earSource}));
  }catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:PRODUCTION_LAB_FLASH_PROMPT,payloadFor:productionLabPayload,processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}

// Separate male BYOK lab: one composite, followed by male-specific Flash retouch.
const maleRoute='/api/male-production-lab';
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/catalogue',async(_req,res)=>{
  try{res.set('Cache-Control','no-store').json(await maleTrialCatalogue());}
  catch{res.status(500).json({error:'โหลดตัวเลือกไม่สำเร็จ'});}
 });
 app.get(maleRoute+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(MALE_LAB_PROMPT));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:2,parts:5,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(maleRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{if(error)throw error;res.set({'X-IDPROM-Guide-Revision':MALE_TRIAL_GUIDE_REVISION,'X-IDPROM-Hair-Scale':'uniform'}).type('png').send(await createMaleTrialGuide({files:req.files,fields:req.body,earSource:await removeBackground(req.files.person[0].buffer),onHairFit:fit=>res.set({'X-IDPROM-Hair-Scale-X':String(fit.q),'X-IDPROM-Hair-Scale-Y':String(fit.q),'X-IDPROM-Forehead-Gap':String(fit.foreheadGap),'X-IDPROM-Hair-Fit':fit.method||'uniform','X-IDPROM-Anchor-Error':String(fit.anchorError||0)}),onForeheadCleanup:({changed,reason})=>res.set({'X-IDPROM-Forehead-Changed':String(changed),'X-IDPROM-Forehead-Reason':reason})}));}
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');return currentMaleCompositePayload(options);},processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}
