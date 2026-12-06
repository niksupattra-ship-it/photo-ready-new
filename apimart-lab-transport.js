import sharp from 'sharp';
import {setTimeout as delay} from 'node:timers/promises';
export const APIMART_URL='https://api.apimart.ai/v1';
export function apimartPayload({model,prompt,png,size}){
 if(!['seedream-5-5','seedream-5-0-flash'].includes(model)||!['1344x1792','1728x2304'].includes(size)||!Buffer.isBuffer(png)||!prompt)throw Error('Invalid lab payload');
 return {model,prompt,image_urls:['data:image/png;base64,'+png.toString('base64')],size,output_format:'png',watermark:false,n:1};
}
function taskBody(body){return Array.isArray(body?.data)?body.data[0]:body?.data||body;}
async function json(response){
 if(!response.ok)throw Error('APIMart HTTP '+response.status);
 const body=await response.json();
 if(body.code!==undefined&&Number(body.code)!==200&&Number(body.code)!==0)throw Error('APIMart code '+String(body.code).replace(/[^0-9]/g,'').slice(0,6));
 return body;
}
export async function requestApimart({key,payload,fetchImpl=fetch,timeoutMs=240000,pollMs=2000}){
 const signal=AbortSignal.timeout(timeoutMs),headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
 const submit=taskBody(await json(await fetchImpl(APIMART_URL+'/images/generations',{method:'POST',headers,body:JSON.stringify(payload),signal,redirect:'error'})));
 const id=submit?.task_id;
 if(typeof id!=='string'||! /^[a-zA-Z0-9_-]{1,150}$/.test(id))throw Error('APIMart did not return task ID');
 while(!signal.aborted){
  await delay(pollMs,undefined,{signal});
  const task=taskBody(await json(await fetchImpl(APIMART_URL+'/tasks/'+encodeURIComponent(id),{headers,signal,redirect:'error'})));
  const status=String(task?.status||'').toLowerCase();
  if(['failed','failure','cancelled','canceled','error'].includes(status))throw Error('APIMart task failed: '+id);
  if(!['success','completed','succeeded'].includes(status))continue;
  const img=task?.result?.images?.[0];const raw=typeof img==='string'?img:Array.isArray(img?.url)?img.url[0]:img?.url||img?.image_url;
  if(typeof raw!=='string')throw Error('APIMart returned no image');
  const url=new URL(raw);
  if(url.protocol!=='https:'||url.username||url.password||url.port||!url.hostname.includes('.')||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url.hostname)||/\.(internal|local)$/.test(url.hostname))throw Error('Invalid image URL');
  const result=await fetchImpl(url,{signal,redirect:'error'});if(!result.ok)throw Error('Image download HTTP '+result.status);
  const max=32*1024*1024;if(Number(result.headers.get('content-length'))>max)throw Error('Image too large');
  const chunks=[];let total=0;for await(const chunk of result.body){total+=chunk.length;if(total>max)throw Error('Image too large');chunks.push(Buffer.from(chunk));}
  const png=await sharp(Buffer.concat(chunks),{limitInputPixels:16777216}).png().toBuffer();
  return png;
 }
 throw Error('APIMart task timeout');
}
