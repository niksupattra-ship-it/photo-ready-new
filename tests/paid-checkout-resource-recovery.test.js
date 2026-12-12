import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {THAI_ACCOUNT_AUTO5_PACKAGE,thaiWorkEditQuantity,THAI_PHOTO_ONLY_PACKAGE,THAI_WORK_AUTO5_PACKAGE} from '../package-rules.js';
const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const start=source.indexOf(' const receivePaidServerResult=async'),end=source.indexOf(' const recoverCheckoutReturn=async',start);
assert(start>0&&end>start);
const image=new Blob(['exact purchased pixels'],{type:'image/png'});
function fixture({draft='oversized',archive=true,serverResult=false,editorFails=false,denied=false,changeAccount=false}={}){
 let wallet='owner';const calls=[],received=[],opened=[];
 const env={walletScope:(a,b)=>a+':'+b,authToken:()=> 'token',currentWalletId:()=>wallet,currentOutputJobRef:{current:''},savedWorkOpenRequestRef:{current:0},walletHeaders:()=>({Authorization:'Bearer fixture'}),
 restorePurchaseDraft:async()=>{calls.push('draft');if(draft==='ready')return {jobId:'paid-job'};if(draft==='missing')return null;throw Object.assign(Error('large project'),{code:'PROJECT_RESOURCE_LIMIT'})},
 portraitFetch:async url=>{calls.push(url);if(changeAccount)wallet='foreign';if(url==='/api/purchased-photos')return {ok:true,json:async()=>({items:archive?[{id:'photo',jobIds:['paid-job'],imageUrl:'/api/purchased-photos/photo/image'}]:serverResult?[{id:'result:paid-job',jobIds:['paid-job'],serverResult:true,imageUrl:'/api/purchased-photos/result/paid-job'}]:[]})};if(url.endsWith('/image')||url.includes('/result/'))return {ok:true,blob:async()=>image};return {ok:!denied,json:async()=>denied?{message:'Access denied'}:{unlocked:true,reconstructed:true,nativeContext:{jobId:'paid-job'}}}},
 receivePurchasedImage:async(blob,context)=>received.push({blob,context}),restoreNativePurchasedEditor:async work=>{calls.push('native-compose');if(editorFails)throw Error('Studio failed to open');return {...work,project:{layers:['same existing result']}}},openAccountWork:async(work,options)=>opened.push({work,options})};
 const recover=Function('env','with(env){'+source.slice(start,end)+';return restorePaidCheckoutWork}')(env);
 return {recover,calls,received,opened};
}
test('a resource-blocked local checkout can deliver the exact paid archive without hydrating layers',async()=>{
 const f=fixture(),result=await f.recover('paid-job');assert.equal(result.delivered,true);assert.equal(f.received[0].blob,image);assert.deepEqual(f.received[0].context.jobIds,['paid-job']);assert.equal(f.opened.length,0);assert(!f.calls.includes('native-compose'));
});
test('missing local storage or a resource failure restores an existing paid server result without a new generation or checkout',async()=>{
 for(const draft of ['missing','oversized']){const f=fixture({draft,archive:false}),result=await f.recover('paid-job');assert.equal(result.recoveredFromServer,true);assert(f.calls.includes('/api/purchased-photos/recover-work/paid-job'));assert.equal(f.opened.length,1);assert.equal(f.opened[0].options.purchasedPhoto,true);assert.equal(f.received.length,0);assert(!f.calls.some(url=>/generate|promptpay|checkout/.test(url)))}
});
test('paid results can be saved without Studio, including when reconstruction fails',async()=>{
 for(const options of [{serverResult:true},{editorFails:true}]){
  const f=fixture({draft:'missing',archive:false,...options});
  const result=await f.recover('paid-job');
  assert.deepEqual(result,{jobId:'paid-job',delivered:true});assert.equal(f.opened.length,0);
  assert.equal(f.received[0].blob,image);
  assert.equal(f.received[0].context.serverResult,true);
  assert.equal(f.received[0].context.archive,undefined);
  assert.equal(f.calls.includes('native-compose'),Boolean(options.editorFails));
 }
});
test('valid exact manual edits stay preferred and make no server fallback request',async()=>{
 const f=fixture({draft:'ready'});assert.equal((await f.recover('paid-job')).jobId,'paid-job');assert.deepEqual(f.calls,['draft']);
});
test('revoked paid access and account changes cannot commit or deliver another account photo',async()=>{
 const f=fixture({archive:false,denied:true});await assert.rejects(f.recover('paid-job'),/Access denied/);assert.equal(f.opened.length,0);assert.equal(f.received.length,0);
 const changed=fixture({changeAccount:true});await assert.rejects(changed.recover('paid-job'),/บัญชีหรืองานเปลี่ยนแล้ว/);assert.equal(changed.opened.length,0);assert.equal(changed.received.length,0);
});

test('a resource failure during real draft preparation leaves the active work identity unchanged',async()=>{
 const a=source.indexOf(' const restorePurchaseDraft=async'),b=source.indexOf(' const fullCatalog=',a),work={current:17};
 const draft={walletId:'owner',jobId:'paid-job',studio:{layers:[{name:'head',source:'fixture'}]}};
 const env={currentWalletId:()=> 'owner',authToken:()=> 'token',savedWorkOpenRequestRef:work,loadPurchaseDraft:async()=>draft,makeSavedProject:async()=>{throw Object.assign(Error('large'),{code:'PROJECT_RESOURCE_LIMIT'})}};
 const restore=Function('env','with(env){'+source.slice(a,b)+';return restorePurchaseDraft}')(env);
 await assert.rejects(restore({jobId:'paid-job'}),{code:'PROJECT_RESOURCE_LIMIT'});assert.equal(work.current,17);assert.equal(draft.studio.layers[0].source,'fixture');
});

test('settled PromptPay can resume without any readable browser draft, after server verification',async()=>{
 const a=source.indexOf(' const resumeStoredCheckout=async'),b=source.indexOf(' // Check stored PromptPay in the background',a);
 const predicate=source.match(/^ const paidWorkEditCount=.*$/m)[0];
 for(const [packageKey,quantity] of [[THAI_PHOTO_ONLY_PACKAGE,0],['download_159_hair_v1',0],['download_159_work_ai10_v3',10],[THAI_WORK_AUTO5_PACKAGE,5]]){
 const events=[];
 const record={walletId:'owner',jobId:'paid-job',paymentIntentId:'pi_paid'},qr={current:null};
 const noop=()=>{};const env={thaiWorkEditQuantity,checkoutRecoveryBusyRef:{current:false},checkoutBusyRef:{current:false},checkoutRecovery:record,walletScope:(a,b)=>a+':'+b,authToken:()=> 'token',currentWalletId:()=> 'owner',savedWorkOpenRequestRef:{current:0},currentOutputJobRef:{current:''},studioData:null,studioDraftRef:{current:null},firstUploadedPhotoRef:{current:null},setCheckoutRecoveryBusy:noop,setCheckoutRecoveryMessage:noop,setPayBusy:noop,setBuyOpen:noop,setPayMsg:noop,setQrPayment:value=>{qr.current=value},qrPaymentRef:qr,appStorage:{getItem:()=>JSON.stringify(record)},walletHeaders:()=>({}),authHeaders:()=>({}),requestPromptpay:async()=>{events.push('status');return {response:{ok:true},data:{ok:true,status:'succeeded',paymentIntentId:'pi_paid',packageKey}}},loadPurchaseDraft:()=>assert.fail('Paid confirmation cannot depend on browser storage'),restorePaidCheckoutWork:async (jobId,options)=>{assert.equal(options.workEditCount,quantity);events.push('restore-paid');return {jobId,delivered:true}},finishQrPayment:async(data,payment)=>{assert.equal(payment.recoveryDelivered,true);events.push('finish')}};
 const resume=Function('env','with(env){'+predicate+';'+source.slice(a,b)+';return resumeStoredCheckout}')(env);
 await resume();assert.deepEqual(events,['status','restore-paid','finish']);assert.equal(env.checkoutBusyRef.current,false);
 }
});

test('card checkout return confirms payment before using the same paid recovery path',async()=>{
 const a=source.indexOf(' const recoverCheckoutReturn=async'),b=source.indexOf(' useEffect(()=>{',a),events=[];
 const env={THAI_ACCOUNT_AUTO5_PACKAGE,THAI_PHOTO_ONLY_PACKAGE,thaiWorkEditQuantity,walletScope:(a,b)=>a+':'+b,authToken:()=> 'token',currentWalletId:()=> 'owner',walletHeaders:()=>({}),currentOutputJobRef:{current:''},requestPromptpay:async(url)=>{assert.equal(url,'/api/payments/confirm');events.push('confirm');return {response:{ok:true},data:{ok:true,jobId:'paid-job'}}},acceptWalletRights:()=>events.push('rights'),restorePaidCheckoutWork:async jobId=>{events.push('restore-paid');return {jobId,delivered:true}},savePaidCheckout:async()=>true,setPurchaseEditing:()=>{},analyticsPurchase:()=>{},appStorage:{removeItem:()=>{}},setPayMsg:()=>{},setBuyOpen:()=>{},history:{replaceState:()=>events.push('done')},location:{pathname:'/'},englishPreviewEnabled:()=>true};
 const recover=Function('env','with(env){'+source.slice(a,b)+';return recoverCheckoutReturn}')(env);
 assert.equal(await recover('cs_paid'),true);assert.deepEqual(events,['confirm','rights','restore-paid','done']);
 events.length=0;
 const id='es_'+'1'.repeat(36);
 assert.equal(await recover(id,{walletId:'owner',confirmed:{ok:true,status:'succeeded',directCheckout:true,sessionId:id,paymentIntentId:id,jobId:'paid-job'}}),true);
 assert.deepEqual(events,['rights','restore-paid','done']);
});


test('a confirmed direct account top-up updates credits in place before any photo recovery',async()=>{
 const start=source.indexOf(' const recoverCheckoutReturn=async'),end=source.indexOf(' useEffect(()=>{',start);
 const noticeStart=source.indexOf(' const notifyCreditTopUp='),noticeEnd=source.indexOf(' const activeThaiEditBalance=',noticeStart);
 const id='es_'+'2'.repeat(36),events=[];
 const env={THAI_ACCOUNT_AUTO5_PACKAGE,THAI_PHOTO_ONLY_PACKAGE,thaiWorkEditQuantity,walletScope:(a,b)=>a+':'+b,authToken:()=> 'token',
  currentWalletId:()=> 'owner',currentOutputJobRef:{current:'open-studio-photo'},
  requestPromptpay:()=>assert.fail('The slip already confirmed the new balance'),
  acceptWalletRights:data=>events.push(['balance',data.thaiAutoRemaining]),
  setThaiEditBalance:value=>events.push(['reset',value]),
  setCreditTopUpNotice:value=>events.push(['notice',value]),
  restorePaidCheckoutWork:()=>assert.fail('Keep the current photo'),savePaidCheckout:()=>assert.fail('The server already saved the top-up photo'),
  analyticsPurchase:()=>{},appStorage:{removeItem:()=>{},getItem:()=>null},setBuyOpen:value=>events.push(['checkout',value]),
  setPayMsg:()=>{},history:{replaceState:()=>{}},location:{pathname:'/'},englishPreviewEnabled:()=>false};
 const recover=Function('env','with(env){'+source.slice(noticeStart,noticeEnd)+source.slice(start,end)+';return recoverCheckoutReturn}')(env);
 const confirmed={walletId:'owner',ok:true,status:'succeeded',directCheckout:true,paymentIntentId:id,sessionId:id,packageKey:THAI_ACCOUNT_AUTO5_PACKAGE,thaiAutoRemaining:5};
 for(const savedPhoto of [false,true]){
  events.length=0;
  const receipt={...confirmed,...(savedPhoto?{savedPhotoJobId:'job_'+'a'.repeat(36)}:{})};
  assert.equal(await recover(id,{walletId:'owner',confirmed:receipt}),true);
  assert.deepEqual(events,[['balance',5],['reset',null],['notice',{scope:'token:owner',remaining:5,savedPhoto}],['checkout',false]]);
  assert.equal(env.currentOutputJobRef.current,'open-studio-photo');
 }
});
