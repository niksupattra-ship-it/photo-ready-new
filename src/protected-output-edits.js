import {pixelEraserStroke,preparePixelSurface} from './studio-pixel-eraser.js';
import {liquifyCanvas} from './studio-liquify.js';
import {hasProtectedOutput,validateProtectedEdits,validateProtectedOutputProof} from './protected-output-contract.js';
export {PROTECTED_OUTPUT_VERSION,hasProtectedOutput,protectedPreviewMetadata,validateProtectedEdits} from './protected-output-contract.js';

const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const copy=source=>{if(!source)return null;const c=make(source.naturalWidth||source.width,source.naturalHeight||source.height);c.getContext('2d').drawImage(source,0,0);return c};
const whiteMask=(w,h)=>{const c=make(w,h),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);return c};
// Preserve the native alpha separately: the watermark never becomes the source
// for a paid result, including after erase/restore, brush, liquify or reopening.
export function initializeProtectedEdits(layer,asset){
 if(!hasProtectedOutput(layer)||layer.protectedEdits)return;
 if(['en-outfit-body-v1','en-head-template-v1'].includes(layer.portraitComposition)&&!layer.youcamNativeHead&&!layer.youcamHairMask&&!layer.freeHairBaseOriginal){
  layer.protectedEdits={width:asset.original.naturalWidth||asset.original.width,height:asset.original.naturalHeight||asset.original.height,alpha:null,mask:layer.mask?asset.mask?.toDataURL()||null:null,ops:[],revision:0};return;
 }
 const c=copy(asset.original),x=c.getContext('2d',{willReadFrequently:true}),p=x.getImageData(0,0,c.width,c.height);
 for(let i=0;i<p.data.length;i+=4)p.data[i]=p.data[i+1]=p.data[i+2]=255;
 x.putImageData(p,0,0);
 layer.protectedEdits={width:c.width,height:c.height,alpha:c.toDataURL(),mask:asset.mask?.toDataURL()||null,ops:[],revision:0};
 c.width=1;c.height=1;
}
export function beginProtectedJournal(layer,asset,gesture){
 if(!hasProtectedOutput(layer))return null;
 initializeProtectedEdits(layer,asset);
 if(!gesture.protectedJournal){layer.protectedEdits={...layer.protectedEdits,ops:[...layer.protectedEdits.ops]};gesture.protectedJournal=layer.protectedEdits}
 return gesture.protectedJournal;
}
export function resetProtectedWarp(layer){
 const e=layer.protectedEdits;
 if(!hasProtectedOutput(layer)||!e||e.warpStart===undefined)return {};
 const {warpStart,...base}=e;return {protectedEdits:{...base,ops:e.ops.slice(0,warpStart)}};
}
export function protectedMakeupEdit(layer,look,intensity,replace=false){
 if(!hasProtectedOutput(layer)||!layer.protectedEdits)return {};
 const e=layer.protectedEdits,index=e.ops.findLastIndex(op=>op.type==='makeup');
 const ops=replace&&index>=0?e.ops.slice(0,index):[...e.ops,{type:'bake'}];
 ops.push({type:'makeup',look,intensity});return {protectedEdits:{...e,ops,revision:(e.revision||0)+1}};
}
export function resetProtectedMakeup(layer){
 if(!hasProtectedOutput(layer)||!layer.protectedEdits)return {};
 const e=layer.protectedEdits,index=e.ops.findLastIndex(op=>op.type==='makeup');
 return index<0?{}:{protectedEdits:{...e,ops:e.ops.slice(0,index),revision:(e.revision||0)+1}};
}
export async function restoreProtectedLayer(layer,loadClean,{decode,renderMakeup,mixMakeup}={}){
 if(!hasProtectedOutput(layer))return layer;
 const proof=layer.protectedOutput,e=layer.protectedEdits;
 if(!proof.jobId||!e)throw Error('ยังเตรียมต้นฉบับสะอาดไม่ได้ งานเดิมยังอยู่ กรุณาลองอีกครั้ง');
 validateProtectedOutputProof(proof);validateProtectedEdits(e);
 const source=await loadClean(proof.jobId,proof.finish,proof.projection),im=await decode(source);
 if((im.naturalWidth||im.width)!==e.width||(im.naturalHeight||im.height)!==e.height)throw Error('ขนาดต้นฉบับไม่ตรงกับภาพตัวอย่าง งานเดิมยังอยู่');
 const original=copy(im),ctx=original.getContext('2d');
 if(e.alpha){const alpha=await decode(e.alpha);ctx.globalCompositeOperation='destination-in';ctx.drawImage(alpha,0,0);ctx.globalCompositeOperation='source-over'}
 const initial=copy(original),a={original,mask:e.mask?copy(await decode(e.mask)):whiteMask(e.width,e.height),warped:null,directPixelsReady:false},l={...layer,source:original};
 let toneBase=null,toneFull=null;
 const bake=()=>{
  const c=copy(a.warped||a.original),x=c.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(a.mask,0,0,c.width,c.height);x.globalCompositeOperation='source-over';
  Object.assign(a,{original:c,mask:whiteMask(c.width,c.height),warped:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,directPixelsReady:false});l.source=c;
 };
 const pad=(surface,op)=>{if(!surface)return null;const c=make(op.width,op.height);c.getContext('2d').drawImage(surface,op.left,op.top,op.oldWidth,op.oldHeight);return c};
 for(const op of e.ops){
  if(op.type==='expand'){
   for(const key of ['original','mask','warped','warpBaseMask','eraseRestoreSource','warpRestoreBase'])if(a[key])a[key]=pad(a[key],op);
   l.source=a.original;
  }else if(op.type==='warp'){
   if(!a.warped){a.warped=copy(a.original);a.warpBaseMask=copy(a.mask);a.warpRestoreBase=copy(a.eraseRestoreSource)}
   liquifyCanvas(a.warped,a.mask,op.center,op.radius,op.delta,op.mode,op.strength,op.frame,true);
   if(a.eraseRestoreSource)liquifyCanvas(a.eraseRestoreSource,null,op.center,op.radius,op.delta,op.mode,op.strength,op.frame,true);
  }else if(op.type==='bake')bake();
  else if(op.type==='makeup'){
   if(!renderMakeup||!mixMakeup)throw Error('ยังเตรียมโทนผิวเดิมไม่ได้ กรุณาลองอีกครั้ง');
   toneBase=a.original.toDataURL();toneFull=await renderMakeup(toneBase,{look:op.look},{});
   const toned=await mixMakeup(toneBase,toneFull,op.intensity);
   a.original=copy(await decode(toned));a.mask=whiteMask(a.original.width,a.original.height);l.source=a.original;
  }else if(op.type==='stroke'){
   let prepared;
   if(op.maskOnly){if(!a.eraseRestoreSource)a.eraseRestoreSource=copy(a.warped||a.original);prepared={surface:a.mask,reference:a.eraseRestoreSource}}
   else prepared=preparePixelSurface(a,l,copy);
   const stroke=pixelEraserStroke(prepared.surface,prepared.reference,op.options);
   for(const point of op.points)stroke.add(point);stroke.finish();stroke.flush();
  }else throw Error('ไม่รู้จักขั้นตอนแก้ไขภาพ งานเดิมยังอยู่');
 }
 // Rebuild alternate cosmetic source fields from the authorized server image,
 // never from the watermarked preview or its cached intermediate canvases.
 const other=async finish=>copy(await decode(await loadClean(proof.jobId,finish,proof.projection)));
 const natural=proof.finish==='makeup'&&layer.studioSkinBaseSource?await other('natural'):initial;
 const makeup=proof.finish==='natural'&&layer.aiMakeupSource?await other('makeup'):initial;
 const patch={...layer,source:a.original,mask:a.mask,warpSource:a.warped,warpBaseMask:a.warpBaseMask||null,eraseRestoreSource:a.eraseRestoreSource||null,warpRestoreBase:a.warpRestoreBase||null,processedOriginalSource:initial,protectedOutput:null,protectedEdits:null};
 for(const key of ['hairOriginalSource','realUniformOriginalSource','makeupBaseSource','makeupFullSource'])if(layer[key])patch[key]=initial;
 if(layer.studioSkinBaseSource)patch.studioSkinBaseSource=natural;
 if(layer.aiMakeupSource)patch.aiMakeupSource=makeup;
 if(layer.makeupStyles?.look&&toneBase){patch.makeupBaseSource=toneBase;patch.makeupCleanBaseSource=toneBase;patch.makeupFullSource=(layer.makeupIntensity??100)===100?null:toneFull}
 return patch;
}
