import sharp from 'sharp';
import {prepareFemaleFace} from './female-preplaced-face.js';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';
import {createFixedFemaleLabBase} from './female-lab-fixed-guide.js';
import {MALE_LAB_GUIDE_SCALE,MALE_GUIDE_HAIR_DOWN,MALE_GUIDE_HAIR_SCALE,MALE_GUIDE_NECK_RISE} from './male-lab-contract.js';
import {createCurrentFemaleGuide} from './female-current-composite.js';
const createUneditedMaleGuide=(options,hairScale,hairDownOffset,hairFitter,fillNeck,guideHeadMultiplier)=>createCurrentFemaleGuide(options,guideHeadMultiplier,hairDownOffset,hairScale,MALE_GUIDE_NECK_RISE,hairFitter,{fillNeck,matchOutfitHead:true,preserveSourceEars:true,earSource:options.earSource});
import {BROW_IDS,cleanForeheadPixels} from './male-lab-forehead-pixels.js';
export async function createExperimentalMaleGuide(options,{hairScale=MALE_GUIDE_HAIR_SCALE,hairDownOffset=MALE_GUIDE_HAIR_DOWN,hairFitter,fillNeck=true,guideHeadMultiplier=MALE_LAB_GUIDE_SCALE}={}){
 const {files,fields,onForeheadCleanup}=options;
 const report=(changed,reason)=>onForeheadCleanup?.({changed,reason});
 if(!fields?.maleForeheadBrows){report(0,'disabled_or_missing_landmarks');return createUneditedMaleGuide(options,hairScale,hairDownOffset,hairFitter,fillNeck,guideHeadMultiplier);}
 const person=files?.person?.[0]?.buffer,outfit=files?.outfit?.[0]?.buffer,hair=files?.hair?.[0]?.buffer;
 if(!person?.length||!outfit?.length)throw Error('Missing references');
 let raw;try{raw=JSON.parse(fields.maleForeheadBrows)}catch{return createUneditedMaleGuide(options,hairScale,hairDownOffset,hairFitter,fillNeck,guideHeadMultiplier)}
 if(!Array.isArray(raw)||raw.length!==BROW_IDS.length||!raw.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1))return createUneditedMaleGuide(options,hairScale,hairDownOffset,hairFitter,fillNeck,guideHeadMultiplier);
 const face=await prepareFemaleFace(person,fields.femalePreplacedFace),g=femaleFaceCropGeometry(fields.femalePreplacedFace);
 const c=Math.cos(-g.angle),s=Math.sin(-g.angle);
 const brows=raw.map(p=>{const x=p.x*g.sourceWidth-g.mid.x,y=p.y*g.sourceHeight-g.mid.y;return {x:(c*x-s*y-g.minX)*g.q+3,y:(s*x+c*y-g.minY)*g.q+3}});
 const {data,info}=await sharp(face).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const cleaned=cleanForeheadPixels(data,info.width,info.height,brows);
 report(cleaned.changed,cleaned.reason|| (cleaned.changed?'applied':'no_hair_detected'));
 if(!cleaned.changed)return createUneditedMaleGuide(options,hairScale,hairDownOffset,hairFitter,fillNeck,guideHeadMultiplier);
 const edited=await sharp(Buffer.from(cleaned.data),{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
 return createFixedFemaleLabBase(outfit,edited,hair||null,fields.femalePreplacedFace,2,1.045,hairScale,.162,guideHeadMultiplier,hairDownOffset,MALE_GUIDE_NECK_RISE,face,hairFitter,{fillNeck,matchOutfitHead:true,preserveSourceEars:true,earSource:options.earSource,templatePath:fields.neckOutfitReferencePath,uploadName:files?.outfit?.[0]?.originalname});
}
