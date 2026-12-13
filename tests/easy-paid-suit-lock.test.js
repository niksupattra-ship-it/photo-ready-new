import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {THAI_FREE_FEMALE_SUIT_PATHS,THAI_FREE_MALE_SUIT_PATHS,isThaiPremiumJobSuit} from '../thai-female-suit-policy.js';
import {GOVERNMENT_ACCESSORY_KINDS} from '../src/government-insignia-retention.js';
import {isPoliceKhaki} from '../src/police-insignia.js';

const editor=await readFile(new URL('../src/studio-editor.jsx',import.meta.url),'utf8');
const line=prefix=>{const found=editor.split('\n').find(value=>value.trim().startsWith(prefix));assert(found,prefix);return found.trim()};
const a=editor.indexOf(' const selectAsset=async('),b=editor.indexOf('  const target=',a);
assert(a>=0&&b>a);
function selection({thaiTrialChoices=false,easyMode=true,englishFlow=false,pro=false,currentWorkPro=false,otherWorkPro=false,limited=false,suitChoices=[],suitChoiceLimit=3}={}){
 const events=[];
 const layers=[{kind:'head',jobId:'current-work'}];
 const env={thaiTrialChoices,governmentResult:false,suitPolicy:{limited,choices:suitChoices},suitChoiceLimit,easyMode,englishFlow,isThaiPremiumJobSuit,premiumHairCreditAvailable:pro,
  layers,state:{current:layers},placementRef:{current:null},layerKind:l=>l.kind,GOVERNMENT_ACCESSORY_KINDS,isPoliceKhaki,
  verifiedJobs:{...(currentWorkPro?{'current-work':{premiumHair:true}}:{}),...(otherWorkPro?{'other-work':{premiumHair:true}}:{})},
  ready:true,processActive:false,comparing:false,blockingAssetBusy:false,suitRequestRef:{current:null},hydratingRef:{current:false},processRequestRef:{current:false},thaiOutfitAiDraft:{stage:'existing-draft'},
  setStatus:message=>events.push(['status',message]),setEnglishInlineAi:()=>events.push(['inline']),
  setThaiOutfitAiDraft:()=>events.push(['draft']),setThaiPendingHair:()=>events.push(['hair']),setThaiChoiceFlow:()=>events.push(['choice']),
  trackUniformSelection:()=>events.push(['selection'])};
 const run=Function('env',`with(env){${line('const outputHeads=')}${line('const selectedOutfit=')}${line('const premiumHairAllowed=')}${line('const suitNeedsPro=')}${line('const suitQuotaReached=')}${editor.slice(a,b)}return 'allowed';};return selectAsset;}`)(env);
 return {events,run};
}

test('actual Easy selection rejects paid suits before clearing drafts, changing a scene or selecting an outfit',async()=>{
 for(const template of ['/assets/job-uniforms/female-job-taupe-cream-blouse.png','/assets/job-uniforms/male-job-blue-navy-tie.png']){
  for(const options of [{},{manualOverride:true}]){
   const {run,events}=selection();
   assert.equal(await run('suit',{template},options),undefined);
   assert.equal(events.length,1);assert.equal(events[0][0],'status');assert.match(events[0][1],/159/);
  }
 }
});

test('current trial and paid work can use expanded outfit choices',async()=>{
 for(const template of [...THAI_FREE_FEMALE_SUIT_PATHS,...THAI_FREE_MALE_SUIT_PATHS,'/assets/government-uniforms/female-operational.png']){
  const {run}=selection();assert.equal(await run('suit',{template}),'allowed');
 }
 const template='/assets/job-uniforms/female-job-taupe-cream-blouse.png';
 for(const entitlement of [{thaiTrialChoices:true},{pro:true},{currentWorkPro:true}]){
  const {run}=selection(entitlement);assert.equal(await run('suit',{template}),'allowed');
 }
 const other=selection({otherWorkPro:true});assert.equal(await other.run('suit',{template}),undefined);
 assert.deepEqual(other.events.map(event=>event[0]),['status'],'Another photo cannot unlock this photo');
});

test('Studio manual outfit placement and English continue past the unchanged selection path without Pro',async()=>{
 const template='/assets/job-uniforms/female-job-taupe-cream-blouse.png';
 for(const config of [{easyMode:false},{easyMode:true,englishFlow:true}]){
  const {run,events}=selection(config);assert.equal(await run('suit',{template},{manualOverride:true}),'allowed');
  assert(events.some(event=>event[0]==='selection'));assert(!events.some(event=>event[0]==='status'));
 }
});

test('actual mobile outfit callback rejects a locked tile even when a synthetic click bypasses the disabled DOM',async()=>{
 const source=await readFile(new URL('../src/thai-mobile-journey.jsx',import.meta.url),'utf8');
 const choose=source.split('\n').find(value=>value.trim().startsWith('const chooseSuit='));assert(choose);
 const events=[],env={suitUnlocked:true,busy:false,suitLoading:false,suitPolicy:{limited:false,choices:[]},suitChoiceLimit:3,
  setOutfitChosen:v=>events.push(['chosen',v]),setChosenOutfitTemplate:v=>events.push(['template',v]),
  setNotice:v=>events.push(['notice',v]),onSuit:v=>events.push(['suit',v.template])};
 const run=Function('env',`with(env){${choose}return chooseSuit}`)(env);
 run({locked:true,template:'paid'});assert.deepEqual(events,[]);
 run({locked:false,template:'free'});assert.deepEqual(events,[['chosen',true],['template','free'],['notice',''],['suit','free']]);
});

 test('mobile selection enforces paid three/five choices before changing the draft, including synthetic clicks',async()=>{
  const source=await readFile(new URL('../src/thai-mobile-journey.jsx',import.meta.url),'utf8'),choose=source.split('\n').find(value=>value.trim().startsWith('const chooseSuit='));
  for(const limit of [3,5]){
   const events=[],choices=Array.from({length:limit},(_,i)=>'/outfit-'+i),env={suitUnlocked:true,busy:false,suitLoading:false,suitPolicy:{limited:true,choices},suitChoiceLimit:limit,setOutfitChosen:v=>events.push(v),setChosenOutfitTemplate:v=>events.push(v),setNotice:v=>events.push(v),onSuit:t=>events.push(t.template)};
   const run=Function('env',`with(env){${choose}return chooseSuit}`)(env);run({template:'/over-limit'});assert.deepEqual(events,[]);run({template:choices[0]});assert.equal(events.at(-1),choices[0]);
   env.suitPolicy={limited:false,choices};run({template:'/legacy-unlimited'});assert.equal(events.at(-1),'/legacy-unlimited');
  }
  const editor=await readFile(new URL('../src/studio-editor.jsx',import.meta.url),'utf8');assert(editor.includes('suitPolicy={suitPolicy}'));assert(!editor.includes('suitPolicy={englishFlow?suitPolicy:'));
 });

 test('Studio quota guard rejects a fourth/sixth outfit before draft changes but keeps selected outfits and unlimited grants',async()=>{
  for(const limit of [3,5])for(const englishFlow of [false,true]){
   const choices=Array.from({length:limit},(_,i)=>'/selected-'+i),denied=selection({easyMode:false,englishFlow,limited:true,suitChoices:choices,suitChoiceLimit:limit});
   assert.equal(await denied.run('suit',{template:'/new'},{manualOverride:true}),undefined);assert.deepEqual(denied.events.map(e=>e[0]),['status']);
   const guide=selection({easyMode:false,englishFlow,limited:true,suitChoices:choices,suitChoiceLimit:limit});assert.equal(await guide.run('suit',{template:'/ai-guide'},{aiSetup:true}),'allowed');
   const allowed=selection({easyMode:false,englishFlow,limited:true,suitChoices:choices,suitChoiceLimit:limit});assert.equal(await allowed.run('suit',{template:choices[0]},{manualOverride:true}),'allowed');
   const legacy=selection({easyMode:false,englishFlow,suitChoices:choices,suitChoiceLimit:limit});assert.equal(await legacy.run('suit',{template:'/new'},{manualOverride:true}),'allowed');
  }
 });

 test('AI guide selection skips the PNG-slot mutation while ordinary native placement still records it',async()=>{
  const start=editor.indexOf("if(kind==='suit'&&option&&onSelectSuit"),end=editor.indexOf('   const canCommit=',start);assert(start>0&&end>start);
  for(const aiSetup of [true,false]){
   let requests=0;const env={kind:'suit',option:{template:'/next'},onSelectSuit:async()=>{requests++;return {limited:true,limit:3,choices:['/paid','/next']}},aiSetup,outputHeads:()=>[{jobId:'owned'}],previous:[],target:null,selectedOutfit:()=>'/paid',request:null,setSuitPolicy(){},setStatus(){}};
   const run=Function('env','with(env){return async()=>{'+editor.slice(start,end)+'}}')(env);await run();assert.equal(requests,aiSetup?0:1);
  }
 });
 test('policy synchronization does not count transient AI guides as manual PNG choices',async()=>{
  const marker=editor.indexOf('const suitPolicyUnlockId='),start=editor.indexOf(' useEffect(()=>{',marker),end=editor.indexOf(' const canUseAllSuits=',start);assert(start>0&&end>start);
  for(const state of [{processActive:true},{processing:true},{thaiOutfitAiDraft:{}},{englishInlineAi:{}}]){
   const env={useEffect:fn=>fn(),processActive:state.processActive||false,processRequestRef:{current:state.processing||false},thaiOutfitAiDraft:state.thaiOutfitAiDraft||null,englishInlineAi:state.englishInlineAi||null,setSuitPolicy(){throw Error('transient guide must not change the policy')},setSuitPolicyError(){throw Error('transient guide must not clear errors')},accountScope:'a',outputKey:'j',currentSuit:'/transient',restrictedTrial:false,hasSuitPolicyCallback:true,suitPolicyUnlockId:null};
   Function('env','with(env){'+editor.slice(start,end)+'}')(env);
  }
 });
