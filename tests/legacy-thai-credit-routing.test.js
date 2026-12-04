import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {downloadHairAllowed,PRODUCTION_HAIR_CATALOG} from '../hairstyle-catalog.js';
const server=await readFile(new URL('../server.js',import.meta.url),'utf8');
function setup({balance=10,auth=true,bundle=null,language='th',metered=false}={}){
 const calls={legacy:0,daily:0};
 const deps={crypto,walletId:()=> 'wallet',isPrivateOwner:()=>false,downloadHairAllowed,PRODUCTION_HAIR_CATALOG,
  getWallet:async()=>({generationRemaining:balance,hairRemaining:0}),reserveCredit:async()=>{calls.legacy++;return {usageId:'use_legacy',generationRemaining:--balance}},
  reserveAvailableThaiWorkAi:async()=>({owned:false}),reserveTrialPreview:async()=>{calls.daily++;return null},trialDeviceFingerprint:()=> 'device',THAI_DAILY_TRIAL_MESSAGE:'daily limit',
  downloadPolicy:{basicThaiAiWork:async()=>null,meteredAiWork:async()=>metered,paidWorkForSource:async()=>''},reserveThaiWorkAi:async()=>bundle||{owned:false}};
 const authorize=Function('deps','with(deps){'+server.slice(server.indexOf('async function requireCredit(req,res,kind){'),server.indexOf('\nconst upload=multer('))+';return requireCredit}')(deps);
 const req={body:{hairId:'seedream-80',interfaceLanguage:language,...(bundle?{downloadWorkId:'work'}:{})},accountUser:auth?{wallet_id:'wallet'}:null,get:()=>''};
 const res={statusCode:200,status(n){this.statusCode=n;return this},json(v){this.body=v;return this}};
 return {calls,req,res,authorize};
}
test('old ten-credit wallet is spent before daily trials and result remains paid',async()=>{
 const x=setup();for(let n=9;n>=0;n--){const credit=await x.authorize(x.req,x.res,'ai-finish');assert.equal(credit.generationRemaining,n);assert.equal(credit.trialPreview,false)}
 assert.equal(x.calls.legacy,10);assert.equal(x.calls.daily,0);
 assert.equal(await x.authorize(x.req,x.res,'hairstyle'),null);assert.equal(x.calls.daily,1);
});
test('copied old wallet cannot spend purchased credits without its account',async()=>{
 const x=setup({auth:false});assert.equal(await x.authorize(x.req,x.res,'hairstyle'),null);assert.equal(x.res.statusCode,401);assert.equal(x.calls.legacy,0);assert.equal(x.calls.daily,0);
});
test('expired or exhausted photo bundle never falls back to legacy credits or daily trials',async()=>{
 for(const error of ['thai_work_ai_expired','thai_work_ai_exhausted']){const x=setup({balance:0,bundle:{owned:true,error}});assert.equal(await x.authorize(x.req,x.res,'hairstyle'),null);assert.equal(x.res.body.error,error);assert.equal(x.calls.legacy+x.calls.daily,0)}
});
test('YouCam uses the same existing five or ten edit grant, including exhausted grants',async()=>{
 const start=server.indexOf('photoEditAccess:async('),end=server.indexOf(',\n freeTrialMessage:',start);let quantity=10,remaining=7,reserves=0;
 const deps={getWallet:async()=>({processRemaining:0}),availableThaiWorkAi:async()=>({remaining:0}),downloadPolicy:{scopeForJob:async()=> 'owned',photoOnly:async()=>false},thaiWorkAiAccess:async()=>({owned:true,automaticEdits:quantity,remaining}),reserveThaiWorkAi:async()=>{reserves++;return {owned:true,credit:{usageId:'ai10_original'}}}};
 const access=Function('deps','with(deps){return ({'+server.slice(start,end)+'}).photoEditAccess}')(deps);
 for(quantity of [10,5]){assert.equal((await access({accountUser:{wallet_id:'wallet'}},'wallet','job',false)).remaining,7);assert.equal((await access({accountUser:{wallet_id:'wallet'}},'wallet','job',true)).credit.usageId,'ai10_original')}
 remaining=0;assert.equal((await access({},'wallet','job',false)).remaining,0);assert.equal(reserves,2);
});

test('new account credits override an old exhausted work and cannot fall back to free source edits after exhaustion',async()=>{
 const x=setup({balance:5,bundle:{owned:true,error:'thai_work_ai_exhausted'},metered:true});
 for(let n=4;n>=0;n--)assert.equal((await x.authorize(x.req,x.res,'ai-finish')).generationRemaining,n);
 assert.equal(await x.authorize(x.req,x.res,'ai-finish'),null);assert.equal(x.res.statusCode,402);assert.equal(x.calls.daily,0);
 const y=setup({balance:0,metered:true});y.req.body.downloadWorkId='new-work';assert.equal(await y.authorize(y.req,y.res,'hairstyle'),null);assert.equal(y.res.body.error,'credit_required');assert.equal(y.calls.daily,0);
});
