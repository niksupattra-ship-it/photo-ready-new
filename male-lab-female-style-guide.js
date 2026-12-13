import sharp from 'sharp';
import {createFixedFemaleLabBase} from './female-lab-fixed-guide.js';
import {prepareFemaleFace} from './female-preplaced-face.js';
import {femaleFaceCropGeometry,parseFemaleFaceEvidence} from './female-preplaced-face-contract.js';
import {hairPreviewTransform} from './female-lab-legacy-hair-fit.js';
import {calibrateLabHairPreview} from './female-lab-hair-calibration.js';
import {maleTrialHairReference} from './male-trial-catalogue.js';
import {prepareMaleReferenceHair} from './male-reference-hair.js';
import {fitMaleLandmarkHair,trialEyeSamples} from './male-trial-landmark-fit.js';

const W=768,H=1024;
export function maleLabPlacedLandmarks(target,evidence){
 const v=parseFemaleFaceEvidence(evidence),g=femaleFaceCropGeometry(v),c=Math.cos(-g.angle),s=Math.sin(-g.angle);
 return Object.fromEntries(Object.entries(v.points).map(([id,p])=>{
  const x=p.x*v.width-g.mid.x,y=p.y*v.height-g.mid.y;
  return [id,{x:(target.left+((c*x-s*y-g.minX)*g.q+3)*target.width/g.width)/W,y:(target.top+((s*x+c*y-g.minY)*g.q+3)*target.height/g.height)/H}];
 }));
}
function overlapsEyes(matrix,measured,eyes){
 const {data,info:{width,height}}=measured,q2=matrix.a*matrix.a+matrix.b*matrix.b;
 if(!(q2>0))return true;
 for(const p of eyes){
  const x=p.x-matrix.e,y=p.y-matrix.f,u=(matrix.a*x+matrix.b*y)/q2,v=(-matrix.b*x+matrix.a*y)/q2;
  const xx=Math.floor(u),yy=Math.floor(v);
  for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++)if(xx+dx>=0&&xx+dx<width&&yy+dy>=0&&yy+dy<height&&data[((yy+dy)*width+xx+dx)*4+3]>=96)return true;
 }
 return false;
}
export async function fitMaleFemaleStyleHair(hair,target,evidence,renderScale=2,reference){
 const stock=maleTrialHairReference(hair);
 // Catalogue hashes identify the exact male PNG, not a female file with
 // the same numeric ID. Clean donor skin with the existing male preparation.
 if(stock&&reference){
  const measured=await prepareMaleReferenceHair(hair,stock.brow);
  const calibrated=await calibrateLabHairPreview(hair,stock.item.id,reference,{directory:'male-hairstyles',maskHair:measured.input});
  if(calibrated){
   let matrix;
   try{matrix=hairPreviewTransform(calibrated.points,measured.info.width,measured.info.height,maleLabPlacedLandmarks(target,evidence),W,H);}catch{}
   if(matrix){
    const q=Math.hypot(matrix.a,matrix.b),angle=Math.atan2(matrix.b,matrix.a);
    const eyes=trialEyeSamples(target,evidence);
    if(q>0&&Number.isFinite(q)&&Math.abs(angle)<=.20&&q*measured.info.width<=W*3&&!overlapsEyes(matrix,measured,eyes)){
     const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W*renderScale}" height="${H*renderScale}" viewBox="0 0 ${W} ${H}"><image width="${measured.info.width}" height="${measured.info.height}" transform="matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})" xlink:href="data:image/png;base64,${measured.input.toString('base64')}"/></svg>`);
     return {input:await sharp(svg,{unlimited:true}).png().toBuffer(),left:0,top:0,fitReport:{q,method:'male-preview-calibrated'}};
    }
   }
  }
 }
 // For uncalibrated previews and custom uploads, retain the known male
 // per-PNG anchors and eye protection on the new female-style placement.
 const layer=await fitMaleLandmarkHair(hair,target,evidence,renderScale,1);
 return {...layer,fitReport:{...layer.fitReport,method:'male-anchor-fallback'}};
}
// Shared male composite for the Lab preview and new production results.
export async function createMaleFemaleStyleGuide({files,fields,earSource,originalHairMask,onHairFit}){
 const person=files?.person?.[0]?.buffer,outfit=files?.outfit?.[0]?.buffer,hair=files?.hair?.[0]?.buffer;
 if(!person?.length||!outfit?.length)throw Error('Missing references');
 if(originalHairMask&&(!earSource?.length||hair?.length))throw Error('เตรียมขอบทรงผมเดิมไม่สำเร็จ กรุณาลองใหม่');
 const evidence=fields?.femalePreplacedFace,face=await prepareFemaleFace(person,evidence);
 const fitter=async(h,t,e,r)=>{
  const layer=await fitMaleFemaleStyleHair(h,t,e,r,fields?.labHairReference);
  onHairFit?.(layer.fitReport);
  return layer;
 };
 // Share the approved placement and layer order. The male neck follows both
 // inner edges of the selected collar through the end of the opening.
 return createFixedFemaleLabBase(outfit,face,hair||null,evidence,2,1,1,0,1,0,0,face,fitter,{
  labAdaptiveRegistration:true,labSkinSource:earSource||person,earSource,originalHairMask,fillCollarOpening:true,
  layerHairAtEars:true,preserveSourceEars:true,templatePath:fields?.neckOutfitReferencePath,
  uploadName:files?.outfit?.[0]?.originalname
 });
}
