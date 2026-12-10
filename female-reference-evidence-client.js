// Shared by production and the Pro lab. Measurements stay in the browser.
const modelUnavailable='PORTRAIT_MODEL_UNAVAILABLE';
const modelTimeout='PORTRAIT_MODEL_TIMEOUT';
const modelCodes=new Set([modelUnavailable,modelTimeout]);
const inputCodes=new Set(['GUIDE_IMAGE_UNREADABLE','GUIDE_IMAGE_TOO_LARGE','GUIDE_FACE_NOT_FOUND','GUIDE_MULTIPLE_FACES','GUIDE_FACE_FRAMING']);
const workerUrl='/female-face-worker.js?reference=shared-v2';
const guideError=(message,code,cause)=>Object.assign(Error(message),{
 code,stage:modelCodes.has(code)?'prepare_model':inputCodes.has(code)?'input_validation':'prepare_guide',cause
});
const unavailable=cause=>guideError('เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ กรุณาลองอีกครั้ง',modelUnavailable,cause);

export function createFemaleReferenceAnalyzer({createWorker=()=>new Worker(workerUrl),timeoutMs=30000,retryTimeoutMs=45000}={}){
 const cache=new WeakMap();
 const attempt=(file,forceCompatible)=>new Promise((resolve,reject)=>{
  let worker,timer,settled=false;
  const finish=(error,value)=>{
   if(settled)return;
   settled=true;clearTimeout(timer);worker?.terminate();
   if(error)reject(error);else resolve(value);
  };
  try{
   worker=createWorker();
   timer=setTimeout(()=>finish(guideError('ตรวจใบหน้าเกินเวลา กรุณาลองอีกครั้ง',modelTimeout)),forceCompatible?retryTimeoutMs:timeoutMs);
   worker.onmessage=({data})=>{
    if(data?.error){
     const error=inputCodes.has(data.code)?guideError(data.error,data.code):modelCodes.has(data.code)?unavailable():guideError(data.error,'GUIDE_PREPARATION_FAILED');
     finish(error);
    }else if(!data?.evidence||!data.landmarks||!data.width||!data.height)finish(unavailable());
    else finish(null,data);
   };
   worker.onerror=worker.onmessageerror=()=>finish(unavailable());
   worker.postMessage({blob:file,evidenceOnly:true,forceCompatible});
  }catch(cause){finish(unavailable(cause));}
 });
 return function measureFemaleReference(file){
  if(!file?.size)return Promise.reject(guideError('กรุณาเลือกรูปหน้าตรง','GUIDE_IMAGE_UNREADABLE'));
  if(!cache.has(file)){
   const pending=attempt(file,false).catch(error=>{
    if(!modelCodes.has(error.code))throw error;
    return attempt(file,true);
   });
   cache.set(file,pending);
   pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file)});
  }
  return cache.get(file);
 };
}
export const measureFemaleReference=createFemaleReferenceAnalyzer();

const catalogueHairEvidence=new Map();
function measureHairPreview(directory,number){
 if(!number)return Promise.resolve(null);
 const url='/assets/'+directory+'/previews/'+number+'.webp';
 if(!catalogueHairEvidence.has(url)){
  const pending=fetch(url,{signal:AbortSignal.timeout(6000)})
   .then(async response=>response.ok?(await measureFemaleReference(await response.blob())).evidence:null)
   .catch(()=>null);
  catalogueHairEvidence.set(url,pending);
  pending.then(evidence=>{if(!evidence&&catalogueHairEvidence.get(url)===pending)catalogueHairEvidence.delete(url);});
 }
 return catalogueHairEvidence.get(url);
}
export function measureCatalogueHairReference(id){
 return measureHairPreview('seedream-hairstyles',/^(?:seedream-0*|female-trial-)([1-9][0-9]{0,2})$/.exec(id||'')?.[1]);
}
export function measureMaleCatalogueHairReference(id){
 return measureHairPreview('male-hairstyles',/^seedream-([1-9][0-9]{0,2})$/.exec(id||'')?.[1]);
}

// Identical normalized eyebrow evidence for the male lab and live portrait.
export function maleForeheadBrowEvidence(landmarks){
 const ids=[46,53,52,65,55,70,63,105,66,107,276,283,282,295,285,300,293,334,296,336];
 const brows=ids.map(id=>({x:landmarks?.[id]?.x,y:landmarks?.[id]?.y}));
 return brows.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)?brows:null;
}
