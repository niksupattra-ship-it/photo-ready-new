import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ENGLISH_MALE_HAIR_CATALOG} from '../english-male-hair-catalog.js';
import {THAI_FREE_MALE_HAIR_IDS,HAIR_DESIGN_VERSION,MALE_BUZZ_CUT_ID,MALE_CREW_CUT_ID,maleHairPolicyVersion} from '../hairstyle-catalog.js';
import {isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
import {SOURCE_ORIGINAL_HAIR_ID} from '../source-original-hair.js';
const editor=await readFile(new URL('../src/studio-editor.jsx',import.meta.url),'utf8');
const start=editor.indexOf(' const isSourceOrCurrentMaleHair='),end=editor.indexOf(' const cancelThaiHair=',start);
const run=new Function('env','SOURCE_ORIGINAL_HAIR_ID','with(env){'+editor.slice(start,end)+';return {chooseHair,confirmThaiHair}}');
test('the buzz and crew cuts use separate result cache versions',()=>{
 for(const {id} of ENGLISH_MALE_HAIR_CATALOG){
  if(id===MALE_BUZZ_CUT_ID)assert.equal(maleHairPolicyVersion(id),HAIR_DESIGN_VERSION+'-buzz-cut-v1');
  else if(id===MALE_CREW_CUT_ID)assert.equal(maleHairPolicyVersion(id),HAIR_DESIGN_VERSION+'-crew-cut-v1');
  else assert.equal(maleHairPolicyVersion(id),HAIR_DESIGN_VERSION);
 }
});
for(const hair of ENGLISH_MALE_HAIR_CATALOG)for(const premium of [false,true])test(hair.id+' male Studio premium='+premium,()=>{
 const events=[],head={kind:'head',hairId:'old',portraitMode:'male'};
 const env={hairGender:'male',englishFlow:false,englishInlineAi:null,thaiOutfitAiDraft:null,basicFreeHairOnly:false,easyMode:false,easyFaceFinish:'natural',processRequestRef:{current:false},processActive:false,assetBusy:false,ready:true,processHairPending:false,state:{current:[head]},sourceLayerRef:{current:null},layerKind:l=>l.kind,canRestoreHair:()=>false,isPremiumHair:id=>!THAI_FREE_MALE_HAIR_IDS.includes(id),premiumHairAllowed:premium,isCurrentMaleHair:id=>ENGLISH_MALE_HAIR_CATALOG.some(h=>h.id===id),isFreeFemaleHair:()=>false,paidHairAccess:false,trialHairRemaining:0,isTrialHairAllowed:()=>true,sourcePhoto:{},currentSuit:'',hairOutfitReference:()=>'actual-outfit',portraitFinishChoice:()=> 'natural',setThaiPendingHair:v=>{env.thaiPendingHair=v},setThaiChoiceFlow:v=>{env.thaiChoiceFlow=v},setThaiHairFinishChoice(){},setStatus(){},setSelectedHair(){},setAppearanceError(){},setPortraitProcessError(){},openDiamondHairOffer:id=>events.push(['offer',id]),applyHair:id=>events.push(['hair',id])};
 run(env,SOURCE_ORIGINAL_HAIR_ID).chooseHair(hair.id);
 if(env.isPremiumHair(hair.id)&&!premium){assert.deepEqual(events,[['offer',hair.id]]);assert.equal(env.thaiPendingHair,undefined)}
 else{assert.deepEqual(events,[],'choosing Studio hair must not run AI');assert.deepEqual(env.thaiPendingHair,{hairId:hair.id,portraitMode:'male',first:false});assert.deepEqual(env.thaiChoiceFlow,{origin:'hair',step:'ready'})}
});
// Exercise actual acknowledgement and outfit handlers, including policy guards.
const flowStart=editor.indexOf(' const createThaiOutfitAi=option=>'),flowEnd=editor.indexOf(' const confirmThaiOutfitAi=',flowStart);
const replacement=editor.slice(editor.indexOf(' const paidReplacementOutfit='),editor.indexOf(' const confirmThaiHair='));
const flow=new Function('env','with(env){'+replacement+editor.slice(flowStart,flowEnd)+';return {acknowledgeThaiHairFirst,createThaiOutfitAi}}');
function fixture(mode='female',changes={}){
 const events=[],hair={hairId:mode==='female'?'seedream-14':'seedream-36',portraitMode:mode,first:false};
 const env={isThaiOutfitPath,templates:[],hairGender:mode,englishFlow:false,easyMode:false,basicFreeHairOnly:false,workEditExhausted:false,showWorkEditLimit:()=>events.push('limit'),thaiPendingHair:hair,thaiChoiceFlow:{origin:'hair',step:'ready'},thaiOutfitAiDraft:null,sourcePhoto:{idpromPortraitMode:mode},onProcessPhoto:()=>events.push('AI'),processRequestRef:{current:false},processActive:false,assetBusy:false,ready:true,state:{current:[]},outputHeads:x=>x,portraitMode:mode,suitNeedsPro:()=>false,setStatus:v=>events.push(['status',v]),setThaiOutfitAiDraft:v=>{env.thaiOutfitAiDraft=v},setThaiPendingHair:v=>{env.thaiPendingHair=v},setThaiChoiceFlow:v=>{env.thaiChoiceFlow=v},setHairGender(){},setSelectedHair:v=>events.push(['hair',v]),setPicker:v=>events.push(['picker',v]),setToolRailOpen(){},setLeftPanelCollapsed(){},setSuitCategoriesOpen(){},setTouchMenu(){},setTouchMore(){},setPortraitChoiceOpen(){},openDiamondHairOffer:()=>events.push('offer'),THAI_BASIC_AI_MESSAGE:'basic',...changes};
 return {env,events,hair,...flow(env)};
}
for(const mode of ['female','male'])test(mode+' hair-first OK opens outfits without AI and automatic outfit retains the hair',()=>{
 const f=fixture(mode);f.acknowledgeThaiHairFirst();assert.equal(f.env.thaiPendingHair,f.hair);assert.deepEqual(f.env.thaiChoiceFlow,{origin:'hair',step:'outfit'});assert(f.events.some(e=>e[0]==='picker'&&e[1]==='suit'));assert(f.events.some(e=>e[0]==='status'&&e[1]==='กรุณาเลือกชุด แล้วเลือกใส่ชุดอัตโนมัติ'));
 const outfit={template:'selected-outfit'};flow(f.env).createThaiOutfitAi(outfit);assert.equal(f.env.thaiPendingHair,f.hair);assert.equal(f.env.thaiOutfitAiDraft.outfit,outfit);assert.equal(f.env.thaiOutfitAiDraft.hair,f.hair.hairId);assert.equal(f.env.thaiChoiceFlow.step,'ready');assert(!f.events.includes('AI'));
});
test('outfit-first still requests a hair choice and rejects stale hair from the other gender',()=>{
 for(const change of [{thaiPendingHair:null,thaiChoiceFlow:null},{thaiPendingHair:{hairId:'old',portraitMode:'male'}}]){const f=fixture('female',change);f.createThaiOutfitAi({template:'chosen'});assert.equal(f.env.thaiPendingHair,null);assert.equal(f.env.thaiChoiceFlow.step,'hair');assert.equal(f.env.thaiOutfitAiDraft.hair,'');assert(!f.events.includes('AI'))}
});
test('Studio acknowledgement respects Easy, English, Basic and in-flight boundaries',()=>{
 for(const change of [{easyMode:true},{englishFlow:true},{basicFreeHairOnly:true},{thaiPendingHair:null},{thaiOutfitAiDraft:{outfit:{}}},{ready:false},{assetBusy:true},{processActive:true},{processRequestRef:{current:true}}]){const f=fixture('female',change);f.acknowledgeThaiHairFirst();assert.deepEqual(f.events,[])}
});
test('automatic outfit keeps existing Basic and Pro entitlement checks',()=>{
 for(const change of [{basicFreeHairOnly:true},{suitNeedsPro:()=>true},{workEditExhausted:true}]){const f=fixture('female',change);f.createThaiOutfitAi({template:'locked'});assert.equal(f.env.thaiOutfitAiDraft,null);assert.equal(f.env.thaiPendingHair,f.hair);assert(!f.events.includes('AI'));assert(!f.events.some(e=>e[0]==='picker'))}
});

test('Thai Studio confirms an automatic outfit from its chosen reference without placing a PNG',async()=>{
 const start=editor.indexOf(' const confirmThaiOutfitAi=async()=>');
 const end=editor.indexOf(' useEffect(()=>{if(!sourcePhoto)',start);
 const calls=[],photo={idpromPortraitMode:'male'},outfit={template:'/assets/job-uniforms/selected.png'};
 const env={englishFlow:false,basicFreeHairOnly:false,sourcePhoto:photo,ready:true,assetBusy:false,processActive:false,processRequestRef:{current:false},suitRequestRef:{current:null},
  thaiOutfitAiDraft:{outfit,portraitMode:'male'},thaiPendingHair:{hairId:'seedream-86'},
  setThaiOutfitAiDraft(){},setThaiPendingHair(){},setThaiChoiceFlow(){},
  processPhoto:async options=>calls.push(options),selectAsset:()=>assert.fail('Automatic outfit must not load a PNG layer')};
 const confirm=Function('env','with(env){'+editor.slice(start,end)+';return confirmThaiOutfitAi}')(env);
 await confirm();
 assert.deepEqual(calls,[{hairId:'seedream-86',portraitMode:'male',outfitTemplate:outfit.template,continueWithoutSave:true,explicitCreate:true,outfitAiCreate:true,confirmLockedLayer:true}]);
});

test('English Studio passes the selected outfit to the automatic request without opening the PNG editor',async()=>{
 const start=editor.indexOf(' const createEnglishPortrait=async');
 const end=editor.indexOf(' const createThaiOutfitAi=',start);
 const calls=[],outfit={template:'/assets/job-uniforms/selected.png'};
 const env={sourcePhoto:{},processActive:false,assetBusy:false,ready:true,processRequestRef:{current:false},state:{current:[]},outputHeads:layers=>layers,
  isPremiumHair:()=>false,englishOutfitAiAllowed:async()=>true,processPhoto:async options=>calls.push(options),selectAsset:()=>assert.fail('Automatic outfit must not load a PNG layer'),
  setEasyFaceFinish(){},setPortraitMode(){},setHairGender(){},setSelectedHair(){},setEnglishStep(){},setEnglishRoute(){},setPortraitChoiceOpen(){},setFemaleFinishChoiceOpen(){},setEnglishInlineAi(){}};
 const create=Function('env','with(env){'+editor.slice(start,end)+';return createEnglishPortrait}')(env);
 await create({outfit,hair:'seedream-86',gender:'male'});
 assert.deepEqual(calls,[{hairId:'seedream-86',portraitMode:'male',outfitTemplate:outfit.template,outfitAiCreate:true,continueWithoutSave:true,explicitCreate:true,generationOptions:{keepCurrentHair:false,preserveHairJobId:''}}]);
});

test('Easy outfit selection stores a reference before creation and never places a PNG',()=>{
 const start=editor.indexOf(' const easyOutfitTemplate=');
 const end=editor.indexOf(' const easyFinishPending=',start);
 const calls=[],option={template:'/assets/job-uniforms/selected.png',gender:'male'};
 const env={ready:true,assetBusy:false,processActive:false,sourcePhoto:{},easyPhotoTypeSelected:true,englishFlow:false,hairGender:'male',templates:[option],layers:[],
  easyOutfitDraft:'',selectedOutfit:()=>'',suitQuotaReached:()=>false,suitNeedsPro:()=>false,trackUniformSelection(){},
  setEasyOutfitDraft(value){env.easyOutfitDraft=value},isPremiumHair:()=>false,
  processPhoto:options=>calls.push(options),selectAsset:()=>assert.fail('Easy outfit selection must not place a PNG layer')};
 const controls=Function('env','with(env){'+editor.slice(start,end)+';return {chooseEasyOutfit,processEasyPhoto}}');
 controls(env).chooseEasyOutfit(option);
 assert.equal(env.easyOutfitDraft,option.template);
 assert.deepEqual(calls,[]);
 controls(env).processEasyPhoto('seedream-86');
 assert.deepEqual(calls,[{hairId:'seedream-86',portraitMode:'male',outfitTemplate:option.template,outfitAiCreate:true,continueWithoutSave:true}]);
});

test('a paid replacement with a valid retained outfit does not reopen the outfit picker',()=>{
 const template='/assets/job-uniforms/female-job-white-button-up-shirt.png';
 const f=fixture('female',{sourcePhoto:{idpromPortraitMode:'female',idpromPaidPhotoReplacement:true,idpromReplacementOutfit:template},templates:[{template,gender:'female'}]});
 f.acknowledgeThaiHairFirst();assert.deepEqual(f.events,[]);assert.equal(f.env.thaiChoiceFlow.step,'ready');
});
