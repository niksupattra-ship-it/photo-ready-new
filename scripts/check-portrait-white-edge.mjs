import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import sharp from 'sharp';
import {createBundledModnetSession} from '../modnet-model.js';
import {refineBackgroundAlpha} from '../background-edge-refine.js';
import {cleanWhiteMatteEdgesRgba,BACKGROUND_EDGE_VERSION} from '../portrait-white-edge.js';
const root=fileURLToPath(new URL('..',import.meta.url)),dest=process.env.EDGE_EVIDENCE_DIR||'/tmp/idprom-white-edge-evidence';
const server=await readFile(root+'server.js','utf8'),start=server.indexOf('async function modnetRemoveBackground('),end=server.indexOf('\n// Isolated Seedream sandbox',start);assert(start>=0&&end>start);
const oldFetch=globalThis.fetch;globalThis.fetch=async()=>{throw Error('Network forbidden in matting check')};let session;const cases=[];
try{
 session=await createBundledModnetSession(root);await mkdir(dest,{recursive:true});
 for(const [name,path]of [['portrait','public/assets/face-finish/natural.webp'],['hair','public/assets/seedream-hairstyles/references/80.png']]){
  const original=await sharp(root+path).flatten({background:'#fff'}).removeAlpha().png().toBuffer();let before,report;
  const run=Function('getModnetSession','refineBackgroundAlpha','cleanWhiteMatteEdgesRgba',server.slice(start,end)+'\nreturn modnetRemoveBackground')(async()=>session,refineBackgroundAlpha,(pixels,w,h)=>{before={data:Buffer.from(pixels),width:w,height:h};const began=performance.now();report=cleanWhiteMatteEdgesRgba(pixels,w,h);report.elapsedMs=Math.round(performance.now()-began);return report});
  const png=await run(original,{refine:false}),out=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true}),native=await sharp(original).removeAlpha().raw().toBuffer();
  assert.equal(out.info.width,before.width);assert.equal(out.info.height,before.height);let protectedPixels=0;
  for(let i=0;i<before.width*before.height;i++)if(before.data[i*4+3]===255){assert.deepEqual(out.data.subarray(i*4,i*4+3),native.subarray(i*3,i*3+3));assert.equal(out.data[i*4+3],255);protectedPixels++}
  const pre=await sharp(before.data,{raw:{width:before.width,height:before.height,channels:4}}).png().toBuffer();
  const pictures=[];
  for(const background of ['#2581e7','#151515','#fff'])for(const image of [pre,png])pictures.push(await sharp(await sharp({create:{width:before.width,height:before.height,channels:4,background}}).composite([{input:image}]).png().toBuffer()).resize({width:360}).png().toBuffer());
  const cell=await sharp(pictures[0]).metadata(),grid=await sharp({create:{width:cell.width*2,height:cell.height*3,channels:4,background:'#fff'}}).composite(pictures.map((input,i)=>({input,left:(i%2)*cell.width,top:Math.floor(i/2)*cell.height}))).png().toBuffer();
  await writeFile(dest+'/'+name+'-before-left-after-right.png',grid);await writeFile(dest+'/'+name+'-clean.png',png);await writeFile(dest+'/'+name+'-before.png',pre);
  cases.push({name,width:before.width,height:before.height,correctedEdgePixels:report.changedPixels,cleanupMs:report.elapsedMs,exactOpaquePixels:protectedPixels});
 }
 assert(cases.some(c=>c.correctedEdgePixels>0),'white-matte fixture must exercise the cleanup');
 // Coarse mattes can be 254 throughout the person. This must stay linear and
 // return the input without allocating a second full-resolution pixel array.
 const w=1536,h=2048,soft=Buffer.alloc(w*h*4,180);for(let i=3;i<soft.length;i+=4)soft[i]=254;
 const began=performance.now(),untouched=cleanWhiteMatteEdgesRgba(soft,w,h),elapsed=Math.round(performance.now()-began);assert.equal(untouched.pixels,soft);assert.equal(untouched.changedPixels,0);
 console.log(JSON.stringify({version:BACKGROUND_EDGE_VERSION,cases,softInterior2K:{elapsedMs:elapsed,extraPixelBuffer:false},evidence:dest,scope:'real bundled MODNet/WASM and actual production packing; offline repository images only, no AI provider/payment/account calls'}));
}finally{globalThis.fetch=oldFetch;await session?.release?.()}
