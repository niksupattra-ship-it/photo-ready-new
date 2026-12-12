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

// The mask travels with both multipart submissions and saved-source retries.
export async function encodeOriginalHairMask(photo,maxBytes){
 let mask=await measureOriginalLabHair(photo);
 if(mask.size>maxBytes){
  const bitmap=await createImageBitmap(mask);
  try{
   const canvas=new OffscreenCanvas(128,128);
   const ctx=canvas.getContext('2d');
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   mask=await canvas.convertToBlob({type:'image/png'});
  }finally{bitmap.close();}
 }
 if(mask.size>maxBytes)throw Error('เตรียมขอบทรงผมเดิมไม่สำเร็จ กรุณาลองใหม่');
 const bytes=new Uint8Array(await mask.arrayBuffer());
 return btoa(String.fromCharCode(...bytes));
}
