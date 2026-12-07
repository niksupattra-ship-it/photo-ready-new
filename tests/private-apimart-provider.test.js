import test from 'node:test';
import assert from 'node:assert/strict';
import {portraitProviderForUsage,privateApimartPayload,requestPrivateApimartPortrait} from '../private-apimart-provider.js';
import {seedreamReviewPayload} from '../seedream-review-transport.js';
import {FEMALE_LAB_PROCESS_VERSION,FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {FEMALE_PORTRAIT_MODEL,NATIVE_PORTRAIT_OUTPUT_SIZE} from '../seedream-pro-payload.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from '../female-lab-flash-prompt.js';
const valid='private_full_'+'a'.repeat(36);
test('all portrait reservations use APIMart by default; explicit public rollback only; no missing-key fallback',()=>{
 const env={ARK_API_KEY:'byteplus',APIMART_API_KEY:'apimart'},a=()=>{},b=()=>{};
 for(const id of ['','trial_abc','private_full_fake','paid_abc',undefined,valid]){
  const chosen=portraitProviderForUsage(id,{env,byteplus:b,apimart:a});assert.equal(chosen.requestPortrait,a);assert.equal(chosen.key,'apimart');
  assert.equal(portraitProviderForUsage(id,{env:{ARK_API_KEY:'byteplus'}}).key,undefined);
 }
 const rollback={...env,IDPROM_SEEDREAM_PROVIDER:'byteplus'};
 assert.equal(portraitProviderForUsage('paid_abc',{env:rollback,byteplus:b,apimart:a}).requestPortrait,b);
 assert.equal(portraitProviderForUsage(valid,{env:rollback,byteplus:b,apimart:a}).requestPortrait,a);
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

test('Runway only replaces the validated current composite paths when explicitly enabled',async()=>{
 const {MALE_LAB_PROCESS_VERSION}=await import('../male-lab-contract.js');
 const a=()=>{},runway=()=>{},env={APIMART_API_KEY:'inert-old',RUNWAYML_API_SECRET:'inert-new',IDPROM_COMPOSITE_RUNWAY:'1'};
 const common={portraitComposition:'en-outfit-body-v1',thaiOutfitAiVersion:'th-full-outfit-ai-v1'};
 const female={...common,portraitMode:'female',thaiWholeHeadGuideVersion:FEMALE_LAB_PROCESS_VERSION};
 const male={...common,portraitMode:'male',maleLabProcessVersion:MALE_LAB_PROCESS_VERSION};
 for(const fields of [female,male]){
  for(const id of ['paid_job','trial_job',valid]){
   const chosen=portraitProviderForUsage(id,{env,fields,apimart:a,runway});assert.equal(chosen.requestPortrait,runway);assert.equal(chosen.key,'inert-new');
   assert.equal(portraitProviderForUsage(id,{env:{...env,IDPROM_COMPOSITE_RUNWAY:'0'},fields,apimart:a,runway}).requestPortrait,a);
  }
 }
 for(const [rollout,fields,expected] of [['female',female,runway],['female',male,a],['male',female,a],['male',male,runway]])assert.equal(portraitProviderForUsage('paid_job',{env:{...env,IDPROM_COMPOSITE_RUNWAY:rollout},fields,apimart:a,runway}).requestPortrait,expected);
 for(const fields of [undefined,{}, {...male,keepCurrentHair:'1'}, {...female,thaiWholeHeadGuideVersion:'old'}])assert.equal(portraitProviderForUsage('paid_job',{env,fields,apimart:a,runway}).requestPortrait,a);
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
  assert.deepEqual(calls.map(x=>x.stage),['base','flash']);assert.deepEqual(calls[0].png,guide);assert.deepEqual(calls[1].png,base);assert.equal(calls[0].prompt,prompt);
  assert.equal(calls[1].prompt,gender==='female'?RUNWAY_FEMALE_FLASH_PROMPT:RUNWAY_MALE_FLASH_PROMPT);assert(calls[1].prompt.length<=4000);assert.deepEqual(next.png,finished);
 }
 let calls=0;
 await assert.rejects(requestRunwayCompositePortrait({key:'inert',portrait:guide,prompt:'legacy multi-reference',hair:base},{generate:async()=>{calls++}}),/Invalid Runway composite request/);assert.equal(calls,0);
});


test('Runway reuses exact native 5.5 URL and returns original PNG bytes without recompression',async()=>{
 const sharp=(await import('sharp')).default;
 const {requestRunwayFemaleImage}=await import('../runway-female-lab-transport.js');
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
 assert.equal(payloads[0].referenceImages[0].uri,'data:image/png;base64,'+png.toString('base64'));
 assert.equal(payloads[1].referenceImages[0].uri,url);
 assert.equal(payloads[0].ratio,'1344:1792');assert.equal(payloads[1].ratio,'1728:2304');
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
