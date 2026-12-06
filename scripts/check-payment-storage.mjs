import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createThaiWorkAiCredits,grantThaiAccountCredits,grantThaiPhotoOffer,THAI_WORK_AI_PACKAGE} from '../thai-work-ai-credits.js';
import {readFile} from 'node:fs/promises';
import {PACKAGES,packageFor,remaining,THAI_WORK_AUTO5_PACKAGE,thaiWorkEditQuantity} from '../package-rules.js';

// Optional test dependency only: PGLITE_MODULE may point to a temporary install.
// All SQL executes in an in-memory PostgreSQL engine; DATABASE_URL is ignored.
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite(),queries=[];
const paymentSource=await readFile(new URL('../payment-store.js',import.meta.url),'utf8');
const jobSource=await readFile(new URL('../job-store.js',import.meta.url),'utf8');
const pool={query:async(sql,params=[])=>{queries.push(sql);const result=await db.query(sql,params);return {...result,rowCount:result.rowCount??result.affectedRows??result.rows.length}},connect:async()=>({...pool,release(){}})};
const pg={Pool:class{constructor(){return pool}}};
const processFixture={env:{DATABASE_URL:'postgres://localhost/isolated-test',PGSSLMODE:'disable'}};
function load(source,names){return new Function('crypto','pg','packageFor','remaining','process','createThaiWorkAiCredits','grantThaiAccountCredits','grantThaiPhotoOffer','THAI_WORK_AI_PACKAGE','THAI_WORK_AUTO5_PACKAGE','thaiWorkEditQuantity',source.replace(/^import .*;\n/gm,'').replace(/export /g,'')+'\nreturn {'+names.join(',')+'};')(crypto,pg,packageFor,remaining,processFixture,createThaiWorkAiCredits,grantThaiAccountCredits,grantThaiPhotoOffer,THAI_WORK_AI_PACKAGE,THAI_WORK_AUTO5_PACKAGE,thaiWorkEditQuantity)}
const storeNames=['newWallet','getWallet','creditPaid','reserveCredit','commitCredit','refundCredit','imageEntitlements','currentPaymentSchema','ready','reserveUsdPremiumCredit','reserveThaiAiEdit','thaiAiEditAccess','ensureWallet','reserveThaiWorkAi','reserveThaiAccountCredit','reserveTrialPreview','trialOptionAccess','thaiDailyOutfitAiAccess','englishDailyAiOutfitAccess'];
const store=load(paymentSource,storeNames),jobs=load(jobSource,['createAiJob','claimAiJob','completeAiJob','settleAiJobDelivery','queueFemaleAlternateFinish','claimFemaleAlternateFinish','completeFemaleAlternateFinish','failFemaleAlternateFinish','ready']);
let passed=0;
async function check(name,run){await run();passed++;console.log('PASS '+name)}
const row=async(sql,params=[])=> (await db.query(sql,params)).rows[0];
try{
 await check('fresh schema initializes all payment and premium tables',async()=>{await store.newWallet();await jobs.ready();assert.equal(await store.currentPaymentSchema(),true);assert(await row("SELECT 1 FROM pg_class WHERE relname='premium_hair_unlocks'"))});
 await check('free attempts share the Bangkok-day allowance across Thai and English, browser and account',async()=>{
  const wallet='daily-account',guest='daily-guest',device='daily-device';
  await store.ensureWallet(wallet);await store.ensureWallet(guest);
  assert.equal((await store.trialOptionAccess(guest,device)).trialRemaining,1);
  const first=await store.reserveTrialPreview(guest,device);
  assert.equal(first.trialRemaining,0);
  assert(await store.commitCredit(first.usageId));
  assert.equal((await store.englishDailyAiOutfitAccess(wallet,device)).remaining,0);
  assert.equal((await store.thaiDailyOutfitAiAccess(guest,device)).dailyTrialLimitReached,true);
  assert.equal(await store.reserveTrialPreview(wallet,device),null);
  assert.equal(await store.reserveTrialPreview(guest,'another-device'),null);
  assert.equal((await store.trialOptionAccess(wallet,'another-device')).trialRemaining,1);
  await db.query("UPDATE trial_previews SET created_at=(date_trunc('day',now() AT TIME ZONE 'Asia/Bangkok') AT TIME ZONE 'Asia/Bangkok')-interval '1 second' WHERE id=$1",[first.usageId]);
  assert.equal((await store.trialOptionAccess(wallet,device)).trialRemaining,1);
  await db.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column) VALUES('old-english-slot',$1,'english-daily-ai-outfit','completed','english-daily-ai-outfit')",[wallet]);
  assert.equal((await store.englishDailyAiOutfitAccess(wallet,device)).remaining,0);
 });
 await check('free network quota spans new browsers and wallets, clears on refund and follows Bangkok midnight',async()=>{
  const wallets=['trial-browser-one','trial-browser-two','trial-browser-three'];
  for(const wallet of wallets)await store.ensureWallet(wallet);
  const identity=(index,networkKey='trial-network-fixture')=>({fingerprint:'trial-browser-'+index,networkKey});
  const [one,two,three]=wallets;
  const first=await store.reserveTrialPreview(one,identity(1));
  assert.equal(first.trialRemaining,0);
  assert.equal((await store.trialOptionAccess(two,identity(2))).trialRemaining,0);
  assert.equal(await store.reserveTrialPreview(two,identity(2)),null);
  assert.equal((await store.thaiDailyOutfitAiAccess(three,identity(3))).dailyTrialLimitReached,true);
  assert.equal((await store.trialOptionAccess(three,identity(3,'another-network'))).trialRemaining,1);
  assert.equal((await store.trialOptionAccess(one,identity(4,'another-network'))).trialRemaining,0);
  assert(await store.refundCredit(first.usageId));
  assert.equal((await store.trialOptionAccess(three,identity(3))).trialRemaining,1);
  const replacement=await store.reserveTrialPreview(three,identity(3));
  assert.equal(replacement.trialRemaining,0);
  assert(await store.commitCredit(replacement.usageId));
  assert.equal(await store.reserveTrialPreview(two,identity(2)),null);
  await db.query("UPDATE trial_daily_devices SET trial_day=trial_day-1 WHERE trial_id=$1",[replacement.usageId]);
  assert.equal((await store.trialOptionAccess(two,identity(2))).trialRemaining,1);
 });
 await check('trial settlement releases queued cancellations and preserves attempts after processing starts',async()=>{
  const wallet='trial-cancel',device='trial-cancel-device';
  await store.ensureWallet(wallet);
  const image={buffer:Buffer.from('input')};
  for(const started of [false,true]){
   const credit=await store.reserveTrialPreview(wallet,device);
   const id=await jobs.createAiJob({walletId:wallet,usageId:credit.usageId,fields:{delivery_pending:true},image});
   if(started)await jobs.claimAiJob(id);
   assert.equal((await jobs.settleAiJobDelivery(id,wallet,'cancel')).status,200);
   assert.equal((await store.trialOptionAccess(wallet,device)).trialRemaining,started?0:1);
  }
  assert.equal((await store.getWallet(wallet)).generationRemaining,0);
 });
 await check('five paid Thai account edits share one balance; cancelled images and failed alternates return to that balance',async()=>{
  const wallet='thai-auto5',image={buffer:Buffer.from('portrait')};
  const fields={femaleFinishSingleVersion:'female-single-finish-v1',portraitMode:'female',femaleEyeStyle:'natural',downloadWorkId:'work',delivery_pending:true};
  await store.ensureWallet(wallet);
  await grantThaiAccountCredits(db,wallet,5);
  const cancelled=await store.reserveThaiAccountCredit(wallet,'hairstyle');
  const cancelledId=await jobs.createAiJob({walletId:wallet,usageId:cancelled.usageId,fields,image});
  assert.equal((await jobs.settleAiJobDelivery(cancelledId,wallet,'cancel')).status,200);
  assert.equal((await jobs.settleAiJobDelivery(cancelledId,wallet,'cancel')).status,200);
  assert.deepEqual(await row('SELECT thai_auto_remaining,generation_remaining,hair_remaining,full_edit_remaining FROM wallets WHERE id=$1',[wallet]),{thai_auto_remaining:5,generation_remaining:0,hair_remaining:0,full_edit_remaining:0});
  const first=await store.reserveThaiAccountCredit(wallet,'ai-finish');
  const id=await jobs.createAiJob({walletId:wallet,usageId:first.usageId,fields,image});
  await jobs.claimAiJob(id);await jobs.completeAiJob(id,Buffer.from('original'));
  assert.equal((await jobs.settleAiJobDelivery(id,wallet,'confirm')).status,200);
  const queue=()=>jobs.queueFemaleAlternateFinish(id,wallet,'makeup','original','',null,dbClient=>store.reserveThaiAccountCredit(wallet,'ai-finish',dbClient));
  assert.equal((await queue()).status,202);assert.equal((await queue()).status,202);
  assert.equal((await store.getWallet(wallet)).thaiAutoRemaining,3);
  await jobs.claimFemaleAlternateFinish(id);await jobs.failFemaleAlternateFinish(id,'makeup');
  assert.equal((await store.getWallet(wallet)).thaiAutoRemaining,4);
  assert.equal((await queue()).status,202);await jobs.claimFemaleAlternateFinish(id);
  assert(await jobs.completeFemaleAlternateFinish(id,wallet,'makeup',Buffer.from('alternate')));
  for(let n=2;n>=0;n--){const credit=await store.reserveThaiAccountCredit(wallet,'hairstyle');assert.equal(credit.thaiAutoRemaining,n);assert(await store.commitCredit(credit.usageId))}
  const remaining=await store.getWallet(wallet);
  assert.equal(remaining.thaiAutoRemaining,0);assert.equal(remaining.hasThaiAutoCredits,true);
  assert.equal(await store.reserveThaiAccountCredit(wallet,'hairstyle'),null);
  assert.equal((await queue()).status,200);
 });
 await check('alternate finishes reserve once, reuse delivered results at zero, and refund failed attempts',async()=>{
  const wallet='trial-finish',device='trial-finish-device';
  await store.ensureWallet(wallet);
  const base=await store.reserveTrialPreview(wallet,device);
  const fields={femaleFinishSingleVersion:'female-single-finish-v1',portraitMode:'female',femaleEyeStyle:'natural',downloadWorkId:'work',delivery_pending:true};
  const id=await jobs.createAiJob({walletId:wallet,usageId:base.usageId,fields,image:{buffer:Buffer.from('input')}});
  await jobs.claimAiJob(id);
  await jobs.completeAiJob(id,Buffer.from('original'));
  assert.equal((await jobs.settleAiJobDelivery(id,wallet,'confirm')).status,200);
  const queue=finish=>jobs.queueFemaleAlternateFinish(id,wallet,finish,'original','',dbClient=>store.reserveTrialPreview(wallet,device,dbClient));
  assert.deepEqual(await queue('makeup'),{status:402,error:'daily_trial_limit'});
  await db.query("UPDATE trial_previews SET created_at=(date_trunc('day',now() AT TIME ZONE 'Asia/Bangkok') AT TIME ZONE 'Asia/Bangkok')-interval '1 second' WHERE id=$1",[base.usageId]);
  assert.equal((await queue('makeup')).status,202);
  assert.equal((await queue('makeup')).status,202);
  assert.equal(await store.reserveTrialPreview(wallet,device),null);
  await jobs.claimFemaleAlternateFinish(id);
  await jobs.failFemaleAlternateFinish(id,'makeup');
  assert.equal((await store.trialOptionAccess(wallet,device)).trialRemaining,1);
  assert.equal((await queue('makeup')).status,202);
  await jobs.claimFemaleAlternateFinish(id);
  assert.equal(await jobs.completeFemaleAlternateFinish(id,wallet,'makeup',Buffer.from('alternate')),true);
  assert.equal((await queue('makeup')).status,200);
  assert.equal((await queue('natural')).status,200);
  assert.equal(await store.reserveTrialPreview(wallet,device),null);
  assert.deepEqual(await row("SELECT count(*)::int AS n FROM trial_previews WHERE wallet_id=$1 AND status='completed'",[wallet]),{n:2});
 });
 await check('download payment persists its selected image without adding or rewriting credits',async()=>{
  const out=await store.creditPaid('walletA','pi_download','download_119_v1','jobA');assert.equal(out.duplicate,false);assert.equal(out.processRemaining,0);assert.deepEqual(out.unlockedJobIds,['jobA']);assert.deepEqual(out.editableJobIds,['jobA']);
  assert.deepEqual(await row('SELECT generation_remaining,hair_remaining,full_edit_remaining FROM wallets WHERE id=$1',['walletA']),{generation_remaining:0,hair_remaining:0,full_edit_remaining:0});
 });
 await check('repeated callback/poll deliveries grant only once and cannot unlock a second image',async()=>{
  for(let i=0;i<10;i++){const out=await store.creditPaid('walletA','pi_download','download_119_v1','jobB');assert.equal(out.duplicate,true);assert.deepEqual(out.unlockedJobIds,['jobA'])}
  assert.equal((await row('SELECT count(*)::int AS n FROM payments WHERE wallet_id=$1',['walletA'])).n,1);
 });
 await check('159 payment persists premium hair rights and replay preserves one premium unlock',async()=>{
  for(let i=0;i<3;i++)await store.creditPaid('walletA','pi_premium','download_159_hair_v1','jobA');
  assert.equal((await row('SELECT count(*)::int AS n FROM premium_hair_unlocks WHERE wallet_id=$1 AND job_id=$2',['walletA','jobA'])).n,1);
  assert.equal((await row('SELECT count(*)::int AS n FROM payments WHERE wallet_id=$1',['walletA'])).n,2);
 });
 await check('all historical package grants retain original generation/hair/full-edit quantities',async()=>{
  for(const [id,offer] of Object.entries(PACKAGES)){
   const wallet='historical_'+id,job=offer.currency==='usd'||offer.photoOnly||thaiWorkEditQuantity(id)?'historical_job_'+id:'legacy_job';
   if(offer.currency==='usd'||offer.photoOnly||thaiWorkEditQuantity(id)){
    await db.query('INSERT INTO wallets(id) VALUES($1)',[wallet]);
    await db.query("INSERT INTO ai_jobs(id,wallet_id,usage_id,status,image,result) VALUES($1,$2,'free_fixture','completed','input','output')",[job,wallet]);
   }
   if(thaiWorkEditQuantity(id)){
    await db.query('CREATE TABLE IF NOT EXISTS download_works(id text PRIMARY KEY,wallet_id text NOT NULL)');await db.query('CREATE TABLE IF NOT EXISTS download_work_jobs(job_id text PRIMARY KEY,work_id text NOT NULL,wallet_id text NOT NULL)');const work='work_'+id;await db.query('INSERT INTO download_works(id,wallet_id) VALUES($1,$2)',[work,wallet]);await db.query('INSERT INTO download_work_jobs(job_id,work_id,wallet_id) VALUES($1,$2,$3)',[job,work,wallet]);
   }
   await store.creditPaid(wallet,'cs_'+id,id,offer.requiresImage?job:'');
   assert.deepEqual(await row('SELECT generation_remaining,hair_remaining,full_edit_remaining FROM wallets WHERE id=$1',[wallet]),{generation_remaining:offer.g,hair_remaining:offer.h,full_edit_remaining:offer.fullEdit?offer.g+offer.h:0});
   const before=await row('SELECT * FROM wallets WHERE id=$1',[wallet]);await store.creditPaid(wallet,'cs_'+id,id,offer.requiresImage?job:'');assert.deepEqual(await row('SELECT * FROM wallets WHERE id=$1',[wallet]),before);
  }
 });
 await check('failed grants roll back the payment ledger and wallet changes together',async()=>{
  await assert.rejects(store.creditPaid('rollback_wallet','pi_rollback','download_119_v1',''));
  assert.equal((await row('SELECT count(*)::int AS n FROM payments WHERE session_id=$1',['pi_rollback'])).n,0);
  assert.equal((await row('SELECT count(*)::int AS n FROM wallets WHERE id=$1',['rollback_wallet'])).n,0);
 });
 await check('reservation cannot overdraw the available paid quantity',async()=>{
  await store.creditPaid('credits','cs_credits','79_v2');const first=await store.reserveCredit('credits','portrait');assert(first);assert.equal(await store.reserveCredit('credits','portrait'),null);
  assert.equal((await row('SELECT generation_remaining FROM wallets WHERE id=$1',['credits'])).generation_remaining,0);
 });
 await check('refund restores the exact paid column and full-edit allowance once',async()=>{
  const usage=await row('SELECT id FROM credit_usage WHERE wallet_id=$1',['credits']);queries.length=0;
  assert.equal(await store.refundCredit(usage.id),true);
  const walletLock=queries.findIndex(sql=>/SELECT id FROM wallets.*FOR UPDATE/.test(sql)),usageLock=queries.findIndex(sql=>/FROM credit_usage.*FOR UPDATE/.test(sql));assert(walletLock>=0&&usageLock>walletLock,'refund must lock wallet before usage');
  assert.equal(await store.refundCredit(usage.id),false);assert.deepEqual(await row('SELECT generation_remaining,full_edit_remaining FROM wallets WHERE id=$1',['credits']),{generation_remaining:1,full_edit_remaining:1});
 });
 await check('delivery confirmation commits paid credit and prevents later refund/cancel',async()=>{
  const usage=await store.reserveCredit('credits','portrait');const id=await jobs.createAiJob({walletId:'credits',usageId:usage.usageId,image:{buffer:Buffer.from('fixture')}});await jobs.claimAiJob(id);await jobs.completeAiJob(id,Buffer.from('output'));
  assert.equal((await jobs.settleAiJobDelivery(id,'credits','confirm')).status,200);assert.equal(await store.refundCredit(usage.usageId),false);assert.equal((await jobs.settleAiJobDelivery(id,'credits','cancel')).status,409);
 });
 await check('delivery cancellation locks wallet before usage and restores paid credit once',async()=>{
  await store.creditPaid('cancel_wallet','cs_cancel','79_v2');const usage=await store.reserveCredit('cancel_wallet','portrait');const id=await jobs.createAiJob({walletId:'cancel_wallet',usageId:usage.usageId,image:{buffer:Buffer.from('fixture')}});
  queries.length=0;assert.equal((await jobs.settleAiJobDelivery(id,'cancel_wallet','cancel')).status,200);
  const walletLock=queries.findIndex(sql=>/SELECT id FROM wallets.*FOR UPDATE/.test(sql)),usageLock=queries.findIndex(sql=>/FROM credit_usage.*FOR UPDATE/.test(sql));assert(walletLock>=0&&usageLock>walletLock,'cancellation must lock wallet before usage');
  assert.equal((await jobs.settleAiJobDelivery(id,'cancel_wallet','cancel')).status,200);assert.equal(await store.refundCredit(usage.usageId),false);assert.deepEqual(await row('SELECT generation_remaining,full_edit_remaining FROM wallets WHERE id=$1',['cancel_wallet']),{generation_remaining:1,full_edit_remaining:1});
 });
 await check('legacy 159 full-edit repair is idempotent and its reserved credit refunds fully',async()=>{
  await store.creditPaid('legacy159','cs_legacy159','159_v6');
  await db.query('UPDATE payments SET full_edit_reconciled=false WHERE session_id=$1',['cs_legacy159']);await db.query('UPDATE wallets SET full_edit_remaining=0 WHERE id=$1',['legacy159']);
  await store.imageEntitlements('legacy159');await store.imageEntitlements('legacy159');assert.equal((await row('SELECT full_edit_remaining FROM wallets WHERE id=$1',['legacy159'])).full_edit_remaining,10);
  const usage=await store.reserveCredit('legacy159','portrait');assert.equal(await store.refundCredit(usage.usageId),true);assert.equal((await row('SELECT full_edit_remaining FROM wallets WHERE id=$1',['legacy159'])).full_edit_remaining,10);
 });
 await check('a current old database missing premium hair table is repaired before a 159 grant',async()=>{
  await db.query('DROP TABLE premium_hair_unlocks');const restarted=load(paymentSource,storeNames);assert.equal(await restarted.currentPaymentSchema(),false);
  const out=await restarted.creditPaid('post_restart','pi_postrestart','download_159_hair_v1','job_premium');assert.equal(out.duplicate,false);assert.equal((await row('SELECT count(*)::int AS n FROM premium_hair_unlocks WHERE wallet_id=$1',['post_restart'])).n,1);assert.equal(await restarted.currentPaymentSchema(),true);
 });
 await check('mixed-case historical statuses normalize safely before the lifecycle CHECK is installed',async()=>{
  await db.query('ALTER TABLE credit_usage DROP CONSTRAINT credit_usage_status_check');await db.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column) VALUES('mixed_case','credits','portrait','COMPLETED','generation_remaining')");
  const restarted=load(paymentSource,storeNames);await restarted.ready();assert.equal((await row("SELECT status FROM credit_usage WHERE id='mixed_case'")).status,'completed');assert.equal(await restarted.currentPaymentSchema(),true);
 });
 await check('legacy hair-column reservations return hair credit without changing generation credit',async()=>{
  await store.creditPaid('hair_wallet','cs_hairlegacy','149');const first=await store.reserveCredit('hair_wallet','portrait');await store.commitCredit(first.usageId);const hair=await store.reserveCredit('hair_wallet','hairstyle');await store.refundCredit(hair.usageId);
  assert.deepEqual(await row('SELECT generation_remaining,hair_remaining FROM wallets WHERE id=$1',['hair_wallet']),{generation_remaining:0,hair_remaining:2});
 });
 await check('USD Premium reserves at most20, refunds once, and retains its separate ledger',async()=>{
  const wallet='historical_usd_premium_990_v1',uses=[];
  for(let n=0;n<20;n++){const u=await store.reserveUsdPremiumCredit(wallet,'ai-finish');assert(u.usageId);uses.push(u.usageId)}
  assert.equal((await store.reserveUsdPremiumCredit(wallet,'hairstyle')).usageId,undefined);
  assert.equal((await row('SELECT usd_premium_remaining FROM wallets WHERE id=$1',[wallet])).usd_premium_remaining,0);
  assert.equal(await store.refundCredit(uses[0]),true);assert.equal(await store.refundCredit(uses[0]),false);
  assert.equal((await row('SELECT usd_premium_remaining FROM wallets WHERE id=$1',[wallet])).usd_premium_remaining,1);
  const use=await store.reserveUsdPremiumCredit(wallet,'ai-finish'),id=await jobs.createAiJob({walletId:wallet,usageId:use.usageId,image:{buffer:Buffer.from('fixture')}});await jobs.claimAiJob(id);await jobs.completeAiJob(id,Buffer.from('output'));
  assert.equal((await jobs.settleAiJobDelivery(id,wallet,'confirm')).status,200);assert.equal((await jobs.settleAiJobDelivery(id,wallet,'confirm')).status,200);
  assert.equal((await jobs.settleAiJobDelivery(id,wallet,'cancel')).status,409);assert.equal(await store.refundCredit(use.usageId),false);
  assert.equal((await row('SELECT count(*)::int AS n FROM paid_image_unlocks WHERE wallet_id=$1 AND job_id=$2',[wallet,id])).n,1);
  await db.query("UPDATE wallets SET usd_premium_expires_at=now()-interval '1 second' WHERE id=$1",[wallet]);
  assert.equal((await store.reserveUsdPremiumCredit(wallet,'ai-finish')).usageId,undefined);
  assert.equal(await store.refundCredit(uses[1]),true);
  assert.equal((await row('SELECT usd_premium_remaining FROM wallets WHERE id=$1',[wallet])).usd_premium_remaining,0,'expired credits must not be revived');
  await store.creditPaid(wallet,'cs_new_usd_cycle','usd_premium_990_v1','historical_job_usd_premium_990_v1');
  assert.equal(await store.refundCredit(uses[2]),true);
  assert.equal((await row('SELECT usd_premium_remaining FROM wallets WHERE id=$1',[wallet])).usd_premium_remaining,20,'old-cycle refunds must not inflate a newly purchased plan');
 });
 await check('current Thai AI10 grants stay on one original and real SQL enforces retries, refunds and expiry',async()=>{
  const wallet='historical_'+THAI_WORK_AI_PACKAGE,work='work_'+THAI_WORK_AI_PACKAGE;
  assert.equal((await store.reserveThaiWorkAi(wallet,work,'unsigned',false)).error,'auth_required');
  assert.equal((await store.reserveThaiWorkAi('another-wallet',work)).owned,false);
  assert.equal((await store.reserveThaiWorkAi(wallet,'another-work')).owned,false);
  const uses=[];for(let i=0;i<10;i++){const use=await store.reserveThaiWorkAi(wallet,work,'operation_'+i);assert(use.credit?.usageId);uses.push(use.credit.usageId)}
  assert.equal((await store.reserveThaiWorkAi(wallet,work,'operation_0')).credit.usageId,uses[0]);
  assert.equal((await store.reserveThaiWorkAi(wallet,work,'eleventh')).error,'thai_work_ai_exhausted');
  assert.equal(await store.refundCredit(uses[0]),true);assert.equal(await store.refundCredit(uses[0]),false);
  const recovered=await store.reserveThaiWorkAi(wallet,work,'operation_0');assert.equal(recovered.credit.usageId,uses[0]);
  await store.commitCredit(uses[0]);assert.equal(await store.refundCredit(uses[0]),false);
  await db.query("UPDATE thai_work_ai_grants SET expires_at=clock_timestamp()-interval '1 second' WHERE wallet_id=$1",[wallet]);
  assert.equal((await store.reserveThaiWorkAi(wallet,work,'after-expiry')).error,'thai_work_ai_expired');
  assert.equal((await store.getWallet(wallet)).processRemaining,0,'work grants must not become wallet credits');
 });
 await check('Thai daily slots, ten-use purchase, replay and refunds share the real SQL ledger',async()=>{
  const wallet='thai-ai-ten';await store.ensureWallet(wallet);
  const free=await store.reserveThaiAiEdit(wallet,'ai-finish');assert(free.trialPreview);await store.commitCredit(free.usageId);
  assert.equal(await store.reserveThaiAiEdit(wallet,'hairstyle'),null);
  for(let i=0;i<3;i++)await store.creditPaid(wallet,'pi_thai_ai_ten','download_159_ai10_v2','thai-ai-job');
  assert.equal((await store.getWallet(wallet)).processRemaining,10);
  const paid=[];for(let i=0;i<10;i++){const use=await store.reserveThaiAiEdit(wallet,i%2?'hairstyle':'ai-finish');assert.equal(use.trialPreview,false);paid.push(use)}
  assert.equal(await store.reserveThaiAiEdit(wallet,'hairstyle'),null);
  assert.equal((await store.thaiAiEditAccess(wallet)).allowed,false);
  assert.equal(await store.refundCredit(paid[0].usageId),true);assert.equal(await store.refundCredit(paid[0].usageId),false);
  assert.equal((await store.getWallet(wallet)).processRemaining,1);
  await store.reserveThaiAiEdit(wallet,'hairstyle');
  await db.query("UPDATE credit_usage SET created_at=clock_timestamp()-interval '2 days' WHERE wallet_id=$1 AND kind='thai-daily-ai-edit'",[wallet]);
  assert.equal((await store.thaiAiEditAccess(wallet)).dailyRemaining,1);
  const daily=await store.reserveThaiAiEdit(wallet,'ai-finish');assert(daily.trialPreview);assert.equal(await store.refundCredit(daily.usageId),true);assert.equal((await store.thaiAiEditAccess(wallet)).dailyRemaining,1);
  assert.equal((await store.getWallet(wallet)).processRemaining,0,'Refunding a free slot must not add paid credits');
 });
}finally{await db.close()}
console.log(JSON.stringify({passed,scope:'Actual payment/job SQL against isolated in-memory PostgreSQL; repeated delivery, rollback, all frozen packages, lifecycle, migration and lock ordering. No production connections or writes. Single-session engine does not reproduce real concurrent PostgreSQL scheduling.'}));
