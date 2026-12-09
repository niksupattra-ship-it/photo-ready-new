import {measureFemaleReference} from '../female-reference-evidence-client.js';
import {captureFemaleFaceEvidence,PORTRAIT_GUIDE_MAX_EDGE,PORTRAIT_GUIDE_MAX_PIXELS} from '../female-preplaced-face-contract.js';
import {withDeadline} from './async-deadline.js';
import {loadVisionRuntime,createCompatibleVisionModel} from './vision-runtime.js';
import {VISION_WASM_ROOT,FACE_LANDMARK_MODEL} from './vision-assets.js';

const canRecover=error=>['PORTRAIT_MODEL_UNAVAILABLE','PORTRAIT_MODEL_TIMEOUT'].includes(error?.code);
const inputError=(message,code)=>Object.assign(Error(message),{code,stage:'input_validation'});

async function browserGuideLandmarker(){
 let expired;
 return withDeadline(async()=>{
  const {FilesetResolver,FaceLandmarker}=await loadVisionRuntime();
  if(expired)throw expired;
  return createCompatibleVisionModel({
   resolver:FilesetResolver,root:VISION_WASM_ROOT,
   create:(vision,options)=>{if(expired)throw expired;return FaceLandmarker.createFromOptions(vision,options);},
   options:{baseOptions:{modelAssetPath:FACE_LANDMARK_MODEL},runningMode:'IMAGE',numFaces:2,minFaceDetectionConfidence:.45,minFacePresenceConfidence:.45}
  });
 },{timeoutMs:30000,code:'PORTRAIT_MODEL_TIMEOUT',onTimeout:error=>{expired=error;},onLateResolve:model=>model?.close?.()});
}

export function createPortraitGuideAnalyzer({
 decode,measureInWorker=measureFemaleReference,loadLandmarker=browserGuideLandmarker,
 createCanvas=()=>document.createElement('canvas')
}){
 const cache=new WeakMap();
 async function measureInBrowser(file){
  let image;
  try{image=await decode(file);}catch{
   throw inputError('เปิดรูปสำหรับตรวจใบหน้าไม่สำเร็จ','GUIDE_IMAGE_UNREADABLE');
  }
  const {naturalWidth:width,naturalHeight:height}=image;
  if(!width||!height)throw inputError('เปิดรูปสำหรับตรวจใบหน้าไม่สำเร็จ','GUIDE_IMAGE_UNREADABLE');
  if(Math.max(width,height)>PORTRAIT_GUIDE_MAX_EDGE||width*height>PORTRAIT_GUIDE_MAX_PIXELS){
   throw inputError('รูปใหญ่เกินไป กรุณาเลือกภาพขนาดเล็กลง','GUIDE_IMAGE_TOO_LARGE');
  }
  const model=await loadLandmarker();
  let canvas;
  try{
   canvas=createCanvas();
   const detect=edge=>{
    const scale=Math.min(1,edge/width,edge/height);
    canvas.width=Math.max(1,Math.round(width*scale));
    canvas.height=Math.max(1,Math.round(height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    return model.detect(canvas).faceLandmarks;
   };
   let faces=detect(960);
   if(!faces?.length&&Math.max(width,height)>960)faces=detect(1600);
   if(faces?.length!==1){
    throw inputError('กรุณาใช้รูปหน้าตรงที่เห็นใบหน้าคนเดียวชัดเจน',faces?.length>1?'GUIDE_MULTIPLE_FACES':'GUIDE_FACE_NOT_FOUND');
   }
   const landmarks=faces[0];
   try{return {landmarks,width,height,evidence:captureFemaleFaceEvidence(landmarks,width,height)};}catch(error){
    throw inputError(error.message,'GUIDE_FACE_FRAMING');
   }
  }finally{
   if(canvas){canvas.width=1;canvas.height=1;}
   model.close?.();
  }
 }
 return function measurePortraitGuide(file){
  if(!cache.has(file)){
   const pending=measureInWorker(file).catch(async error=>{
    if(!canRecover(error))throw error;
    try{return await measureInBrowser(file);}catch(cause){
     if(cause.stage==='input_validation')throw cause;
     throw Object.assign(Error('เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ กรุณาลองอีกครั้ง'),{
      code:cause.code==='PORTRAIT_MODEL_TIMEOUT'?'PORTRAIT_MODEL_TIMEOUT':'PORTRAIT_MODEL_UNAVAILABLE',
      stage:'prepare_model',component:'guide_browser_fallback',cause
     });
    }
   });
   cache.set(file,pending);
   pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file);});
  }
  return cache.get(file);
 };
}
