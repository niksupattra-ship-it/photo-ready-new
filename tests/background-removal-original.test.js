import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {preserveExactFemalePixels} from '../female-exact-matting.js';

function fixture(){
 const width=64,height=96,rgb=Buffer.alloc(width*height*3),alpha=Uint8Array.from({length:width*height},(_,i)=>[0,64,70,128,192,220,255][i%7]);
 for(let i=0;i<width*height;i++){rgb[i*3]=i%251;rgb[i*3+1]=(i*3)%251;rgb[i*3+2]=(i*7)%251}
 return {width,height,rgb,alpha};
}
test('production MODNet packing applies gamma 2 once and changes alpha only, preserving every original RGB sample including translucent edges',async()=>{
 const f=fixture(),source=await readFile(new URL('../server.js',import.meta.url),'utf8'),a=source.indexOf('async function modnetRemoveBackground('),b=source.indexOf('\n// Isolated Seedream sandbox',a);assert(a>=0&&b>a);
 const session={inputNames:['input'],outputNames:['output'],async run(){return {output:{data:Float32Array.from(f.alpha,n=>n/255),dims:[1,1,f.height,f.width]}}}};
 const run=Function('getModnetSession','refineBackgroundAlpha',source.slice(a,b)+'\nreturn modnetRemoveBackground')(async()=>session,()=>{throw Error('production keeps the original refine:false setting')});
 const original=await sharp(f.rgb,{raw:{width:f.width,height:f.height,channels:3}}).png().toBuffer(),out=await sharp(await run(original,{refine:false})).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(out.info.width,f.width);assert.equal(out.info.height,f.height);
 for(let i=0;i<f.width*f.height;i++){assert.deepEqual(out.data.subarray(i*4,i*4+3),f.rgb.subarray(i*3,i*3+3));assert.equal(out.data[i*4+3],Math.round(255*(f.alpha[i]/255)**2))}
});
test('female production/lab restoration uses only the supplied matte alpha, never its RGB or an additional edge correction',async()=>{
 const f=fixture(),rgba=Buffer.alloc(f.width*f.height*4);
 for(let i=0;i<f.width*f.height;i++){rgba[i*4]=255;rgba[i*4+1]=255;rgba[i*4+2]=255;rgba[i*4+3]=f.alpha[i]}
 const original=await sharp(f.rgb,{raw:{width:f.width,height:f.height,channels:3}}).png().toBuffer(),matte=await sharp(rgba,{raw:{width:f.width,height:f.height,channels:4}}).png().toBuffer();
 const result=await preserveExactFemalePixels(original,matte),out=await sharp(result.png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(out.info.width,f.width);assert.equal(out.info.height,f.height);assert.deepEqual(result.alpha,{min:0,max:255});
 for(let i=0;i<f.width*f.height;i++){assert.deepEqual(out.data.subarray(i*4,i*4+3),f.rgb.subarray(i*3,i*3+3));assert.equal(out.data[i*4+3],f.alpha[i])}
});

test('the navy white collar repair restores only original fabric opacity and never closes background gaps',async()=>{
 const {restoreNavyWhiteCollarAlpha}=await import('../navy-white-collar-alpha.js');
 const width=200,height=260,rgba=Buffer.alloc(width*height*4);
 const pixel=(x,y)=>rgba.subarray((y*width+x)*4,(y*width+x)*4+4);
 const fill=(x0,y0,x1,y1,color)=>{
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)pixel(x,y).set(color);
 };
 const white=[215,221,229,255],navy=[31,33,55,255];
 fill(0,130,width,height,navy);
 fill(120,120,164,160,white);
 fill(60,135,82,150,white);
 const hole=new Set();
 for(let y=140;y<160;y++)for(let x=126;x<126+(y-139);x++){
  hole.add(y*width+x);pixel(x,y)[3]=y%2?35:160;
 }
 pixel(70,142)[3]=20; // The opposite collar.
 fill(166,130,174,156,[220,220,220,22]); // Connected to the outer background.
 fill(151,142,157,148,[60,166,212,22]); // Blue RGB, not white fabric.
 const foreground=await sharp(rgba,{raw:{width,height,channels:4}}).png().toBuffer();
 const target='/assets/job-uniforms/female-job-navy-white-collar.png';
 assert.equal(await restoreNavyWhiteCollarAlpha(foreground,'/assets/job-uniforms/female-job-navy-notch-white-shirt.png'),foreground);
 const result=await restoreNavyWhiteCollarAlpha(foreground,target);
 const out=await sharp(result).ensureAlpha().raw().toBuffer();
 const expected=Buffer.from(rgba);
 for(const point of hole)expected[point*4+3]=255;
 assert.deepEqual(out,expected);
 assert.equal(await restoreNavyWhiteCollarAlpha(result,target),result);
});
