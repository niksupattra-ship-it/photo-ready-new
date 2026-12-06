import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {apimartPayload,requestApimart} from '../apimart-lab-transport.js';
test('APIMart retains exact prompt and one reference, submits once then polls',async()=>{
 const png=await sharp({create:{width:8,height:8,channels:3,background:'white'}}).png().toBuffer(),prompt='original\n prompt',payload=apimartPayload({model:'seedream-5-5',prompt,png,size:'1728x2304'});
 assert.equal(payload.prompt,prompt);assert.equal(payload.image_urls.length,1);assert.equal(payload.image_urls[0],'data:image/png;base64,'+png.toString('base64'));assert.equal(payload.watermark,false);
 let calls=0;const result=await requestApimart({key:'test',payload,pollMs:1,fetchImpl:async(url,options)=>{calls++;if(calls===1){assert.equal(options.method,'POST');assert.deepEqual(JSON.parse(options.body),payload);return Response.json({code:200,data:[{task_id:'task_1'}]});}if(calls===2)return Response.json({code:200,data:{status:'completed',result:{images:[{url:['https://example.com/result.png']}]}}});assert.equal(options.headers,undefined);return new Response(png);}});
 assert.equal(calls,3);assert.equal((await sharp(result).metadata()).format,'png');
});
