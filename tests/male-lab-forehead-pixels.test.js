import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanForeheadPixels,BROW_IDS} from '../male-lab-forehead-pixels.js';
test('only connected upper hair changes; brows, detached marks and alpha preserved',()=>{
 const w=100,h=120,data=new Uint8Array(w*h*4),brows=BROW_IDS.map((_,i)=>({x:i<10?30:70,y:45}));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;data.set([166,122,98,255],i);if((y<18&&x>=35&&x<=65)||(y>=44&&y<=48&&x>=22&&x<=78)||(y===30&&x===48))data.set([32,25,22,255],i);}
 const result=cleanForeheadPixels(data,w,h,brows);assert.ok(result.changed>0);assert.ok(result.data[(8*w+50)*4]>120);
 for(let i=0;i<data.length;i+=4){const y=Math.floor(i/4/w),x=i/4%w;assert.equal(result.data[i+3],data[i+3]);if(!(y<18&&x>=35&&x<=65))assert.deepEqual([...result.data.slice(i,i+4)],[...data.slice(i,i+4)]);}
 assert.equal(cleanForeheadPixels(data,w,h,[]).changed,0);
});

test('faint detached original fringe is filled while brows and lower isolated marks are untouched',()=>{
 const w=120,h=140,data=new Uint8Array(w*h*4),brows=BROW_IDS.map((_,i)=>({x:i<10?32:88,y:49}));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;data.set([190,139,103,255],i);
  if(y>=6&&y<=21&&x>=45&&x<=47||y>=9&&y<=19&&x>=53&&x<=55)data.set([168,119,87,255],i);
  if(y>=47&&y<=51&&x>=25&&x<=95||y===36&&x===60)data.set([48,32,26,255],i);
 }
 const result=cleanForeheadPixels(data,w,h,brows);assert.ok(result.changed>0);
 assert.ok(result.data[(13*w+46)*4]>=185);
 assert.ok(result.data[(14*w+54)*4]>=185);
 for(let i=0;i<data.length;i+=4){
  const x=i/4%w,y=Math.floor(i/4/w);
  if(!(y>=6&&y<=21&&x>=45&&x<=47||y>=9&&y<=19&&x>=53&&x<=55))assert.deepEqual([...result.data.slice(i,i+4)],[...data.slice(i,i+4)]);
  assert.equal(result.data[i+3],data[i+3]);
 }
});

test('warm saturated skin with red-blue difference over 100 is a valid reference; short forehead remains protected',()=>{
 const w=100,h=130,data=new Uint8Array(w*h*4),brows=BROW_IDS.map((_,i)=>({x:i<10?30:70,y:19}));
 const skin=[249,164,107,255],hair=[193,116,72,255];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;data.set(skin,i);
  if(y>=1&&y<=7&&x>=36&&x<=43)data.set(hair,i);
  if(y>=18&&y<=21&&x>=25&&x<=75)data.set([80,53,39,255],i);
 }
 const result=cleanForeheadPixels(data,w,h,brows);
 assert.ok(result.changed>0);
 assert.ok(result.data[(4*w+39)*4]>=240);
 for(let y=17;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;assert.deepEqual([...result.data.slice(i,i+4)],[...data.slice(i,i+4)]);}
});
test('uniform warm skin needs no repair',()=>{
 const w=100,h=120,data=new Uint8Array(w*h*4),brows=BROW_IDS.map((_,i)=>({x:i<10?30:70,y:45}));
 for(let i=0;i<data.length;i+=4)data.set([249,164,107,255],i);
 assert.equal(cleanForeheadPixels(data,w,h,brows).changed,0);
});
