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
