import assert from 'node:assert/strict';
import {requestRunwayFemaleImage} from '../../runway-female-lab-transport.js';

export function runwayImageFixture(images){
 const api='https://api.dev.runwayml.com/v1';
 const cdn='https://fixture.cloudfront.net';
 const requests=[];
 const fetchImpl=async(input,options)=>{
  const url=new URL(input);
  if(url.href===api+'/text_to_image'){
   assert.equal(options.method,'POST');
   assert.equal(options.headers['X-Runway-Version'],'2024-11-06');
   assert.ok(requests.length<images.length,'Unexpected additional image generation');
   requests.push(JSON.parse(options.body));
   return Response.json({id:'fixture-'+requests.length});
  }
  const task=url.href.match(/^https:\/\/api\.dev\.runwayml\.com\/v1\/tasks\/(fixture-\d+)$/);
  if(task){
   assert.equal(options.method,'GET');
   assert.ok(images[Number(task[1].split('-')[1])-1]);
   return Response.json({status:'SUCCEEDED',output:[`${cdn}/${task[1]}.png`]});
  }
  const image=url.pathname.match(/^\/fixture-(\d+)\.png$/);
  if(url.origin===cdn&&image){
   assert.equal(options.headers,undefined);
   const png=images[Number(image[1])-1];
   assert.ok(png);
   return new Response(options.method==='HEAD'?null:png,{
    headers:{'Content-Type':'image/png','Content-Length':String(png.length)}
   });
  }
  assert.fail('Unexpected Runway fixture request to '+url.origin+url.pathname);
 };
 const runwayGenerate=options=>requestRunwayFemaleImage({...options,fetchImpl,pollMs:1});
 return {requests,runwayGenerate};
}
