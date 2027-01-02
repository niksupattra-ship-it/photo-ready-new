import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {once} from 'node:events';
import express from 'express';
import {registerPromptpayApi} from '../promptpay-api.js';
import {packageFor,THAI_ACCOUNT_AUTO5_PACKAGE,THAI_PHOTO_ONLY_PACKAGE} from '../package-rules.js';
import {createEasySlip,directPromptpayId,registerDirectPayment,validateDirectSlip} from '../direct-payment.js';
import {createPromptpayIntentStore} from '../promptpay-intent-store.js';
import {createPurchasedPhotoStore} from '../purchased-photo-store.js';
import {pinThaiTopUpPhoto,saveThaiTopUpPhoto} from '../thai-top-up-photo.js';
import {thaiMemberCreditBalance} from '../src/wallet-refresh.js';
const now=Date.now(),phone='0800000000';
const order={amount:159,createdAt:new Date(now-60000).toISOString(),now,promptpayId:phone};
function receipt(){return {success:true,data:{isDuplicate:false,amountInOrder:159,amountInSlip:159,isAmountMatched:true,matchedAccount:{bank:{code:'004'},bankNumber:'0000123456'},rawSlip:{date:new Date(now-1000).toISOString(),countryCode:'TH',transRef:'TEST-REF-001',amount:{amount:159,local:{amount:159,currency:'THB'}},sender:{bank:{id:'014'}},receiver:{bank:{id:'004'},account:{bank:{account:'xxxx123456'},proxy:{type:'MSISDN',account:'080xxx0000'}}}}}}}
test('verified current THB transfer returns an opaque stable reference, never account PII',()=>{
 const x=validateDirectSlip(receipt(),order);assert.match(x.referenceHash,/^[a-f0-9]{64}$/);assert.equal(x.referenceHash,validateDirectSlip(receipt(),order).referenceHash);assert.equal(x.providerDuplicate,false);assert.ok(!JSON.stringify(x).includes(phone));
});
for(const [name,mutate] of [
 ['unverified',r=>{r.success=false}],
 ['wrong amount',r=>{r.data.rawSlip.amount.amount=158}],
 ['wrong account',r=>{r.data.matchedAccount=null}],
 ['name only',r=>{r.data.rawSlip.receiver.account.bank.account='xxxxxxxxxx'}],
 ['wrong bank',r=>{r.data.rawSlip.receiver.bank.id='014'}],
 ['wrong proxy',r=>{r.data.rawSlip.receiver.account.proxy.account='099xxx9999'}],
 ['old slip',r=>{r.data.rawSlip.date=new Date(now-3600000).toISOString()}],
 ['future slip',r=>{r.data.rawSlip.date=new Date(now+3600000).toISOString()}],
 ['foreign currency',r=>{r.data.rawSlip.amount.local.currency='USD'}],
 ['missing reference',r=>{r.data.rawSlip.transRef=''}]
])test('reject '+name,()=>{const x=receipt();mutate(x);assert.throws(()=>validateDirectSlip(x,order))});
test('API key stays server side; provider receives exact server order amount and account flags',async()=>{
 let called=0;const provider=createEasySlip({apiKey:'fixture-secret',promptpayId:phone,fetchImpl:async(url,opts)=>{called++;assert.equal(url,'https://api.easyslip.com/v2/verify/bank');assert.equal(opts.headers.Authorization,'Bearer fixture-secret');const body=JSON.parse(opts.body);assert.equal(body.matchAmount,159);assert.equal(body.matchAccount,true);assert.equal(body.checkDuplicate,true);assert.equal(opts.headers['Content-Type'],'application/json');assert.equal(body.base64,Buffer.from('test').toString('base64'));return {ok:true,json:async()=>receipt()}}});
 assert.deepEqual(directPromptpayId(phone),{msisdn:phone});
 const evidence=await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_test',created_at:order.createdAt},159);
 assert.match(evidence.referenceHash,/^[a-f0-9]{64}$/);assert.equal(called,1);
});
test('QR rejects a recipient or amount that differs from the requested order',async()=>{
 const payload='00020101021229370016A0000006770101110113006680000000053037645406159.005802TH';
 const data={status:200,data:{mime:'image/png',image:'iVBORw0KGgoAAAA=',payload}};
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async()=>({ok:true,json:async()=>data})});
 assert.match(await provider.qr(159),/^data:image\/png;base64,/);
 await assert.rejects(provider.qr(99));
 await assert.rejects(createEasySlip({apiKey:'fixture',promptpayId:'0810000000',fetchImpl:async()=>({ok:true,json:async()=>data})}).qr(159));
});
test('durable claim cannot be reused by a second wallet; retry of same order is idempotent',{skip:!process.env.DIRECT_TEST_DATABASE_URL},async()=>{
 const pool=new pg.Pool({connectionString:process.env.DIRECT_TEST_DATABASE_URL});try{
 const store=createPromptpayIntentStore(pool);
 const make=async w=>{let x=await store.reserve({walletId:w,scope:'account:thai-auto5',packageId:'thai_159_account_auto5_v1',jobId:'',email:'fixture@example.invalid',attempt:'fixture_attempt_1234',channel:'direct'});return store.bind(x.id,{id:'es_'+x.id.slice(4),status:'requires_action'})};
 const one=await make('direct-test-one'),two=await make('direct-test-two');
 const e={referenceHash:'f'.repeat(64),date:new Date().toISOString()};
 const result=await Promise.allSettled([store.claimDirect(one,e),store.claimDirect(two,e)]);assert.equal(result.filter(x=>x.status==='fulfilled').length,1);
 const winner=result[0].status==='fulfilled'?one:two,loser=winner===one?two:one;
 assert.equal((await store.claimDirect(winner,e)).order_id,winner.id);await assert.rejects(store.claimDirect(loser,e),/direct_slip_already_used/);
 assert.equal((await store.pendingDirectClaims()).filter(x=>x.id===winner.id).length,1);
 assert.ok(!(await store.pendingSettlements()).some(x=>x.channel==='direct'));
 }finally{await pool.end()}
});

test('member menu reports one balance and identifies credits tied to purchased photos',()=>{
 const photoBalance={thaiWorkAutoRemaining:5,hasThaiWorkAutoCredits:true};
 assert.deepEqual(thaiMemberCreditBalance({thaiAutoRemaining:0,...photoBalance}),
  {label:'ตัดต่ออัตโนมัติสำหรับรูปที่ซื้อ',amount:5,unit:'ครั้ง'});
 assert.deepEqual(thaiMemberCreditBalance({thaiAutoRemaining:10,...photoBalance}),
  {label:'ตัดต่ออัตโนมัติคงเหลือ (รวมสิทธิ์ตามรูป)',amount:15,unit:'ครั้ง'});
 assert.deepEqual(thaiMemberCreditBalance({thaiAutoRemaining:3,thaiWorkAutoRemaining:0}),
  {label:'เครดิตตัดต่ออัตโนมัติในบัญชี',amount:3,unit:'ครั้ง'});
 assert.equal(thaiMemberCreditBalance({thaiAutoRemaining:0}),null);
 assert.equal(thaiMemberCreditBalance({thaiAutoRemaining:0,thaiWorkAutoRemaining:0}),null);
 assert.equal(thaiMemberCreditBalance({thaiAutoRemaining:0,thaiWorkAutoRemaining:0,hasThaiWorkAutoCredits:true}).amount,0);
});

test('purchased photo balance counts each original once and excludes expired and spent credits',{skip:!process.env.DIRECT_TEST_DATABASE_URL},async t=>{
 process.env.DATABASE_URL=process.env.DIRECT_TEST_DATABASE_URL;
 process.env.PGSSLMODE='disable';
 const {ensureWallet,prepareThaiWorkAi,getThaiWorkCreditBalance}=await import('../payment-store.js');
 const pool=new pg.Pool({connectionString:process.env.DIRECT_TEST_DATABASE_URL});
 t.after(()=>pool.end());
 const wallet=randomUUID(),other=randomUUID();
 await ensureWallet(wallet);
 await ensureWallet(other);
 await prepareThaiWorkAi();
 const root=randomUUID(),second=randomUUID(),expired=randomUUID(),used=randomUUID(),replacement=randomUUID();
 const firstGrant=randomUUID();
 await pool.query(`INSERT INTO thai_work_ai_grants(payment_id,wallet_id,work_id,quantity,expires_at) VALUES
  ($1,$2,$3,5,now()+interval '1 day'),
  ($4,$2,$5,10,now()+interval '1 day'),
  ($6,$2,$7,5,now()-interval '1 day'),
  ($8,$2,$9,5,now()+interval '1 day'),
  ($10,$11,$3,10,now()+interval '1 day')`,
 [firstGrant,wallet,root,randomUUID(),second,randomUUID(),expired,randomUUID(),used,randomUUID(),other]);
 await pool.query('INSERT INTO thai_work_replacements(work_id,wallet_id,payment_id) VALUES($1,$2,$3)',[replacement,wallet,firstGrant]);
 await pool.query(`INSERT INTO credit_usage(id,wallet_id,kind,status,thai_work_id)
  SELECT $5::text || fixture.number::text,$1,'thai-work-ai10',fixture.status,fixture.work
  FROM (VALUES (1,'reserved',$2),(2,'completed',$2),(3,'refunded',$2),
   (4,'completed',$4),(5,'completed',$4),(6,'completed',$4),(7,'completed',$4),
   (8,'completed',$4),(9,'completed',$4),(10,'completed',$3)) AS fixture(number,status,work)`,
 [wallet,root,expired,used,randomUUID()]);
 assert.deepEqual(await getThaiWorkCreditBalance(wallet),{hasThaiWorkAutoCredits:true,thaiWorkAutoRemaining:13});
 assert.deepEqual(await getThaiWorkCreditBalance(other),{hasThaiWorkAutoCredits:true,thaiWorkAutoRemaining:10});
});

test('verified 159 top-up keeps the last completed portrait and five credits across revisits',{skip:!process.env.DIRECT_TEST_DATABASE_URL},async()=>{
 process.env.DATABASE_URL=process.env.DIRECT_TEST_DATABASE_URL;
 process.env.PGSSLMODE='disable';
 const [{ensureWallet,creditPaid},{prepareAiJobStorage},{registerUser}]=await Promise.all([
  import('../payment-store.js'),import('../job-store.js'),import('../auth-store.js')
 ]);
 const pool=new pg.Pool({connectionString:process.env.DIRECT_TEST_DATABASE_URL});
 try{
  const store=createPromptpayIntentStore(pool),photos=createPurchasedPhotoStore(pool);
  const wallet='wal_'+'1'.repeat(48),guest='wal_'+'2'.repeat(48),other='wal_'+'3'.repeat(48),legacy='wal_'+'4'.repeat(48);
  for(const id of [wallet,guest,other,legacy])await ensureWallet(id);
  await Promise.all([prepareAiJobStorage(),store.ready(),photos.ready()]);
  assert.equal((await registerUser('other-topup@example.invalid','fixture-password',other)).ok,true);
  const add=async(id,owner,status,seconds,fields={})=>{
   await pool.query(`INSERT INTO ai_jobs(id,wallet_id,usage_id,status,fields,image,result,completed_at,updated_at)
    VALUES($1,$2,'trial_fixture',$3,$4,'\\x'::bytea,$5,now()+$6::int*interval '1 second',now())`,[id,owner,status,fields,Buffer.from(id),seconds]);
  };
  await add('topup-earlier',wallet,'completed',-90);
  await add('topup-latest',guest,'completed',-60);
  await add('topup-other-account',other,'completed',-30);
  await add('topup-source-file',wallet,'completed',-15,{source_only:true});
  await add('topup-unfinished',wallet,'processing',-5);
  const claim=async(source,target,job,db)=>{
   await db.query('UPDATE ai_jobs SET wallet_id=$1 WHERE id=$2 AND wallet_id=$3',[target,job,source]);
  };
  assert.equal(await pinThaiTopUpPhoto(pool,wallet,other,claim),'topup-earlier');
  const reserve=async(wid,select)=>{
   const row=await store.reserve({walletId:wid,scope:'account:thai-auto5',packageId:THAI_ACCOUNT_AUTO5_PACKAGE,jobId:'',email:'fixture@example.invalid',attempt:'photo_topup_attempt_1234',channel:'direct',pinTopUpPhoto:select});
   return store.bind(row.id,{id:'es_'+row.id.slice(4),status:'requires_action'});
  };
  const order=await reserve(wallet,c=>pinThaiTopUpPhoto(c,wallet,guest,claim));
  assert.equal(order.job_id,'');assert.equal(order.payload.topUpPhotoJobId,'topup-latest');
  assert.deepEqual(await photos.unarchivedResults(wallet),[]);
  await add('topup-newer',wallet,'completed',1);
  const refreshed=await reserve(wallet,c=>pinThaiTopUpPhoto(c,wallet,guest,claim));
  assert.equal(refreshed.payload.topUpPhotoJobId,'topup-latest');
  const verified=receipt();
  delete verified.data.rawSlip.countryCode;
  delete verified.data.rawSlip.receiver.bank;
  verified.data.rawSlip.amount.local={amount:0};
  verified.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:phone};
  const evidence=validateDirectSlip(verified,{amount:159,createdAt:order.created_at,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone},promptpayId:phone});
  await store.claimDirect(order,evidence);
  const pay=()=>creditPaid(wallet,order.intent_id,THAI_ACCOUNT_AUTO5_PACKAGE,'',{includeImageEntitlements:false});
  const first=await pay(),again=await pay();
  assert.equal(first.thaiAutoRemaining,5);assert.equal(first.savedPhotoJobId,'topup-latest');
  assert.equal(again.thaiAutoRemaining,5);assert.equal(again.duplicate,true);assert.equal(again.savedPhotoJobId,first.savedPhotoJobId);
  const items=await photos.unarchivedResults(wallet);
  assert.deepEqual(items.map(item=>item.job_id),['topup-latest']);
  assert.equal(items[0].expires_at-items[0].purchased_at,7*24*60*60*1000);
  assert.equal((await photos.ownedPaidResult(wallet,'topup-latest')).result.toString(),'topup-latest');
  assert.equal(await photos.ownedPaidResult(other,'topup-latest'),null);

  await add('topup-legacy-image',legacy,'completed',-10);
  const old=await reserve(legacy,null);
  await store.claimDirect(old,{referenceHash:'b'.repeat(64),date:new Date().toISOString()});
  await pool.query('INSERT INTO payments(session_id,wallet_id,package_id) VALUES($1,$2,$3)',[old.intent_id,legacy,THAI_ACCOUNT_AUTO5_PACKAGE]);
  await add('topup-after-old-order',legacy,'completed',2);
  assert.equal(await saveThaiTopUpPhoto(pool,legacy),'topup-legacy-image');
  assert.deepEqual((await photos.unarchivedResults(legacy)).map(item=>item.job_id),['topup-legacy-image']);

  const empty='wal_'+'5'.repeat(48);
  await ensureWallet(empty);
  const emptyOrder=await reserve(empty,c=>pinThaiTopUpPhoto(c,empty,null,claim));
  assert.equal(emptyOrder.payload.topUpPhotoJobId,null);
  await add('topup-after-empty-order',empty,'completed',1);
  await store.claimDirect(emptyOrder,{referenceHash:'a'.repeat(64),date:new Date().toISOString()});
  const emptyPayment=await creditPaid(empty,emptyOrder.intent_id,THAI_ACCOUNT_AUTO5_PACKAGE,'',{includeImageEntitlements:false});
  assert.equal(emptyPayment.thaiAutoRemaining,5);
  assert.equal(emptyPayment.savedPhotoJobId,undefined);
  assert.deepEqual(await photos.unarchivedResults(empty),[]);
 }finally{await pool.end()}
});

test('live readiness requires active branch, quota, a linked receiver and both correct QR amounts; caches requests',async()=>{
 const calls=[];
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(url,opts)=>{
  calls.push(url);
  if(url.endsWith('/v2/info'))return {ok:true,json:async()=>({success:true,data:{branch:{isActive:true},application:{quota:{remaining:40}}}})};
  if(url.includes('/v2/bank-accounts'))return {ok:true,json:async()=>({success:true,data:{total:1,items:[{bankCode:'004',bankNumber:'0000123456'}]}})};
  const amount=JSON.parse(opts.body).amount,price=amount.toFixed(2),payload='00020101021229370016A00000067701011101130066800000000530376454'+String(price.length).padStart(2,'0')+price+'5802TH';
  return {ok:true,json:async()=>({status:200,data:{mime:'image/png',image:'iVBORw0KGgoAAAA=',payload}})};
 }});
 assert.equal((await provider.ready()).bankCode,'004');
 assert.equal(calls.length,4);
 assert.equal((await provider.ready()).bankCode,'004');assert.equal(calls.length,4);
 await provider.qr(159);assert.equal(calls.length,4);
});
test('empty quota or unavailable account disables new QR checkout',async()=>{
 let calls=0;
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(url)=>{calls++;
 return {ok:true,json:async()=>url.endsWith('/v2/info')?{success:true,data:{branch:{isActive:true},application:{quota:{remaining:0}}}}:{success:true,data:{total:0,items:[]}}};
 }});
 assert.equal(await provider.ready(),null);assert.equal(await provider.ready(),null);assert.equal(calls,2);
});
test('a slip matched to an unrelated registered account cannot authorize a pinned recipient',()=>{
 assert.throws(()=>validateDirectSlip(receipt(),{...order,registeredAccount:{bankCode:'004',bankNumber:'1111111111'}}));
});

test('switching an unpaid direct order keeps the original receipt verifiable and one active order',{skip:!process.env.DIRECT_TEST_DATABASE_URL},async()=>{
 const pool=new pg.Pool({connectionString:process.env.DIRECT_TEST_DATABASE_URL});
 try{
 const store=createPromptpayIntentStore(pool),base={walletId:'direct-switch-test',scope:'work:switch-fixture',jobId:'',email:'fixture@example.invalid',channel:'direct'};
 const first=await store.reserve({...base,packageId:'download_99_v1',attempt:'switch_attempt_99_001'});
 const old=await store.bind(first.id,{id:'es_'+first.id.slice(4),status:'requires_action'});
 const target={...base,packageId:'download_159_ai5_v1',attempt:'switch_attempt_159_001'};
 assert.equal((await store.reserve(target)).id,old.id);
 assert.equal((await store.reserve({...target,switchDirectId:'es_'+'0'.repeat(36)})).id,old.id);
 const next=await store.reserve({...target,switchDirectId:old.intent_id});
 assert.notEqual(next.id,old.id);
 const current=await store.bind(next.id,{id:'es_'+next.id.slice(4),status:'requires_action'});
 const archived=await store.findByIntent(old.intent_id);
 assert.equal(archived.active,false);assert.equal(archived.state,'direct_switched');
 assert.equal((await store.bind(old.id,{id:old.intent_id,status:'requires_action'})).state,'direct_switched');
 assert.equal((await store.previousDirectOrders(current))[0].id,old.id);
 assert.equal((await store.findActive(base.walletId,base.scope)).id,current.id);
 await store.limitDirectVerification(archived.id,base.walletId);
 const evidence={referenceHash:'e'.repeat(64),date:new Date().toISOString()};
 assert.equal((await store.claimDirect(archived,evidence)).order_id,archived.id);
 assert.ok((await store.pendingDirectClaims()).some(row=>row.id===archived.id));
 await assert.rejects(store.claimDirect(current,evidence),/direct_slip_already_used/);
 const ownEvidence={referenceHash:'d'.repeat(64),date:new Date().toISOString()};
 await store.claimDirect(current,ownEvidence);
 const blocked=await store.reserve({...base,packageId:'download_99_v1',attempt:'switch_attempt_99_002',switchDirectId:current.intent_id});
 assert.equal(blocked.id,current.id);
 }finally{await pool.end()}
});

test('domestic bank receipts without optional currency metadata still require a verified exact amount and recipient',()=>{const x=receipt();delete x.data.rawSlip.countryCode;delete x.data.rawSlip.amount.local;assert.match(validateDirectSlip(x,order).referenceHash,/^[a-f0-9]{64}$/);delete x.data.matchedAccount;assert.throws(()=>validateDirectSlip(x,order),/direct_slip_account_unmatched/)});
test('cached checks are refreshed once when verified bank amount matches but cached order differs',async()=>{let calls=0;const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(url,opts)=>{calls++;const body=JSON.parse(opts.body);assert.equal(body.checkDuplicate,calls===1);const x=receipt();if(calls===1){x.data.isDuplicate=true;x.data.amountInOrder=99;x.data.isAmountMatched=false}return {ok:true,json:async()=>x}}});assert.match((await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_test',created_at:order.createdAt},159)).referenceHash,/^[a-f0-9]{64}$/);assert.equal(calls,2)});

test('Thai numeric ISO codes, lowercase and whitespace normalize without weakening bank verification',()=>{
 for(const [country,currency] of [['TH','764'],[764,764],[' tha ',' thb '],['TH','THB']]){
  const x=receipt();x.data.rawSlip.countryCode=country;x.data.rawSlip.amount.local.currency=currency;assert.match(validateDirectSlip(x,order).referenceHash,/^[a-f0-9]{64}$/);
 }
});
test('domestic non-conversion metadata can be zero only with independently confirmed primary amount',()=>{
 for(const currency of ['THB','764','','000',0]){
  const x=receipt();x.data.rawSlip.amount.local={amount:0,currency};assert.match(validateDirectSlip(x,order).referenceHash,/^[a-f0-9]{64}$/);
  delete x.data.isAmountMatched;assert.throws(()=>validateDirectSlip(x,order),/direct_slip_currency_mismatch/);
 }
});
test('zero conversion with absent country and currency uses the matched registered PromptPay alias',()=>{
 const x=receipt(),pinned={...order,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone}};
 delete x.data.rawSlip.countryCode;
 delete x.data.rawSlip.receiver.bank;
 x.data.rawSlip.amount.local={amount:0};
 x.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:phone};
 assert.equal(validateDirectSlip(x,pinned).referenceHash,validateDirectSlip(receipt(),order).referenceHash);
 for(const change of [
  v=>{delete v.data.isAmountMatched;},
  v=>{v.data.rawSlip.amount.local.currency='USD';},
  v=>{v.data.rawSlip.countryCode='US';},
  v=>{v.data.rawSlip.receiver.account.proxy.account='080xxx9999';},
  v=>{delete v.data.matchedAccount;},
 ]){const bad=structuredClone(x);change(bad);assert.throws(()=>validateDirectSlip(bad,pinned));}
 assert.throws(()=>validateDirectSlip(x,order));
});
test('restart can check a zero conversion receipt against the branch bank with the same original reference',async()=>{
 const x=receipt(),calls=[];
 delete x.data.rawSlip.countryCode;
 x.data.rawSlip.amount.local={amount:0,currency:'000'};
 x.data.isDuplicate=true;
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async url=>{
  calls.push(new URL(url).pathname);
  if(url.includes('/bank-accounts'))return {ok:true,json:async()=>({success:true,data:{total:1,items:[{bankCode:'004',bankNumber:'0000123456'}]}})};
  return {ok:true,json:async()=>x};
 }});
 const evidence=await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_test',created_at:order.createdAt},159);
 assert.equal(evidence.referenceHash,validateDirectSlip(receipt(),order).referenceHash);
 assert.equal(evidence.providerDuplicate,true);
 assert.deepEqual(calls,['/v2/verify/bank','/v2/bank-accounts']);
});
test('explicit foreign country, foreign currency or inconsistent positive local amount is rejected',()=>{
 for(const [country,currency,amount] of [['US','THB',159],['TH','USD',159],['TH','840',0],['TH','THB',158],['TH','000',159]]){
  const x=receipt();x.data.rawSlip.countryCode=country;x.data.rawSlip.amount.local={amount,currency};assert.throws(()=>validateDirectSlip(x,order),/direct_slip_currency_mismatch/);
 }
 const x=receipt();x.data.rawSlip.amount.local={amount:0,currency:'THB'};x.data.rawSlip.amount.amount=158;assert.throws(()=>validateDirectSlip(x,order),/direct_slip_amount_mismatch/);
});

test('missing provider account match is recoverable with exact authenticated bank account and bank code',()=>{
 const x=receipt(),pinned={...order,registeredAccount:{bankCode:'004',bankNumber:'0000123456'}};
 x.data.matchedAccount=null;
 x.data.rawSlip.receiver.account.bank={type:'BANKAC',account:'0000-123456'};
 assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
 assert.throws(()=>validateDirectSlip(x,order),/direct_slip_account_unmatched/);
 x.data.rawSlip.receiver.account.bank.account='xxxx123456';
 assert.throws(()=>validateDirectSlip(x,pinned),/direct_slip_account_unmatched/);
});
test('complete configured PromptPay proxy and registered bank recover missing provider match; masked-only does not',()=>{
 const x=receipt(),pinned={...order,registeredAccount:{bankCode:'004',bankNumber:'0000123456'}};
 x.data.matchedAccount=null;
 x.data.rawSlip.receiver.account.bank={type:'BANKAC',account:'xxxx123456'};
 x.data.rawSlip.receiver.account.proxy={type:'MSISDN',account:'+66800000000'};
 assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
 x.data.rawSlip.receiver.account.proxy.account='080xxx0000';
 assert.throws(()=>validateDirectSlip(x,pinned),/direct_slip_account_unmatched/);
 x.data.rawSlip.receiver.account.proxy.account='0800000001';
 assert.throws(()=>validateDirectSlip(x,pinned),/direct_slip_receiver_mismatch/);
});
test('exact receiver fallback cannot authorize a different bank, conflicting account, amount, or token-only account',()=>{
 const pinned={...order,registeredAccount:{bankCode:'004',bankNumber:'0000123456'}};
 for(const mutate of [
 x=>{x.data.rawSlip.receiver.bank.id='014'},
 x=>{x.data.rawSlip.receiver.account.bank.account='0000999999'},
 x=>{x.data.rawSlip.receiver.account.bank.type='TOKEN'},
 x=>{x.data.rawSlip.amount.amount=99}
 ]){
 const x=receipt();x.data.matchedAccount=null;x.data.rawSlip.receiver.account.bank={type:'BANKAC',account:'0000123456'};x.data.rawSlip.receiver.account.proxy={type:'MSISDN',account:'0800000000'};
 mutate(x);assert.throws(()=>validateDirectSlip(x,pinned));
 }
});
test('recipient fallback reads branch account after restart, never trusts an unregistered destination',async()=>{
 const calls=[],x=receipt();x.data.matchedAccount=null;x.data.rawSlip.receiver.account.bank={type:'BANKAC',account:'0000123456'};
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(url)=>{calls.push(url);return {ok:true,json:async()=>url.includes('/bank-accounts')?{success:true,data:{total:1,items:[{bankCode:'004',bankNumber:'0000123456'}]}}:x}}});
 assert.match((await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_test',created_at:order.createdAt},159)).referenceHash,/^[a-f0-9]{64}$/);
 assert.equal(calls.length,2);
});

test('provider-confirmed PromptPay alias matches even when receiving bank id is absent or differs from registered proxy code',()=>{
 const pinned={...order,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone}};
 for(const rawBank of [undefined,{id:'006'}, {id:'999'}]){
  const x=receipt();x.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:phone};x.data.rawSlip.receiver.bank=rawBank;
  x.data.rawSlip.receiver.account.bank={type:'BANKAC',account:'xxxx123456'};
  assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
 }
});
test('PromptPay matched registration must be the exact configured alias, not another registered account or a masked number alone',()=>{
 const pinned={...order,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone}};
 const x=receipt();x.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:phone};delete x.data.rawSlip.receiver.bank;delete x.data.rawSlip.receiver.account.bank;
 assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
 for(const change of [
  v=>{v.data.matchedAccount.bankNumber='0801110000'},
  v=>{v.data.matchedAccount.bankNumber='080xxx0000'},
  v=>{v.data.matchedAccount.bank.code='004'},
  v=>{v.data.rawSlip.receiver.account.proxy.account='080xxx9999'},
  v=>{v.data.matchedAccount=null}
 ]){
  const bad=structuredClone(x);change(bad);assert.throws(()=>validateDirectSlip(bad,pinned));
 }
 assert.throws(()=>validateDirectSlip(x,{...pinned,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:'0801110000'}}));
});
test('complete registered PromptPay receiver confirms bank-verified wallet transfers without an account match',()=>{
 const pinned={...order,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone}};
 const x=receipt();
 x.data.matchedAccount=null;
 x.data.rawSlip.sender.bank={id:'006'};
 delete x.data.rawSlip.countryCode;
 x.data.rawSlip.amount.local={amount:0};
 x.data.rawSlip.receiver={account:{proxy:{account:'+66800000000'}}};
 assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
 x.data.rawSlip.receiver.account.proxy.type='MSISDN';
 assert.match(validateDirectSlip(x,pinned).referenceHash,/^[a-f0-9]{64}$/);
});

test('an unmatched wallet slip requires an exact registered receiver, expected amount, valid date and bank reference',()=>{
 const pinned={...order,registeredAccount:{bankCode:'PROMPTPAY',bankNumber:phone}};
 const x=receipt();
 x.data.matchedAccount=null;
 x.data.rawSlip.receiver={account:{name:{th:'Registered receiver'},proxy:{account:phone}}};
 for(const change of [
  slip=>{slip.data.rawSlip.receiver.account.proxy.account='080xxx0000';},
  slip=>{slip.data.rawSlip.receiver.account.proxy.account='0801110000';},
  slip=>{delete slip.data.rawSlip.receiver.account.proxy;},
  slip=>{slip.data.rawSlip.receiver.account.proxy.type='EWALLETID';},
  slip=>{slip.data.rawSlip.amount.amount=99;},
  slip=>{slip.data.rawSlip.date=new Date(now-3600000).toISOString();},
  slip=>{slip.data.rawSlip.transRef='';},
  slip=>{slip.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:'0801110000'};},
 ]){
  const bad=structuredClone(x);
  change(bad);
  assert.throws(()=>validateDirectSlip(bad,pinned));
 }
 assert.throws(()=>validateDirectSlip(x,order),/direct_slip_account_unmatched/);
 assert.throws(()=>validateDirectSlip(x,{...pinned,registeredAccount:{bankCode:'006',bankNumber:phone}}),/direct_slip_account_unmatched/);
});

test('an unmatched wallet receipt resolves the exact PromptPay registration within its own branch',async()=>{
 const x=receipt(),calls=[];
 x.data.matchedAccount=null;
 x.data.rawSlip.receiver={account:{proxy:{account:phone}}};
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async url=>{
  calls.push(new URL(url).pathname);
  const data={total:2,items:[{bankCode:'006',bankNumber:'0000123456'},{bankCode:'PROMPTPAY',bankNumber:phone}]};
  return {ok:true,json:async()=>url.includes('/bank-accounts')?{success:true,data}:x};
 }});
 const evidence=await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_fixture',created_at:order.createdAt},159);
 assert.match(evidence.referenceHash,/^[a-f0-9]{64}$/);
 assert.deepEqual(calls,['/v2/verify/bank','/v2/bank-accounts']);
});

test('verification refreshes stale bank registration after dashboard adds a matching PromptPay account',async()=>{
 const calls=[],x=receipt();x.data.matchedAccount={bank:{code:'PROMPTPAY'},bankNumber:phone};delete x.data.rawSlip.receiver.bank;delete x.data.rawSlip.receiver.account.bank;
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(url)=>{calls.push(url);return {ok:true,json:async()=>url.includes('/bank-accounts')?{success:true,data:{total:2,items:[{bankCode:'006',bankNumber:'0000123456'},{bankCode:'PROMPTPAY',bankNumber:phone}]}}:x}}});
 assert.match((await provider.verify({buffer:Buffer.from('test'),mimetype:'image/png'},{intent_id:'es_test',created_at:order.createdAt},159)).referenceHash,/^[a-f0-9]{64}$/);assert.equal(calls.length,2);
});


test('verified direct slips open exactly the selected photo and retry without another provider call',async t=>{
 const app=express(),paid=new Set();
 const rows=new Map(),owner='wallet-owner';
 const row={id:'pqr_'+'a'.repeat(36),intent_id:'es_'+'a'.repeat(36),wallet_id:owner,work_scope:'job:paid-photo',job_id:'paid-photo',
  package_id:THAI_PHOTO_ONLY_PACKAGE,channel:'direct',created_at:new Date(now-60000),active:true};
 rows.set(row.intent_id,row);
 let claim=null,providerChecks=0,finalizations=0;
 const store={
  findByIntent:async id=>rows.get(id),
  directClaim:async id=>id===row.id?claim:null,
  directSlipUploadHold:async()=>null,
  settledDirectSlip:async()=>null,
  limitDirectVerification:async()=>{},
  claimDirect:async(current,evidence)=>claim={order_id:current.id,wallet_id:current.wallet_id,reference_hash:evidence.referenceHash},
  settleDirect:async(id,intentId)=>{
   assert.deepEqual([id,intentId],[row.id,row.intent_id]);finalizations++;
   Object.assign(row,{active:false,state:'succeeded'});
  }
 };
 const data=receipt();
 data.data.amountInOrder=99;data.data.amountInSlip=99;
 data.data.rawSlip.amount={amount:99,local:{amount:99,currency:'THB'}};
 app.use((req,res,next)=>{if(req.get('X-Test-Wallet'))req.accountUser={wallet_id:req.get('X-Test-Wallet')};next()});
 registerPromptpayApi(app,{intentStore:store,directConfig:{enabled:true,apiKey:'fixture',promptpayId:phone,fetchImpl:async()=>{
  providerChecks++;return {ok:true,json:async()=>data};
 }},creditPaid:async(wallet,reference,pack,job,options)=>{
  assert.equal(options.includeImageEntitlements,true);
  assert.deepEqual([wallet,reference,pack,job],[owner,row.intent_id,THAI_PHOTO_ONLY_PACKAGE,'paid-photo']);
  paid.add(reference);return {unlockedJobIds:['paid-photo']};
 }});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve))});
 const root='http://127.0.0.1:'+server.address().port;
 const verify=(wallet,includeSlip=true)=>{
  const body=new FormData();
  if(includeSlip)body.set('image',new Blob(['fixture'],{type:'image/png'}),'slip.png');
  return fetch(root+'/api/payments/direct/'+row.intent_id+'/verify',{method:'POST',body,headers:{'X-Test-Wallet':wallet}});
 };
 assert.equal((await verify('foreign')).status,403);
 assert.equal((await verify(owner,false)).status,400);
 const r=await verify(owner);assert.equal(r.status,200);const settled=await r.json();
 assert.equal(settled.jobId,'paid-photo');assert.equal(settled.status,'succeeded');assert.equal(settled.sessionId,row.intent_id);
 assert.equal((await verify(owner,false)).status,200);
 const status=await fetch(root+'/api/payments/promptpay/'+row.intent_id,{headers:{'X-Test-Wallet':owner}});
 assert.equal((await status.json()).ok,true);
 assert.equal(providerChecks,1);assert.equal(paid.size,1);assert.equal(finalizations,1);
});

test('fourth submission of a paid five-credit slip warns and a further submission holds only that wallet uploads',{skip:!process.env.DIRECT_TEST_DATABASE_URL},async t=>{
 const pool=new pg.Pool({connectionString:process.env.DIRECT_TEST_DATABASE_URL});
 t.after(()=>pool.end());
 const store=createPromptpayIntentStore(pool);
 const wallet='replay-'+randomUUID(),other='other-'+randomUUID(),grants=new Set();
 const reserve=async(walletId,scope)=>{
  const row=await store.reserve({walletId,scope,packageId:THAI_ACCOUNT_AUTO5_PACKAGE,jobId:'',email:'fixture@example.invalid',attempt:randomUUID(),channel:'direct'});
  return store.bind(row.id,{id:'es_'+row.id.slice(4),status:'requires_action'});
 };
 const original=await reserve(wallet,'original'),pending=await reserve(wallet,'pending'),legitimate=await reserve(wallet,'legitimate'),otherOrder=await reserve(other,'pending');
 let checks=0;
 const provider=createEasySlip({apiKey:'fixture',promptpayId:phone,fetchImpl:async(_url,options)=>{
  checks++;
  const {base64}=JSON.parse(options.body);
  const image=Buffer.from(base64,'base64').toString();
  const data=receipt();
  data.data.rawSlip.transRef=image==='original'||image==='crop'?'REPLAY-'+original.id:'NEW-'+(image==='legitimate'?legitimate.id:otherOrder.id);
  data.data.rawSlip.date=new Date().toISOString();
  if(image==='crop')data.data.rawSlip.date=new Date(now-2*86400000).toISOString();
  return {ok:true,json:async()=>data};
 }});
 const app=express();
 app.use((req,_res,next)=>{req.accountUser={wallet_id:req.get('X-Test-Wallet')};next()});
 const direct=registerDirectPayment(app,{store,provider,packageFor,enabled:true,creditPaid:async(_wallet,id)=>{grants.add(id);return {}}});
 app.get('/payment/:id',(req,res)=>direct.status(req,res,req.params.id));
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve))});
 const root='http://127.0.0.1:'+server.address().port;
 const verify=async(row,image,submission=randomUUID())=>{
  const body=new FormData();body.set('image',new Blob([image],{type:'image/png'}),'slip.png');
  const res=await fetch(root+'/api/payments/direct/'+row.intent_id+'/verify',{method:'POST',body,headers:{'X-Test-Wallet':row.wallet_id,'X-Idprom-Slip-Submission':submission}});
  return {...await res.json(),status:res.status};
 };
 const checkStatus=async row=>{
  const res=await fetch(root+'/payment/'+row.intent_id,{headers:{'X-Test-Wallet':row.wallet_id}});
  return (await res.json()).status;
 };
 const first=randomUUID();
 assert.equal((await verify(original,'original',first)).status,200);
 assert.equal((await verify(original,'original',first)).status,200);
 assert.equal(await checkStatus(original),'succeeded');
 assert.equal(checks,1);
 assert.equal((await verify(pending,'original')).error,'direct_slip_already_used');
 assert.equal(checks,1);
 const second=randomUUID();
 assert.equal((await verify(pending,'crop',second)).error,'direct_slip_already_used');
 assert.equal((await verify(pending,'original',second)).error,'direct_slip_already_used');
 assert.equal(checks,2);
 const third=randomUUID();
 const warning=await verify(pending,'original',third);
 assert.equal(warning.status,409);
 assert.equal(warning.error,'direct_slip_replay_warning');
 assert.match(warning.message,/เครดิต 5 ครั้งแล้ว/);
 assert.equal((await verify(pending,'original',third)).error,'direct_slip_replay_warning');
 assert.equal(await store.directSlipUploadHold(wallet),null);
 assert.equal(await checkStatus(original),'succeeded');
 assert.equal(grants.size,1);
 assert.equal((await verify(legitimate,'legitimate')).status,200);
 const held=await verify(pending,'original');
 assert.equal(held.status,429);
 assert.ok(Date.parse(held.blockedUntil)>Date.now());
 assert.equal(checks,3);
 assert.equal((await direct.start(pending)).qrImage,null);
 assert.equal((await verify(pending,'new')).error,'direct_slip_upload_held');
 assert.equal(await checkStatus(original),'succeeded');
 assert.equal((await verify(otherOrder,'original')).status,409);
 assert.equal(await store.directSlipUploadHold(other),null);
 await pool.query("UPDATE promptpay_work_intents SET direct_verified_at=now()-interval '1 minute' WHERE id=$1",[otherOrder.id]);
 assert.equal((await verify(otherOrder,'new')).status,200);
 assert.equal(grants.size,3);
 await pool.query("UPDATE direct_slip_upload_holds SET blocked_until=now()-interval '1 minute' WHERE wallet_id=$1",[wallet]);
 assert.equal(await store.directSlipUploadHold(wallet),null);
 await pool.query("UPDATE direct_slip_replays SET seen_at=now()-interval '25 hours' WHERE wallet_id=$1",[wallet]);
 assert.equal((await verify(pending,'original')).error,'direct_slip_already_used');
 assert.equal(await store.directSlipUploadHold(wallet),null);
});
