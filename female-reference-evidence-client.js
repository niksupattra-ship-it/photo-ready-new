// Shared by production and the Pro lab: identical decoding, 960px sampling,
// face count/confidence and normalized evidence. Never sends a photo to a server.
export function createFemaleReferenceAnalyzer({createWorker=()=>new Worker('/female-face-worker.js?reference=shared-v1'),timeoutMs=60000}={}){
 const cache=new WeakMap();
 return function measureFemaleReference(file){
  if(!file?.size)return Promise.reject(Error('กรุณาเลือกรูปหน้าตรง'));
  if(!cache.has(file)){
   const pending=new Promise((resolve,reject)=>{
    let worker,timer;
    const done=()=>{clearTimeout(timer);worker?.terminate();};
    try{
     worker=createWorker();timer=setTimeout(()=>{done();reject(Error('ตรวจหน้าเกินเวลา กรุณาลองใหม่'));},timeoutMs);
     worker.onmessage=({data})=>{done();if(data.error||!data.evidence||!data.landmarks||!data.width||!data.height)reject(Error(data.error||'ไม่พบข้อมูลใบหน้า'));else resolve(data);};
     worker.onerror=()=>{done();reject(Error('โหลดเครื่องมือตรวจใบหน้าไม่สำเร็จ'));};
     worker.postMessage({blob:file,evidenceOnly:true});
    }catch(error){done();reject(error);}
   });cache.set(file,pending);
   pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file)});
  }
  return cache.get(file);
 };
}
const sharedAnalyzer=createFemaleReferenceAnalyzer();
export async function measureFemaleReference(file){
 try{return await sharedAnalyzer(file)}catch(error){
  if(!/โหลดเครื่องมือ|เกินเวลา|wasm|fetch|network|import|module|memory|abort/i.test(String(error.message)))throw error;
  try{return await sharedAnalyzer(file)}catch(cause){throw Object.assign(Error('เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ กรุณาลองอีกครั้ง'),{code:'PORTRAIT_MODEL_UNAVAILABLE',stage:'prepare_model',cause});}
 }
}

// Identical normalized eyebrow evidence for the male lab and live portrait.
export function maleForeheadBrowEvidence(landmarks){
 const ids=[46,53,52,65,55,70,63,105,66,107,276,283,282,295,285,300,293,334,296,336];
 const brows=ids.map(id=>({x:landmarks?.[id]?.x,y:landmarks?.[id]?.y}));
 return brows.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)?brows:null;
}
