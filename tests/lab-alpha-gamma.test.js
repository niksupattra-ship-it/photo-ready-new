import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {labGammaMatte} from '../female-production-lab.js';
test('lab gamma 2 changes only fractional alpha',async()=>{
 const original=Buffer.from([10,20,30,0,40,50,60,64,70,80,90,128,100,110,120,192,130,140,150,255]);
 const png=await sharp(original,{raw:{width:5,height:1,channels:4}}).png().toBuffer();
 const result=await labGammaMatte(png,async()=>png);
 const pixels=await sharp(result).raw().toBuffer();
 assert.deepEqual([...pixels],[10,20,30,0,40,50,60,16,70,80,90,64,100,110,120,145,130,140,150,255]);
});
