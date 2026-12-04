import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {THAI_FREE_FEMALE_SUIT_IDS,THAI_FREE_FEMALE_SUIT_PATHS,THAI_FREE_MALE_SUIT_PATHS,isThaiPremiumJobSuit,orderThaiFemaleSuits} from '../thai-female-suit-policy.js';
import {downloadHairAllowed,PRODUCTION_HAIR_CATALOG} from '../hairstyle-catalog.js';
const female=['/assets/job-uniforms/female-job-navy-notch-white-shirt.png','/assets/job-uniforms/female-job-navy-white-collar.png'];
const male=['/assets/job-uniforms/male-job-charcoal-patterned-tie.webp','/assets/job-uniforms/male-job-navy-solid-tie.webp'];
const retiredFree=['male-job-charcoal-burgundy-tie.png','female-job-navy-double-breasted-cream-blouse.png','female-job-ivory-bow-blouse.png','male-job-blue-navy-tie.png','male-job-navy-three-piece-burgundy-tie.png','male-open-collar-suit.png','male-job-navy-burgundy-shirt.webp'].map(n=>'/assets/job-uniforms/'+n);
const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const jobs=Function(main.match(/const JOB_UNIFORMS=\[[\s\S]*?\n\];/)[0]+';return JOB_UNIFORMS')();
test('legacy paid outfit classification and catalogue order remain stable',()=>{
 assert.deepEqual(THAI_FREE_FEMALE_SUIT_PATHS,female);assert.deepEqual(THAI_FREE_MALE_SUIT_PATHS,male);assert.equal(THAI_FREE_FEMALE_SUIT_IDS.length,2);
 for(const gender of ['female','male']){
  const expected=gender==='female'?female:male,options=jobs.filter(x=>x.gender===gender);
  assert.deepEqual(options.filter(x=>!isThaiPremiumJobSuit(x.template)).map(x=>x.template).sort(),[...expected].sort());
  const order=orderThaiFemaleSuits(options);assert.deepEqual(order.slice(0,2).map(x=>x.template),expected);
  for(const template of expected)assert(options.some(x=>x.template===template));
 }
 for(const template of retiredFree)assert(isThaiPremiumJobSuit(template),template);
 assert(!isThaiPremiumJobSuit('/assets/government-uniforms/female-operational.png'));
});
test('Thai creation and a catalogue hairstyle change share two free reservations',async()=>{
 const server=await readFile(new URL('../server.js',import.meta.url),'utf8'),start=server.indexOf('async function requireCredit(req,res,kind){'),end=server.indexOf('\nconst upload=multer(',start);
 let remaining=2;
 const deps={crypto,walletId:()=> 'wallet-fixture',isPrivateOwner:()=>false,downloadHairAllowed,PRODUCTION_HAIR_CATALOG,getWallet:async()=>({}),THAI_DAILY_TRIAL_MESSAGE:'Daily limit',trialDeviceFingerprint:()=> 'fixture-device',reserveAvailableThaiWorkAi:async()=>({owned:false}),reserveTrialPreview:async()=>remaining>0?{usageId:'fixture_'+--remaining,trialPreview:true}:null};
 const authorize=Function('deps','with(deps){'+server.slice(start,end)+';return requireCredit}')(deps);
 const check=async(template,hairId,kind='ai-finish')=>{
  const res={statusCode:200,status(n){this.statusCode=n;return this},json(v){this.body=v;return this}};
  const result=await authorize({body:{interfaceLanguage:'th',thaiOutfitAiVersion:'th-full-outfit-ai-v1',neckOutfitReferencePath:template,hairId},get:()=>''},res,kind);
  return {res,result};
 };
 assert.equal((await check(retiredFree[1],'seedream-80')).result.trialPreview,true);
 assert.equal((await check(retiredFree[1],'seedream-15','hairstyle')).result.trialPreview,true);
 const denied=await check(female[0]);
 assert.equal(denied.res.statusCode,402);
 assert.equal(denied.res.body.error,'daily_trial_limit');
 assert.equal(denied.result,null);
});
