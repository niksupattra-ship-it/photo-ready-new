import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerPromptpayApi} from '../promptpay-api.js';
import {THAI_ACCOUNT_AUTO5_PACKAGE} from '../package-rules.js';

test('old PromptPay creation endpoint cannot open a second charge',async()=>{
 const routes={};let writes=0;
 registerPromptpayApi({post:(path,handler)=>routes[path]=handler,get(){}},{stripePost:async()=>{writes++}});
 let status,body;
 const res={set(){return this},status(s){status=s;return this},json(data){body=data;return this}};
 await routes['/api/payments/promptpay']({accountUser:{wallet_id:'wallet'},body:{packageId:'99',jobId:'job',pendingPaymentIntentId:'pi_old'}},res);
 assert.equal(status,410);assert.equal(body.error,'payment_route_retired');assert.equal(writes,0);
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
test('legacy Stripe status and payable links stay separate even for an active QR',async()=>{
 const f=safetyFixture(),out=await f.call();
 assert.equal(out.data.status,'requires_action');assert.equal(out.data.hostedQr,null);assert.equal(out.data.qrImage,null);
 f.setStatus('succeeded');assert.equal((await f.call()).data.ok,true);
});

 test('a failed PromptPay attempt with a Charge stays recoverable and is never automatically canceled',async()=>{
 const f=safetyFixture({chargeAttached:true});f.setStatus('requires_payment_method');
 const out=await f.call();assert.equal(out.data.ok,false);assert.equal(out.data.paymentNeedsReview,true);assert.equal(out.data.paymentProcessing,true);assert.equal(out.data.qrImage,null);
 await f.api.retryReconciliations();assert.deepEqual(f.posts,[]);assert.equal(f.closed.length,0);
 assert.equal((await f.call('POST','/cancel')).status,409);assert.deepEqual(f.posts,[]);
 f.setStatus('succeeded');assert.equal((await f.call()).data.ok,true);assert.equal(f.grants(),1);
 });
