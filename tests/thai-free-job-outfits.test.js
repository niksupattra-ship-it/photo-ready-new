import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {THAI_FREE_FEMALE_SUIT_IDS,THAI_FREE_FEMALE_SUIT_PATHS,THAI_FREE_MALE_SUIT_PATHS,isThaiPremiumJobSuit,orderThaiFemaleSuits} from '../thai-female-suit-policy.js';
import {downloadHairAllowed,PRODUCTION_HAIR_CATALOG} from '../hairstyle-catalog.js';
import {trialRequestIdentity} from '../trial-request-identity.js';
const female=['/assets/job-uniforms/female-job-navy-notch-white-shirt.png','/assets/job-uniforms/female-job-navy-white-collar.png'];
const male=['/assets/job-uniforms/male-job-charcoal-patterned-tie.webp','/assets/job-uniforms/male-job-navy-solid-tie.webp'];
const retiredFree=['male-job-charcoal-burgundy-tie.png','female-job-navy-double-breasted-cream-blouse.png','female-job-ivory-bow-blouse.png','male-job-blue-navy-tie.png','male-job-navy-three-piece-burgundy-tie.png','male-open-collar-suit.png','male-job-navy-burgundy-shirt.webp'].map(n=>'/assets/job-uniforms/'+n);
const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const jobs=Function(main.match(/const JOB_UNIFORMS=\[[\s\S]*?\n\];/)[0]+';return JOB_UNIFORMS')();
test('restored job outfits appear first and free choices keep their order and eligibility',()=>{
 assert.deepEqual(THAI_FREE_FEMALE_SUIT_PATHS,female);assert.deepEqual(THAI_FREE_MALE_SUIT_PATHS,male);assert.equal(THAI_FREE_FEMALE_SUIT_IDS.length,2);
 const retiredByGender={female:['female-job-navy-blazer-white-button-up','female-job-black-blazer-white-open-collar'],male:['male-job-black-blazer-white-shirt']};
 for(const gender of ['female','male']){
  const expected=gender==='female'?female:male,options=jobs.filter(x=>x.gender===gender);
  assert.deepEqual(options.filter(x=>!isThaiPremiumJobSuit(x.template)).map(x=>x.template).sort(),[...expected].sort());
  const order=orderThaiFemaleSuits([...options].reverse());
  const restored=retiredByGender[gender];assert.deepEqual(order.slice(0,restored.length).map(x=>x.id),restored);
  assert.deepEqual(order.slice(restored.length,restored.length+expected.length).map(x=>x.template),expected);
  for(const template of expected)assert(options.some(x=>x.template===template));
 }
 for(const template of retiredFree)assert(isThaiPremiumJobSuit(template),template);
 assert(!isThaiPremiumJobSuit('/assets/government-uniforms/female-operational.png'));
});
test('Thai creation and catalogue hairstyle changes share one free trial',async()=>{
 const server=await readFile(new URL('../server.js',import.meta.url),'utf8'),start=server.indexOf('async function requireCredit(req,res,kind){'),end=server.indexOf('\nconst upload=multer(',start);
 let remaining=1;
 const identity={fingerprint:'fixture-device',networkKey:'fixture-network'};
 const deps={crypto,walletId:()=> 'wallet-fixture',isPrivateOwner:()=>false,isUnlimitedPreview:()=>false,downloadHairAllowed,PRODUCTION_HAIR_CATALOG,getWallet:async()=>({}),THAI_DAILY_TRIAL_MESSAGE:'Daily limit',trialDeviceFingerprint:()=>identity,reserveTrialPreview:async(_wallet,requestIdentity)=>{
  assert.equal(requestIdentity,identity);
  return remaining>0?{usageId:'fixture_'+--remaining,trialPreview:true}:null;
 }};
 const authorize=Function('deps','with(deps){'+server.slice(start,end)+';return requireCredit}')(deps);
 const check=async(template,hairId,kind='ai-finish')=>{
  const res={statusCode:200,status(n){this.statusCode=n;return this},json(v){this.body=v;return this}};
  const result=await authorize({body:{interfaceLanguage:'th',thaiOutfitAiVersion:'th-full-outfit-ai-v1',neckOutfitReferencePath:template,hairId},get:()=>''},res,kind);
  return {res,result};
 };
 assert.equal((await check(retiredFree[1],'seedream-80')).result.trialPreview,true);
 for(const denied of [await check(retiredFree[1],'seedream-15','hairstyle'),await check(female[0])]){
  assert.equal(denied.res.statusCode,402);
  assert.equal(denied.res.body.error,'daily_trial_limit');
  assert.equal(denied.result,null);
 }
});

test('free trial requests on the same network share a key across browsers and wallets',()=>{
 const request=({address='198.51.100.4',wallet='first',cookie='',peer='127.0.0.1',onRailway=true}={})=>{
  const headers={'X-Real-IP':address,'X-Forwarded-For':'203.0.113.9','X-IDPROM-Device':wallet,cookie};
  let signedCookie;
  const identity=trialRequestIdentity({get:name=>headers[name],socket:{remoteAddress:peer}},
   {cookie:(name,value)=>{signedCookie=name+'='+value}},wallet,{secret:'trial-test-secret',onRailway});
  return {identity,signedCookie};
 };
 const first=request(),incognito=request({wallet:'incognito'}),another=request({wallet:'another-browser'});
 assert.notEqual(first.identity.fingerprint,incognito.identity.fingerprint);
 for(const browser of [incognito,another])assert.equal(browser.identity.networkKey,first.identity.networkKey);
 assert(!first.identity.networkKey.includes('198.51.100.4'));
 assert.deepEqual(request({wallet:'signed-in',cookie:first.signedCookie}).identity,first.identity);
 assert.notEqual(request({address:'198.51.100.5'}).identity.networkKey,first.identity.networkKey);
 assert.equal(request({address:'::ffff:198.51.100.4'}).identity.networkKey,first.identity.networkKey);
 assert.equal(request({address:'2001:db8:1:2::4'}).identity.networkKey,request({address:'2001:0db8:0001:0002:abcd::ff'}).identity.networkKey);
 assert.notEqual(request({address:'2001:db8:1:2::4'}).identity.networkKey,request({address:'2001:db8:1:3::4'}).identity.networkKey);
 assert.equal(request({address:'198.51.100.4, 198.51.100.5'}).identity,null);
 assert.equal(request({address:''}).identity,null);
 assert.equal(request({address:'203.0.113.9',peer:'198.51.100.4',onRailway:false}).identity.networkKey,first.identity.networkKey);
});


test('the three remaining restored job outfits share live and experimental catalogue assets',async()=>{
 const {buildProLabCatalogue}=await import('../scripts/build-pro-lab-catalogue.mjs');
 const {outfits}=await buildProLabCatalogue();
 assert(!jobs.some(item=>item.id==='female-job-white-button-up-shirt'));
 assert(!outfits.some(item=>item.id==='female-job-white-button-up-shirt'));
 // Existing purchased and saved portraits can still load the original asset.
 await readFile(new URL('../public/assets/job-uniforms/female-job-white-button-up-shirt.png',import.meta.url));
 const ids=['male-job-black-blazer-white-shirt','female-job-navy-blazer-white-button-up','female-job-black-blazer-white-open-collar'];
 assert.deepEqual(outfits.slice(0,ids.length).map(item=>item.id),ids);
 for(const id of ids){
  assert.equal(jobs.filter(item=>item.id===id).length,1);
  assert.equal(outfits.filter(item=>item.id===id).length,1);
  const item=outfits.find(item=>item.id===id);
  await readFile(new URL('../public'+item.preview,import.meta.url));
  assert.equal(item.sha256,crypto.createHash('sha256').update(await readFile(new URL('../public'+item.reference,import.meta.url))).digest('hex'));
 }
});

test('round-neck jackets are retired from the catalogue while saved portraits retain their assets',async()=>{
 const retired=jobs.filter(item=>item.retired);
 const catalogue=JSON.parse(await readFile(new URL('../public/seedream-pro-lab-catalogue.json',import.meta.url),'utf8'));
 const {buildProLabCatalogue}=await import('../scripts/build-pro-lab-catalogue.mjs');
 const {outfits}=await buildProLabCatalogue();
 assert.equal(retired.length,8);
 for(const item of retired){
  assert(!outfits.some(outfit=>outfit.id===item.id),item.id);
  assert(!catalogue.outfits.some(outfit=>outfit.id===item.id),item.id);
  await readFile(new URL('../public'+item.template,import.meta.url));
 }
 assert(outfits.some(item=>item.id==='female-job-navy-suit-gathered-cream-blouse'));
});
