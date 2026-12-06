import {validateProtectedEdits,validateProtectedOutputProof} from './protected-output-contract.js';
import {portraitFinishChoice} from './portrait-finish-choice.js';
import {createProjectResourceGuard,encodedImageSize,PROJECT_IMAGE_MAX_PIXELS} from './project-resource-guard.js';
import {isFemaleFinishProfile} from './female-finish-profile.js';
import {isFemaleFinishReference,FEMALE_FINISH_REFERENCE_MAX_EDGE} from './female-finish-reference.js';
const imageURL=/^data:image\/(png|jpeg|webp);base64,/;
const imageFields=['source','processedOriginalSource','realUniformOriginalSource','hairOriginalSource','makeupBaseSource','makeupFullSource','studioSkinBaseSource','aiMakeupSource','englishNeckClipMask','mask','warpSource','warpBaseMask','eraseRestoreSource','warpRestoreBase'];
const isHead=l=>l.kind==='head'||l.name==='หัว · คอ · ผม';
const abort=signal=>{if(signal?.aborted)throw Object.assign(Error('ยกเลิกการเปิดงานแล้ว'),{name:'AbortError'})};
export function assertSavedProjectResources(project){validateSavedProject(project);return createProjectResourceGuard(project)}
// A fully opaque mask is the identity for destination-in. Inspect only bounded
// mask images, one at a time, so older saves can recover before aggregate limits
// are checked without weakening the native-image or project resource limits.
async function opaqueMaskImage(source,{signal}={}){
 if(typeof document==='undefined'||typeof Image==='undefined')return false;
 abort(signal);let im,canvas;
 try{
  im=new Image();await new Promise((resolve,reject)=>{
   let settled=false;const finish=(callback,value)=>{if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);callback(value)};
   const cancel=()=>{try{abort(signal)}catch(error){finish(reject,error)}};
   const timer=setTimeout(()=>finish(reject,Object.assign(Error('ตรวจไฟล์งานใช้เวลานาน กรุณาลองอีกครั้ง งานปัจจุบันยังอยู่'),{code:'PROJECT_READ_TIMEOUT'})),15000);
   signal?.addEventListener('abort',cancel,{once:true});im.onload=()=>finish(resolve);im.onerror=()=>finish(reject,Error('อ่านมาสก์ในไฟล์งานไม่สำเร็จ'));im.src=source;
  });
  abort(signal);const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  if(w<1||h<1||w>8192||h>8192||w*h>PROJECT_IMAGE_MAX_PIXELS)return false;
  canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw Error('หน่วยความจำสำหรับเปิดงานไม่พอ กรุณาลองอีกครั้ง');ctx.drawImage(im,0,0);
  for(let y=0;y<h;y+=32){abort(signal);const pixels=ctx.getImageData(0,y,w,Math.min(32,h-y)).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255)return false}
  return true;
 }finally{if(im){im.onload=im.onerror=null;im.removeAttribute('src')}if(canvas){canvas.width=1;canvas.height=1}}
}
export async function normalizeSavedProjectMasks(project,{inspectMask=opaqueMaskImage,signal}={}){
 validateSavedProject(project);abort(signal);const inspected=new Map();let changed=false;const layers=[];
 for(const layer of project.layers){
  let opaque=false;const size=layer.mask&&encodedImageSize(layer.mask);
  if(size&&size.width>0&&size.height>0&&size.width<=8192&&size.height<=8192&&size.width*size.height<=PROJECT_IMAGE_MAX_PIXELS){
   if(!inspected.has(layer.mask))inspected.set(layer.mask,await inspectMask(layer.mask,{signal}));opaque=inspected.get(layer.mask)===true;
  }
  abort(signal);layers.push(opaque?{...layer,mask:null}:layer);changed ||= opaque;
 }
 return changed?{...project,layers}:project;
}
export function validateSavedProject(project){
 if(project?.format!=='idprom-studio'||project.version!==1||project.width!==900||project.height!==1200||!Array.isArray(project.layers)||!project.layers.length||project.layers.length>20)throw Error('รูปแบบโปรเจกต์ไม่ถูกต้อง');
 for(const l of project.layers){
  if(l.protectedOutput){validateProtectedOutputProof(l.protectedOutput);if(l.protectedEdits)validateProtectedEdits(l.protectedEdits);else if(l.warpSource||l.eraseRestoreSource)throw Error('งานนี้ไม่มีประวัติแก้ไขภาพตัวอย่างครบ กรุณาเก็บงานเดิมไว้')}
  if(typeof l.name!=='string'||!imageURL.test(l.source)||![l.x,l.y,l.scale,l.rotation,l.opacity].every(Number.isFinite)||l.scale<.1||l.scale>5||l.opacity<0||l.opacity>1)throw Error('ข้อมูลเลเยอร์ไม่ถูกต้อง');
  if(['squeezeX','squeezeY'].some(k=>l[k]!==undefined&&(!Number.isFinite(l[k])||l[k]<.1||l[k]>3)))throw Error('สัดส่วนเลเยอร์ไม่ถูกต้อง');
  if(['collarLeftScale','collarRightScale'].some(k=>l[k]!==undefined&&(!Number.isFinite(l[k])||l[k]<.1||l[k]>3)))throw Error('ขนาดเข็มปกคอไม่ถูกต้อง');
  if(['collarLeftRotation','collarRightRotation'].some(k=>l[k]!==undefined&&(!Number.isFinite(l[k])||Math.abs(l[k])>180)))throw Error('มุมเข็มปกคอไม่ถูกต้อง');
  if(['collarLeftX','collarLeftY','collarRightX','collarRightY'].some(k=>l[k]!==undefined&&!Number.isFinite(l[k])))throw Error('ตำแหน่งเข็มปกคอไม่ถูกต้อง');
  if(l.sourceFrame&&(!['x','y','w','h'].every(k=>Number.isFinite(l.sourceFrame[k]))||l.sourceFrame.w<=0||l.sourceFrame.h<=0))throw Error('ตำแหน่งภาพต้นทางไม่ถูกต้อง');
  if(l.femaleFinishProfile!==undefined&&!isFemaleFinishProfile(l.femaleFinishProfile))throw Error('ข้อมูลโทนผิวที่บันทึกไม่ถูกต้อง');
  if(l.femaleFinishReference!==undefined&&!isFemaleFinishReference(l.femaleFinishReference))throw Error('ภาพอ้างอิงโทนผิวที่บันทึกไม่ถูกต้อง');
  for(const key of imageFields)if(l[key]&&!imageURL.test(l[key]))throw Error('ภาพในโปรเจกต์ไม่ถูกต้อง');
  if(l.collarParts&&(!imageURL.test(l.collarParts.left)||!imageURL.test(l.collarParts.right)))throw Error('ภาพเข็มปกคอไม่ถูกต้อง');
 }
 if(project.downloadSource&&!imageURL.test(project.downloadSource))throw Error('ต้นฉบับดาวน์โหลดไม่ถูกต้อง');
 if(project.canonicalInput&&!imageURL.test(project.canonicalInput))throw Error('รูปต้นทางประมวลผลไม่ถูกต้อง');
 if(project.downloadWorkId!==undefined&& !/^dwork_[a-f0-9]{36}$/.test(project.downloadWorkId))throw Error('รหัสงานไม่ถูกต้อง');
 if(project.compareSource&&!imageURL.test(project.compareSource))throw Error('รูปต้นฉบับไม่ถูกต้อง');
 if(project.placement&&(!['W','H','uX','uY','uW','uH'].every(k=>Number.isFinite(project.placement[k]))||project.placement.W<=0||project.placement.H<=0||project.placement.uW<=0||project.placement.uH<=0))throw Error('ตำแหน่งชุดไม่ถูกต้อง');
 return project;
}
export function blobDataURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('อ่านรูปต้นฉบับไม่สำเร็จ'));reader.readAsDataURL(blob)})}
export async function makeSavedProject(snapshot,options={}){
 let project={format:'idprom-studio',version:1,width:900,height:1200,placement:snapshot.placement||null,layers:snapshot.layers,compareSource:snapshot.compareSource||snapshot.originalPreview||null};
 if(!project.compareSource&&snapshot.sourcePhoto)project.compareSource=await blobDataURL(snapshot.sourcePhoto);
 if(snapshot.sourcePhoto?.idpromDownloadWorkId){project.downloadWorkId=snapshot.sourcePhoto.idpromDownloadWorkId;project.downloadSource=await blobDataURL(snapshot.sourcePhoto.idpromOriginalAiInput||snapshot.sourcePhoto)}
 if(snapshot.sourcePhoto?.idpromCanonicalInput)project.canonicalInput=await blobDataURL(snapshot.sourcePhoto.idpromCanonicalInput);else if(snapshot.canonicalInput)project.canonicalInput=snapshot.canonicalInput;
 project=await normalizeSavedProjectMasks(project,options);assertSavedProjectResources(project);return project;
}
// Decode everything before changing the active project; a failed image leaves the current work intact.
export async function prepareSavedProject(project,{decode,fetchImage=fetch,makeFile=(blob)=>new File([blob],'original-portrait.png',{type:blob.type}),signal,inspectMask,fastOpen=false,onValidated=()=>{}}={}){
 abort(signal);
 // Purchased photos were already validated at write time. Avoid decoding every
 // optional layer attachment twice: once here and again in Studio hydration.
 if(fastOpen)validateSavedProject(project);
 else project=await normalizeSavedProjectMasks(project,{inspectMask,signal});
 let resources;
 try{resources=assertSavedProjectResources(project)}
 catch(error){if(fastOpen)return prepareSavedProject(project,{decode,fetchImage,makeFile,signal,inspectMask,onValidated});throw error}
 onValidated(project);
 const decoded=new Map(),blobs=new Map();
 const bounded=operation=>new Promise((resolve,reject)=>{
  let settled=false,timer;const finish=(callback,value)=>{if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);callback(value)};
  const cancel=()=>{try{abort(signal)}catch(error){finish(reject,error)}};
  if(signal?.aborted){cancel();return}signal?.addEventListener('abort',cancel,{once:true});
  timer=setTimeout(()=>finish(reject,Object.assign(Error('เปิดไฟล์งานใช้เวลานาน กรุณาลองอีกครั้ง งานปัจจุบันยังอยู่'),{code:'PROJECT_READ_TIMEOUT'})),15000);
  Promise.resolve().then(async()=>{abort(signal);const value=await operation();abort(signal);return value}).then(value=>finish(resolve,value),error=>finish(reject,error));
 });
 const read=async(src,collar=false)=>{abort(signal);if(!decoded.has(src)){const im=await bounded(()=>decode(src)),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;resources.checkDecoded(src,w,h);if(w<1||h<1)throw Error('ขนาดภาพเลเยอร์ไม่ถูกต้อง');decoded.set(src,im)}return decoded.get(src)};
 // A work commonly stores the same bytes as both downloadSource and canonical
 // input. Convert each exact data URL once per preparation; at most the source,
 // canonical input and head are retained, without a global customer-image cache.
 const blob=src=>{abort(signal);if(!blobs.has(src))blobs.set(src,bounded(async()=>{const response=await fetchImage(src,{signal});abort(signal);const data=await response.blob();abort(signal);return data}));return blobs.get(src)};
 for(const l of (fastOpen?project.layers.filter(isHead).slice(0,1):project.layers)){
  const original=await read(l.source,Boolean(l.collarParts));
  if(fastOpen)break;
  for(const key of imageFields.slice(1))if(l[key]){const im=await read(l[key],Boolean(l.collarParts));if(['eraseRestoreSource','warpRestoreBase','studioSkinBaseSource','aiMakeupSource','englishNeckClipMask'].includes(key)&&((im.naturalWidth||im.width)!==(original.naturalWidth||original.width)||(im.naturalHeight||im.height)!==(original.naturalHeight||original.height)))throw Error(key==='studioSkinBaseSource'?'ขนาดภาพฐานผิวไม่ตรงกับเลเยอร์':'ขนาดภาพอ้างอิงคืนขอบไม่ตรงกับเลเยอร์')}
  if(l.femaleFinishReference){const im=await read(l.femaleFinishReference);if((im.naturalWidth||im.width)>FEMALE_FINISH_REFERENCE_MAX_EDGE||(im.naturalHeight||im.height)>FEMALE_FINISH_REFERENCE_MAX_EDGE)throw Error('ขนาดภาพอ้างอิงโทนผิวที่บันทึกไม่ถูกต้อง')}
  if(l.collarParts)for(const src of [l.collarParts.left,l.collarParts.right]){const part=await read(src,true);if((part.naturalWidth||part.width)!==(original.naturalWidth||original.width)||(part.naturalHeight||part.height)!==(original.naturalHeight||original.height))throw Error('ขนาดเข็มปกคอไม่ถูกต้อง')}
 }
 const head=project.layers.find(isHead),suit=project.layers.find(l=>l.kind==='suit'||l.name==='ชุด');
 let source=null,preparedMaster=null;const original=project.downloadSource||project.compareSource;
 if(original){
  if(fastOpen){
   // All resources have passed their size/shape checks. These independent data
   // URL reads can overlap while the editor still commits only on full success.
   const [originalBlob,canonicalBlob,masterBlob]=await Promise.all([blob(original),project.canonicalInput?blob(project.canonicalInput):null,head?blob(head.source):null]);
   abort(signal);source=makeFile(originalBlob);preparedMaster=masterBlob;
   if(canonicalBlob)source.idpromCanonicalInput=canonicalBlob;
  }else{
   await read(original);source=makeFile(await blob(original));
   if(project.canonicalInput)source.idpromCanonicalInput=await blob(project.canonicalInput);
  }
  if(project.downloadWorkId)source.idpromDownloadWorkId=project.downloadWorkId;
 }
 let editCache=null;
 if(head&&source){
  source.idpromPortraitMode=head.portraitMode;source.idpromFemaleEyeStyle=portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle);
  const im=decoded.get(head.source),width=im.naturalWidth||im.width,height=im.naturalHeight||im.height;
  const f=head.sourceFrame||{x:0,y:0,w:900,h:1200},p=project.placement||{},W=p.W||900,H=p.H||1200;
  const u=suit?.sourceFrame||{x:p.uX/W*900||0,y:p.uY/H*1200||0,w:p.uW/W*900||900,h:p.uH/H*1200||1200};
  const lock={...p,W,H,hX:f.x/900*W,hY:f.y/1200*H,headW:width,headH:height,scale:f.w/900*W/width,uX:u.x/900*W,uY:u.y/1200*H,uW:u.w/900*W,uH:u.h/1200*H,templatePath:suit?.templatePath||p.templatePath};
  // The saved layer may have been moved/resized since its first AI generation.
  for(const key of ['hairFitEyeSize','hairFitEyeCentreX','hairFitChinAnchorY'])delete lock[key];
  const master=preparedMaster||await blob(head.source);
  // Native Blob metadata is not serialized as pixels. Recover the finish
  // protocol from the saved head so a purchased photo can still generate its
  // other cosmetic finish for free on the SAME wallet-owned source job.
  if(head.femaleFinishSingleVersion==='female-single-finish-v1')master.idpromFemaleFinishSingleVersion=head.femaleFinishSingleVersion;
  editCache={master,lock};
 }
 abort(signal);
 const femaleFinish=head&&(head.femaleFinishProfile!==undefined||head.femaleFinishReference!==undefined)?{profile:head.femaleFinishProfile,reference:head.femaleFinishReference}:undefined;
 return {project,source,head,editCache,femaleFinish};
}

