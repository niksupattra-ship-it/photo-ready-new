const masks=new WeakMap();

export function measureOriginalLabHair(photo){
 if(masks.has(photo))return masks.get(photo);
 const pending=new Promise((resolve,reject)=>{
  const worker=new Worker('/female-lab-original-hair-worker.js?v=1');
  const timer=setTimeout(()=>finish(null),45000);
  function finish(mask){
   clearTimeout(timer);
   worker.terminate();
   if(mask?.size)resolve(mask);
   else reject(Error('แยกขอบทรงผมเดิมไม่สำเร็จ กรุณาลองใหม่'));
  }
  worker.onmessage=({data})=>finish(data);
  worker.onerror=worker.onmessageerror=()=>finish(null);
  worker.postMessage(photo);
 });
 masks.set(photo,pending);
 pending.catch(()=>masks.delete(photo));
 return pending;
}
