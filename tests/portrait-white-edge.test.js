import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {cleanWhiteMatteEdgesRgba as clean,BACKGROUND_EDGE_VERSION} from '../portrait-white-edge.js';
import {preserveExactFemalePixels} from '../female-exact-matting.js';

function fixture(){
 const width=128,height=192,pixels=Buffer.alloc(width*height*4),truth=Buffer.alloc(pixels.length),source=Buffer.alloc(width*height*3);
 const coverage=x=>x>=40&&x<=87?1:x===39||x===88?.7:x===38||x===89?.35:x===37||x===90?.1:0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,a=coverage(x),f=y<64?[28,23,19]:y<128?[192,128,103]:[245,245,244];
  for(let c=0;c<3;c++){pixels[i+c]=Math.round(a*f[c]+(1-a)*255);truth[i+c]=f[c];source[(y*width+x)*3+c]=pixels[i+c]}
  pixels[i+3]=a===0?0:a===1?255:Math.round((a+.12)*255);truth[i+3]=Math.round(a*255);
 }
 return {width,height,pixels,truth,source};
}
const composite=(p,i,b)=>[0,1,2].map(c=>p[i+c]*p[i+3]/255+b[c]*(1-p[i+3]/255));
function error(p,truth,w,y,background){let n=0;for(const x of [37,38,39,88,89,90]){const i=(y*w+x)*4,a=composite(p,i,background),b=composite(truth,i,background);n+=a.reduce((s,v,c)=>s+Math.abs(v-b[c]),0)}return n}

test('white-contaminated hair and skin boundaries recover true foreground colour/coverage on light, blue and dark backgrounds',()=>{
 const f=fixture(),before=Buffer.from(f.pixels),out=clean(f.pixels,f.width,f.height);assert(out.changedPixels>0);assert.deepEqual(f.pixels,before,'input is immutable');
 for(const y of [32,96])for(const background of [[255,255,255],[34,112,220],[16,16,16]])assert(error(out.pixels,f.truth,f.width,y,background)<error(f.pixels,f.truth,f.width,y,background)*.06);
 for(let i=0;i<f.pixels.length;i+=4)if(f.pixels[i+3]===255||f.pixels[i+3]===0)assert.deepEqual(Array.from(out.pixels.slice(i,i+4)),Array.from(f.pixels.slice(i,i+4)));
 for(let y=140;y<180;y++)assert.deepEqual(Array.from(out.pixels.slice(y*f.width*4,(y+1)*f.width*4)),Array.from(f.pixels.slice(y*f.width*4,(y+1)*f.width*4)),'white uniform must not be treated as fringe');
});
test('native straight-alpha edges, detached wisps and translucent white hair are not hardened or eroded',()=>{
 const f=fixture();for(let i=0;i<f.pixels.length;i+=4)if(f.pixels[i+3]>0&&f.pixels[i+3]<255)for(let c=0;c<3;c++)f.pixels[i+c]=f.truth[i+c];
 assert.deepEqual(clean(f.pixels,f.width,f.height).pixels,f.pixels);
 const width=40,height=40,p=Buffer.alloc(width*height*4,255);for(let i=3;i<p.length;i+=4)p[i]=0;
 for(let y=3;y<37;y++)for(const [x,a]of [[10,100],[11,90],[20,80]]){const i=(y*width+x)*4;p[i]=p[i+1]=p[i+2]=x===20?250:40;p[i+3]=a}
 assert.deepEqual(clean(p,width,height).pixels,p);
});
test('ambiguous/multicolour or non-white background edges retain their pixels',()=>{
 const f=fixture();for(let i=0;i<f.pixels.length;i+=4)if(f.pixels[i+3]===0){f.pixels[i]=35;f.pixels[i+1]=90;f.pixels[i+2]=180}
 assert.deepEqual(clean(f.pixels,f.width,f.height).pixels,f.pixels);
 assert.throws(()=>clean(f.pixels,999999,192),/Invalid/);assert.throws(()=>clean([],1,1),/Invalid/);
});
test('restoring original RGB after matting also retains the edge fix, with exact native face/outfit interiors and no resizing',async()=>{
 const f=fixture(),original=await sharp(f.source,{raw:{width:f.width,height:f.height,channels:3}}).png().toBuffer();
 const repaired=clean(f.pixels,f.width,f.height).pixels;
 const matte=await sharp(repaired,{raw:{width:f.width,height:f.height,channels:4}}).png().toBuffer(),result=await preserveExactFemalePixels(original,matte),out=await sharp(result.png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(out.info.width,f.width);assert.equal(out.info.height,f.height);assert.deepEqual(result.alpha,{min:0,max:255});assert.deepEqual(out.data,Buffer.from(repaired),'restoring original pixels must not undo or double-apply the edge correction');
 for(const y of [32,96])assert(error(out.data,f.truth,f.width,y,[34,112,220])<error(f.pixels,f.truth,f.width,y,[34,112,220])*.06);
 for(let i=0;i<f.width*f.height;i++)if(f.pixels[i*4+3]===255)assert.deepEqual(out.data.subarray(i*4,i*4+3),f.source.subarray(i*3,i*3+3));
});
test('actual MODNet packing path uses the same native edge cleanup even when guided-alpha refinement is disabled',async()=>{
 const source=await readFile(new URL('../server.js',import.meta.url),'utf8'),a=source.indexOf('async function modnetRemoveBackground('),b=source.indexOf('\n// Isolated Seedream sandbox',a);
 assert(a>=0&&b>a);const f=fixture(),matte=Float32Array.from({length:f.width*f.height},(_,i)=>f.pixels[i*4+3]/255);
 const session={inputNames:['input'],outputNames:['output'],async run(){return {output:{data:matte,dims:[1,1,f.height,f.width]}}}};
 const run=Function('getModnetSession','refineBackgroundAlpha','cleanWhiteMatteEdgesRgba',source.slice(a,b)+'\nreturn modnetRemoveBackground')(async()=>session,()=>{throw Error('guided refinement should be disabled')},clean);
 const original=await sharp(f.source,{raw:{width:f.width,height:f.height,channels:3}}).png().toBuffer(),out=await sharp(await run(original,{refine:false})).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(out.info.width,f.width);assert.equal(out.info.height,f.height);
 assert(error(out.data,f.truth,f.width,32,[34,112,220])<error(f.pixels,f.truth,f.width,32,[34,112,220])*.06);
 for(let i=0;i<f.width*f.height;i++)if(f.pixels[i*4+3]===255)assert.deepEqual(out.data.subarray(i*4,i*4+3),f.source.subarray(i*3,i*3+3));
 assert(source.includes('X-Background-Edge'));assert.equal(BACKGROUND_EDGE_VERSION,'native-white-defringe-v1');
});
