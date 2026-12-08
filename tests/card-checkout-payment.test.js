import test from 'node:test';
import assert from 'node:assert/strict';
import {registerPromptpayApi} from '../promptpay-api.js';
import {THAI_ACCOUNT_AUTO5_PACKAGE,THAI_PHOTO_ONLY_PACKAGE,THAI_WORK_AUTO5_PACKAGE} from '../package-rules.js';

function fixture(){
 const posts=[],grants=[];
 const api=registerPromptpayApi({get(){},post(){}},{
  directConfig:{enabled:true,apiKey:'fixture',promptpayId:'invalid'},ensureWallet:async()=>{},
  scopeForJob:async()=> 'work:fixture',getAiJobPhotoAvailability:async()=>({status:'completed',hasResult:true}),
  stripePost:async(...args)=>{posts.push(args);throw Error('Unexpected write to Stripe')},
  creditPaid:async(...args)=>{grants.push(args);return {duplicate:false}}
 });
 const request=async body=>{
  let status=200,data;
  const res={set(){return this},status(s){status=s;return this},json(d){data=d;return this}};
  await api.checkout({accountUser:{wallet_id:'wallet',email:'test@example.test'},body,get:()=> 'checkout-attempt-fixture-123'},res);
  return {status,data};
 };
 return {api,request,posts,grants};
}

for(const [packageId,jobId,amount] of [[THAI_PHOTO_ONLY_PACKAGE,'photo',9900],[THAI_WORK_AUTO5_PACKAGE,'photo',15900],[THAI_ACCOUNT_AUTO5_PACKAGE,'',15900]]){
 test('historical card receipts retain their original grants '+packageId,async()=>{
  const f=fixture();
  const session={id:'cs_test_fixture',mode:'payment',currency:'thb',amount_total:amount,payment_status:'unpaid',
   metadata:{wallet_id:'wallet',package_id:packageId,job_id:jobId}};
  await assert.rejects(f.api.settleSession(session,'wallet'));
  await f.api.settleSession({...session,payment_status:'paid'},'wallet');
  assert.deepEqual(f.grants,[['wallet','cs_test_fixture',packageId,jobId]]);
  assert.equal(f.posts.length,0);
 });
}

test('new purchases cannot fall back to legacy Stripe even when direct PromptPay is unavailable',async()=>{
 const f=fixture();
 for(const paymentMethod of ['direct','card','promptpay']){
  const result=await f.request({packageId:'99',jobId:'photo',paymentMethod,embedded:true});
  assert.equal(result.status,503);
  assert.equal(result.data.error,'direct_provider_unavailable');
 }
 assert.equal(f.posts.length,0);
});

test('account credit purchases cannot attach to a photo',async()=>{
 const f=fixture();
 assert.equal((await f.request({packageId:THAI_ACCOUNT_AUTO5_PACKAGE,jobId:'photo'})).status,400);
 assert.equal(f.posts.length,0);
});
