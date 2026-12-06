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
test('female 5.5 and Flash keep exact current prompts, references and sizes',async()=>{
 const png=Buffer.from('test-image');
 const base={model:FEMALE_PORTRAIT_MODEL,prompt:FEMALE_PORTRAIT_PROMPT,image:['data:image/png;base64,'+png.toString('base64')],size:NATIVE_PORTRAIT_OUTPUT_SIZE,output_format:'png',response_format:'b64_json',watermark:false};
 const first={key:'apimart',prompt:base.prompt,femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION,preparedFemalePayload:base};
 const second={key:'apimart',portrait:png,prompt:PRODUCTION_LAB_FLASH_PROMPT,outputSize:NATIVE_PORTRAIT_OUTPUT_SIZE,singleAttempt:true};
 for(const [opts,model] of [[first,'seedream-5-5'],[second,'seedream-5-0-flash']]){
  const original=seedreamReviewPayload(opts),expected=privateApimartPayload(opts);
  assert.equal(expected.model,model);assert.equal(expected.prompt,original.prompt);assert.equal(expected.size,original.size);assert.deepEqual(expected.image_urls,Array.isArray(original.image)?original.image:[original.image]);
  let calls=0;const result=await requestPrivateApimartPortrait(opts,{generate:async({key,payload})=>{calls++;assert.equal(key,'apimart');assert.deepEqual(payload,expected);return png}});assert.equal(calls,1);assert.deepEqual(result.png,png);
 }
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
