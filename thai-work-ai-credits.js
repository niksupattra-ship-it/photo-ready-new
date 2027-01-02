import crypto from 'node:crypto';
import {THAI_WORK_AUTO5_PACKAGE} from './package-rules.js';
export const THAI_WORK_AI_PACKAGE='download_159_work_ai10_v3';
// A paid bundle belongs to one immutable original-photo work, never the wallet balance.
export function createThaiWorkAiCredits(pool,{prepare=async()=>{}}={}){
 let initialized;
 const ready=()=>initialized||(initialized=(async()=>{
  await prepare();const c=await pool.connect();try{
   await c.query('BEGIN');
   const {rows:[schema]}=await c.query(`SELECT
   to_regclass('thai_work_replacements') IS NOT NULL
   AND EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('thai_work_ai_grants') AND conname='thai_work_ai_grants_quantity_v2' AND convalidated)
   AND EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('credit_usage') AND attname='thai_work_id' AND NOT attisdropped)
   AND EXISTS(SELECT 1 FROM pg_index WHERE indexrelid=to_regclass('thai_work_ai_grants_work_idx') AND indisvalid)
   AND EXISTS(SELECT 1 FROM pg_index WHERE indexrelid=to_regclass('credit_usage_thai_work_idx') AND indisvalid)
   AS current`);
   if(schema?.current){await c.query('COMMIT');return}
   await c.query("SET LOCAL lock_timeout='5s'");await c.query('SELECT pg_advisory_xact_lock(714269061)');
   await c.query('CREATE TABLE IF NOT EXISTS thai_work_ai_grants(payment_id text PRIMARY KEY,wallet_id text NOT NULL,work_id text NOT NULL,quantity integer NOT NULL,expires_at timestamptz NOT NULL)');
   const constraint=await c.query("SELECT 1 FROM pg_constraint WHERE conrelid='thai_work_ai_grants'::regclass AND conname='thai_work_ai_grants_quantity_v2'");
   if(!constraint.rowCount){
    await c.query('ALTER TABLE thai_work_ai_grants DROP CONSTRAINT IF EXISTS thai_work_ai_grants_quantity_check');
    await c.query('ALTER TABLE thai_work_ai_grants ADD CONSTRAINT thai_work_ai_grants_quantity_v2 CHECK(quantity IN (5,10))');
   }
   await c.query(`CREATE TABLE IF NOT EXISTS thai_work_replacements (
    work_id text PRIMARY KEY,wallet_id text NOT NULL,payment_id text NOT NULL REFERENCES thai_work_ai_grants(payment_id))`);
   await c.query('CREATE INDEX IF NOT EXISTS thai_work_ai_grants_work_idx ON thai_work_ai_grants(wallet_id,work_id)');
   await c.query('ALTER TABLE credit_usage ADD COLUMN IF NOT EXISTS thai_work_id text');
   await c.query('CREATE INDEX IF NOT EXISTS credit_usage_thai_work_idx ON credit_usage(wallet_id,thai_work_id) WHERE thai_work_id IS NOT NULL');
   await c.query('COMMIT');
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 })().catch(e=>{initialized=null;throw e}));
 const grant=async(db,wallet,job,payment,quantity=10)=>{
  const r=await db.query(`INSERT INTO thai_work_ai_grants(payment_id,wallet_id,work_id,quantity,expires_at)
   SELECT $3,w.wallet_id,w.id,$4,COALESCE((SELECT min(p.created_at) FROM paid_image_unlocks p JOIN download_work_jobs peer ON peer.job_id=p.job_id AND peer.wallet_id=p.wallet_id WHERE peer.wallet_id=w.wallet_id AND peer.work_id=w.id AND ($4=10 OR p.full_edit OR NOT COALESCE((to_jsonb(p)->>'photo_only')::boolean,false))),(SELECT created_at FROM payments WHERE session_id=$3),clock_timestamp())+interval '7 days' FROM download_works w JOIN download_work_jobs m ON m.work_id=w.id AND m.wallet_id=w.wallet_id JOIN ai_jobs j ON j.id=m.job_id AND j.wallet_id=w.wallet_id
   WHERE w.wallet_id=$1 AND j.id=$2 AND j.status='completed' ON CONFLICT(payment_id) DO NOTHING RETURNING work_id`,[wallet,job,payment,quantity]);
  if(!r.rowCount){const old=await db.query('SELECT work_id FROM thai_work_ai_grants WHERE payment_id=$1 AND wallet_id=$2',[payment,wallet]);if(!old.rowCount)throw Error('completed_photo_required')}
 };
 // This relationship never changes the purchased work or its original bytes.
 const replacementScope=async(db,wallet,work)=>{
  const {rows}=await db.query(`SELECT g.work_id,g.payment_id FROM thai_work_replacements r
   JOIN thai_work_ai_grants g ON g.payment_id=r.payment_id AND g.wallet_id=r.wallet_id
   WHERE r.wallet_id=$1 AND r.work_id=$2`,[wallet,work]);
  return rows[0]||null;
 };
 const replacementGrant=async(wallet,anchorJob)=>{
  await ready();
  const {rows:[grant]}=await pool.query(`SELECT g.payment_id,g.expires_at>clock_timestamp() AS active
   FROM download_work_jobs m
   LEFT JOIN thai_work_replacements child ON child.wallet_id=m.wallet_id AND child.work_id=m.work_id
   JOIN thai_work_ai_grants g ON g.wallet_id=m.wallet_id AND g.quantity=5
     AND (g.work_id=m.work_id OR g.payment_id=child.payment_id)
   JOIN download_payment_receipts receipt ON receipt.session_id=g.payment_id AND receipt.wallet_id=g.wallet_id
     AND receipt.work_scope=g.work_id AND receipt.package_id=$3 AND NOT receipt.overlap AND receipt.refund_status='not_required'
   JOIN ai_jobs j ON j.id=m.job_id AND j.wallet_id=m.wallet_id AND j.status='completed'
   WHERE m.wallet_id=$1 AND m.job_id=$2
   ORDER BY g.expires_at DESC,g.payment_id LIMIT 1`,[wallet,anchorJob,THAI_WORK_AUTO5_PACKAGE]);
  return grant||null;
 };
 const replace=async(wallet,anchorJob,image,original,imageType)=>{
  const grant=await replacementGrant(wallet,anchorJob);
  if(!grant)return '';
  if(!grant.active)throw Object.assign(Error('สิทธิ์ตัดต่ออัตโนมัติสำหรับรูปนี้หมดอายุแล้ว'),{status:402,code:'thai_work_ai_expired'});
  const hash=crypto.createHash('sha256').update(image).digest('hex');
  const originalHash=original?.length?crypto.createHash('sha256').update(original).digest('hex'):null;
  const id='dwork_'+crypto.createHash('sha256').update(JSON.stringify([wallet,grant.payment_id,originalHash||hash])).digest('hex').slice(0,36);
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   await c.query(`INSERT INTO download_works(id,wallet_id,source_hash,original_source_hash,canonical_image,canonical_type)
    VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO NOTHING`,[id,wallet,hash,originalHash,image,imageType]);
   await c.query(`INSERT INTO thai_work_replacements(work_id,wallet_id,payment_id) VALUES($1,$2,$3)
    ON CONFLICT(work_id) DO NOTHING`,[id,wallet,grant.payment_id]);
   await c.query('COMMIT');
   return id;
  }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
 };
 const output=async(wallet,job,{pending=false,replacementOnly=false}={})=>{
  await ready();
  const {rows}=await pool.query(`SELECT g.expires_at FROM ai_jobs j
   JOIN credit_usage u ON u.id=j.usage_id AND u.wallet_id=j.wallet_id AND u.kind='thai-work-ai10'
   JOIN download_work_jobs m ON m.job_id=j.id AND m.wallet_id=j.wallet_id
   LEFT JOIN thai_work_replacements child ON child.work_id=m.work_id AND child.wallet_id=m.wallet_id
   JOIN thai_work_ai_grants g ON g.wallet_id=u.wallet_id AND g.work_id=u.thai_work_id AND g.quantity=5
     AND (g.work_id=m.work_id OR g.payment_id=child.payment_id)
   JOIN download_payment_receipts r ON r.session_id=g.payment_id AND r.wallet_id=g.wallet_id
     AND r.work_scope=g.work_id AND r.package_id=$3 AND NOT r.overlap AND r.refund_status='not_required'
   WHERE j.id=$2 AND j.wallet_id=$1 AND j.status='completed' AND (NOT $5::boolean OR child.work_id IS NOT NULL)
    AND ($4::boolean AND u.status='reserved'
      OR u.status='completed' AND j.fields->>'delivery_confirmed'='true')
   ORDER BY g.expires_at DESC LIMIT 1`,[wallet,job,THAI_WORK_AUTO5_PACKAGE,pending,replacementOnly]);
  return rows[0]||null;
 };
 const reserve=async(wallet,work,key='',authenticated=true)=>{
  if(!wallet||!work)return {owned:false};await ready();const c=await pool.connect();try{
   await c.query('BEGIN');await c.query("SET LOCAL lock_timeout='5s'");
   const replacement=await replacementScope(c,wallet,work);
   if(replacement)work=replacement.work_id;
   await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',['thai-ai10:'+wallet+':'+work]);
   const grants=await c.query('SELECT quantity,expires_at,expires_at>clock_timestamp() AS active FROM thai_work_ai_grants WHERE wallet_id=$1 AND work_id=$2 AND ($3::text IS NULL OR payment_id=$3)',[wallet,work,replacement?.payment_id||null]);
   if(!grants.rowCount){await c.query('COMMIT');return {owned:false}}
   if(!authenticated){await c.query('COMMIT');return {owned:true,error:'auth_required'}}
   const active=grants.rows.filter(r=>r.active),quantity=active.reduce((n,r)=>n+Number(r.quantity),0);
   if(!quantity){await c.query('COMMIT');return {owned:true,error:'thai_work_ai_expired'}}
   const id='ai10_'+(key?crypto.createHash('sha256').update(wallet+'|'+work+'|'+key).digest('hex').slice(0,36):crypto.randomBytes(18).toString('hex'));
   const previous=key?await c.query('SELECT status FROM credit_usage WHERE id=$1 AND wallet_id=$2 AND thai_work_id=$3',[id,wallet,work]):{rows:[]};
   if(previous.rows[0]&&previous.rows[0].status!=='refunded'){await c.query('COMMIT');return {owned:true,credit:{usageId:id,trialPreview:false,generationRemaining:0,hairRemaining:0}}}
   const used=await c.query("SELECT COUNT(*)::int AS used FROM credit_usage WHERE wallet_id=$1 AND thai_work_id=$2 AND kind='thai-work-ai10' AND status IN ('reserved','completed')",[wallet,work]);
   const remaining=quantity-Number(used.rows[0]?.used||0);
   if(remaining<1){await c.query('COMMIT');return {owned:true,error:'thai_work_ai_exhausted'}}
   await c.query(`INSERT INTO credit_usage(id,wallet_id,kind,status,credit_column,full_edit_output,thai_work_id) VALUES($1,$2,'thai-work-ai10','reserved','thai-work-ai10',false,$3)
    ON CONFLICT(id) DO UPDATE SET status='reserved',refunded_at=NULL WHERE credit_usage.status='refunded'`,[id,wallet,work]);
   await c.query('COMMIT');return {owned:true,remaining:remaining-1,credit:{usageId:id,trialPreview:false,generationRemaining:0,hairRemaining:0}};
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 };
 const eligible=async(wallet,work,db=pool)=>{if(db===pool)await ready();const r=await db.query(`SELECT 1 FROM download_works w WHERE w.wallet_id=$1 AND w.id=$2 AND COALESCE((SELECT min(p.created_at) FROM paid_image_unlocks p JOIN download_work_jobs peer ON peer.job_id=p.job_id AND peer.wallet_id=p.wallet_id WHERE peer.wallet_id=w.wallet_id AND peer.work_id=w.id AND (p.full_edit OR NOT COALESCE((to_jsonb(p)->>'photo_only')::boolean,false))),clock_timestamp())+interval '7 days'>clock_timestamp()`,[wallet,work]);return r.rowCount>0};
 const access=async(wallet,work)=>{
  if(!wallet||!work)return {owned:false,remaining:0,automaticEdits:0};
  await ready();
  const replacement=await replacementScope(pool,wallet,work);
  if(replacement)work=replacement.work_id;
  const {rows:[row]}=await pool.query(`SELECT count(*)::int AS grants,max(quantity) AS package_limit,
   COALESCE(sum(quantity) FILTER (WHERE expires_at>clock_timestamp()),0)
   -(SELECT count(*) FROM credit_usage WHERE wallet_id=$1 AND thai_work_id=$2 AND kind='thai-work-ai10' AND status IN ('reserved','completed')) AS remaining
   FROM thai_work_ai_grants WHERE wallet_id=$1 AND work_id=$2 AND ($3::text IS NULL OR payment_id=$3)`,[wallet,work,replacement?.payment_id||null]);
  return {owned:row.grants>0,remaining:Math.max(0,Number(row.remaining)),automaticEdits:Number(row.package_limit||0)};
 };
 return {ready,grant,reserve,eligible,access,replace,replacementGrant,output};
}

// Each replacement uses its original work's grant and usage records.
export async function readThaiWorkCreditBalance(db,wallet){
 const {rows:[row]}=await db.query(`SELECT count(*)>0 AS purchased,
  COALESCE(SUM(GREATEST(quantity-(
   SELECT count(*) FROM credit_usage u
   WHERE u.wallet_id=$1 AND u.thai_work_id=g.work_id AND u.kind='thai-work-ai10'
     AND u.status IN ('reserved','completed')
  ),0)),0) AS remaining
  FROM (
   SELECT work_id,COALESCE(SUM(quantity) FILTER (WHERE expires_at>statement_timestamp()),0) AS quantity
   FROM thai_work_ai_grants WHERE wallet_id=$1 GROUP BY work_id
  ) g`,[wallet]);
 return {hasThaiWorkAutoCredits:row.purchased,thaiWorkAutoRemaining:Number(row.remaining)};
}

export async function grantThaiAccountCredits(db,walletId,quantity){
 const {rows:[wallet]}=await db.query('UPDATE wallets SET thai_auto_remaining=thai_auto_remaining+$2 WHERE id=$1 RETURNING thai_auto_remaining',[walletId,quantity]);
 if(!wallet)throw Error('wallet_not_found');
 return Number(wallet.thai_auto_remaining);
}

// Both payment settlement and current promo codes use the same transaction.
export async function grantThaiPhotoOffer(db,{walletId,jobId,offer,grantId,workAi}){
 if(offer.workEdits){
  await workAi.grant(db,walletId,jobId,grantId,offer.workEdits);
  await db.query('INSERT INTO premium_hair_unlocks(wallet_id,job_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[walletId,jobId]);
 }
 const write=await db.query(`INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,photo_only)
  SELECT $1,j.id,$3,$4 FROM ai_jobs j WHERE j.id=$2 AND j.wallet_id=$1 AND j.status='completed' AND NOT (j.fields ? 'photoExpired')
  ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=paid_image_unlocks.full_edit OR EXCLUDED.full_edit,
   photo_only=paid_image_unlocks.photo_only AND EXCLUDED.photo_only,
   created_at=CASE WHEN paid_image_unlocks.photo_only AND NOT paid_image_unlocks.full_edit AND NOT EXCLUDED.photo_only
    THEN EXCLUDED.created_at ELSE paid_image_unlocks.created_at END
  RETURNING job_id`,[walletId,jobId,offer.fullEdit===true,offer.photoOnly===true]);
 if(!write.rowCount)throw Error('completed_photo_required');
}
