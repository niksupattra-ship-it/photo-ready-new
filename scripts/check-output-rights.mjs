import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {describePortraitFailure} from '../src/portrait-process-failure.js';
import {fetchOutputRights,outputAccessResult,mergeOutputRights,unavailableOutputRights} from '../src/output-rights.js';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
for(const status of [401,403,404,410,429,500,503]){
 const rights=await fetchOutputRights('paid_job',async()=>({status,ok:false}),{});
 assert.equal(rights.unlocked,null);assert.equal(outputAccessResult([rights]).purchase,false);
}
const failures=[async()=>{throw Error('offline')},async()=>({ok:true,status:200,json:async()=>{throw Error('bad JSON')}}),async()=>({ok:true,status:200,json:async()=>({})})];
for(const request of failures)assert.equal(outputAccessResult([await fetchOutputRights('job',request,{})]).purchase,false);
const granted=await fetchOutputRights('job',async()=>({status:200,ok:true,json:async()=>({unlocked:true,fullEdit:true})}),{});
const denied=await fetchOutputRights('job',async()=>({status:200,ok:true,json:async()=>({unlocked:false,fullEdit:false})}),{});
assert.equal(outputAccessResult([granted]).allowed,true);assert.equal(outputAccessResult([denied]).purchase,true);
assert.equal(outputAccessResult([granted,unavailableOutputRights()]).purchase,false);
assert.equal(outputAccessResult([undefined]).purchase,false);assert.equal(outputAccessResult([]).purchase,false);
assert.equal(mergeOutputRights({job:granted},[['job',unavailableOutputRights()]]).job,granted);
assert.equal(mergeOutputRights({job:granted},[['job',denied]]).job,denied);
let requests=0;
const recovered=await fetchOutputRights('job_paid',async()=>{
 requests++;
 return requests===1?{ok:false,status:503}:{ok:true,status:200,json:async()=>({unlocked:true,fullEdit:false,photoOnly:true})};
},{},{retries:1});
assert.equal(requests,2);assert.equal(recovered.unlocked,true);assert.equal(recovered.fullEdit,false);
for(const [status,code] of [[401,'auth_required'],[403,'output_not_found'],[404,'output_not_found'],[410,'photo_expired']]){
 const failed=await fetchOutputRights('job_paid',async()=>({ok:false,status}),{},{retries:1});
 assert.equal(outputAccessResult([failed]).code,code);
}
assert.equal(outputAccessResult([denied],{purchaseAllowed:false}).purchase,false);
assert.equal(outputAccessResult([denied],{purchaseAllowed:false}).code,'paid_output_pending');
assert.equal(describePortraitFailure({status:401}).code,'auth_required');
assert.equal(describePortraitFailure({status:403}).code,'photo_access_denied');
for(const code of ['premium_hair_required','premium_suit_required','thai_basic_free_hair_only'])assert.equal(describePortraitFailure({status:403,code}).code,'editing_restricted');
const main=await read('src/main.jsx'),editor=await read('src/studio-editor.jsx');
const start=editor.indexOf(' const allowOutput=async'),end=editor.indexOf('\n const [suitPolicy',start);
const makeAllow=new Function('env','with(env){'+editor.slice(start,end)+';return allowOutput;}');
for(const [name,reply,allowed,purchase] of [['paid-zero-credits',granted,true,false],['promo-zero-credits',granted,true,false],['offline',unavailableOutputRights(),false,false],['unpaid',denied,false,true]]){
 const e={accountScope:'A',outputScopeRef:{current:'A'},state:{current:[{jobId:'job'}]},outputHeads:l=>l,warningProofForJob:()=>'fixture',onVerifyOutput:async()=>reply,onSelectSuit:null,outputAccessResult,unavailableOutputRights,mergeOutputRights,setVerifiedJobs:()=>{},sessionUnlockedJobs:{current:new Set()},setStatus:m=>{e.message=m},onRequestUnlock:()=>{e.opened=true}};
 assert.equal(await makeAllow(e)(),allowed,name);assert.equal(!!e.opened,purchase,name);
 if(allowed)assert(e.sessionUnlockedJobs.current.has('job'));
}
let reply=unavailableOutputRights();const retryEnv={accountScope:'A',outputScopeRef:{current:'A'},state:{current:[{jobId:'job'}]},outputHeads:l=>l,warningProofForJob:()=>'fixture',onVerifyOutput:async()=>reply,onSelectSuit:null,outputAccessResult,unavailableOutputRights,mergeOutputRights,setVerifiedJobs:()=>{},sessionUnlockedJobs:{current:new Set()},setStatus:()=>{},onRequestUnlock:()=>{throw Error('must not buy')}};
const retry=makeAllow(retryEnv);assert.equal(await retry(),false);reply=granted;assert.equal(await retry(),true);
let surfaced=false;
const confirmed={...retryEnv,onVerifyOutput:async()=>denied,setSavePopup:()=>{},onDownloadProblem:problem=>{surfaced=problem.code==='paid_output_pending'}};
assert.equal(await makeAllow(confirmed)({confirmedPayment:true,onRetry:()=>{}}),false);
assert.equal(surfaced,true);
const classicStart=main.indexOf(' const requireOutputAccess=async'),classicEnd=main.indexOf('\n useEffect',classicStart);
const classic=new Function('env','with(env){'+main.slice(classicStart,classicEnd)+';return requireOutputAccess}');
for(const r of [unavailableOutputRights(),granted,denied]){const e={verifyOutputRights:async()=>r,currentOutputJobRef:{current:'job'},outputAccessResult,setMsg:()=>{},setPayMsg:()=>{},setTrialPreview:()=>{},setBuyOpen:v=>{e.bought=v}};assert.equal(await classic(e)(),r===granted);assert.equal(!!e.bought,r===denied)}
const redeemText=main.slice(main.indexOf(' const redeemFreeLink=async'),main.indexOf(' const requireOutputAccess=async'));
const promoEnv={claimAccountOutput:async()=>{},refreshWallet:async()=>{},portraitFetch:async()=>({ok:true,json:async()=>({packagePrice:89,processRemaining:2,unlockedJobIds:['job']})}),walletHeaders:()=>({}),currentOutputJobRef:{current:'job'},currentOutputTrialRef:{current:true},studioTrialRef:{current:true},acceptWalletRights:()=>{},setPurchaseEditing:()=>{},setTrialPreview:()=>{},setPayMsg:()=>{},setMsg:()=>{},setBuyOpen:v=>{promoEnv.open=v},setAccountSaveNotice:n=>{promoEnv.notice=n},history:{replaceState:()=>{}},location:{pathname:'/'}};
await new Function('env','with(env){'+redeemText+';return redeemFreeLink}')(promoEnv)('TEST');
assert.equal(promoEnv.open,false);assert.equal(promoEnv.currentOutputTrialRef.current,false);assert.equal(promoEnv.notice.title,'รับเครดิตสำเร็จ');
assert(!main.includes('if(!(await verifyOutputRights(currentOutputJobRef.current)).unlocked)'));
console.log('PASS: paid/promo images at zero credits, offline/timeouts/HTTP failures/malformed responses, retry success, mixed layers, retained verified preview, explicit denial, all legacy output gates and promo success without opening checkout.');
