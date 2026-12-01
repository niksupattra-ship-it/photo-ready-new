import {female55LabPayloadFrom,FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {createCurrentFemaleGuide,currentFemaleCompositePayload} from './female-current-composite.js';
import sharp from 'sharp';
import multer from 'multer';
const FEMALE_EXPERIMENT_FLASH_PROMPT="Use the single portrait from Seedream 5.5 as the sole input. Apply natural Korean-style makeup for a photorealistic ID portrait. Preserve facial identity, proportions, expression, and gaze.\n\nPROFESSIONAL FRONTAL STUDIO FLASH LIGHTING\n\nReproduce the illumination of a professional photography studio using a large frontal diffused softbox flash combined with balanced on-axis fill lighting.\nReplace uneven original facial illumination with bright, soft, evenly distributed photographic lighting across the entire face, ears, and neck.\nLift excessive darkness around the forehead, temples, eye sockets, under-eye areas, sides of the nose, cheeks, mouth, chin, jawline, and neck.\nEliminate harsh cast shadows, unwanted directional shadows, uneven exposure, and abrupt tonal transitions.\nMaintain consistent illumination across both sides of the face and the entire visible neck.\nCreate a bright, clear, softly luminous studio exposure with smooth, even light distribution from the forehead to the chin and continuously through the full visible neck.\nEnsure the face, ears, jawline, and neck appear evenly illuminated, with no dull zones, dark patches, or visible mismatch in brightness.\nRetain subtle anatomical depth and realistic facial contours.\nAvoid overexposed highlights, artificial white patches, flat lighting, harsh contrast, and mask-like skin.\n\nEYEBROWS\n\nGive the eyebrows a defined, feathered look that reads clearly at ID-photo size. At the inner edge near the nose, brush the brow hairs almost straight upward. Let their fine tips fan slightly apart, with skin visible between them. Gradually angle the hairs outward through the middle. Make this middle section visibly fuller with fine, overlapping hair strokes in a brown matched to the person’s brow color. Keep individual tips visible along the softly textured upper edge. Give the lower edge gentle definition from the midpoint to the natural arch, then sweep the hairs outward and slightly downward into a slim, pointed tail. Follow each brow’s original position, arch, and endpoint.\n\nEYES AND EYELASHES\n\nKeep the upper lashes at their original length and density. Add a trace of soft brown only at the roots, fading to fine, delicate tips. Preserve the natural spacing between lashes, including at the outer corners. Keep the lower lashes, eyelids, eye shape, iris position, and catchlights as photographed.\n\nPROFESSIONAL SKIN RETOUCHING AND MAKEUP\n\nCreate brighter, clearer, fair-looking skin while preserving realistic human skin texture and the person’s true identity.\nChoose a sheer brightening base that keeps the complexion natural while making the skin appear more even, refined, clear, and softly radiant across the face, jaw, ears, and neck.\nUse precise photographic micro dodge and burn to gently balance localized darkness and uneven skin tone.\nConceal individual temporary blemishes locally while retaining realistic fine pores, delicate skin texture, and a soft satin finish.\nCreate seamless tonal transitions throughout the face and neck, with consistent brightness and soft clarity, without visible makeup boundaries or patchy brightening.\nMaintain an even, fair, clean-looking complexion across the forehead, temples, cheeks, nose, chin, jawline, ears, and full visible neck.\nEnsure the face and neck remain the same brightness family and skin tone, with no visible difference between facial skin and neck skin.\nMake the skin look bright, clear, smooth, and naturally luminous, but not overly white, gray, plastic, or waxy.\nBlend any concentrated cheek color into the surrounding skin. Apply a translucent rose balm that lets the original lip color and texture show through.\nAvoid artificial whitening patches, uneven skin tone, excessive smoothing, waxy skin, grayness, yellow dullness, or a face that looks brighter than the neck.\n\nHAIR REFINEMENT\n\nRefine flat hair texture only within the existing hairstyle. Keep the hairline, part, volume, length, and outline intact.\n\nFINAL PRESERVATION\n\nPreserve the exact facial identity, facial anatomy, expression, gaze, hairstyle, outfit, insignia, background, proportions, and framing.\nModify facial and neck illumination and skin finish as needed to achieve consistent professional frontal studio flash lighting and a bright, fair, clear, evenly balanced complexion.\nEnsure smooth, natural continuity of brightness and skin tone across the entire face, ears, jawline, and full visible neck.\nKeep the eyes, eyebrows, eyelashes, lips, hair strands, clothing texture, and insignia naturally sharp and photographically realistic.\nReturn exactly one finished, authentic, professionally photographed ID portrait.";
import {fileURLToPath} from 'node:url';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT,MALE_GUIDE_REVISION} from './male-lab-contract.js';
import {createCurrentMaleGuide,currentMaleCompositePayload} from './male-current-composite.js';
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
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:FEMALE_EXPERIMENT_FLASH_PROMPT,payloadFor:productionLabPayload,processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}

// Separate male BYOK lab: one composite, followed by male-specific Flash retouch.
const maleRoute='/api/male-production-lab';
export function registerMaleProductionLab(app,{removeBackground,...options}={}){
 app.get(maleRoute+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(MALE_LAB_PROMPT));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:2,parts:5,fieldSize:12000}}).fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]);
 app.post(maleRoute+'/guide',(req,res)=>upload(req,res,async error=>{
  res.set('Cache-Control','no-store');
  try{if(error)throw error;res.set('X-IDPROM-Guide-Revision',MALE_GUIDE_REVISION).type('png').send(await createCurrentMaleGuide({files:req.files,fields:req.body,onForeheadCleanup:({changed,reason})=>res.set({'X-IDPROM-Forehead-Changed':String(changed),'X-IDPROM-Forehead-Reason':reason})}));}
  catch{res.status(400).json({error:'เตรียมไกด์ไม่ได้ กรุณาใช้รูปหน้าตรงและเลือกชุดใหม่'});}
 }));
 registerFemaleLabTransport(app,{...options,route:maleRoute,fieldLimit:5,extraFiles:['guide'],flashFinish:true,flashPrompt:MALE_LAB_FLASH_PROMPT,payloadFor:async options=>{if(!options.files?.guide?.[0]?.buffer)throw Error('Missing complete guide');return currentMaleCompositePayload(options);},processResult:png=>completeCurrentFemaleResult(png,removeBackground)});
}
