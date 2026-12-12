import assert from 'node:assert/strict';
import {createPortraitRetention} from '../photo-retention.js';

// Runs only against an in-memory Postgres engine, never DATABASE_URL.
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const query=async(sql,params=[])=>{
 const result=await db.query(sql,params);
 return {...result,rowCount:result.affectedRows||result.rows.length};
};
const retention=createPortraitRetention({query,connect:async()=>({query,release(){}})},{prepare:async()=>{}});
try{
 await db.exec(`
  CREATE TABLE download_policy(version text PRIMARY KEY,activated_at timestamptz NOT NULL DEFAULT now()-interval '30 days');
  CREATE TABLE wallets(id text PRIMARY KEY);
  CREATE TABLE ai_jobs(id text PRIMARY KEY,wallet_id text,usage_id text,status text,fields jsonb DEFAULT '{}',
    image bytea NOT NULL DEFAULT '',mask bytea,result bytea,result_makeup bytea,created_at timestamptz,updated_at timestamptz,photo_used_at timestamptz);
  CREATE TABLE download_works(id text PRIMARY KEY,wallet_id text,created_at timestamptz,canonical_image bytea,canonical_type text,photo_used_at timestamptz);
  CREATE TABLE download_work_jobs(job_id text PRIMARY KEY,work_id text,wallet_id text);
  CREATE TABLE paid_image_unlocks(job_id text,wallet_id text,created_at timestamptz,full_edit boolean,photo_only boolean);
  CREATE TABLE thai_work_ai_grants(payment_id text,wallet_id text,work_id text,expires_at timestamptz);
  CREATE TABLE thai_work_replacements(wallet_id text,work_id text,payment_id text);
  CREATE TABLE purchased_photo_files(wallet_id text,work_scope text,job_ids text[],expires_at timestamptz);
  CREATE TABLE promptpay_work_intents(wallet_id text,work_scope text,job_id text,active boolean,watch_pending boolean DEFAULT false,channel text DEFAULT 'promptpay',intent_id text,state text,created_at timestamptz DEFAULT now(),id text,payload jsonb);
  CREATE TABLE direct_slip_claims(order_id text);
  INSERT INTO wallets VALUES('wallet');
 `);
 async function photo(name,age,{status='completed',used=null,usage='trial_test',fields={}}={}){
  await query(`INSERT INTO download_works VALUES($1,'wallet',now()-$2::int*interval '1 hour','source','image/png',NULL)`,[name,age]);
  await query(`INSERT INTO ai_jobs(id,wallet_id,usage_id,status,fields,result,result_makeup,created_at,updated_at,photo_used_at)
   SELECT $1,'wallet',$3,$4,$5,'result','alternate',t,t,now()-$6::int*interval '1 hour' FROM (SELECT now()-$2::int*interval '1 hour' AS t) stamp`,[name,age,usage,status,fields,used]);
  await query("INSERT INTO download_work_jobs VALUES($1,$1,'wallet')",[name]);
 }
 await photo('idle',25,{fields:{femaleMakeupReference:'image-copy',submissionId:'proof'}});
 await photo('viewed',26,{used:3});
 await photo('pending-payment',48);
 await photo('pending-topup-photo',48);
 await photo('switched-direct-payment',48);
 await photo('stale-unpaid-direct-payment',8*24);
 await photo('old-claimed-direct-payment',8*24);
 await photo('processing',48,{status:'processing'});
 await photo('alternate-pending',48,{fields:{alternateFinishStatus:'queued'}});
 await photo('old-before-policy',31*24);
 await photo('paid-active',8*24);
 await photo('paid-expired',8*24,{used:2});
 await photo('credit-paid',6*24,{usage:'use_ta_test'});
 await photo('work-paid',9*24);
 await photo('archive-paid',2*24);
 await query("INSERT INTO download_works VALUES('orphan','wallet',now()-interval '25 hours','source','image/png',NULL)");
 await db.exec(`
  INSERT INTO promptpay_work_intents(wallet_id,work_scope,job_id,active,watch_pending) VALUES ('wallet','pending-payment','pending-payment',false,true);
  INSERT INTO promptpay_work_intents(wallet_id,work_scope,job_id,active,watch_pending,channel,intent_id,state,created_at,id) VALUES
   ('wallet','switched-direct-payment','switched-direct-payment',false,false,'direct','es_switched','direct_switched',now()-interval '2 days','switched'),
   ('wallet','stale-unpaid-direct-payment','stale-unpaid-direct-payment',true,false,'direct','es_stale','requires_action',now()-interval '8 days','stale'),
   ('wallet','old-claimed-direct-payment','old-claimed-direct-payment',true,false,'direct','es_claimed','requires_action',now()-interval '8 days','claimed');
  INSERT INTO promptpay_work_intents(wallet_id,work_scope,job_id,active,channel,state,id,payload)
   VALUES ('wallet','account:thai-auto5','',true,'direct','requires_action','topup','{"topUpPhotoJobId":"pending-topup-photo"}');
  INSERT INTO direct_slip_claims VALUES ('claimed');
  INSERT INTO paid_image_unlocks VALUES
   ('paid-active','wallet',now()-interval '6 days',false,true),
   ('paid-expired','wallet',now()-interval '7 days 1 hour',true,false);
  INSERT INTO thai_work_ai_grants VALUES ('purchase','wallet','work-paid',now()+interval '1 hour');
  INSERT INTO purchased_photo_files VALUES ('wallet','archive-paid',ARRAY['archive-paid'],now()+interval '1 day');
 `);
 assert.equal(await retention.purge(),7);
 const {rows}=await query(`SELECT j.id,j.fields,j.result IS NULL AND j.result_makeup IS NULL AS result_deleted,
  w.canonical_image IS NULL AS source_deleted FROM ai_jobs j JOIN download_works w USING(id) ORDER BY id`);
 for(const row of rows){
  const expires=['idle','paid-expired','stale-unpaid-direct-payment'].includes(row.id);
  assert.equal(row.result_deleted,expires,row.id);
  assert.equal(row.source_deleted,expires,row.id);
  assert.equal(Boolean(row.fields.photoExpired),expires,row.id);
 }
 const idle=rows.find(r=>r.id==='idle');
 assert.equal(idle.fields.submissionId,'proof');
 assert.equal(idle.fields.femaleMakeupReference,undefined);
 assert.equal(await retention.purge(),0);
 await query("UPDATE promptpay_work_intents SET watch_pending=false WHERE job_id='pending-payment'");
 assert.equal(await retention.purge(),2);
 await query("UPDATE promptpay_work_intents SET active=false WHERE id='topup'");
 assert.equal(await retention.purge(),2);
 assert.equal((await query("SELECT count(*)::int AS count FROM paid_image_unlocks")).rows[0].count,2);
 console.log('PASS: idle, recent activity, pending payment, paid expiry, earlier work and ledger metadata');
}finally{await db.close()}
