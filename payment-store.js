import {createThaiWorkAiCredits,readThaiWorkCreditBalance,grantThaiAccountCredits,grantThaiPhotoOffer,THAI_WORK_AI_PACKAGE} from './thai-work-ai-credits.js';
import crypto from 'crypto';
import pg from 'pg';
import {packageFor,remaining,thaiWorkEditQuantity} from './package-rules.js';
import {prepareAiJobStorage} from './job-store.js';
import {saveThaiTopUpPhoto} from './thai-top-up-photo.js';
const {Pool}=pg;
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for payment storage');
const pool=new Pool({connectionTimeoutMillis:5000,connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}});
const thaiWorkAi=createThaiWorkAiCredits(pool,{prepare:()=>ready()});
export const thaiWorkAiPurchaseAllowed=(wallet,work)=>thaiWorkAi.eligible(wallet,work);
export const prepareThaiWorkAi=()=>thaiWorkAi.ready();
export const reserveThaiWorkAi=(wallet,work,key,authenticated)=>thaiWorkAi.reserve(wallet,work,key,authenticated);
export const thaiWorkAiAccess=(wallet,work)=>thaiWorkAi.access(wallet,work);
export const thaiWorkReplacementGrant=(...args)=>thaiWorkAi.replacementGrant(...args);
export const replaceThaiWorkSource=(...args)=>thaiWorkAi.replace(...args);
export const thaiAutoFiveOutput=(...args)=>thaiWorkAi.output(...args);
// Balance display must not queue behind schema migration or entitlement repair.
let balancePool;
function balanceReader(){return balancePool||(balancePool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false},max:2,connectionTimeoutMillis:2000,statement_timeout:5000,query_timeout:5500,idleTimeoutMillis:10000,options:'-c default_transaction_read_only=on'}))}
export const getThaiWorkCreditBalance=wallet=>readThaiWorkCreditBalance(balanceReader(),wallet);
function currentStatusDefinition(definition){
 return String(definition||'').replace(/::(?:text|character varying)(?:\(\d+\))?(?:\[\])?/g,'').replace(/[()\s]/g,'')==="CHECKstatus=ANYARRAY['reserved','completed','refunded']";
}
async function currentStatusPolicy(){
 const {rows}=await pool.query("SELECT pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid=to_regclass('credit_usage') AND conname='credit_usage_status_check' AND contype='c' AND convalidated");
 return currentStatusDefinition(rows[0]?.definition);
}
// PostgreSQL takes table locks even for ALTER ... IF NOT EXISTS. Check each
// component before DDL so a missing trial index cannot re-lock current wallets.
async function migrationQuery(sql){
 let match=sql.match(/^\s*CREATE TABLE IF NOT EXISTS ([a-z_][a-z_0-9]*)/i);
 if(match){const r=await pool.query('SELECT to_regclass($1) IS NOT NULL AS present',[match[1]]);if(r.rows[0]?.present)return;return pool.query(sql)}
 match=sql.match(/^\s*ALTER TABLE ([a-z_][a-z_0-9]*) ADD COLUMN IF NOT EXISTS ([a-z_][a-z_0-9]*)/i);
 if(match){const r=await pool.query('SELECT EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass($1) AND attname=$2 AND attnum>0 AND NOT attisdropped) AS present',[match[1],match[2]]);if(r.rows[0]?.present)return;return pool.query(sql)}
 match=sql.match(/^\s*ALTER TABLE ([a-z_][a-z_0-9]*) DROP CONSTRAINT IF EXISTS ([a-z_][a-z_0-9]*)/i);
 if(match){const r=await pool.query('SELECT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass($1) AND conname=$2) AS present',[match[1],match[2]]);if(!r.rows[0]?.present)return;return pool.query(sql)}
 match=sql.match(/^\s*CREATE (?:UNIQUE )?INDEX (?:CONCURRENTLY )?IF NOT EXISTS ([a-z_][a-z_0-9]*)/i);
 if(match){const r=await pool.query('SELECT EXISTS(SELECT 1 FROM pg_index WHERE indexrelid=to_regclass($1) AND indisvalid) AS present',[match[1]]);if(r.rows[0]?.present)return;return pool.query(sql)}
 match=sql.match(/^\s*DROP INDEX IF EXISTS ([a-z_][a-z_0-9]*)/i);
 if(match){const r=await pool.query('SELECT to_regclass($1) IS NOT NULL AS present',[match[1]]);if(!r.rows[0]?.present)return;return pool.query(sql)}
 return pool.query(sql);
}
async function currentPaymentSchema(){
 const {rows}=await pool.query(`
  WITH required(table_name,columns) AS (VALUES
   ('wallets',ARRAY['id','credits','created_at','generation_remaining','hair_remaining','full_edit_remaining','thai_auto_remaining','usd_premium_remaining','usd_premium_expires_at','usd_premium_cycle']),
   ('payments',ARRAY['session_id','wallet_id','credits','created_at','package_id','generation_qty','hair_qty','full_edit_reconciled']),
   ('credit_usage',ARRAY['id','wallet_id','kind','status','created_at','completed_at','refunded_at','credit_column','full_edit_output','usd_premium_cycle']),
   ('paid_image_unlocks',ARRAY['wallet_id','job_id','full_edit','created_at','photo_only']),
   ('premium_hair_unlocks',ARRAY['wallet_id','job_id']),
   ('download_payment_receipts',ARRAY['session_id','wallet_id','work_scope','package_id','overlap','refund_status','refund_id','error_code','updated_at']),
   ('trial_previews',ARRAY['id','wallet_id','fingerprint','status','created_at','completed_at','trial_slot']),
   ('trial_daily_devices',ARRAY['device_key','trial_day','trial_id']),
   ('promo_redemptions',ARRAY['code','wallet_id','package_id','created_at'])
  )
  SELECT
   NOT EXISTS(SELECT 1 FROM required r CROSS JOIN LATERAL unnest(r.columns) col(name)
    WHERE NOT EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass(r.table_name) AND a.attname=col.name AND a.attnum>0 AND NOT a.attisdropped))
   AND EXISTS(SELECT 1 FROM pg_index i WHERE i.indexrelid=to_regclass('trial_previews_device_day_slot_key') AND i.indrelid=to_regclass('trial_previews') AND i.indisunique AND i.indisvalid
    AND (SELECT array_agg(COALESCE(a.attname,'<expression>')::text ORDER BY k.ord) FROM unnest(i.indkey) WITH ORDINALITY k(attnum,ord) LEFT JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=k.attnum)=ARRAY['fingerprint','<expression>','trial_slot']::text[]
    AND pg_get_expr(i.indexprs,i.indrelid) IN ('((created_at AT TIME ZONE ''Asia/Bangkok''::text))::date','(created_at AT TIME ZONE ''Asia/Bangkok''::text)::date'))
   AND EXISTS(SELECT 1 FROM pg_index i WHERE i.indexrelid=to_regclass('trial_daily_devices_use_key') AND i.indrelid=to_regclass('trial_daily_devices') AND i.indisunique AND i.indisvalid
    AND (SELECT array_agg(a.attname::text ORDER BY k.ord) FROM unnest(i.indkey) WITH ORDINALITY k(attnum,ord) JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=k.attnum)=ARRAY['device_key','trial_day','trial_id']::text[])
   AND NOT EXISTS(SELECT 1 FROM pg_constraint c WHERE (c.conrelid=to_regclass('trial_previews') AND c.conname='trial_previews_fingerprint_key') OR (c.conrelid=to_regclass('trial_daily_devices') AND c.conname='trial_daily_devices_pkey'))
   AND to_regclass('trial_previews_device_day_key') IS NULL AS current,
   (SELECT pg_get_constraintdef(c.oid) FROM pg_constraint c WHERE c.conrelid=to_regclass('credit_usage') AND c.conname='credit_usage_status_check' AND c.contype='c' AND c.convalidated) AS status_policy
 `);
 return rows[0]?.current===true&&currentStatusDefinition(rows[0]?.status_policy);
}
let initPromise;
async function ready(){if(!initPromise)initPromise=(async()=>{
  // Existing databases only need a catalog read; repeated ALTER TABLE can wait
  // for locks and hold every wallet request even though its schema is current.
  if(await currentPaymentSchema())return;
  await migrationQuery(`CREATE TABLE IF NOT EXISTS wallets (id text PRIMARY KEY, credits integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now())`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS generation_remaining integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS hair_remaining integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS full_edit_remaining integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS thai_auto_remaining integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS usd_premium_remaining integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS usd_premium_expires_at timestamptz`);
  await migrationQuery(`ALTER TABLE wallets ADD COLUMN IF NOT EXISTS usd_premium_cycle text`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS payments (session_id text PRIMARY KEY, wallet_id text NOT NULL REFERENCES wallets(id), credits integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now())`);
  await migrationQuery(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS package_id text`);
  await migrationQuery(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS generation_qty integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS hair_qty integer NOT NULL DEFAULT 0`);
  await migrationQuery(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS full_edit_reconciled boolean NOT NULL DEFAULT false`);
  await migrationQuery(`CREATE INDEX IF NOT EXISTS payments_pending_159_full_edit ON payments(wallet_id) WHERE package_id='159_v6' AND NOT full_edit_reconciled`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS credit_usage (id text PRIMARY KEY,wallet_id text NOT NULL REFERENCES wallets(id),kind text NOT NULL,status text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),completed_at timestamptz,refunded_at timestamptz)`);
  await migrationQuery(`ALTER TABLE credit_usage ADD COLUMN IF NOT EXISTS credit_column text`);
  await migrationQuery(`ALTER TABLE credit_usage ADD COLUMN IF NOT EXISTS full_edit_output boolean NOT NULL DEFAULT false`);
  await migrationQuery(`ALTER TABLE credit_usage ADD COLUMN IF NOT EXISTS usd_premium_cycle text`);
  await migrationQuery('CREATE TABLE IF NOT EXISTS premium_hair_unlocks(wallet_id text NOT NULL,job_id text NOT NULL,PRIMARY KEY(wallet_id,job_id))');
  await migrationQuery(`CREATE TABLE IF NOT EXISTS paid_image_unlocks (wallet_id text NOT NULL REFERENCES wallets(id),job_id text NOT NULL,full_edit boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(wallet_id,job_id))`);
  await migrationQuery(`ALTER TABLE paid_image_unlocks ADD COLUMN IF NOT EXISTS photo_only boolean NOT NULL DEFAULT false`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS download_payment_receipts(session_id text PRIMARY KEY REFERENCES payments(session_id),wallet_id text NOT NULL,work_scope text NOT NULL,package_id text NOT NULL,overlap boolean NOT NULL,refund_status text NOT NULL,refund_id text,error_code text,created_at timestamptz NOT NULL DEFAULT now())`);
  await migrationQuery(`ALTER TABLE download_payment_receipts ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS trial_previews (id text PRIMARY KEY,wallet_id text NOT NULL REFERENCES wallets(id),fingerprint text NOT NULL UNIQUE,status text NOT NULL CHECK(status IN ('reserved','completed')),created_at timestamptz NOT NULL DEFAULT now(),completed_at timestamptz)`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS trial_daily_devices (device_key text NOT NULL,trial_day date NOT NULL,trial_id text NOT NULL REFERENCES trial_previews(id) ON DELETE CASCADE,PRIMARY KEY(device_key,trial_day))`);
  // Keep previous trials; two slots per device per Bangkok calendar day.
  await migrationQuery(`ALTER TABLE trial_previews DROP CONSTRAINT IF EXISTS trial_previews_fingerprint_key`);
  await migrationQuery(`ALTER TABLE trial_previews ADD COLUMN IF NOT EXISTS trial_slot integer NOT NULL DEFAULT 1`);
  await migrationQuery(`DROP INDEX IF EXISTS trial_previews_device_day_key`);
  await migrationQuery(`CREATE UNIQUE INDEX IF NOT EXISTS trial_previews_device_day_slot_key ON trial_previews (fingerprint, ((created_at AT TIME ZONE 'Asia/Bangkok')::date), trial_slot)`);
  await migrationQuery(`ALTER TABLE trial_daily_devices DROP CONSTRAINT IF EXISTS trial_daily_devices_pkey`);
  await migrationQuery(`CREATE UNIQUE INDEX IF NOT EXISTS trial_daily_devices_use_key ON trial_daily_devices(device_key,trial_day,trial_id)`);
  await migrationQuery(`CREATE TABLE IF NOT EXISTS promo_redemptions (code text PRIMARY KEY,wallet_id text NOT NULL REFERENCES wallets(id),package_id text NOT NULL,created_at timestamptz NOT NULL DEFAULT now())`);
  // Migrate older production rows before installing the current lifecycle constraint.
  // Historical deployments used statuses such as used/success/failed; keeping an
  // unknown historical row as completed is safer than granting a credit again.
  if(!await currentStatusPolicy()){
  await migrationQuery(`ALTER TABLE credit_usage DROP CONSTRAINT IF EXISTS credit_usage_status_check`);
  await migrationQuery(`
    UPDATE credit_usage
    SET status = CASE
      WHEN lower(status) IN ('reserved','pending','processing') THEN 'reserved'
      WHEN lower(status) IN ('refunded','refund','cancelled','canceled') THEN 'refunded'
      ELSE 'completed'
    END
    WHERE status IS NULL OR status NOT IN ('reserved','completed','refunded')
  `);
  await migrationQuery(`ALTER TABLE credit_usage ADD CONSTRAINT credit_usage_status_check CHECK (status IN ('reserved','completed','refunded'))`);
  }
  // Standalone concurrent builds keep credit/trial writes available during indexing.
  await migrationQuery(`CREATE INDEX CONCURRENTLY IF NOT EXISTS payments_wallet_created_idx ON payments(wallet_id,created_at)`);
  await migrationQuery(`CREATE INDEX CONCURRENTLY IF NOT EXISTS promo_redemptions_wallet_created_idx ON promo_redemptions(wallet_id,created_at)`);
  await migrationQuery(`CREATE INDEX CONCURRENTLY IF NOT EXISTS credit_usage_wallet_created_idx ON credit_usage(wallet_id,created_at)`);
  await migrationQuery(`CREATE INDEX CONCURRENTLY IF NOT EXISTS trial_previews_wallet_created_idx ON trial_previews(wallet_id,created_at)`);
})().catch(error=>{initPromise=null;throw error});return initPromise}
function shape(id,row){
 const count=remaining(row),until=row?.usd_premium_expires_at?new Date(row.usd_premium_expires_at):null;
 const active=Boolean(until&&Number.isFinite(until.getTime())&&until.getTime()>Date.now());
 return {walletId:id,processRemaining:count,generationRemaining:count,hairRemaining:count,downloadRemaining:count,
  thaiAutoRemaining:Math.max(0,Number(row?.thai_auto_remaining||0)),
  ...(typeof row?.has_thai_auto_credits==='boolean'?{hasThaiAutoCredits:row.has_thai_auto_credits}:{}),
  usdPremiumPurchased:Boolean(row?.usd_premium_cycle),usdPremiumActive:active,
  usdPremiumRemaining:active?Math.max(0,Number(row?.usd_premium_remaining||0)):0,
  usdPremiumUntil:until&&Number.isFinite(until.getTime())?until.toISOString():null};
}
// The current 159 offer promised full editing from launch. Older grants did not
// record that allowance. Repair each such payment once without adding credits
// or changing the rights of legacy packages. PostgreSQL now() is shared by all
// inserts in creditPaid's transaction, including its selected trial unlock.
async function reconcileCurrentFullEdit(walletId,attempt=0){
 await ready();if(!walletId)return;
 const pending=await pool.query("SELECT session_id FROM payments WHERE wallet_id=$1 AND package_id='159_v6' AND NOT full_edit_reconciled LIMIT 1",[walletId]);
 if(!pending.rowCount)return;
 let retry=false;const c=await pool.connect();try{
  await c.query('BEGIN');
  await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const payments=await c.query("SELECT session_id,generation_qty,hair_qty FROM payments WHERE wallet_id=$1 AND package_id='159_v6' AND NOT full_edit_reconciled ORDER BY created_at,session_id FOR UPDATE",[walletId]);
  for(const payment of payments.rows){
   const allowance=Math.max(0,Number(payment.generation_qty||0)+Number(payment.hair_qty||0));
   const used=await c.query("WITH candidates AS (SELECT id FROM credit_usage WHERE wallet_id=$1 AND created_at >= (SELECT created_at FROM payments WHERE session_id=$2 AND wallet_id=$1 AND package_id='159_v6') AND status IN ('reserved','completed') AND NOT full_edit_output ORDER BY created_at,id LIMIT $3 FOR UPDATE) UPDATE credit_usage SET full_edit_output=true WHERE id IN (SELECT id FROM candidates) RETURNING id",[walletId,payment.session_id,allowance]);
   await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining+$2 WHERE id=$1',[walletId,Math.max(0,allowance-used.rowCount)]);
   await c.query("UPDATE paid_image_unlocks SET full_edit=true WHERE wallet_id=$1 AND created_at=(SELECT created_at FROM payments WHERE session_id=$2 AND wallet_id=$1 AND package_id='159_v6') AND NOT full_edit",[walletId,payment.session_id]);
   await c.query('UPDATE payments SET full_edit_reconciled=true WHERE session_id=$1',[payment.session_id]);
  }
  await c.query('COMMIT');
 }catch(e){await c.query('ROLLBACK');if(e?.code==='40P01'&&attempt<2)retry=true;else throw e}finally{c.release()}
 if(retry)await reconcileCurrentFullEdit(walletId,attempt+1);
}
export async function imageEntitlements(id){await reconcileCurrentFullEdit(id);const {rows}=await pool.query('SELECT job_id,full_edit FROM paid_image_unlocks WHERE wallet_id=$1',[id]);return {unlockedJobIds:rows.map(r=>r.job_id),editableJobIds:rows.filter(r=>r.full_edit).map(r=>r.job_id)}}
export async function newWallet(){await ready();const id='wal_'+crypto.randomBytes(24).toString('hex');await pool.query('INSERT INTO wallets(id,credits,generation_remaining,hair_remaining) VALUES($1,0,0,0)',[id]);return {...shape(id,{}),unlockedJobIds:[],editableJobIds:[]}}
const walletCountersSql=`SELECT generation_remaining,hair_remaining,thai_auto_remaining,usd_premium_remaining,usd_premium_expires_at,usd_premium_cycle,
 (thai_auto_remaining>0 OR EXISTS(SELECT 1 FROM credit_usage WHERE wallet_id=$1 AND credit_column='thai_auto_remaining' AND status IN ('reserved','completed'))) AS has_thai_auto_credits
 FROM wallets WHERE id=$1`;
export async function getWallet(id){if(!id)return null;await ready();const {rows}=await pool.query(walletCountersSql,[id]);return rows[0]?{...shape(id,rows[0]),...await imageEntitlements(id)}:null}
export async function ensureWallet(id){await ready();await pool.query('INSERT INTO wallets(id,credits,generation_remaining,hair_remaining) VALUES($1,0,0,0) ON CONFLICT(id) DO NOTHING',[id]);return getWallet(id)}
export async function creditPaid(walletId,sessionId,packageId='149',jobId='',{includeImageEntitlements=true}={}){
 await ready();const p=packageFor(packageId),workEdits=thaiWorkEditQuantity(packageId);if(workEdits)await thaiWorkAi.ready();if(p.requiresImage&&!jobId)throw Error('image_required');if(p.accountEdits&&jobId)throw Error('unexpected_photo');
 const directTopUp=p.accountEdits&&/^es_[a-f0-9]{36}$/.test(sessionId);
 if(directTopUp)await prepareAiJobStorage();
 let result;const c=await pool.connect();try{
  await c.query('BEGIN');
  await c.query('INSERT INTO wallets(id,credits,generation_remaining,hair_remaining) VALUES($1,0,0,0) ON CONFLICT(id) DO NOTHING',[walletId]);
  await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const ins=await c.query('INSERT INTO payments(session_id,wallet_id,credits,package_id,generation_qty,hair_qty,full_edit_reconciled) VALUES($1,$2,0,$3,$4,$5,$6) ON CONFLICT(session_id) DO NOTHING RETURNING session_id',[sessionId,walletId,String(packageId),p.accountEdits||p.g,p.h,packageId==='159_v6']);
  let overlap=false;
  if(ins.rowCount&&(p.photoOnly||p.workEdits||['download_99_v1','download_89_v1','download_119_v1','download_159_hair_v1'].includes(packageId))){
   // Download offers with an owned completed job can enter automatic
   // reconciliation. Historical credit packages and unknown old jobs keep their grant.
   const tables=await c.query("SELECT to_regclass('ai_jobs') IS NOT NULL AS jobs,to_regclass('download_work_jobs') IS NOT NULL AS groups");
   const owned=tables.rows[0]?.jobs?await c.query("SELECT id FROM ai_jobs WHERE id=$1 AND wallet_id=$2 AND status='completed'",[jobId,walletId]):{rowCount:0};
   if(owned.rowCount){
    const group=tables.rows[0].groups?await c.query('SELECT work_id FROM download_work_jobs WHERE wallet_id=$1 AND job_id=$2',[walletId,jobId]):{rows:[]};
    const scope=group.rows[0]?.work_id||'job:'+jobId;
    const peers=group.rows[0]?await c.query('SELECT job_id FROM download_work_jobs WHERE wallet_id=$1 AND work_id=$2',[walletId,scope]):{rows:[{job_id:jobId}]};
    const ids=peers.rows.map(row=>row.job_id);
    const prior=p.workEdits?await c.query('SELECT 1 FROM thai_work_ai_grants WHERE wallet_id=$1 AND work_id=$2 LIMIT 1',[walletId,scope])
     :packageId==='download_159_hair_v1'
     ?await c.query('SELECT 1 FROM premium_hair_unlocks WHERE wallet_id=$1 AND job_id=ANY($2::text[]) LIMIT 1',[walletId,ids])
     :await c.query('SELECT 1 FROM paid_image_unlocks WHERE wallet_id=$1 AND job_id=ANY($2::text[]) AND (job_id=$3 OR full_edit OR NOT photo_only) LIMIT 1',[walletId,ids,jobId]);
    overlap=prior.rowCount>0;
    await c.query('INSERT INTO download_payment_receipts(session_id,wallet_id,work_scope,package_id,overlap,refund_status) VALUES($1,$2,$3,$4,$5,$6)',[sessionId,walletId,p.photoOnly?'job:'+jobId:scope,packageId,overlap,overlap?(/^pi_[A-Za-z0-9]+$/.test(sessionId)?'pending':'manual_review'):'not_required']);
   }
  }
  if(ins.rowCount){
   if(p.accountEdits)await grantThaiAccountCredits(c,walletId,p.accountEdits);
   const currentThaiPhotoOffer=p.photoOnly||p.workEdits;
   if(!overlap&&currentThaiPhotoOffer)await grantThaiPhotoOffer(c,{walletId,jobId,offer:p,grantId:sessionId,workAi:thaiWorkAi});
   else if(!overlap&&workEdits)await thaiWorkAi.grant(c,walletId,jobId,sessionId,workEdits);
   if(p.usdPremium)await c.query("UPDATE wallets SET usd_premium_remaining=20,usd_premium_expires_at=clock_timestamp()+interval '30 days',usd_premium_cycle=$2 WHERE id=$1",[walletId,sessionId]);
   if(p.fullEdit&&(p.g+p.h)>0)await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining+$2 WHERE id=$1',[walletId,p.g+p.h]);
   await c.query('UPDATE wallets SET generation_remaining=generation_remaining+$2,hair_remaining=hair_remaining+$3 WHERE id=$1',[walletId,p.g,p.h]);
   if(!currentThaiPhotoOffer&&!overlap&&jobId&&(['download_159_hair_v1','download_159_ai10_v2',THAI_WORK_AI_PACKAGE].includes(packageId)||p.usdPremium))await c.query('INSERT INTO premium_hair_unlocks(wallet_id,job_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[walletId,jobId]);
   if(!currentThaiPhotoOffer&&!overlap&&jobId)await c.query(p.currency==='usd'?
    "INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,created_at,photo_only) SELECT $1,j.id,$3,j.created_at,$4 FROM ai_jobs j WHERE j.id=$2 AND j.wallet_id=$1 AND j.status='completed' ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=paid_image_unlocks.full_edit OR EXCLUDED.full_edit,photo_only=false":
    'INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,photo_only) VALUES($1,$2,$3,$4) ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=paid_image_unlocks.full_edit OR EXCLUDED.full_edit,photo_only=paid_image_unlocks.photo_only AND EXCLUDED.photo_only,created_at=CASE WHEN paid_image_unlocks.photo_only AND NOT paid_image_unlocks.full_edit AND NOT EXCLUDED.photo_only THEN EXCLUDED.created_at ELSE paid_image_unlocks.created_at END',[walletId,jobId,Boolean(p.fullEdit),Boolean(p.photoOnly)]);
  }
  const savedPhotoJobId=directTopUp?await saveThaiTopUpPhoto(c,walletId,sessionId):null;
  const receipt=await c.query('SELECT overlap,refund_status,refund_id FROM download_payment_receipts WHERE session_id=$1 AND wallet_id=$2',[sessionId,walletId]);
  const w=await c.query('SELECT generation_remaining,hair_remaining,thai_auto_remaining,usd_premium_remaining,usd_premium_expires_at,usd_premium_cycle FROM wallets WHERE id=$1',[walletId]);await c.query('COMMIT');
  result={duplicate:!ins.rowCount,...(savedPhotoJobId?{savedPhotoJobId}:{}),...(receipt.rows[0]?{overlap:receipt.rows[0].overlap,refundStatus:receipt.rows[0].refund_status,refundId:receipt.rows[0].refund_id}:{}),...shape(walletId,w.rows[0])};
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 // A direct top-up returns its balance and saved portrait without waiting for
 // reconciliation of unrelated historical image rights.
 if(p.accountEdits&&!includeImageEntitlements)return {...result,hasThaiAutoCredits:true};
 return {...result,...await imageEntitlements(walletId)};
}
export async function recordDownloadRefund(sessionId,status,refundId='',errorCode=''){
 if(!['pending','succeeded','failed','canceled'].includes(status))throw Error('invalid_refund_status');
 await ready();await pool.query("UPDATE download_payment_receipts SET refund_status=$2,refund_id=COALESCE(NULLIF($3,''),refund_id),error_code=NULLIF($4,''),updated_at=now() WHERE session_id=$1 AND overlap AND refund_status IN ('pending','failed','manual_review')",[sessionId,status,refundId,String(errorCode).replace(/[^a-zA-Z0-9_:-]/g,'').slice(0,80)]);
}
export async function pendingDownloadRefunds(){
 await ready();return (await pool.query("SELECT session_id,wallet_id,work_scope,package_id FROM download_payment_receipts WHERE left(session_id,3)<>'es_' AND (refund_status='pending' OR (refund_status='failed' AND COALESCE(error_code,'') NOT IN ('provider_refund_failed','provider_refund_canceled')) OR (refund_status='manual_review' AND error_code IS NULL)) ORDER BY updated_at,session_id LIMIT 10")).rows;
}

export async function redeemPromo199(walletId,code){
  await ready();
  const normalized=String(code||'').trim().toUpperCase();
  const allowed199=new Set(['IDP199-A6SBEQ','IDP199-EAY269','IDP199-4V2QX2','IDP199-K8RXW7','IDP199-WCYMLZ','IDP199-WLU33M','IDP199-YHA846','IDP199-3V5ZAL','IDP199-AECYE9','IDP199-59B2ES']);
  const allowed149=new Set(['IDP149-5A6PMD','IDP149-P6Z39N','IDP149-4VHWWC','IDP149-32DV4Y','IDP149-PFNC4M','IDP149-YB3XQA','IDP149-SH2F7E','IDP149-UR77CT','IDP149-AMQMCT','IDP149-CSJAMQ']);
  const promoPackage=allowed149.has(normalized)?'149':(allowed199.has(normalized)?'199':null);
  if(!promoPackage)return {ok:false,reason:'invalid'};
  const promoGeneration=promoPackage==='149'?1:2;
  const promoHair=2;
  const c=await pool.connect();
  try{
    await c.query('BEGIN');
    await c.query('INSERT INTO wallets(id,credits,generation_remaining,hair_remaining) VALUES($1,0,0,0) ON CONFLICT(id) DO NOTHING',[walletId]);
    const ins=await c.query("INSERT INTO promo_redemptions(code,wallet_id,package_id) VALUES($1,$2,$3) ON CONFLICT(code) DO NOTHING RETURNING code",[normalized,walletId,promoPackage]);
    if(!ins.rowCount){await c.query('ROLLBACK');return {ok:false,reason:'used'}}
    await c.query('UPDATE wallets SET generation_remaining=generation_remaining+$2,hair_remaining=hair_remaining+$3 WHERE id=$1',[walletId,promoGeneration,promoHair]);
    const w=await c.query('SELECT generation_remaining,hair_remaining FROM wallets WHERE id=$1',[walletId]);
    await c.query('COMMIT');
    return {ok:true,...shape(walletId,w.rows[0])};
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}

// Each new USD Premium purchase starts a distinct 30-day cycle of 20 AI uses.
export async function reserveUsdPremiumCredit(walletId,kind){
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  const q=await c.query('SELECT usd_premium_cycle,usd_premium_expires_at,usd_premium_remaining FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const w=q.rows[0];
  if(!w?.usd_premium_cycle){await c.query('ROLLBACK');return {purchased:false}}
  if(!w.usd_premium_expires_at||new Date(w.usd_premium_expires_at).getTime()<=Date.now()||Number(w.usd_premium_remaining)<1){
   await c.query('ROLLBACK');return {purchased:true,usdPremiumRemaining:0};
  }
  const id='use_'+crypto.randomBytes(18).toString('hex');
  await c.query('UPDATE wallets SET usd_premium_remaining=usd_premium_remaining-1 WHERE id=$1',[walletId]);
  await c.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column,full_edit_output,usd_premium_cycle) VALUES($1,$2,$3,'reserved','usd_premium_remaining',true,$4)",[id,walletId,kind,w.usd_premium_cycle]);
  await c.query('COMMIT');
  const left=Number(w.usd_premium_remaining)-1;
  return {purchased:true,usageId:id,trialPreview:false,credits:left,generationRemaining:left,hairRemaining:left,usdPremiumRemaining:left};
 }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
}
export async function reserveCredit(walletId,kind){
 await reconcileCurrentFullEdit(walletId);const c=await pool.connect();try{
  await c.query('BEGIN');const w=await c.query('SELECT generation_remaining,hair_remaining,full_edit_remaining FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  if(!w.rows[0]||remaining(w.rows[0])<1){await c.query('ROLLBACK');return null}
  const fullEdit=Number(w.rows[0].full_edit_remaining)>0;
  const column=Number(w.rows[0].generation_remaining)>0?'generation_remaining':'hair_remaining';
  const id='use_'+crypto.randomBytes(18).toString('hex');await c.query(`UPDATE wallets SET ${column}=${column}-1 WHERE id=$1`,[walletId]);
  if(fullEdit)await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining-1 WHERE id=$1',[walletId]);
  await c.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column,full_edit_output) VALUES($1,$2,$3,'reserved',$4,$5)",[id,walletId,kind,column,fullEdit]);
  const after=await c.query('SELECT generation_remaining,hair_remaining FROM wallets WHERE id=$1',[walletId]);await c.query('COMMIT');return {usageId:id,...shape(walletId,after.rows[0])};
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}

async function takeThaiAccountCredit(db,walletId,kind){
 const {rows:[wallet]}=await db.query('UPDATE wallets SET thai_auto_remaining=thai_auto_remaining-1 WHERE id=$1 AND thai_auto_remaining>0 RETURNING generation_remaining,hair_remaining,thai_auto_remaining',[walletId]);
 if(!wallet)return null;
 const id='use_ta_'+crypto.randomBytes(18).toString('hex');
 await db.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column,full_edit_output) VALUES($1,$2,$3,'reserved','thai_auto_remaining',true)",[id,walletId,kind]);
 return {usageId:id,trialPreview:false,...shape(walletId,wallet),hasThaiAutoCredits:true};
}
export async function reserveThaiAccountCredit(walletId,kind,transaction=null){
 if(transaction)return takeThaiAccountCredit(transaction,walletId,kind);
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  const credit=await takeThaiAccountCredit(c,walletId,kind);
  await c.query('COMMIT');
  return credit;
 }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
}

const DAILY_TRIAL_LIMIT=1;
export async function englishDailyAiOutfitAccess(walletId,identity){
 if(!walletId)return {allowed:false,remaining:0};
 await ready();
 const {rows:wallets}=await pool.query('SELECT usd_premium_cycle,usd_premium_remaining,usd_premium_expires_at FROM wallets WHERE id=$1',[walletId]);
 const w=wallets[0];
 if(!w)return {allowed:false,remaining:0};
 if(w.usd_premium_cycle){
  const active=w.usd_premium_expires_at&&new Date(w.usd_premium_expires_at).getTime()>Date.now();
  const remaining=active?Math.max(0,Number(w.usd_premium_remaining||0)):0;
  return {allowed:remaining>0,remaining,paid:true};
 }
 return {...await thaiDailyOutfitAiAccess(walletId,identity),paid:false};
}

export async function thaiDailyOutfitAiAccess(walletId,identity){
 if(!walletId||!identity)return {allowed:false,remaining:0};
 await ready();
 const trial=await readDailyTrial(pool,walletId,identity);
 return {allowed:trial.remaining>0,remaining:trial.remaining,dailyTrialLimitReached:trial.remaining===0};
}

const THAI_DAILY_AI_LIMIT=DAILY_TRIAL_LIMIT;
export async function thaiAiEditAccess(walletId){
 if(!walletId)return {allowed:false,remaining:0,dailyRemaining:0,paidRemaining:0};
 await ready();
 const {rows}=await pool.query(`SELECT w.generation_remaining,w.hair_remaining,
 (SELECT COUNT(*)::int FROM credit_usage u WHERE u.wallet_id=w.id AND u.kind='thai-daily-ai-edit' AND u.status IN ('reserved','completed') AND (u.created_at AT TIME ZONE 'Asia/Bangkok')::date=(clock_timestamp() AT TIME ZONE 'Asia/Bangkok')::date) AS used
 FROM wallets w WHERE w.id=$1`,[walletId]);
 const w=rows[0];if(!w)return {allowed:false,remaining:0,dailyRemaining:0,paidRemaining:0};
 const dailyRemaining=Math.max(0,THAI_DAILY_AI_LIMIT-Number(w.used||0)),paidRemaining=remaining(w);
 return {allowed:dailyRemaining+paidRemaining>0,remaining:dailyRemaining+paidRemaining,dailyRemaining,paidRemaining};
}
export async function reserveThaiAiEdit(walletId,kind){
 if(!walletId)return null;
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  const q=await c.query('SELECT generation_remaining,hair_remaining,full_edit_remaining FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const w=q.rows[0];if(!w){await c.query('ROLLBACK');return null}
  const {rows}=await c.query(`SELECT COUNT(*)::int AS used FROM credit_usage WHERE wallet_id=$1 AND kind='thai-daily-ai-edit' AND status IN ('reserved','completed') AND (created_at AT TIME ZONE 'Asia/Bangkok')::date=(clock_timestamp() AT TIME ZONE 'Asia/Bangkok')::date`,[walletId]);
  const daily=remaining(w)<1&&Number(rows[0]?.used||0)<THAI_DAILY_AI_LIMIT;
  if(!daily&&remaining(w)<1){await c.query('ROLLBACK');return null}
  const id=(daily?'free_':'use_')+crypto.randomBytes(18).toString('hex');
  const column=daily?'thai-daily-ai-edit':Number(w.generation_remaining)>0?'generation_remaining':'hair_remaining';
  const fullEdit=!daily&&Number(w.full_edit_remaining)>0;
  if(!daily)await c.query(`UPDATE wallets SET ${column}=${column}-1 WHERE id=$1`,[walletId]);
  if(fullEdit)await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining-1 WHERE id=$1',[walletId]);
  await c.query("INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column,full_edit_output) VALUES($1,$2,$3,'reserved',$4,$5)",[id,walletId,daily?'thai-daily-ai-edit':kind,column,fullEdit]);
  await c.query('COMMIT');
  return {usageId:id,trialPreview:daily,generationRemaining:Math.max(0,Number(w.generation_remaining||0)-Number(column==='generation_remaining')),hairRemaining:Math.max(0,Number(w.hair_remaining||0)-Number(column==='hair_remaining'))};
 }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
}

async function readDailyTrial(db,walletId,identity){
 const {fingerprint=identity,networkKey=null}=identity;
 const {rows:[row]}=await db.query(`WITH local_day AS (
  SELECT (statement_timestamp() AT TIME ZONE 'Asia/Bangkok')::date AS today
 ) SELECT statement_timestamp()::text AS reserved_at,
  GREATEST(
   (SELECT count(*) FROM trial_previews,local_day WHERE (wallet_id=$1 OR fingerprint=$2)
     AND (created_at AT TIME ZONE 'Asia/Bangkok')::date=today)
   +(SELECT count(*) FROM credit_usage,local_day WHERE wallet_id=$1
     AND kind IN ('english-daily-ai-outfit','thai-daily-outfit-ai','thai-daily-ai-edit')
     AND status IN ('reserved','completed') AND (created_at AT TIME ZONE 'Asia/Bangkok')::date=today),
   (SELECT count(*) FROM trial_daily_devices,local_day WHERE device_key=$3 AND trial_day=today)
  ) AS used,
  EXISTS(SELECT 1 FROM trial_previews,local_day WHERE fingerprint=$2 AND trial_slot=1
    AND (created_at AT TIME ZONE 'Asia/Bangkok')::date=today) AS first_slot_used`,[walletId,fingerprint,networkKey]);
 return {remaining:Math.max(0,DAILY_TRIAL_LIMIT-Number(row.used)),slot:row.first_slot_used?2:1,reservedAt:row.reserved_at};
}

// The wallet, signed device and network locks serialize all shared trial slots.
// A caller providing a DB client already holds the wallet lock in its transaction.
async function reserveDailyTrial(db,walletId,identity){
 const {fingerprint=identity,networkKey}=identity;
 await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['trial-device:'+fingerprint]);
 if(networkKey)await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['trial-network:'+networkKey]);
 const trial=await readDailyTrial(db,walletId,identity);
 if(trial.remaining<1)return null;
 const usageId='trial_'+crypto.randomBytes(18).toString('hex');
 await db.query("INSERT INTO trial_previews(id,wallet_id,fingerprint,status,trial_slot,created_at) VALUES($1,$2,$3,'reserved',$4,$5)",[usageId,walletId,fingerprint,trial.slot,trial.reservedAt]);
 // The existing foreign key automatically removes network usage on refund.
 if(networkKey)await db.query("INSERT INTO trial_daily_devices(device_key,trial_day,trial_id) VALUES($1,($2::timestamptz AT TIME ZONE 'Asia/Bangkok')::date,$3)",[networkKey,trial.reservedAt,usageId]);
 return {usageId,trialPreview:true,trialRemaining:trial.remaining-1,generationRemaining:0,hairRemaining:0};
}
export async function reserveTrialPreview(walletId,identity,db=null){
 if(!walletId||!identity)return null;
 if(db)return reserveDailyTrial(db,walletId,identity);
 await ready();
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  const wallet=await client.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const credit=wallet.rowCount?await reserveDailyTrial(client,walletId,identity):null;
  await client.query('COMMIT');
  return credit;
 }catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}
}
export async function commitCredit(usageId){await ready();if(String(usageId||'').startsWith('trial_')){const r=await pool.query("UPDATE trial_previews SET status='completed',completed_at=now() WHERE id=$1 AND status='reserved' RETURNING id",[usageId]);return !!r.rowCount}const r=await pool.query("UPDATE credit_usage SET status='completed',completed_at=now() WHERE id=$1 AND status='reserved' RETURNING id",[usageId]);return !!r.rowCount}
export async function refundCredit(usageId){
 await ready();
 if(String(usageId||'').startsWith('trial_')){const r=await pool.query("DELETE FROM trial_previews WHERE id=$1 AND status='reserved' RETURNING id",[usageId]);return !!r.rowCount}
 const c=await pool.connect();try{
  await c.query('BEGIN');
  const owner=await c.query('SELECT wallet_id FROM credit_usage WHERE id=$1',[usageId]);
  if(!owner.rows[0]){await c.query('ROLLBACK');return false}
  // Match reserve/reconciliation: wallet first, then usage. Taking these locks
  // in reverse order can deadlock a refund against legacy entitlement repair.
  await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[owner.rows[0].wallet_id]);
  const u=await c.query("SELECT wallet_id,kind,status,credit_column,full_edit_output,usd_premium_cycle FROM credit_usage WHERE id=$1 FOR UPDATE",[usageId]);
  if(!u.rows[0]||u.rows[0].status!=='reserved'){await c.query('ROLLBACK');return false}
  if(['thai-daily-outfit-ai','thai-work-ai10'].includes(u.rows[0].kind)){
    // Thai outfit slots are isolated from ordinary portrait and hair credits.
    await c.query("UPDATE credit_usage SET status='refunded',refunded_at=now() WHERE id=$1",[usageId]);
    await c.query('COMMIT');return true;
   }
   if(['english-daily-ai-outfit','thai-daily-ai-edit'].includes(u.rows[0].kind)){
   // A failed free AI request releases its slot without adding any paid credit.
   await c.query("UPDATE credit_usage SET status='refunded',refunded_at=now() WHERE id=$1",[usageId]);
   await c.query('COMMIT');return true;
  }
  const isUsd=u.rows[0].credit_column==='usd_premium_remaining',isThaiAccount=u.rows[0].credit_column==='thai_auto_remaining';
  const col=isThaiAccount?'thai_auto_remaining':u.rows[0].credit_column==='hair_remaining'?'hair_remaining':u.rows[0].credit_column==='generation_remaining'?'generation_remaining':u.rows[0].kind==='hairstyle'?'hair_remaining':'generation_remaining';
  if(isUsd)await c.query('UPDATE wallets SET usd_premium_remaining=usd_premium_remaining+1 WHERE id=$1 AND usd_premium_cycle=$2 AND usd_premium_expires_at>clock_timestamp()',[u.rows[0].wallet_id,u.rows[0].usd_premium_cycle]);
  else await c.query(`UPDATE wallets SET ${col}=${col}+1 WHERE id=$1`,[u.rows[0].wallet_id]);
  if(u.rows[0].full_edit_output&&!isUsd&&!isThaiAccount)await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining+1 WHERE id=$1',[u.rows[0].wallet_id]);
  await c.query("UPDATE credit_usage SET status='refunded',refunded_at=now() WHERE id=$1",[usageId]);
  await c.query('COMMIT');return true;
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
export async function walletHistory(walletId){await ready();const {rows}=await pool.query(`SELECT session_id AS id,'purchase' AS type,package_id AS kind,(generation_qty+hair_qty) AS credits,created_at AS at FROM payments WHERE wallet_id=$1 UNION ALL SELECT id,CASE WHEN status='refunded' THEN 'refund' ELSE 'usage' END AS type,kind,CASE WHEN status='refunded' THEN 1 ELSE -1 END AS credits,COALESCE(refunded_at,completed_at,created_at) AS at FROM credit_usage WHERE wallet_id=$1 ORDER BY at DESC LIMIT 30`,[walletId]);return rows.map(r=>({...r,at:new Date(r.at).toISOString()}))}

export async function creditOutputFullEdit(id){await ready();const r=await pool.query("SELECT full_edit_output FROM credit_usage WHERE id=$1 AND status='completed'",[id]);return Boolean(r.rows[0]?.full_edit_output)}

// One global redemption per new promotional link, independent of browser/device.
const singleUsePromoPackages={"428d5aae2eeeefc8d86b5cb4d0a4bde55fe9bcccd89b66742d1b701827e09132": "79", "053067e34ce311a57498fef520f14afb1ff959111936f74eecae7a67dd98bbe0": "79", "62e479ac2c6f6164f935e4031c216e85ccfe6181b7370c9d49b5d4dc15566e3f": "79", "e2354a1fa636a4ac0f3df3c5bcfa5fc2b52710f8fefe2c214ebdbce9996ebae2": "79", "7457d4bce3b8d243e3688093b447e6781a1f16c8b0de595ce45483fd39fe52dc": "79", "a9abe2d74ab61e26567fdb64e8417014847dea7d91bc5ca7bb5376282efa813b": "79", "68b6fb3a5c5eb565f9aa2f4353f4f7b033338f4e3bc2092f5af54f547a802f17": "79", "85b69a0742cdd397d45666f684ae64193f1d291f5e3315b47da832db8ea66a8f": "79", "81745a592afea582a057184a80b9c5502b24efbfc23816b15e3e0ca8f17362e9": "79", "5b1077143ca0356e5064b103ccee39cce5cfee930d9714422247bd1d640f4115": "79", "3975451c8220d91db148f937431f72428d7d9d330de12a6173cfed7b00d5c014": "149", "d40b63511f14f1865cb47143a60e6e58fde26da9aeb01fa8f60a915564163fa0": "149", "8f301f2bdef4725568a3538c9407ac4d255b3d83c344d77202553038eaf3f1ad": "149", "6862fb80230195e3fc51ab99e4948c08ae2fd38bc33e7cd90fb3df32d0df4e0e": "149", "a37c1a3ea30e3f9fd4ce54bd663c12443a324f8b76b0c89e81a8a55316b38c46": "149", "9722be7d83f6744ac7fa3c2d1ad6be18eda46b19115148e1f03c1a6b6ae9e0a8": "149", "88e20acc923875e0fc9aeedc50477adf79e18b4545dcfa9b46150875bb9be00f": "149", "1cb1041b594f783d5ac6c05f740d7553a607ff062c4f5e82afa0f640c14488bc": "149", "43ed2b544cac6ff91b26a838b92a4c264ca960d2c54cd7814664b99a45a39a7b": "149", "baf7af17e8448f948899cbc6a5e4d48a8cda6ca01b1b6b314091afcde3438366": "149"};
// New 89-baht gifts always include one generation credit, even with a trial image.
Object.assign(singleUsePromoPackages,{"af21d633ab29b3349855bba4c6db6118f1d2df160b4d8bf523dde60fcfefef7f": "89_credit", "b981af9a559d53739360a67d1bec12b0327587f87e9c28a564c08e29fb520808": "89_credit", "61e4c23f40113765fd36605037914d7a8a17b20798d22faa997b5026842f2adf": "89_credit", "f763e78d4626df143d5adae7cb9087fc9e3368d75be308289eeb5a03831e20d0": "89_credit", "da0c2f4140e633c677d56f2388549391415bb79e9abee02b8c59d643426d3df1": "89_credit", "32d4066bd18d703da65a0e586c6d51135f431a27f656565708f0dcf3debd4e6b": "89_credit", "12b6d40ab4ced5ce69ccc46bd42a49ac95b476cd2c1362cb20479aca976d0636": "89_credit", "3202914e28c3a2143fad752d531bfb74b8c30b98698543a0ce5a83f8178bf0a6": "89_credit", "9451fcd788b297621f3b33ea77f5c1982c539c863c24f55ebdd3bc048d4dda79": "89_credit", "482cadd9f777294f864aa7482536e0406e724d3b7ec4e586e60524b66deff70f": "89_credit"});
// Five single-use, non-expiring links for the current 89-baht offer. Store only SHA-256 digests.
Object.assign(singleUsePromoPackages,{"7f552a1d56c4b14e9ec84f07cf30bd2ebcfe76403bc8d2e4a13285961134408c":"89_current","1b531dbbb0e42417f57f1e6dba303234b96d73ad3d3eaab5455c230ff5704370":"89_current","484a05d828fc3c2a9d477e2a46c1bb3bd7cb5fbd5736101003555b067f0b0adb":"89_current","e4765878795f5517f86893133c2d1cef77ef0a28d51ff992bc5cafea6fa6c436":"89_current","9fd12052d820288a84a34033aeded51217a77926967483dc7502bf4f45a2b361":"89_current"});
export async function redeemPromoPackage(walletId,code,jobId=''){
 await ready();const key=crypto.createHash('sha256').update(String(code||'').trim().toUpperCase()).digest('hex');
 const offer=singleUsePromoPackages[key];if(!offer)return {ok:false,reason:'invalid'};
 const packageId=offer==='89_current'?'89_v4':offer==='89_credit'?'79_v2':offer==='79'?(jobId?'79':'79_v2'):(jobId?'149_trial_v3':'149_v2');const p=packageFor(packageId);
 let result;const c=await pool.connect();try{
  await c.query('BEGIN');
  await c.query('INSERT INTO wallets(id,credits,generation_remaining,hair_remaining) VALUES($1,0,0,0) ON CONFLICT(id) DO NOTHING',[walletId]);
  const ins=await c.query('INSERT INTO promo_redemptions(code,wallet_id,package_id) VALUES($1,$2,$3) ON CONFLICT(code) DO NOTHING RETURNING code',['promo_v2_'+key,walletId,packageId]);
  if(!ins.rowCount){
   const redemption=await c.query('SELECT wallet_id,package_id FROM promo_redemptions WHERE code=$1',['promo_v2_'+key]);
   const original=redemption.rows[0];
   if(!original||original.wallet_id!==walletId){await c.query('ROLLBACK');return {ok:false,reason:'used'}}
   // Reopening one's own link reads current rights; never credit or unlock another image.
   const balance=await c.query('SELECT generation_remaining,hair_remaining FROM wallets WHERE id=$1',[walletId]);
   await c.query('COMMIT');
   result={ok:true,alreadyRedeemed:true,packagePrice:packageFor(original.package_id).price,...shape(walletId,balance.rows[0])};
  }else{
  await c.query('UPDATE wallets SET generation_remaining=generation_remaining+$2,hair_remaining=hair_remaining+$3,full_edit_remaining=full_edit_remaining+$4 WHERE id=$1',[walletId,p.g,p.h,p.fullEdit?p.g+p.h:0]);
  if(jobId)await c.query('INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit) VALUES($1,$2,$3) ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=paid_image_unlocks.full_edit OR EXCLUDED.full_edit',[walletId,jobId,Boolean(p.fullEdit)]);
  const w=await c.query('SELECT generation_remaining,hair_remaining FROM wallets WHERE id=$1',[walletId]);await c.query('COMMIT');
  result={ok:true,packagePrice:offer==='89_current'?p.price:packageFor(['79','89_credit'].includes(offer)?'79_v2':'149_v2').price,...shape(walletId,w.rows[0])};
  }
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 return {...result,...await imageEntitlements(walletId)};
}

export async function trialOptionAccess(walletId,fingerprint){
 await ready();return readTrialOptionAccess(pool,walletId,fingerprint);
}
async function readTrialOptionAccess(reader,walletId,fingerprint){
 const [{rows},trial]=await Promise.all([reader.query(`SELECT
  EXISTS(SELECT 1 FROM payments WHERE wallet_id=$1)
   OR EXISTS(SELECT 1 FROM promo_redemptions WHERE wallet_id=$1) AS purchased`,[walletId]),
  fingerprint?readDailyTrial(reader,walletId,fingerprint):null]);
 const trialRemaining=trial?.remaining??0;
 return {hasPurchased:Boolean(rows[0]?.purchased),freeGeneration:trialRemaining>0,unlimitedGeneration:false,trialAvailable:trialRemaining>0,trialRemaining};
}

// Display-only snapshot. It neither migrates tables nor repairs/grants rights.
export async function getWalletBalance(id,fingerprint){
 if(!id)return null;
 const reader=balanceReader();let wallet;
 try{wallet=await reader.query(walletCountersSql,[id])}
 catch(error){error.balanceStage='wallet_counter';throw error}
 if(!wallet.rows[0])return null;
 let trial;
 try{trial=await readTrialOptionAccess(reader,id,fingerprint)}
 catch(error){error.balanceStage='trial_policy';throw error}
 return {...shape(id,wallet.rows[0]),...trial};
}



