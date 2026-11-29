import {female55LabPayloadFrom,FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload} from './female-current-composite.js';
import sharp from 'sharp';
import multer from 'multer';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-finish.js';
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';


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

const route='/api/female-production-lab';
export const productionLabPrompt=()=>FEMALE_PORTRAIT_PROMPT;
export async function productionLabPayload(options){return currentFemaleCompositePayload(options);}
export {completeCurrentFemaleResult as productionLabResult} from './female-current-output.js';
export function registerFemaleProductionLab(app,{removeBackground, ...options}={}){
 registerMaleProductionLab(app,{removeBackground,...options});
 app.get('/female-reference-evidence-client.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-reference-evidence-client.js',import.meta.url))));
 app.get(route+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(FEMALE_55_LAB_PROMPT));
 app.get(route+'/face-contract.js',(_req,res)=>res.type('application/javascript').sendFile(fileURLToPath(new URL('./female-preplaced-face-contract.js',import.meta.url))));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:1,parts:4,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(route+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{
   if(error||!req.files?.outfit?.[0]||!req.files?.person?.[0])throw Error('Missing references');
   res.type('png').send(await createCurrentFemaleGuide({files:req.files,fields:req.body}));
  }catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:PRODUCTION_LAB_FLASH_PROMPT,payloadFor:productionLabPayload,processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}

// Separate male BYOK lab: one composite, followed by male-specific Flash retouch.
export const MALE_LAB_FLASH_PROMPT="Retouch the single supplied portrait into one photorealistic studio ID photograph. Light the entire face evenly from forehead to chin and from cheek to cheek. Use two large, diffused frontal lights of equal intensity on either side of the camera, with soft fill at lens height to reach the eye sockets and lower face.\n\nUse the softly lit skin on the brighter cheek as the exposure reference. Match the opposite cheek, temples, under-eye areas, skin beside the mouth, and chin to that reference by lifting only the darker skin midtones. Gently reduce bright reflections on the forehead and nose. At ID-photo size, both eyes should be equally visible and the lower face should look as bright as the upper face. Retain a faint, soft contour beneath the nose, lower lip, and jaw so the face keeps its natural depth.\n\nPreserve the person’s skin tone and undertone. Even out localized discoloration and retain fine, low-contrast pores. Remove visible moustache, beard, and stubble while preserving the lip shape and chin contour. Keep the facial proportions, eyelids, gaze, catchlights, and expression exactly as photographed.\n\nRetain the hairstyle and its natural sheen. Apply the exposure correction locally to the face and blend it into the ears and neck. Preserve the original exposure and detail of the clothing, insignia, and background. Keep the original framing and return one finished ID portrait.";
const maleRoute='/api/male-production-lab';
const malePrompt="Use the single supplied composite guide to produce one realistic ID photograph. Preserve the original facial identity, expression, gaze, natural skin tone, lighting, garment and insignia. Copy the selected hairstyle and its existing outline. Do not add hair outside the original boundary, including around the ears, neck or shoulders. Fill cutout gaps only with adjacent photographic skin. Preserve the neckline, garment details, composition and framing. Do not add makeup or change facial geometry. Return one finished photograph.";
const maleGuidePayload=female55LabPayloadFrom(()=>{throw Error('Missing complete guide');},FEMALE_55_LAB_PROMPT);
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(malePrompt));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:1,parts:4,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(maleRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{if(error)throw error;res.type('png').send(await createCurrentFemaleGuide({files:req.files,fields:req.body},.95));}
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,payloadFor:async options=>({...await maleGuidePayload(options),prompt:malePrompt}),processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}
