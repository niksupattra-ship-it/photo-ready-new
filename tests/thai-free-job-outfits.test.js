import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {THAI_FREE_FEMALE_SUIT_IDS,THAI_FREE_FEMALE_SUIT_PATHS,THAI_FREE_MALE_SUIT_PATHS,isThaiPremiumJobSuit,orderThaiFemaleSuits} from '../thai-female-suit-policy.js';
const female=['/assets/job-uniforms/female-job-navy-notch-white-shirt.png','/assets/job-uniforms/female-job-navy-white-collar.png'];
const male=['/assets/job-uniforms/male-job-charcoal-patterned-tie.webp','/assets/job-uniforms/male-job-navy-solid-tie.webp'];
const retiredFree=['male-job-charcoal-burgundy-tie.png','female-job-navy-double-breasted-cream-blouse.png','female-job-ivory-bow-blouse.png','male-job-blue-navy-tie.png','male-job-navy-three-piece-burgundy-tie.png','male-open-collar-suit.png','male-job-navy-burgundy-shirt.webp'].map(n=>'/assets/job-uniforms/'+n);
const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const jobs=Function(main.match(/const JOB_UNIFORMS=\[[\s\S]*?\n\];/)[0]+';return JOB_UNIFORMS')();
test('exactly the two requested female and two screenshot male outfits are free in the current catalogue',()=>{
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
test('server allows the four free choices and rejects former free choices before trial/credit reservation',async()=>{
 const server=await readFile(new URL('../server.js',import.meta.url),'utf8'),start=server.indexOf('async function requireCredit(req,res,kind){'),end=server.indexOf('\nconst upload=multer(',start);
 let pro=false,reservations=0;
 const deps={crypto,walletId:()=> 'wallet-fixture',isPrivateOwner:()=>false,downloadHairAllowed:()=>true,PRODUCTION_HAIR_CATALOG:[],getWallet:async()=>({}),isThaiPremiumJobSuit,accountPolicy:()=>({canGeneratePremiumHair:async()=>pro}),reserveThaiDailyOutfitAi:async()=>{reservations++;return {usageId:'fixture',trialPreview:true}},reserveEnglishDailyAiOutfit:async()=>({usageId:'english-fixture',trialPreview:true})};
 const authorize=Function('deps','with(deps){'+server.slice(start,end)+';return requireCredit}')(deps);
 const check=async(template,language='th')=>{const res={statusCode:200,status(n){this.statusCode=n;return this},json(v){this.body=v;return this}};const result=await authorize({body:{interfaceLanguage:language,thaiOutfitAiVersion:'th-full-outfit-ai-v1',neckOutfitReferencePath:template},get:()=>''},res,'ai-finish');return {res,result}};
 for(const p of [...female,...male])assert.equal((await check(p)).result.trialPreview,true);
 assert.equal(reservations,4);
 for(const p of retiredFree){const r=await check(p);assert.equal(r.res.statusCode,403);assert.equal(r.res.body.error,'premium_suit_required');assert.equal(r.result,null);}
 assert.equal(reservations,4,'Rejected suits must not reserve any credit');
 pro=true;for(const p of retiredFree)assert.equal((await check(p)).res.statusCode,200);
 pro=false;for(const p of retiredFree)assert.equal((await check(p,'en')).res.statusCode,200,'Thai outfit eligibility must not alter English access');
});
