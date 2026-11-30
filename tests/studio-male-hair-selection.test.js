import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ENGLISH_MALE_HAIR_CATALOG} from '../english-male-hair-catalog.js';
import {THAI_FREE_MALE_HAIR_IDS} from '../hairstyle-catalog.js';
const editor=await readFile(new URL('../src/studio-editor.jsx',import.meta.url),'utf8');
const start=editor.indexOf(' const chooseHair=id=>'),end=editor.indexOf(' const cancelThaiHair=',start);
const run=new Function('env','with(env){'+editor.slice(start,end)+';return {chooseHair,confirmThaiHair}}');
for(const hair of ENGLISH_MALE_HAIR_CATALOG)for(const premium of [false,true])test(hair.id+' male Studio premium='+premium,()=>{
 const events=[],head={kind:'head',hairId:'old',portraitMode:'male'};
 const env={hairGender:'male',englishFlow:false,englishInlineAi:null,thaiOutfitAiDraft:null,easyMode:false,easyFaceFinish:'natural',processRequestRef:{current:false},processActive:false,assetBusy:false,ready:true,processHairPending:false,state:{current:[head]},sourceLayerRef:{current:null},layerKind:l=>l.kind,canRestoreHair:()=>false,isPremiumHair:id=>!THAI_FREE_MALE_HAIR_IDS.includes(id),premiumHairAllowed:premium,isCurrentMaleHair:id=>ENGLISH_MALE_HAIR_CATALOG.some(h=>h.id===id),isFreeFemaleHair:()=>false,paidHairAccess:false,trialHairRemaining:0,isTrialHairAllowed:()=>true,sourcePhoto:{},currentSuit:'',hairOutfitReference:()=>'actual-outfit',portraitFinishChoice:()=> 'natural',setThaiPendingHair(){},setThaiChoiceFlow(){},setThaiHairFinishChoice(){},setStatus(){},openDiamondHairOffer:id=>events.push(['offer',id]),applyHair:id=>events.push(['hair',id])};
 run(env).chooseHair(hair.id);assert.deepEqual(events,[[env.isPremiumHair(hair.id)&&!premium?'offer':'hair',hair.id]]);
});
