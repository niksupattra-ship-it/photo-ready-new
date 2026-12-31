import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {THAI_ACCOUNT_AUTO5_PACKAGE} from '../package-rules.js';

const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const start=source.indexOf(' // Check stored PromptPay in the background only.'),end=source.indexOf(' // Closing the modal dismisses the visible QR only.',start);
assert(start>0&&end>start);
const record={walletId:'member',jobId:'job-a',paymentIntentId:'pi_fixture',packageKey:'download_159_work_auto5_v1',status:'requires_action',qrImage:'old-qr'};
const topup={...record,jobId:'',packageKey:THAI_ACCOUNT_AUTO5_PACKAGE};
function fixture({stored=record,latest={status:'requires_action'},draft=true,serverReceipt=null,httpOk=true,overrides={}}={}){
 let cleanup,run,raw=stored?JSON.stringify(stored):null,requests=0,rights=[],removed=[],recovery=null,ui=[],listeners={};
 const env={THAI_ACCOUNT_AUTO5_PACKAGE,playAlpha:false,authToken:()=> 'token',currentWalletId:()=> 'member',walletScope:(a,b)=>JSON.stringify([a,b]),qrPaymentRef:{current:null},checkoutBusyRef:{current:false},authSubmitBusyRef:{current:false},checkoutReturnRef:{current:null},
  document:{visibilityState:'visible',addEventListener:(key,fn)=>{listeners[key]=fn},removeEventListener:()=>{}},window:{addEventListener:(key,fn)=>{listeners[key]=fn},removeEventListener:()=>{}},
  AbortController,setInterval:fn=>{run=fn;return 1},clearInterval:()=>{},useEffect:fn=>{cleanup=fn()},appStorage:{getItem:key=>key==='idprom_pending_qr_v1'?raw:null,setItem:(key,value)=>{raw=value},removeItem:key=>{removed.push(key);if(key==='idprom_pending_qr_v1')raw=null}},
  setCheckoutRecovery:value=>{recovery=value},setCheckoutRecoveryMessage:()=>{},setBuyOpen:v=>ui.push(['dialog',v]),setQrPayment:v=>ui.push(['qr',v]),setScreen:v=>ui.push(['screen',v]),acceptWalletRights:v=>rights.push(v),
  loadPurchaseDraft:async()=>draft?{walletId:'member',jobId:'job-a',studio:{layers:[{}]}}:null,walletHeaders:()=>({}),authHeaders:()=>({}),
  requestPromptpay:async url=>{requests++;return {response:{ok:httpOk},data:url.endsWith('/recovery')?{payment:serverReceipt}:{paymentIntentId:'pi_fixture',qrImage:'live-qr',...latest}}},...overrides};
 Function('env','with(env){'+source.slice(start,end)+'}')(env);
 const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
 return {env,flush,run:async()=>{run();await flush()},focus:async()=>{listeners.focus();await flush()},dispose:()=>cleanup?.(),ui,rights,removed,requests:()=>requests,recovery:()=>recovery,raw:()=>raw,setRaw:v=>{raw=v}};
}
test('Android Alpha does not poll or resume a stored payment',async()=>{
 const f=fixture({overrides:{playAlpha:true}});
 await f.flush();
 assert.equal(f.requests(),0);
 assert.equal(f.raw(),JSON.stringify(record));
 assert.deepEqual(f.ui,[]);
 f.dispose();
});
test('normal entry and pending photo or account checkout never open QR or replace editor',async()=>{
 for(const stored of [null,record,topup])for(const status of ['requires_action','processing']){
  const f=fixture({stored,latest:{status}});await f.flush();assert.deepEqual(f.ui,[]);assert.equal(f.requests(),1);
  if(stored){assert.equal(f.recovery().paymentIntentId,stored.paymentIntentId);assert.equal(f.recovery().qrImage,null);assert.equal(f.removed.length,0)}
  f.dispose();
 }
 assert(!source.includes('automaticCheckoutRecoveryRef'));
});
test('a lost browser receipt can be found from the owned server reservation without opening checkout',async()=>{
 for(const status of ['requires_action','processing','succeeded']){
  const f=fixture({stored:null,draft:false,serverReceipt:record,latest:{status,ok:status==='succeeded'}});
  await f.flush();assert.equal(f.requests(),2);assert.equal(f.recovery().status,status);
  assert.equal(f.recovery().qrImage,null);assert.equal(JSON.parse(f.raw()).paymentIntentId,record.paymentIntentId);assert.deepEqual(f.ui,[]);f.dispose();
 }
 const f=fixture({stored:null,serverReceipt:{...record,walletId:'foreign'}});await f.flush();assert.equal(f.requests(),1);assert.equal(f.recovery(),null);assert.equal(f.raw(),null);f.dispose();
});
test('paid account top-up refreshes rights silently and removes only the settled receipt',async()=>{
 const f=fixture({stored:topup,latest:{ok:true,status:'succeeded',thaiAutoRemaining:5}});await f.flush();
 assert.equal(f.rights.length,1);assert.equal(f.rights[0].thaiAutoRemaining,5);assert.equal(f.raw(),null);assert.deepEqual(f.ui,[]);await f.run();assert.equal(f.requests(),2);await f.run();assert.equal(f.requests(),2);f.dispose();
});
test('paid photo remains available for explicit recovery even when local draft is missing',async()=>{
 const f=fixture({draft:false,latest:{ok:true,status:'succeeded',jobId:'job-a'}});await f.flush();
 assert.equal(f.rights.length,1);assert.equal(f.recovery().status,'succeeded');assert.equal(f.recovery().qrImage,null);assert.deepEqual(f.ui,[]);assert.equal(JSON.parse(f.raw()).status,'succeeded');await f.run();assert.equal(f.requests(),1);f.dispose();
});
test('canceled or expired QR never opens; unpaid draft stays recoverable',async()=>{
 for(const status of ['canceled','expired'])for(const stored of [record,topup]){
  const f=fixture({stored,latest:{status}});await f.flush();assert.deepEqual(f.ui,[]);assert.equal(f.rights.length,0);
  if(stored.jobId){assert.equal(f.recovery().status,'canceled');assert.equal(f.recovery().qrImage,null)}else assert.equal(f.raw(),null);
  f.dispose();
 }
});
test('unknown or unavailable status preserves receipt and retries without UI',async()=>{
 for(const httpOk of [true,false]){const f=fixture({latest:{status:'unknown'},httpOk});await f.flush();await f.focus();assert.equal(f.requests(),2);assert.equal(f.raw(),JSON.stringify(record));assert.deepEqual(f.ui,[]);f.dispose()}
});
test('background check skips unsigned, other-account, active checkout and hidden tabs',async()=>{
 for(const overrides of [{authToken:()=>''},{currentWalletId:()=> 'other'},{checkoutBusyRef:{current:true}},{qrPaymentRef:{current:{paymentIntentId:'pi_other'}}},{authSubmitBusyRef:{current:true}},{checkoutReturnRef:{current:{}}},{document:{visibilityState:'hidden',addEventListener(){},removeEventListener(){}}}]){
  const f=fixture({overrides});await f.flush();assert.equal(f.requests(),0);assert.deepEqual(f.ui,[]);f.dispose();
 }
});
test('late status cannot remove a new receipt or update another account',async()=>{
 for(const mode of ['receipt','account','checkout','unmount']){
  let resolve,account='member';const f=fixture({stored:topup,overrides:{currentWalletId:()=>account,requestPromptpay:()=>new Promise(r=>{resolve=r})}});await f.flush();
  assert.equal(typeof resolve,'function');if(mode==='receipt')f.setRaw(JSON.stringify({...topup,paymentIntentId:'pi_new'}));if(mode==='account')account='other';if(mode==='checkout')f.env.checkoutBusyRef.current=true;if(mode==='unmount')f.dispose();
  resolve({response:{ok:true},data:{paymentIntentId:'pi_fixture',status:'succeeded',ok:true}});await f.flush();assert.equal(f.rights.length,0);assert.equal(f.removed.length,0);assert.deepEqual(f.ui,[]);if(mode!=='unmount')f.dispose();
 }
});
test('closing QR dialog clears only visible state and does not touch receipt',()=>{
 const start=source.indexOf(' const closeCreditDialog='),end=source.indexOf(' const CreditUI=',start);
 const calls=[],env={payBusy:false,authSubmitBusyRef:{current:false},authOpen:false,qrPaymentRef:{current:null},setBuyOpen:v=>calls.push(['open',v]),setQrPayment:v=>calls.push(['qr',v]),setAuthOpen:()=>{},setPendingPackage:()=>{}};
 const close=Function('env','with(env){'+source.slice(start,end)+';return closeCreditDialog}')(env);
 close();assert.deepEqual(calls,[['open',false],['qr',null]]);env.payBusy=true;close();assert.equal(calls.length,2);
});
test('explicit account top-up resume works without loading or replacing an image',async()=>{
 const start=source.indexOf(' const resumeStoredCheckout=async'),end=source.indexOf(' // Check stored PromptPay in the background',start);
 for(const status of ['requires_action','processing','succeeded','canceled']){
  const calls=[],qr={current:null},noop=()=>{},env={THAI_ACCOUNT_AUTO5_PACKAGE,checkoutRecovery:topup,checkoutRecoveryBusyRef:{current:false},checkoutBusyRef:{current:false},walletScope:(a,b)=>a+b,authToken:()=> 'token',currentWalletId:()=> 'member',savedWorkOpenRequestRef:{current:0},currentOutputJobRef:{current:'different-photo'},studioData:[{jobId:'different-photo'}],studioDraftRef:{current:null},firstUploadedPhotoRef:{current:{}},window:{confirm:()=>assert.fail('account credit cannot replace photo')},setCheckoutRecoveryMessage:noop,setCheckoutRecoveryBusy:noop,setPayBusy:noop,setPayMsg:noop,setBuyOpen:v=>calls.push(['dialog',v]),setQrPayment:v=>{qr.current=v},qrPaymentRef:qr,appStorage:{getItem:()=>JSON.stringify(topup)},walletHeaders:()=>({}),authHeaders:()=>({}),requestPromptpay:async()=>({response:{ok:true},data:{paymentIntentId:'pi_fixture',packageKey:THAI_ACCOUNT_AUTO5_PACKAGE,jobId:'',status,directCheckout:true,ok:status==='succeeded'}}),finishQrPayment:async()=>calls.push(['settle']),clearQrPayment:()=>calls.push(['clear']),restorePurchaseDraft:()=>assert.fail('must not restore image'),restorePaidCheckoutWork:()=>assert.fail('must not restore image')};
  const resume=Function('env','with(env){'+source.slice(start,end)+';return resumeStoredCheckout}')(env);await resume();
  assert.equal(qr.current.jobId,'');assert.equal(qr.current.accountScope,'tokenmember');assert.equal(qr.current.status,status);assert.deepEqual(calls[0],['dialog',true]);assert.equal(calls.some(x=>x[0]==='settle'),status==='succeeded');assert.equal(calls.some(x=>x[0]==='clear'),status==='canceled');assert.equal(env.checkoutBusyRef.current,false);
 }
});

test('direct PromptPay can reopen immediately with the same receipt after closing its QR',()=>{
 const start=source.indexOf(' const rememberDirectCheckout='),end=source.indexOf(' const startCheckout=',start);
 const record={walletId:'member',jobId:'job-a',sessionId:'es_'+'a'.repeat(36),packageId:'99',packageKey:'download_99_photo_only_v2',amount:99,qrImage:'local-image'};
 let cached,visible,recovery;
 const env={appStorage:{setItem:(_key,value)=>{cached=JSON.parse(value)}},setCheckoutRecovery:value=>{recovery=value},setQrPayment:value=>{visible=value}};
 const remember=Function('env','with(env){'+source.slice(start,end)+';return rememberDirectCheckout}')(env);
 remember(record);
 assert.deepEqual(cached,recovery);
 assert.equal(cached.paymentIntentId,record.sessionId);assert.equal(cached.qrImage,null);
 assert.equal(visible,record);
});
