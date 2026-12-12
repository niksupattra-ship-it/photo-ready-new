import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {currentGuideOutfit} from '../src/portrait-guide-outfit.js';
import {SOURCE_ORIGINAL_HAIR_ID} from '../source-original-hair.js';
import {isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
const source=await readFile(new URL('../src/studio-editor.jsx',import.meta.url),'utf8');
const start=source.indexOf(' const paidReplacementOutfit='),end=source.indexOf(' const cancelThaiHair=',start);
const create=env=>Function('env','SOURCE_ORIGINAL_HAIR_ID','with(env){'+source.slice(start,end)+';return confirmThaiHair}')(env,SOURCE_ORIGINAL_HAIR_ID);
function fixture(mode='female',headPresent=true){
 const template='/assets/government-uniforms/'+(mode==='female'?'female-academic':'interior-01')+'.png';
 const head={kind:'head',portraitMode:mode,hairId:mode==='female'?'seedream-80':'seedream-86',femaleEyeStyle:mode==='female'?'makeup':'natural',generatedOutfitTemplate:template};
 const calls=[],statuses=[],upload={idpromPortraitMode:mode};
 const env={isThaiOutfitPath,templates:[],englishFlow:false,processRequestRef:{current:false},processActive:false,assetBusy:false,ready:true,sourcePhoto:upload,state:{current:headPresent?[head]:[]},layerKind:l=>l.kind,thaiPendingHair:{hairId:mode==='female'?'seedream-14':'seedream-36',portraitMode:mode,first:!headPresent},thaiChoiceFlow:{step:'ready'},hairGender:mode,currentSuit:'',hairOutfitReference:h=>currentGuideOutfit(env.state.current,null,h),portraitFinishChoice:(...values)=>values.find(Boolean)||'natural',isFreeFemaleHair:()=>false,sourceLayerRef:{current:null},pendingHairProcessRef:{current:null},firstGenerationHairFor:()=> 'seedream-80',processPhoto:options=>calls.push({kind:'process',options}),applyHair:(...args)=>calls.push({kind:'hair',args}),setStatus:message=>statuses.push(message),setThaiPendingHair(){},setThaiChoiceFlow(){}};
 Object.assign(env,{basicFreeHairOnly:false,easyMode:true,easyOutfitDraft:'',suitRequestRef:{current:null},processEasyPhoto:hair=>calls.push({kind:'new-outfit',hair,template:env.easyOutfitDraft,upload:env.sourcePhoto})});
 return {head,template,upload,calls,statuses,env,confirm:create(env)};
}
test('finished female Easy result changes hair using its retained outfit without selecting a suit',()=>{
 const f=fixture();f.confirm();assert.equal(f.calls.length,1);assert.equal(f.calls[0].kind,'process');assert.deepEqual(f.calls[0].options,{hairId:'seedream-14',portraitMode:'female',continueWithoutSave:true,confirmLockedLayer:true});assert.equal(f.env.sourcePhoto,f.upload);assert.equal(f.env.hairOutfitReference(f.head),f.template);assert.equal(f.statuses.length,0);
});
test('finished male result retains the same direct hairstyle path without selecting a suit',()=>{
 const f=fixture('male');f.confirm();assert.deepEqual(f.calls,[{kind:'hair',args:['seedream-36',{femaleEyeStyle:'natural',portraitMode:'male',confirmLockedLayer:true,appearanceKind:'hair'}]}]);assert.equal(f.statuses.length,0);
});
test('new uploads and finished images without an outfit still require a garment',()=>{
 for(const existing of [true,false]){const f=fixture('female',existing);f.head.generatedOutfitTemplate='';f.confirm();assert.equal(f.calls.length,0);assert.deepEqual(f.statuses,['กรุณาเลือกชุดก่อนสร้างภาพ'])}
});
test('an explicitly selected suit and in-flight guards retain their previous behavior',()=>{
 const f=fixture('female',false);f.env.currentSuit='/assets/job-uniforms/female-job-navy-notch-white-shirt.png';f.confirm();assert.equal(f.calls.length,1);
 for(const change of [{processActive:true},{assetBusy:true},{ready:false},{englishFlow:true},{sourcePhoto:null},{processRequestRef:{current:true}},{suitRequestRef:{current:{kind:'suit'}}}]){const x=fixture();Object.assign(x.env,change);x.confirm();assert.equal(x.calls.length,0)}
});
test('confirming unchanged male hair still creates a new portrait with the most recently selected outfit',()=>{
 const f=fixture('male');
 f.env.thaiPendingHair.hairId=f.head.hairId;
 for(const template of ['/assets/job-uniforms/male-job-black-suit.png',f.template]){
  f.env.easyOutfitDraft=template;f.confirm();
  assert.deepEqual(f.calls.at(-1),{kind:'new-outfit',hair:f.head.hairId,template,upload:f.upload});
 }
 assert.equal(f.calls.length,2);
 f.env.easyOutfitDraft='';f.confirm();assert.equal(f.calls.at(-1).kind,'hair');
});
