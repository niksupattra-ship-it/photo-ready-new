import {encodedImageSize,PROJECT_IMAGE_MAX_PIXELS} from './project-resource-guard.js';

export const PROTECTED_OUTPUT_VERSION='server-watermark-v1';
export const hasProtectedOutput=layer=>layer?.protectedOutput?.version===PROTECTED_OUTPUT_VERSION;
export function validateProtectedEdits(e){
 const fail=()=>{throw Error('ข้อมูลการแก้ไขภาพไม่ถูกต้อง งานเดิมยังอยู่')};
 const dimensions=(w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=8192&&h<=8192&&w*h<=PROJECT_IMAGE_MAX_PIXELS;
 const number=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=65536;
 const point=p=>p&&number(p.x)&&number(p.y);
 if(!e||!dimensions(e.width,e.height)||!Array.isArray(e.ops)||e.ops.length>30000)fail();
 for(const source of [e.alpha,e.mask])if(source){const size=encodedImageSize(source);if(!size||!dimensions(size.width,size.height))fail()}
 let points=0;
 for(const op of e.ops){
  if(op.type==='expand'){if(!dimensions(op.width,op.height)||!dimensions(op.oldWidth,op.oldHeight)||![op.left,op.top].every(v=>Number.isInteger(v)&&v>=0)||op.left+op.oldWidth>op.width||op.top+op.oldHeight>op.height)fail()}
  else if(op.type==='warp'){
   if(!point(op.center)||!point(op.delta)||!number(op.radius)||op.radius<=0||!['push','shrink','expand','clockwise','counterclockwise'].includes(op.mode)||!number(op.strength)||op.strength<0||op.strength>1)fail();
   if(op.frame&&(![op.frame.x,op.frame.y,op.frame.w,op.frame.h].every(number)||op.frame.w<=0||op.frame.h<=0))fail();
  }else if(op.type==='stroke'){
   const o=op.options;if(!o||!number(o.radius)||o.radius<=0||!number(o.radiusY)||o.radiusY<=0||!number(o.softness)||o.softness<0||o.softness>100||!number(o.opacity)||o.opacity<0||o.opacity>1||!number(o.stabilize)||o.stabilize<0||o.stabilize>1||!Array.isArray(op.points))fail();
   points+=op.points.length;if(points>200000||!op.points.every(point))fail();
   if(o.color&&(!Array.isArray(o.color)||o.color.length!==3||o.color.some(v=>!number(v)||v<0||v>255)))fail();
  }else if(op.type==='makeup'){if(typeof op.look!=='string'||op.look.length>100||!number(op.intensity)||op.intensity<0||op.intensity>100)fail()}
  else if(op.type!=='bake')fail();
 }
 return e;
}
export function protectedPreviewMetadata(blob){
 return blob?.idpromProtectedPreview?{protectedOutput:{version:PROTECTED_OUTPUT_VERSION,jobId:blob.idpromJobId,finish:blob.idpromSelectedFinish||'',projection:blob.idpromPreviewProjection||null,composition:blob.idpromPortraitComposition,framingVersion:blob.idpromEnglishFramingVersion},...(blob.idpromProtectedEdits?{protectedEdits:blob.idpromProtectedEdits}:{})}:{};
}
export function validateProtectedOutputProof(proof){
 if(!proof||proof.version!==PROTECTED_OUTPUT_VERSION||typeof proof.jobId!=='string'||!proof.jobId||proof.jobId.length>160||!['','natural','makeup'].includes(proof.finish||''))throw Error('ข้อมูลภาพตัวอย่างไม่ถูกต้อง');
 const p=proof.projection;
 if(p&&(!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<1||p.height<1||p.width>8192||p.height>8192||p.width*p.height>PROJECT_IMAGE_MAX_PIXELS||!Number.isFinite(p.angle)||Math.abs(p.angle)>Math.PI*2))throw Error('ขนาดภาพตัวอย่างไม่ถูกต้อง');
 return proof;
}
