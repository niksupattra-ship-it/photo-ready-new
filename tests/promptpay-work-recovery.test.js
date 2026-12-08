import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerPromptpayApi} from '../promptpay-api.js';
import {THAI_ACCOUNT_AUTO5_PACKAGE,THAI_AUTO5_CREDITS} from '../package-rules.js';

async function exercise(oldWallet,oldJob,packageId='89'){
 const routes={};const app={post:(path,handler)=>routes['POST '+path]=handler,get:(path,handler)=>routes['GET '+path]=handler};let adopted=0,posts=0;
 const old={id:'pi_old',status:'requires_action',amount:8900,currency:'thb',metadata:{flow:'idprom_promptpay_v1',wallet_id:oldWallet,job_id:oldJob,package_id:'download_89_v1'},next_action:{promptpay_display_qr_code:{image_url_png:'https://stripe.com/old.png'}}};
 const row={id:'row',wallet_id:'wallet',job_id:'new',package_id:'download_89_v1',email:'a@example.com',idempotency_key:'key',channel:'promptpay',created_at:new Date().toISOString()};
 const store={adopt:async()=>{adopted++;return {...row,intent_id:'pi_old'}},reserve:async()=>row,bind:async()=>{},close:async()=>{},findByIntent:async()=>null};
 registerPromptpayApi(app,{intentStore:store,ensureWallet:async()=>{},getAiJobPhotoAvailability:async()=>({status:'completed',hasResult:true}),scopeForJob:async(w,j)=>'scope:'+j,stripeGet:async()=>old,stripePost:async()=>{posts++;return {id:'pi_new',status:'requires_action',amount:8900,currency:'thb',metadata:{flow:'idprom_promptpay_v1',wallet_id:'wallet',job_id:'new',package_id:'download_89_v1'},next_action:{promptpay_display_qr_code:{image_url_png:'https://stripe.com/new.png'}}}},creditPaid:async()=>({})});
 let status=200,data;const res={set(){return this},status(s){status=s;return this},json(d){data=d;return this}};
 await routes['POST /api/payments/promptpay']({accountUser:{wallet_id:'wallet',email:'a@example.com'},body:{packageId,jobId:'new',pendingPaymentIntentId:'pi_old'},get:()=> '1234567890123456'},res);
 return {status,data,adopted,posts};
}
test('previous QR for another work does not block a new QR or get adopted',async()=>{const r=await exercise('wallet','old');assert.equal(r.status,200);assert.equal(r.data.paymentIntentId,'pi_new');assert.equal(r.adopted,0);assert.equal(r.posts,1)});
test('same work resumes existing QR rather than creating another',async()=>{const r=await exercise('wallet','new');assert.equal(r.status,200);assert.equal(r.data.paymentIntentId,'pi_old');assert.equal(r.adopted,1);assert.equal(r.posts,0)});
test('a different account cannot claim the previous QR',async()=>{const r=await exercise('other','new');assert.equal(r.status,403);assert.equal(r.adopted,0);assert.equal(r.posts,0)});

test('99-baht checkout resumes an owned pending 89-baht QR at its original amount',async()=>{const r=await exercise('wallet','new','99');assert.equal(r.status,200);assert.equal(r.data.paymentIntentId,'pi_old');assert.equal(r.data.amount,89);assert.equal(r.data.packageId,'89');assert.equal(r.adopted,1);assert.equal(r.posts,0)});

test('trial-photo checkout binds the selected render and rejects a sibling QR',async()=>{
 const events=[],routes={};
 const app={post:(path,handler)=>routes[path]=handler,get(){}};
 let heldJob='latest';
 const row=job=>({id:'reserved',wallet_id:'wallet',job_id:job,package_id:'download_99_v1',email:'fixture@example.invalid',idempotency_key:'key',channel:'promptpay'});
 registerPromptpayApi(app,{
  ensureWallet:async()=>{},getAiJobPhotoAvailability:async()=>({status:'completed',hasResult:true}),
  scopeForJob:async()=> 'same-work',
  intentStore:{reserve:async opts=>row(heldJob||opts.jobId),bind:async()=>{}},
  stripePost:async(endpoint,params)=>{
   events.push([endpoint,params['metadata[job_id]']]);
   return {id:'pi_selected',status:'requires_action',amount:9900,currency:'thb',
    metadata:{flow:'idprom_promptpay_v1',wallet_id:'wallet',job_id:params['metadata[job_id]'],package_id:'download_99_v1'},
    next_action:{promptpay_display_qr_code:{image_url_png:'https://stripe.com/selected.png'}}};
  }
 });
 const checkout=async()=>{
  let status=200,data;
  const res={set(){return this},status(value){status=value;return this},json(value){data=value;return this}};
  await routes['/api/payments/promptpay']({
   accountUser:{wallet_id:'wallet'},body:{packageId:'99',jobId:'first',exactPhoto:true},get:()=> '1234567890123456'
  },res);
  return {status,data};
 };
 const blocked=await checkout();
 assert.equal(blocked.status,409);assert.equal(blocked.data.error,'checkout_photo_mismatch');assert.deepEqual(events,[]);
 heldJob=null;
 const selected=await checkout();
 assert.equal(selected.status,200);assert.equal(selected.data.jobId,'first');assert.deepEqual(events,[['payment_intents','first']]);
});

test('159-baht account top-up works without a photo, while 99 still needs a completed photo',async()=>{
 const routes={},grants=new Set();
 const app={post:(path,handler)=>routes[path]=handler,get:(path,handler)=>routes[path]=handler};
 let row,intent,stripeCalls=0;
 registerPromptpayApi(app,{
  ensureWallet:async()=>{},getAiJobPhotoAvailability:async()=>({status:'queued'}),
  scopeForJob:async()=>assert.fail('Credit-only checkout must not resolve a photo'),
  intentStore:{
   reserve:async input=>{assert.equal(input.scope,'account:thai-auto5');return row={id:'row',wallet_id:input.walletId,package_id:input.packageId,job_id:input.jobId,email:input.email,idempotency_key:'fixture',channel:'promptpay'}},
   bind:async(_id,payment)=>{row.intent_id=payment.id},
   findByIntent:async id=>row?.intent_id===id?row:null,close:async()=>true
  },
  stripePost:async(_path,params)=>{
   stripeCalls++;assert.equal(params.amount,15900);
   return intent={id:'pi_credit5',status:'requires_action',amount:15900,currency:'thb',metadata:{
    flow:'idprom_promptpay_v1',wallet_id:params['metadata[wallet_id]'],package_id:params['metadata[package_id]']
   },next_action:{promptpay_display_qr_code:{image_url_png:'https://stripe.com/qr.png'}}};
  },
  stripeGet:async()=>intent,
  creditPaid:async(wallet,id,offer,job)=>{assert.equal(wallet,'member');assert.equal(offer,THAI_ACCOUNT_AUTO5_PACKAGE);assert.equal(job,'');grants.add(id);return {thaiAutoRemaining:grants.size*THAI_AUTO5_CREDITS}}
 });
 const request=async(path,body={},wallet='member')=>{
  let status=200,data;
  const res={set(){return this},status(value){status=value;return this},json(value){data=value;return this}};
  await routes[path]({accountUser:{wallet_id:wallet,email:'test@example.invalid'},body,params:{id:'pi_credit5'},get:()=> '1234567890123456'},res);
  return {status,data};
 };
 const create='/api/payments/promptpay',poll=create+'/:id';
 assert.equal((await request(create,{packageId:'99'})).data.error,'image_required');
 assert.equal((await request(create,{packageId:'99',jobId:'queued'})).data.error,'image_required');
 assert.equal((await request(create,{packageId:THAI_ACCOUNT_AUTO5_PACKAGE,jobId:'queued'})).data.error,'unexpected_photo');
 const qr=await request(create,{packageId:THAI_ACCOUNT_AUTO5_PACKAGE});
 assert.equal(qr.status,200);assert.equal(qr.data.packageId,'159');assert.equal(qr.data.jobId,'');
 assert.equal(stripeCalls,1);
 assert.equal((await request(poll,{},'other')).status,403);assert.equal(grants.size,0);
 intent={...intent,status:'succeeded',amount_received:15900};
 for(let attempt=0;attempt<2;attempt++){const settled=await request(poll);assert.equal(settled.data.ok,true);assert.equal(settled.data.thaiAutoRemaining,5)}
 assert.equal(grants.size,1);
 // The worker may have closed the settled reservation before the customer
 // retries checkout. The exact old receipt still wins over a fresh attempt.
 row=null;
 for(let attempt=0;attempt<2;attempt++){
  const recovered=await request(create,{packageId:THAI_ACCOUNT_AUTO5_PACKAGE,pendingPaymentIntentId:intent.id});
  assert.equal(recovered.status,200);assert.equal(recovered.data.status,'succeeded');
  assert.equal(recovered.data.paymentIntentId,intent.id);assert.equal(recovered.data.thaiAutoRemaining,5);
 }
 assert.equal((await request(create,{packageId:THAI_ACCOUNT_AUTO5_PACKAGE,pendingPaymentIntentId:intent.id},'other')).status,403);
 assert.equal(stripeCalls,1);assert.equal(grants.size,1);
});

test('an active PromptPay QR cannot be canceled by an older client while a transfer may be in flight',async()=>{
 const routes={};
 const app={post:(path,handler)=>routes[path]=handler,get(){}};
 const intent={id:'pi_active',status:'requires_action',amount:15900,currency:'thb',
  metadata:{flow:'idprom_promptpay_v1',wallet_id:'wallet',package_id:THAI_ACCOUNT_AUTO5_PACKAGE},
  next_action:{promptpay_display_qr_code:{expires_at:Math.floor(Date.now()/1000)+60}}};
 let cancellations=0,status,body;
 registerPromptpayApi(app,{intentStore:{findByIntent:async()=>null},stripeGet:async()=>intent,
  stripePost:async()=>{cancellations++;return {...intent,status:'canceled'}}});
 const res={status(value){status=value;return this},json(value){body=value;return this}};
 await routes['/api/payments/promptpay/:id/cancel']({accountUser:{wallet_id:'wallet'},params:{id:intent.id}},res);
 assert.equal(status,409);
 assert.equal(body.error,'payment_qr_active');
 assert.equal(cancellations,0);
});

function safetyFixture({conflict=false,covered=false,expiry=Math.floor(Date.now()/1000)+600,refreshStatus=null,postFails=false,chargeAttached=false,hostedQr='https://payments.stripe.com/promptpay/fixture'}={}){
 const routes={},posts=[],watches=[],closed=[];let grants=0,reads=0,watched=null;
 let intent={id:'pi_safety',status:'requires_action',amount:15900,amount_received:0,currency:'thb',...(chargeAttached?{latest_charge:'ch_attempt'}:{}),metadata:{flow:'idprom_promptpay_v1',wallet_id:'wallet',job_id:'job',package_id:'download_159_work_auto5_v1'},next_action:{promptpay_display_qr_code:{expires_at:expiry,image_url_png:'https://stripe.com/qr.png',hosted_instructions_url:hostedQr}}};
 const row={id:'row',intent_id:intent.id,wallet_id:'wallet',work_scope:'work',job_id:'job',package_id:intent.metadata.package_id,channel:'promptpay'};
 const store={findByIntent:async()=>conflict?watched:row,adopt:async()=>({...row,intent_id:'pi_canonical'}),watchPending:async({intent})=>{watches.push(intent.id);return watched={...row,watch_pending:true}},bind:async()=>{},close:async(...args)=>{closed.push(args);return true},findActive:async()=>row,finishReconcile:async()=>{},pendingSettlements:async()=>[row],pendingReconciliations:async()=>[],reserve:async()=>row};
 const api=registerPromptpayApi({post:(p,h)=>routes['POST '+p]=h,get:(p,h)=>routes['GET '+p]=h},{intentStore:store,stripeGet:async()=>{reads++;if(refreshStatus&&reads>=2)intent={...intent,status:refreshStatus,amount_received:refreshStatus==='succeeded'?15900:0};return intent},stripePost:async path=>{posts.push(path);if(postFails){intent={...intent,status:'succeeded',amount_received:15900};throw Error('Stripe race')}return intent={...intent,status:'canceled'}},scopeForJob:async()=> 'work',hasWorkAiPurchase:async()=>covered,walletRights:async()=>({}),creditPaid:async()=>{grants++;return {workRemaining:5}}});
 const call=async(method='GET',suffix='',query)=>{let status=200,data;const res={set(){return this},status(s){status=s;return this},json(d){data=d;return this}};await routes[method+' /api/payments/promptpay/:id'+suffix]({accountUser:{wallet_id:'wallet'},params:{id:intent.id},query},res);return {status,data}};
 return {call,api,posts,watches,closed,grants:()=>grants,setStatus(status){intent={...intent,status,amount_received:status==='succeeded'?15900:0}}};
}
test('old conflicting QR is watched, not canceled or displayed',async()=>{const f=safetyFixture({conflict:true});const out=await f.call();assert.equal(out.data.status,'requires_action');assert.equal(out.data.paymentProcessing,true);assert.equal(out.data.qrImage,null);assert.deepEqual(f.watches,['pi_safety']);assert.deepEqual(f.posts,[]);assert.equal(f.closed.length,0)});
test('already-covered work keeps the payable QR alive for reconciliation',async()=>{const f=safetyFixture({covered:true});assert.equal((await f.call()).data.status,'work_unlocked');assert.equal((await f.call('POST','/cancel')).data.status,'work_unlocked');assert.deepEqual(f.posts,[]);assert.equal(f.closed.length,0)});
test('expired QR remains pending during the settlement grace period and can still grant rights',async()=>{const f=safetyFixture({expiry:Math.floor(Date.now()/1000)-30});assert.equal((await f.call()).data.paymentProcessing,true);assert.equal((await f.call('POST','/cancel')).status,409);await f.api.retryReconciliations();assert.deepEqual(f.posts,[]);assert.equal(f.grants(),0);f.setStatus('succeeded');assert.equal((await f.call()).data.ok,true);assert.equal(f.grants(),1)});
test('expiration cleanup re-reads Stripe and settles payment confirmed during that read',async()=>{const f=safetyFixture({expiry:Math.floor(Date.now()/1000)-660,refreshStatus:'succeeded'});assert.equal((await f.call('POST','/cancel')).data.ok,true);assert.equal(f.grants(),1);assert.deepEqual(f.posts,[])});
test('expiration cleanup settles payment if cancel loses a Stripe race',async()=>{const f=safetyFixture({expiry:Math.floor(Date.now()/1000)-660,postFails:true});assert.equal((await f.call('POST','/cancel')).data.ok,true);assert.equal(f.grants(),1);assert.equal(f.posts.length,1)});
test('expired unpaid QR can close only after the safety interval',async()=>{const f=safetyFixture({expiry:Math.floor(Date.now()/1000)-660});assert.equal((await f.call('POST','/cancel')).data.status,'canceled');assert.equal(f.posts.length,1);assert.equal(f.grants(),0)});
test('background polling cannot cancel an active QR',async()=>{const f=safetyFixture();await f.api.retryReconciliations();assert.deepEqual(f.posts,[]);assert.equal(f.closed.length,0)});
test('passive page status does not cancel an expired QR and still settles a confirmed transfer',async()=>{
 const f=safetyFixture({expiry:Math.floor(Date.now()/1000)-660});
 assert.equal((await f.call('GET','',{observe:'1'})).data.paymentProcessing,true);assert.deepEqual(f.posts,[]);
 f.setStatus('succeeded');assert.equal((await f.call('GET','',{observe:'1'})).data.ok,true);assert.equal(f.grants(),1);
});
test('Stripe-hosted instructions are available only for the active, verified payment',async()=>{
 const url='https://payments.stripe.com/promptpay/fixture',active=safetyFixture();
 assert.equal((await active.call()).data.hostedQr,url);
 assert.equal((await active.call('GET','',{observe:'1'})).data.hostedQr,null);
 for(const hostedQr of ['http://payments.stripe.com/fixture','https://stripe.com.invalid/fixture','https://fixture@stripe.com/']){
  const invalid=safetyFixture({hostedQr});assert.equal((await invalid.call()).data.hostedQr,undefined);
 }
 for(const options of [{conflict:true},{covered:true},{expiry:Math.floor(Date.now()/1000)-60}])assert(!(await safetyFixture(options).call()).data.hostedQr);
 active.setStatus('succeeded');assert(!(await active.call()).data.hostedQr);
});

 test('a failed PromptPay attempt with a Charge stays recoverable and is never automatically canceled',async()=>{
 const f=safetyFixture({chargeAttached:true});f.setStatus('requires_payment_method');
 const out=await f.call();assert.equal(out.data.ok,false);assert.equal(out.data.paymentNeedsReview,true);assert.equal(out.data.paymentProcessing,true);assert.equal(out.data.qrImage,null);
 await f.api.retryReconciliations();assert.deepEqual(f.posts,[]);assert.equal(f.closed.length,0);
 assert.equal((await f.call('POST','/cancel')).status,409);assert.deepEqual(f.posts,[]);
 f.setStatus('succeeded');assert.equal((await f.call()).data.ok,true);assert.equal(f.grants(),1);
 });
