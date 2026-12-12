// Keep the same pinned browser model and WASM runtime as the studio.
const root='/assets/vision/mediapipe-1.0.1';

self.onmessage=async ({data:photo})=>{
 let bitmap,segmenter;
 try{
  const {FilesetResolver,ImageSegmenter}=await import(root+'/vision_bundle.mjs');
  const vision=await FilesetResolver.forVisionTasks(root+'/wasm');
  segmenter=await ImageSegmenter.createFromOptions(vision,{
   baseOptions:{modelAssetPath:root+'/selfie_multiclass_256x256.tflite'},
   runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true
  });
  bitmap=await createImageBitmap(photo);
  const scale=Math.min(1,768/Math.max(bitmap.width,bitmap.height));
  const canvas=new OffscreenCanvas(Math.round(bitmap.width*scale),Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  let mask;
  segmenter.segment(canvas,({confidenceMasks})=>{
   const hair=confidenceMasks[1],face=confidenceMasks[3];
   mask=new OffscreenCanvas(hair.width,hair.height);
   const ctx=mask.getContext('2d');
   const pixels=ctx.createImageData(hair.width,hair.height);
   const hairPixels=hair.getAsFloat32Array(),facePixels=face.getAsFloat32Array();
   pixels.data.fill(255);
   // Preserve the source forehead across the hairline, where the two classes meet.
   for(let i=0;i<hairPixels.length;i++){
    const alpha=Math.max(0,Math.min(1,(hairPixels[i]+facePixels[i]-.28)/.38));
    pixels.data[i*4+3]=Math.round(alpha*255);
   }
   ctx.putImageData(pixels,0,0);
  });
  self.postMessage(await mask.convertToBlob({type:'image/png'}));
 }catch{
  self.postMessage(null);
 }finally{
  bitmap?.close();
  segmenter?.close();
 }
};
