import test from 'node:test';
import assert from 'node:assert/strict';
import {portraitProviderForUsage,privateApimartPayload,requestPrivateApimartPortrait} from '../private-apimart-provider.js';
import {seedreamReviewPayload} from '../seedream-review-transport.js';
import {FEMALE_LAB_PROCESS_VERSION,FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {FEMALE_PORTRAIT_MODEL,NATIVE_PORTRAIT_OUTPUT_SIZE} from '../seedream-pro-payload.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from '../female-lab-flash-prompt.js';
const valid='private_full_'+'a'.repeat(36);
test('all portrait reservations use Runway only, even with old provider flags or missing key',()=>{
 const runway=()=>{},legacy=()=>{};
 for(const id of ['', 'trial_abc','private_full_fake','paid_abc',undefined,valid]){
  for(const env of [{RUNWAYML_API_SECRET:'runway',APIMART_API_KEY:'old',ARK_API_KEY:'old',IDPROM_SEEDREAM_PROVIDER:'byteplus',IDPROM_COMPOSITE_RUNWAY:'0'},{APIMART_API_KEY:'old',ARK_API_KEY:'old'}]){
   const chosen=portraitProviderForUsage(id,{env,runway,byteplus:legacy,apimart:legacy});
   assert.equal(chosen.requestPortrait,runway);assert.equal(chosen.key,env.RUNWAYML_API_SECRET);assert.equal(chosen.keyName,'RUNWAYML_API_SECRET');
  }
 }
});
test('APIMart female and male use 1.5K base and 2K Flash with unchanged prompts and references',async()=>{
 const {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT}=await import('../male-lab-contract.js');
 const guide=Buffer.from('fixture-guide'),basePng=Buffer.from('fixture-base'),finished=Buffer.from('fixture-finish');
 for(const gender of ['female','male']){
  const female=gender==='female',prompt=female?FEMALE_PORTRAIT_PROMPT:MALE_LAB_PROMPT;
  const base={model:FEMALE_PORTRAIT_MODEL,prompt,image:['data:image/png;base64,'+guide.toString('base64')],size:female?NATIVE_PORTRAIT_OUTPUT_SIZE:'1344x1792',output_format:'png',response_format:'b64_json',watermark:false};
  const first={key:'apimart',prompt,...(female?{femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION,preparedFemalePayload:base}:{preparedMalePayload:base})};
  const calls=[];
  const generate=async({key,payload})=>{assert.equal(key,'apimart');calls.push(payload);return payload.model==='seedream-5-5'?basePng:finished};
  const result=await requestPrivateApimartPortrait(first,{generate});
  const second={key:'apimart',portrait:result.png,prompt:female?PRODUCTION_LAB_FLASH_PROMPT:MALE_LAB_FLASH_PROMPT,outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE,singleAttempt:true,...(female?{femaleFinishingVersion:FEMALE_LAB_PROCESS_VERSION}:{})};
  const final=await requestPrivateApimartPortrait(second,{generate});
  assert.deepEqual(calls.map(p=>p.model),['seedream-5-5','seedream-5-0-flash']);
  assert.deepEqual(calls.map(p=>p.size),['1344x1792','1728x2304']);
  for(const [i,opts] of [first,second].entries()){
   const original=seedreamReviewPayload(opts);
   assert.equal(calls[i].prompt,original.prompt);
   assert.deepEqual(calls[i].image_urls,Array.isArray(original.image)?original.image:[original.image]);
   assert.equal(calls[i].n,1);assert.equal(calls[i].watermark,false);assert.equal(calls[i].output_format,'png');
  }
  assert.deepEqual(calls[1].image_urls,['data:image/png;base64,'+basePng.toString('base64')]);
  assert.equal(base.size,female?NATIVE_PORTRAIT_OUTPUT_SIZE:'1344x1792');
  assert.deepEqual(final.png,finished);
 }
 const legacy={portrait:guide,prompt:'legacy',outputSize:'2K'};
 assert.equal(privateApimartPayload(legacy).size,'2K');
});

test('shared Runway adapter sends precisely one reference per stage, using the lab prompts',async()=>{
 const {requestRunwayCompositePortrait}=await import('../runway-composite-provider.js');
 const {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_MALE_FLASH_PROMPT}=await import('../runway-portrait-prompts.js');
 const {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT}=await import('../male-lab-contract.js');
 const guide=Buffer.from('fixture-guide'),base=Buffer.from('fixture-base'),finished=Buffer.from('fixture-finish');
 for(const gender of ['female','male']){
  const prompt=gender==='female'?FEMALE_PORTRAIT_PROMPT:MALE_LAB_PROMPT;
  const payload={model:FEMALE_PORTRAIT_MODEL,prompt,image:['data:image/png;base64,'+guide.toString('base64')],size:gender==='female'?NATIVE_PORTRAIT_OUTPUT_SIZE:'1344x1792',output_format:'png',response_format:'b64_json',watermark:false};
  const calls=[],generate=async args=>{calls.push(args);return args.stage==='base'?base:finished};
  const first=await requestRunwayCompositePortrait({key:'inert',prompt,...(gender==='female'?{preparedFemalePayload:payload,femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION}:{preparedMalePayload:payload})},{generate});
  const next=await requestRunwayCompositePortrait({key:'inert',portrait:first.png,prompt:gender==='female'?PRODUCTION_LAB_FLASH_PROMPT:MALE_LAB_FLASH_PROMPT,outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE,singleAttempt:true,...(gender==='female'?{femaleFinishingVersion:FEMALE_LAB_PROCESS_VERSION}:{})},{generate});
  assert.deepEqual(calls.map(x=>x.stage),['base','flash']);assert.deepEqual(calls[0].png,guide);assert.equal(calls[1].png,base);assert.equal(calls[0].prompt,prompt);
  assert.equal(calls[1].prompt,gender==='female'?RUNWAY_FEMALE_FLASH_PROMPT:RUNWAY_MALE_FLASH_PROMPT);assert(calls[1].prompt.length<=4000);assert.deepEqual(next.png,finished);
 }
 const calls=[];
 const generic=await requestRunwayCompositePortrait({key:'inert',portrait:guide,prompt:'legacy multi-reference',hair:base},{generate:async args=>{calls.push(args);return finished}});
 assert.equal(calls.length,1);assert.equal(calls[0].stage,'flash');assert.deepEqual(calls[0].images,[guide,base]);assert.deepEqual(generic.png,finished);
});


test('Runway reuses exact native 5.5 URL and returns original PNG bytes without recompression',async()=>{
 const sharp=(await import('sharp')).default;
 const {isValidatedRunwayPng,requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp({create:{width:64,height:80,channels:3,background:'#abcdef'}}).png().toBuffer();
 const url='https://example.cloudfront.net/base.png',flashUrl='https://example.cloudfront.net/flash.png';
 const payloads=[];
 const fetchImpl=async(input,options={})=>{
  const u=String(input);
  if(u.endsWith('/text_to_image')){payloads.push(JSON.parse(options.body));return Response.json({id:'task-'+payloads.length})}
  if(u.endsWith('/tasks/task-1'))return Response.json({status:'SUCCEEDED',output:[url]});
  if(u.endsWith('/tasks/task-2'))return Response.json({status:'SUCCEEDED',output:[flashUrl]});
  if(u===url||u===flashUrl){assert.equal(options.headers,undefined);return new Response(options.method==='HEAD'?null:png,{headers:{'Content-Type':'image/png','Content-Length':String(png.length)}})}
  throw Error('Unexpected request '+u);
 };
 const base=await requestRunwayFemaleImage({key:'inert',prompt:'base',png,stage:'base',fetchImpl,pollMs:1});
 const result=await requestRunwayFemaleImage({key:'inert',prompt:'flash',png:base,stage:'flash',fetchImpl,pollMs:1});
 assert.deepEqual(base,png);assert.deepEqual(result,png);
 assert.equal(isValidatedRunwayPng(result),true);
 assert.equal(isValidatedRunwayPng(Buffer.from(result)),false);
 assert.equal(payloads[0].referenceImages[0].uri,'data:image/png;base64,'+png.toString('base64'));
 assert.equal(payloads[1].referenceImages[0].uri,url);
 assert.equal(payloads[0].ratio,'1344:1792');assert.equal(payloads[1].ratio,'1728:2304');
});
test('Runway recovers status and result downloads using the same accepted task',async()=>{
 const sharp=(await import('sharp')).default;
 const {setTimeout:wait}=await import('node:timers/promises');
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp({create:{width:12,height:16,channels:3,background:'#abcdef'}}).png().toBuffer();
 const url='https://example.cloudfront.net/resumed-result.png';
 let submissions=0,reads=0,downloads=0;
 const fetchImpl=async(input,options)=>{
  if(input.endsWith('/text_to_image')){
   submissions++;
   return Response.json({id:'same-task'});
  }
  if(input.endsWith('/tasks/same-task')){
   reads++;
   if(reads===1)await wait(2000,undefined,{signal:options.signal});
   if(reads===2)throw new TypeError('fetch failed');
   if(reads<=5)return new Response(null,{status:503,headers:{'Retry-After':'0'}});
   return Response.json({status:'SUCCEEDED',output:[url]});
  }
  if(input===url){
   assert.equal(options.headers,undefined);
   downloads++;
   if(downloads===1)return new Response(null,{status:503});
   if(downloads===2)throw new TypeError('download disconnected');
   return new Response(png);
  }
  assert.fail('Unexpected Runway request');
 };
 const result=await requestRunwayFemaleImage({key:'inert',prompt:'base',png,stage:'base',fetchImpl,timeoutMs:5000,pollMs:1,taskReadTimeoutMs:100});
 assert.deepEqual(result,png);
 assert.equal(submissions,1);
 assert.equal(reads,6);
 assert.equal(downloads,3);
});
test('Runway uploads original oversized PNG without JPEG conversion and without repeating generation',async()=>{
 const sharp=(await import('sharp')).default;
 const {randomBytes}=await import('node:crypto');
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp(randomBytes(1200*1200*3),{raw:{width:1200,height:1200,channels:3}}).png().toBuffer();
 assert(png.length>3750000);
 const small=await sharp({create:{width:64,height:80,channels:3,background:'#abcdef'}}).png().toBuffer();
 let uploads=0,posts=0,submits=0;
 const fetchImpl=async(input,options={})=>{
  const u=String(input);
  if(u.endsWith('/uploads')){uploads++;assert.deepEqual(JSON.parse(options.body),{filename:'portrait.png',type:'ephemeral'});return Response.json({uploadUrl:'https://upload.example.com/'+uploads,fields:{key:'signed-key'},runwayUri:'runway://asset-'+uploads})}
  if(u.startsWith('https://upload.example.com/')){posts++;assert.equal(options.headers,undefined);assert.equal(options.body.get('key'),'signed-key');assert.deepEqual(Buffer.from(await options.body.get('file').arrayBuffer()),png);return new Response(null,{status:posts===1?503:204})}
  if(u.endsWith('/text_to_image')){submits++;assert.equal(JSON.parse(options.body).referenceImages[0].uri,'runway://asset-2');return Response.json({id:'task'})}
  if(u.endsWith('/tasks/task'))return Response.json({status:'SUCCEEDED',output:['https://example.cloudfront.net/result.png']});
  if(u==='https://example.cloudfront.net/result.png')return new Response(small);
  throw Error('Unexpected request '+u);
 };
 assert.deepEqual(await requestRunwayFemaleImage({key:'inert',prompt:'flash',png,stage:'flash',fetchImpl,pollMs:1}),small);
 assert.equal(uploads,2);assert.equal(posts,2);assert.equal(submits,1);
});
test('Runway HEAD rejection falls back to the exact original small PNG',async()=>{
 const sharp=(await import('sharp')).default;
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp({create:{width:64,height:80,channels:3,background:'#abcdef'}}).png().toBuffer();
 let submits=0;
 const url='https://example.cloudfront.net/image.png';
 const fetchImpl=async(input,options={})=>{
  const u=String(input);
  if(u.endsWith('/text_to_image')){submits++;assert.equal(JSON.parse(options.body).referenceImages[0].uri,'data:image/png;base64,'+png.toString('base64'));return Response.json({id:'task'})}
  if(u.endsWith('/tasks/task'))return Response.json({status:'SUCCEEDED',output:[url]});
  if(u===url)return options.method==='HEAD'?new Response(null,{status:403}):new Response(png);
  throw Error('Unexpected request '+u);
 };
 const base=await requestRunwayFemaleImage({key:'inert',prompt:'base',png,stage:'base',fetchImpl,pollMs:1});
 assert.deepEqual(await requestRunwayFemaleImage({key:'inert',prompt:'flash',png:base,stage:'flash',fetchImpl,pollMs:1}),png);
 assert.equal(submits,2);
});

test('Runway retries a rejected submission and rechecks temporary read errors on the accepted task',async()=>{
 const sharp=(await import('sharp')).default;
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp({create:{width:12,height:16,channels:3,background:'#abcdef'}}).png().toBuffer();
 const url='https://example.cloudfront.net/retry-result.png';
 const attempts=[];
 let reads=0;
 const fetchImpl=async(input,options)=>{
  const path=new URL(input).pathname;
  attempts.push([options.method||'GET',path]);
  if(path==='/v1/text_to_image'){
   if(attempts.length===1)return new Response(null,{status:429,headers:{'Retry-After':'0'}});
   return Response.json({id:'accepted'});
  }
  if(path==='/v1/tasks/accepted'){
   if(++reads===1)return new Response(null,{status:503,headers:{'Retry-After':'0'}});
   return Response.json({status:'SUCCEEDED',output:[url]});
  }
  assert.equal(String(input),url);
  return new Response(png);
 };
 assert.deepEqual(await requestRunwayFemaleImage({key:'inert',prompt:'retry',png,stage:'base',fetchImpl,pollMs:1}),png);
 assert.deepEqual(attempts,[
  ['POST','/v1/text_to_image'],['POST','/v1/text_to_image'],
  ['GET','/v1/tasks/accepted'],['GET','/v1/tasks/accepted'],['GET','/retry-result.png']
 ]);
});

test('Runway submits once when the creation response is ambiguous or asks for a long wait',async()=>{
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=Buffer.from('test reference');
 for(const [response,message] of [
  [Response.json(null),'Runway missing task ID'],
  [Response.json({data:[{b64_json:'legacy'}]}),'Runway missing task ID'],
  [new Response('<html>'),'Runway invalid API response'],
  [new Response(null,{status:503}),'Runway HTTP 503'],
  [new Response(null,{status:429,headers:{'Retry-After':'60'}}),'Runway HTTP 429'],
 ]){
  let submits=0;
  const fetchImpl=async(input,options)=>{
   if(new URL(input).pathname==='/v1/organization')return Response.json({});
   assert.equal(new URL(input).pathname,'/v1/text_to_image');
   assert.equal(options.method,'POST');
   submits++;
   return response;
  };
  await assert.rejects(requestRunwayFemaleImage({key:'inert',prompt:'base',png,stage:'base',fetchImpl,pollMs:1}),{message});
  assert.equal(submits,1);
 }
});

test('Runway changes reference transport after a definitive URI rejection without changing PNG bytes',async()=>{
 const sharp=(await import('sharp')).default;
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const png=await sharp(Buffer.alloc(64*80*3).map((_,i)=>(i*37+(i>>8))%256),{raw:{width:64,height:80,channels:3}}).png().toBuffer();
 const output='https://example.cloudfront.net/recovered.png';
 let submits=0,uploaded=false;
 const fetchImpl=async(input,options)=>{
  const path=new URL(input).pathname;
  if(path==='/v1/text_to_image'){
   const payload=JSON.parse(options.body);
   if(++submits===1){
    assert.match(payload.referenceImages[0].uri,/^data:image\/png;base64,/);
    return Response.json({issues:[{path:['referenceImages',0,'uri']}]},{status:400});
   }
   assert.equal(payload.referenceImages[0].uri,'runway://original');
   assert.equal(payload.promptText,'same guide');
   return Response.json({id:'accepted'});
  }
  if(path==='/v1/uploads')return Response.json({uploadUrl:'https://upload.example.com/signed',fields:{key:'inert'},runwayUri:'runway://original'});
  if(path==='/signed'){
   assert.deepEqual(Buffer.from(await options.body.get('file').arrayBuffer()),png);
   assert.equal(options.headers,undefined);uploaded=true;return new Response(null,{status:204});
  }
  if(path==='/v1/tasks/accepted')return Response.json({status:'SUCCEEDED',output:[output]});
  assert.equal(String(input),output);return new Response(png);
 };
 assert.deepEqual(await requestRunwayFemaleImage({key:'inert',prompt:'same guide',png,stage:'base',fetchImpl,pollMs:1}),png);
 assert.equal(submits,2);assert(uploaded);
});

test('Runway account and content rejections do not resubmit portraits',async()=>{
 const {requestRunwayFemaleImage,runwayErrorDetail}=await import('../runway-female-lab-transport.js');
 const {portraitJobError}=await import('../src/portrait-job-error.js');
 const {describePortraitFailure}=await import('../src/portrait-process-failure.js');
 for(const [body,balance,code] of [
  [{error:'insufficient credits'},500,'RUNWAY_CREDIT_UNAVAILABLE'],
  [{error:'request rejected'},0,'RUNWAY_CREDIT_UNAVAILABLE'],
  [{error:'request rejected'},2,'RUNWAY_CREDIT_UNAVAILABLE'],
  [{error:{code:'InputImageSensitiveContentDetected'}},500,'RUNWAY_CONTENT_REJECTED'],
  [{error:'request rejected'},500,'RUNWAY_REQUEST_REJECTED']
 ]){
  let submissions=0;
  const fetchImpl=async input=>{
   const path=new URL(input).pathname;
   if(path==='/v1/organization')return Response.json({creditBalance:balance});
   assert.equal(path,'/v1/text_to_image');submissions++;
   return Response.json(body,{status:400});
  };
  await assert.rejects(requestRunwayFemaleImage({key:'inert',prompt:'unchanged',png:Buffer.from('inert'),stage:'base',fetchImpl}),error=>{
   assert.equal(runwayErrorDetail(error),code);
   assert.equal(portraitJobError('failed: '+code).code,code);
   if(code==='RUNWAY_CREDIT_UNAVAILABLE')assert.equal(describePortraitFailure(portraitJobError(code)).code,'provider_unavailable');
   return true;
  });
  assert.equal(submissions,1);
 }
});

test('Runway terminal task failures report the failed step without submitting another task',async()=>{
 const {requestRunwayFemaleImage,runwayErrorDetail}=await import('../runway-female-lab-transport.js');
 const {portraitJobError}=await import('../src/portrait-job-error.js');
 const {describePortraitFailure}=await import('../src/portrait-process-failure.js');
 for(const [stage,status,failureCode,code,displayCode,failure='Private provider explanation'] of [
  ['base','FAILED',null,'RUNWAY_TASK_FAILED','network'],
  ['flash','FAILED','INTERNAL.BAD_OUTPUT.01','RUNWAY_TASK_FAILED','network'],
  ['base','FAILED','SAFETY.INPUT.IMAGE','RUNWAY_CONTENT_REJECTED','provider_rejected'],
  ['base','FAILED','INPUT_PREPROCESSING.SAFETY.TEXT','RUNWAY_CONTENT_REJECTED','provider_rejected'],
  ['base','FAILED','THIRD_PARTY.UNAVAILABLE','RUNWAY_MODEL_UNAVAILABLE','provider_unavailable'],
  ['base','FAILED','THIRD_PARTY.INPUT_VALIDATION','RUNWAY_INPUT_VALIDATION','provider_rejected'],
  ['base','FAILED','THIRD_PARTY.INPUT_VALIDATION','RUNWAY_INPUT_VALIDATION','provider_rejected','Input validation failed: prompt is too long'],
  ['base','FAILED','THIRD_PARTY.INPUT_VALIDATION','RUNWAY_CONTENT_REJECTED','provider_rejected','InputImageSensitiveContentDetected'],
  ['flash','FAILED','THIRD_PARTY.INPUT_VALIDATION','RUNWAY_INPUT_VALIDATION','provider_rejected','Invalid input'],
  ['base','FAILED','ASSET.INVALID','RUNWAY_ASSET_INVALID','guide_preparation'],
  ['flash','CANCELED',null,'RUNWAY_TASK_CANCELLED','network'],
 ]){
  let submissions=0;
  const fetchImpl=async input=>{
   const path=new URL(input).pathname;
   if(path==='/v1/text_to_image'){submissions++;return Response.json({id:'accepted-task'});}
   assert.equal(path,'/v1/tasks/accepted-task');
   return Response.json({status,failureCode,failure});
  };
  await assert.rejects(requestRunwayFemaleImage({key:'inert',prompt:'portrait',png:Buffer.from('inert'),stage,fetchImpl,pollMs:1}),error=>{
   const detail=runwayErrorDetail(error);
   assert.equal(detail,`${code} [${stage}]`);
   const decoded=portraitJobError('ประมวลผลไม่สำเร็จ: '+detail);
   assert.equal(decoded.code,code);
   assert.equal(decoded.runwayStage,stage);
   const display=describePortraitFailure(decoded);
   assert.equal(display.code,displayCode);
   if(displayCode==='network')assert(display.message.includes(stage==='base'?'Seedream 5.5':'Flash 5.0'));
   return true;
  });
  assert.equal(submissions,1);
 }
 assert.equal(describePortraitFailure(portraitJobError('ประมวลผลไม่สำเร็จ: Runway task FAILED')).title,'AI สร้างรูปไม่สำเร็จ');
});

test('an inline guide can switch to an identical upload once after a reference or unspecific validation failure',async()=>{
 const {requestRunwayFemaleImage,runwayErrorDetail}=await import('../runway-female-lab-transport.js');
 const sharp=(await import('sharp')).default;
 const png=await sharp({create:{width:160,height:200,channels:3,background:'#788399'}}).png().toBuffer();
 const output='https://fixture.cloudfront.net/portrait.png';
 for(const [failure,code] of [
  ['Unable to download the input image from the URL','RUNWAY_REFERENCE_REJECTED'],
  ['Input validation failed','RUNWAY_INPUT_VALIDATION']
 ])for(const repeatedFailure of [false,true]){
  let submissions=0,uploads=0;
  const fetchImpl=async (input,options)=>{
   const path=new URL(input).pathname;
   if(path==='/v1/text_to_image'){
    const payload=JSON.parse(options.body);
    assert.equal(payload.promptText,'unchanged guide');
    assert.equal(payload.model,'seedream5.5');
    assert.equal(payload.ratio,'1344:1792');
    assert.match(payload.referenceImages[0].uri,submissions? /^runway:\/\/original$/ : /^data:image\/png;base64,/);
    return Response.json({id:'accepted-'+(++submissions)});
   }
   if(path==='/v1/uploads')return Response.json({uploadUrl:'https://upload.example.com/signed',fields:{key:'inert'},runwayUri:'runway://original'});
   if(path==='/signed'){
    assert.deepEqual(Buffer.from(await options.body.get('file').arrayBuffer()),png);
    uploads++;return new Response(null,{status:204});
   }
   if(path==='/v1/tasks/accepted-1'||(repeatedFailure&&path==='/v1/tasks/accepted-2'))return Response.json({status:'FAILED',failureCode:'THIRD_PARTY.INPUT_VALIDATION',failure});
   if(path==='/v1/tasks/accepted-2')return Response.json({status:'SUCCEEDED',output:[output]});
   assert.equal(String(input),output);return new Response(png);
  };
  const request=requestRunwayFemaleImage({key:'inert',prompt:'unchanged guide',png,stage:'base',fetchImpl,pollMs:1});
  if(repeatedFailure)await assert.rejects(request,error=>runwayErrorDetail(error)===`${code} [base]`);
  else assert.deepEqual(await request,png);
  assert.equal(submissions,2);
  assert.equal(uploads,1);
 }
});

test('a rejected opaque guide uses one compatible JPEG with the same framing and prompt',async()=>{
 const sharp=(await import('sharp')).default;
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
 const {assertOpaqueGuideReference}=await import('./helpers/runway-image-fixture.js');
 const guide=await sharp({create:{width:160,height:220,channels:4,background:'#a99783'}}).png().toBuffer();
 const output='https://fixture.cloudfront.net/portrait.png';
 for(const rejectedAgain of [false,true]){
  const submits=[];
  let uploaded;
  const fetchImpl=async (input,options)=>{
   const path=new URL(input).pathname;
   if(path==='/v1/text_to_image'){
    submits.push(JSON.parse(options.body));
    return Response.json({id:'task-'+submits.length});
   }
   if(path==='/v1/uploads'){
    assert.deepEqual(JSON.parse(options.body),{filename:'portrait.jpg',type:'ephemeral'});
    return Response.json({uploadUrl:'https://upload.example.com/signed',fields:{key:'inert'},runwayUri:'runway://guide-jpeg'});
   }
   if(path==='/signed'){
    assert.equal(options.headers,undefined);
    const file=options.body.get('file');
    assert.equal(file.type,'image/jpeg');
    assert.equal(file.name,'portrait.jpg');
    uploaded=Buffer.from(await file.arrayBuffer());
    return new Response(null,{status:204});
   }
   if(path==='/v1/tasks/task-1'||(rejectedAgain&&path==='/v1/tasks/task-2'))return Response.json({status:'FAILED',failureCode:'THIRD_PARTY.INPUT_VALIDATION',failure:'Input validation failed'});
   if(path==='/v1/tasks/task-2')return Response.json({status:'SUCCEEDED',output:[output]});
   assert.equal(String(input),output);
   return new Response(guide);
  };
  const request=requestRunwayFemaleImage({key:'inert',prompt:'Use the supplied portrait guide',png:guide,stage:'base',compositeGuide:true,fetchImpl,pollMs:1});
  if(rejectedAgain)await assert.rejects(request,/Runway task FAILED/);
  else assert.deepEqual(await request,guide);
  assert.equal(submits.length,2);
  await assertOpaqueGuideReference(submits[0].referenceImages,guide);
  assert.deepEqual(submits[1],{...submits[0],referenceImages:[{uri:'runway://guide-jpeg'}]});
  const {format,width,height,hasAlpha}=await sharp(uploaded).metadata();
  assert.deepEqual([format,width,height,hasAlpha],['jpeg',160,220,false]);
 }
});

test('Runway reports only active portrait quota counts and stops retrying an explicit daily limit',async()=>{
 const {requestRunwayFemaleImage,runwayPortraitQuota,runwayErrorDetail}=await import('../runway-female-lab-transport.js');
 const {portraitJobError}=await import('../src/portrait-job-error.js');
 const {describePortraitFailure}=await import('../src/portrait-process-failure.js');
 const model='seedream5_flash';
 const status={creditBalance:1234,tier:{models:{[model]:{maxDailyGenerations:200},'seedream5.5':{maxDailyGenerations:null}}},usage:{models:{[model]:{dailyGenerations:200},'seedream5.5':{dailyGenerations:99}}}};
 let submits=0;
 const fetchImpl=async input=>{
  const path=new URL(input).pathname;
  if(path==='/v1/organization')return Response.json(status);
  assert.equal(path,'/v1/text_to_image');submits++;
  return Response.json({error:'You have reached the daily generation limit'},{status:429});
 };
 assert.deepEqual(await runwayPortraitQuota('inert',fetchImpl),{'seedream5.5':{used:99,limit:null},[model]:{used:200,limit:200}});
 await assert.rejects(requestRunwayFemaleImage({key:'inert',prompt:'same guide',png:Buffer.from('inert'),stage:'flash',fetchImpl}),error=>{
  assert.equal(runwayErrorDetail(error),'RUNWAY_QUOTA_EXHAUSTED');
  const display=describePortraitFailure(portraitJobError(runwayErrorDetail(error)));
  assert.match(display.title,/โควต้า/);
  return true;
 });
 assert.equal(submits,1);
});
