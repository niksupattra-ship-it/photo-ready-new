import {sanitizeAiError,sanitizedAiJob} from './ai-error-sanitizer.js';
import crypto from 'crypto';
import pg from 'pg';
const {Pool}=pg;
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for job storage');
const pool=new Pool({connectionTimeoutMillis:10000,statement_timeout:20000,connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==='disable'?false:{rejectUnauthorized:false}});
let readyPromise;
async function ready(){
 if(!readyPromise)readyPromise=(async()=>{
  const {rows:[schema]}=await pool.query("SELECT count(*)=3 AS current FROM pg_attribute WHERE attrelid=to_regclass('ai_jobs') AND attname IN ('result_makeup','photo_used_at','completed_at') AND NOT attisdropped");
  if(schema?.current)return;
  await pool.query(`CREATE TABLE IF NOT EXISTS ai_jobs (
   id text PRIMARY KEY, wallet_id text NOT NULL, usage_id text NOT NULL,
   status text NOT NULL CHECK(status IN ('queued','processing','completed','failed')),
   fields jsonb NOT NULL DEFAULT '{}'::jsonb,
   image bytea NOT NULL, image_name text, image_type text,
   mask bytea, mask_name text, mask_type text,
   result bytea, error text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  await pool.query('ALTER TABLE ai_jobs ADD COLUMN IF NOT EXISTS result_makeup bytea, ADD COLUMN IF NOT EXISTS photo_used_at timestamptz, ADD COLUMN IF NOT EXISTS completed_at timestamptz');
 })().catch(e=>{readyPromise=null;throw e});
 return readyPromise;
}
export const prepareAiJobStorage=ready;

export async function getAiJobPhotoAvailability(id,walletId,{recordUse=false}={}){
 await ready();
 if(recordUse){
  const {rows}=await pool.query(`UPDATE ai_jobs SET photo_used_at=clock_timestamp()
   WHERE id=$1 AND wallet_id=$2 AND status='completed' AND NOT (fields ? 'photoExpired') AND octet_length(result)>0
   RETURNING status`,[id,walletId]);
  return rows[0]?{status:rows[0].status,photoExpired:false,hasResult:true}:null;
 }
 const {rows}=await pool.query(`SELECT status,(fields ? 'photoExpired') AS "photoExpired",
  (octet_length(result)>0) IS TRUE AS "hasResult" FROM ai_jobs WHERE id=$1 AND wallet_id=$2`,[id,walletId]);
 return rows[0]||null;
}

export async function recordAiPhotoUse(id,walletId){
 await ready();
 await pool.query("UPDATE ai_jobs SET photo_used_at=clock_timestamp() WHERE id=$1 AND wallet_id=$2 AND status='completed' AND result IS NOT NULL",[id,walletId]);
}
// A nonce belongs to one wallet submission; it is not a new credit or output.
// The owner can recover the same job after the upload response is lost.
export async function getAiJobBySubmission(walletId,submissionId){
 if(typeof submissionId!=='string'||!/^[a-f0-9]{32}$/.test(submissionId)||!walletId)return null;
 await ready();
 const {rows}=await pool.query("SELECT id,status,usage_id,fields->>'downloadWorkId' AS download_work_id FROM ai_jobs WHERE wallet_id=$1 AND fields->>'submissionId'=$2 ORDER BY created_at DESC LIMIT 1",[walletId,submissionId]);
 return rows[0]?{id:rows[0].id,status:rows[0].status,downloadWorkId:rows[0].download_work_id||'',trialPreview:/^(trial_|free_)/.test(String(rows[0].usage_id||''))}:null;
}
export async function createAiJob({walletId,usageId,fields,image,mask}){
 await ready();const id='job_'+crypto.randomBytes(18).toString('hex'),c=await pool.connect();
 try{await c.query('BEGIN');await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  // Serialize the lookup with creation under the wallet lock. Even two
  // overlapping retries of one upload cannot create or charge two AI jobs.
  if(fields?.submissionId){
   if(!/^[a-f0-9]{32}$/.test(fields.submissionId))throw Object.assign(Error('Invalid submission ID'),{status:400,code:'invalid_submission_id'});
   const duplicate=await c.query("SELECT id FROM ai_jobs WHERE wallet_id=$1 AND fields->>'submissionId'=$2 LIMIT 1",[walletId,fields.submissionId]);
   if(duplicate.rowCount)throw Object.assign(Error('This upload already created a job'),{status:409,code:'duplicate_ai_submission',activeJobId:duplicate.rows[0].id});
  }
  const active=await c.query("SELECT id FROM ai_jobs WHERE wallet_id=$1 AND status IN ('queued','processing') LIMIT 1",[walletId]);
  if(active.rowCount)throw Object.assign(Error('กรุณารอให้ภาพก่อนหน้าสร้างเสร็จก่อน'),{status:429,code:'active_ai_job',activeJobId:active.rows[0].id});
  await c.query(`INSERT INTO ai_jobs(id,wallet_id,usage_id,status,fields,image,image_name,image_type,mask,mask_name,mask_type) VALUES($1,$2,$3,'queued',$4,$5,$6,$7,$8,$9,$10)`,[id,walletId,usageId,fields||{},image.buffer,image.originalname||'image.png',image.mimetype||'image/png',mask?.buffer||null,mask?.originalname||null,mask?.mimetype||null]);
  await c.query('COMMIT');return id;
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}

export async function createSourceDownloadJob({walletId,key,image}){
 await ready();
 const id='job_'+crypto.createHash('sha256').update(JSON.stringify([walletId,key])).digest('hex').slice(0,36);
 const hash=crypto.createHash('sha256').update(image.buffer).digest('hex'),c=await pool.connect();
 try{
  await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[id]);
  const existing=await c.query('SELECT wallet_id,fields,(octet_length(result)>0) IS TRUE AS has_result FROM ai_jobs WHERE id=$1 FOR UPDATE',[id]);
  if(existing.rows.length){
   if(existing.rows[0].wallet_id!==walletId||existing.rows[0].fields?.source_hash!==hash)throw Object.assign(Error('รูปเปลี่ยนแล้ว กรุณาเพิ่มรูปใหม่ก่อนดาวน์โหลด'),{status:409});
   if(existing.rows[0].fields?.photoExpired||!existing.rows[0].has_result)throw Object.assign(Error('รูปนี้หมดอายุแล้ว กรุณาเพิ่มรูปอีกครั้ง'),{status:410,code:'photo_expired'});
   await c.query("UPDATE ai_jobs SET photo_used_at=clock_timestamp() WHERE id=$1 AND wallet_id=$2",[id,walletId]);
  }else{
   await c.query(`INSERT INTO ai_jobs(id,wallet_id,usage_id,status,fields,image,image_name,image_type,result) VALUES($1,$2,$3,'completed',$4,'\\x'::bytea,$5,$6,$7)`,[id,walletId,'free_source_'+id,{source_only:true,source_hash:hash,delivery_confirmed:true},image.originalname||'portrait.png',image.mimetype,image.buffer]);
  }
  await c.query('COMMIT');return id;
 }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
}

export async function claimAiJob(id){await ready();const {rows}=await pool.query(`UPDATE ai_jobs SET status='processing',updated_at=now() WHERE id=$1 AND status='queued' RETURNING *`,[id]);return rows[0]||null}
export async function touchAiJob(id,stage=null){await ready();await pool.query(`UPDATE ai_jobs SET updated_at=now(),fields=CASE WHEN $2::text IS NULL THEN fields ELSE fields||jsonb_build_object('processing_stage',$2::text) END WHERE id=$1 AND status='processing'`,[id,stage])}
export async function completeAiJob(id,result,makeup=null,makeupPolicyVersion=null){await ready();await pool.query(`UPDATE ai_jobs SET status='completed',completed_at=now(),result=$2,result_makeup=$3,error=NULL,image='\\x'::bytea,mask=NULL,fields=(CASE WHEN fields->>'femaleFinishSingleVersion'='female-single-finish-v1' THEN fields-'femaleMakeupReference'-'studioSkinEvidence' ELSE fields-'femaleMakeupReference'-'studioSkinEvidence'-'englishHairFit' END)||CASE WHEN $4::text IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('makeupPolicyVersion',$4::text) END,updated_at=now() WHERE id=$1 AND status='processing'`,[id,result,makeup,makeupPolicyVersion??null])}
export async function failAiJob(id,error){await ready();await pool.query(`UPDATE ai_jobs SET status='failed',error=$2,image='\\x'::bytea,mask=NULL,fields=fields-'femaleMakeupReference'-'studioSkinEvidence'-'englishHairFit',updated_at=now() WHERE id=$1 AND status IN ('queued','processing')`,[id,sanitizeAiError(error)])}

export async function queueFemaleAlternateFinish(id,walletId,finish,expectedHair,expectedOutfit,reserveTrial=null,reserveAccount=null,workExhausted=false){
 if(!/^job_[a-f0-9]{36}$/.test(id)||!['natural','makeup'].includes(finish)||!walletId)return {status:400,error:'invalid_finish_request'};
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const row=await c.query('SELECT * FROM ai_jobs WHERE id=$1 AND wallet_id=$2 FOR UPDATE',[id,walletId]);
  const j=row.rows[0];if(!j){await c.query('ROLLBACK');return {status:404,error:'job_not_found'}}
  const f=j.fields||{};
  if(j.status!=='completed'||!j.result||f.femaleFinishSingleVersion!=='female-single-finish-v1'||f.portraitMode!=='female'||f.delivery_confirmed!==true||!f.downloadWorkId||!['natural','makeup'].includes(f.femaleEyeStyle)||String(f.hairId||'original')!==expectedHair||String(f.neckOutfitReferencePath||'')!==expectedOutfit){
   await c.query('ROLLBACK');return {status:409,error:'finish_not_eligible'};
  }
  if(f.femaleEyeStyle===finish){await c.query('ROLLBACK');return {status:200,ready:true,finish,...(finish==='makeup'?{makeupPolicyVersion:f.makeupPolicyVersion||null}:{}),reused:true}};
  if(f.alternateFinish&&f.alternateFinish!==finish){await c.query('ROLLBACK');return {status:409,error:'different_finish_already_selected'}};
  // Every already generated alternate (including earlier release versions)
  // must be reused without another provider request or a credit charge.
  if(f.alternateFinishStatus==='completed'&&j.result_makeup){await c.query('ROLLBACK');return {status:200,ready:true,finish,...(finish==='makeup'?{makeupPolicyVersion:f.alternateMakeupPolicyVersion||null}:{}),reused:true}};
  if(['queued','processing'].includes(f.alternateFinishStatus)){await c.query('ROLLBACK');return {status:202,ready:false,finish}};
  if(workExhausted){await c.query('ROLLBACK');return {status:402,error:'thai_work_ai_exhausted'}}
  const attempts=Number(f.alternateFinishAttempts||0);
  if(attempts>=3){await c.query('ROLLBACK');return {status:409,error:'finish_retry_limit'}};
  const trial=reserveTrial?await reserveTrial(c):null;
  if(reserveTrial&&!trial){await c.query('ROLLBACK');return {status:402,error:'daily_trial_limit'}}
  const account=reserveAccount?await reserveAccount(c):null;
  if(reserveAccount&&!account){await c.query('ROLLBACK');return {status:402,error:'thai_account_ai_exhausted'}}
  await c.query("UPDATE ai_jobs SET fields=fields||jsonb_build_object('alternateFinish',$3::text,'alternateFinishStatus','queued','alternateFinishAttempts',$4::integer,'alternateTrialUsageId',$5::text,'alternateAccountUsageId',$6::text),updated_at=now() WHERE id=$1 AND wallet_id=$2",[id,walletId,finish,attempts+1,trial?.usageId??null,account?.usageId??null]);
  await c.query('COMMIT');return {status:202,ready:false,finish};
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
export async function claimFemaleAlternateFinish(id){
 await ready();
 const {rows}=await pool.query("UPDATE ai_jobs SET fields=fields||'{\"alternateFinishStatus\":\"processing\"}'::jsonb,updated_at=now() WHERE id=$1 AND status='completed' AND result IS NOT NULL AND fields->>'femaleFinishSingleVersion'='female-single-finish-v1' AND fields->>'alternateFinishStatus'='queued' RETURNING wallet_id,fields",[id]);
 return rows[0]||null;
}
export async function touchFemaleAlternateFinish(id){
 await ready();await pool.query("UPDATE ai_jobs SET updated_at=now() WHERE id=$1 AND status='completed' AND fields->>'alternateFinishStatus'='processing'",[id]);
}
export async function completeFemaleAlternateFinish(id,walletId,finish,result,makeupVersion=null,makeupPolicyVersion=null){
 await ready();const {rowCount}=await pool.query(`WITH completed AS (
  UPDATE ai_jobs SET result_makeup=$4,fields=fields||jsonb_build_object('alternateFinishStatus','completed')||CASE WHEN $5::text IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('alternateMakeupVersion',$5::text) END||CASE WHEN $6::text IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('alternateMakeupPolicyVersion',$6::text) END,updated_at=now()
  WHERE id=$1 AND wallet_id=$2 AND status='completed' AND fields->>'alternateFinish'=$3 AND fields->>'alternateFinishStatus'='processing' AND result_makeup IS NULL
  RETURNING fields->>'alternateTrialUsageId' AS trial_id,fields->>'alternateAccountUsageId' AS account_id
 ), settled AS (
  UPDATE trial_previews SET status='completed',completed_at=now() WHERE status='reserved' AND id IN (SELECT trial_id FROM completed)
 ), account_settled AS (
  UPDATE credit_usage SET status='completed',completed_at=now() WHERE wallet_id=$2 AND credit_column='thai_auto_remaining' AND status='reserved' AND id IN (SELECT account_id FROM completed)
 ) SELECT 1 FROM completed`,[id,walletId,finish,result,makeupVersion,makeupPolicyVersion]);
 return rowCount>0;
}
export async function failFemaleAlternateFinish(id,finish){
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  await c.query('SELECT id FROM wallets WHERE id=(SELECT wallet_id FROM ai_jobs WHERE id=$1) FOR UPDATE',[id]);
  await c.query(`WITH failed AS (
  UPDATE ai_jobs SET fields=fields||'{"alternateFinishStatus":"failed"}'::jsonb,updated_at=now()
  WHERE id=$1 AND status='completed' AND fields->>'alternateFinish'=$2 AND fields->>'alternateFinishStatus'='processing'
  RETURNING wallet_id,fields->>'alternateTrialUsageId' AS trial_id,fields->>'alternateAccountUsageId' AS account_id
 ), released AS (
  DELETE FROM trial_previews WHERE status='reserved' AND id IN (SELECT trial_id FROM failed)
 ), refunded AS (
  UPDATE credit_usage u SET status='refunded',refunded_at=now() FROM failed f WHERE u.id=f.account_id AND u.wallet_id=f.wallet_id AND u.credit_column='thai_auto_remaining' AND u.status='reserved' RETURNING u.wallet_id
 ) UPDATE wallets SET thai_auto_remaining=thai_auto_remaining+1 WHERE id IN (SELECT wallet_id FROM refunded)`,[id,finish]);
  await c.query('COMMIT');
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
export async function queuedFemaleAlternateFinishes(){
 await ready();
 await pool.query("UPDATE ai_jobs SET fields=fields||'{\"alternateFinishStatus\":\"queued\"}'::jsonb,updated_at=now() WHERE status='completed' AND fields->>'femaleFinishSingleVersion'='female-single-finish-v1' AND fields->>'alternateFinishStatus'='processing' AND updated_at<now()-interval '4 minutes'");
 const {rows}=await pool.query("SELECT id FROM ai_jobs WHERE status='completed' AND fields->>'femaleFinishSingleVersion'='female-single-finish-v1' AND fields->>'alternateFinishStatus'='queued' ORDER BY updated_at ASC LIMIT 12");
 return rows.map(x=>x.id);
}
export async function getAiJob(id,walletId){await ready();const {rows}=await pool.query(`SELECT id,status,error,created_at,updated_at,fields->>'processing_stage' AS stage,fields->>'neckOutfitReferencePath' AS "neckOutfitReferencePath",fields->>'hairId' AS "hairId",fields->>'studioSkinVersion' AS "studioSkinVersion",fields->>'femaleEyeStyle' AS "femaleEyeStyle",fields->>'portraitMode' AS "portraitMode",fields->>'maleLabProcessVersion' AS "maleLabProcessVersion",fields->>'portraitComposition' AS "portraitComposition",fields->>'englishStudioFinishVersion' AS "englishStudioFinishVersion",fields->>'thaiPortraitPolishVersion' AS "thaiPortraitPolishVersion",fields->>'thaiRealFaceVersion' AS "thaiRealFaceVersion",fields->>'thaiFemaleHeadSizeVersion' AS "thaiFemaleHeadSizeVersion",fields->>'thaiBodyGeometryVersion' AS "thaiBodyGeometryVersion",fields->>'thaiBodyReference' AS "thaiBodyReference",fields->>'proportion_correction' AS "proportionCorrection",fields->>'naturalFinishVersion' AS "naturalFinishVersion",fields->>'femaleFinishSingleVersion' AS "femaleFinishSingleVersion",fields->>'alternateFinish' AS "alternateFinish",fields->>'alternateFinishStatus' AS "alternateFinishStatus",(fields ? 'photoExpired') AS "photoExpired",fields->>'makeupPolicyVersion' AS "makeupPolicyVersion",fields->>'femalePromptCacheKey' AS "femalePromptCacheKey",fields->>'femaleFrameVersion' AS "femaleFrameVersion",fields->>'alternateMakeupPolicyVersion' AS "alternateMakeupPolicyVersion",(result_makeup IS NOT NULL AND NOT (fields ? 'femaleFinishSingleVersion')) AS "hasMakeupVariant",(result IS NOT NULL) AS has_result FROM ai_jobs WHERE id=$1 AND wallet_id=$2`,[id,walletId]);return sanitizedAiJob(rows[0])}
export async function getAiJobResult(id,walletId,includeMakeup=false){await ready();const {rows}=await pool.query(`SELECT status,result,${includeMakeup?'result_makeup':'NULL AS result_makeup'},error,usage_id,fields->>'femaleFinishSingleVersion' AS "femaleFinishSingleVersion",fields->>'femaleEyeStyle' AS "femaleEyeStyle",fields->>'alternateFinish' AS "alternateFinish",fields->>'alternateFinishStatus' AS "alternateFinishStatus",(fields ? 'photoExpired') AS "photoExpired" FROM ai_jobs WHERE id=$1 AND wallet_id=$2`,[id,walletId]);return sanitizedAiJob(rows[0])}
// Editor recovery reads only the owner's native completed result and metadata.
// Generation inputs are discarded on completion; canonical input proof belongs
// to download_works rather than a rendered or cropped delivery PNG.
export async function getAiJobEditContext(id,walletId){await ready();const {rows}=await pool.query("SELECT id,status,fields,result,result_makeup FROM ai_jobs WHERE id=$1 AND wallet_id=$2 AND status='completed'",[id,walletId]);return rows[0]||null}
export async function getAiJobsAccess(ids,walletId){if(!ids.length)return [];await ready();const {rows}=await pool.query('SELECT id,status,usage_id FROM ai_jobs WHERE wallet_id=$1 AND id=ANY($2::text[])',[walletId,ids]);return rows}
export async function queuedAiJobs(){await ready();const {rows}=await pool.query(`UPDATE ai_jobs SET status='queued',updated_at=now() WHERE status='processing' AND updated_at < now()-interval '3 minutes' RETURNING id`);const q=await pool.query(`SELECT id FROM ai_jobs WHERE status='queued' ORDER BY created_at ASC LIMIT 20`);return q.rows.map(r=>r.id)}

export async function claimTrialImage(id,sourceWalletId,targetWalletId){await ready();const r=await pool.query("UPDATE ai_jobs SET wallet_id=$3,updated_at=now() WHERE id=$1 AND wallet_id=$2 AND status='completed' AND (usage_id LIKE 'trial_%' OR usage_id LIKE 'free_%') RETURNING id",[id,sourceWalletId,targetWalletId]);return r.rowCount>0}

// Serialize cancellation and delivery with credit settlement in ONE transaction.
// AI output is retained only until delivery is confirmed; late workers cannot
// revive cancelled jobs. Repeated close/confirm requests are idempotent.
export async function exposePaidReplacement(id,walletId){
 await ready();
 const result=await pool.query(`UPDATE ai_jobs SET fields=fields||'{"paid_replacement_exposed":true}'::jsonb
  WHERE id=$1 AND wallet_id=$2 AND status='completed' AND result IS NOT NULL RETURNING id`,[id,walletId]);
 return result.rowCount===1;
}

export async function settleAiJobDelivery(id,walletId,action,archive=null){
 if(!['confirm','cancel'].includes(action))throw Error('invalid settlement');
 await ready();const c=await pool.connect();
 try{
  await c.query('BEGIN');
  // Both actions take the wallet first. USD confirmation inserts unlocks with
  // a wallet foreign key; locking the job first can deadlock against Cancel,
  // which already owns the wallet and is waiting for this same job.
  await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
  const row=await c.query('SELECT status,error,fields,usage_id,created_at FROM ai_jobs WHERE id=$1 AND wallet_id=$2 FOR UPDATE',[id,walletId]);
  const j=row.rows[0];if(!j){await c.query('ROLLBACK');return {status:404,error:'job_not_found'}}
  if(action==='cancel'&&j.fields?.paid_replacement_exposed){await c.query('ROLLBACK');return {status:409,error:'already_delivered'}}
  if(j.fields?.delivery_confirmed){await c.query('ROLLBACK');return action==='confirm'?{status:200,ok:true}:{status:409,error:'already_delivered'}}
  if(j.error==='USER_CANCELLED'){await c.query('ROLLBACK');return action==='cancel'?{status:200,ok:true,cancelled:true}:{status:409,error:'job_cancelled'}}
  if(action==='confirm'&&j.fields?.proportion_correction==='processing'){await c.query('ROLLBACK');return {status:409,error:'correction_pending'}}
  if(action==='confirm'&&j.status!=='completed'){await c.query('ROLLBACK');return {status:409,error:'result_not_ready'}}
  const trial=String(j.usage_id).startsWith('trial_');
  const usage=await c.query(trial?'SELECT status FROM trial_previews WHERE id=$1 FOR UPDATE':'SELECT * FROM credit_usage WHERE id=$1 FOR UPDATE',[j.usage_id]);
  const u=usage.rows[0];
  if(action==='cancel'&&u?.status==='completed'){await c.query('ROLLBACK');return {status:409,error:'already_delivered'}}
  if(action==='confirm'&&!String(j.usage_id).startsWith('private_full_')&&!String(j.usage_id).startsWith('free_')&&(!u||u.status==='refunded')){await c.query('ROLLBACK');return {status:409,error:'credit_not_reserved'}}
  if(u?.status==='reserved'){
   if(action==='confirm'){
    await c.query(trial?"UPDATE trial_previews SET status='completed',completed_at=now() WHERE id=$1":"UPDATE credit_usage SET status='completed',completed_at=now() WHERE id=$1",[j.usage_id]);
    if(u.credit_column==='usd_premium_remaining'){
     await c.query('INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,created_at) VALUES($1,$2,true,$3) ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=true',[walletId,id,j.created_at]);
     await c.query('INSERT INTO premium_hair_unlocks(wallet_id,job_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[walletId,id]);
    }
   }
   else if(trial){
    // Cancelling a job that already started does not start another free attempt.
    if(j.status==='processing'||j.status==='completed')await c.query("UPDATE trial_previews SET status='completed',completed_at=now() WHERE id=$1",[j.usage_id]);
    else await c.query('DELETE FROM trial_previews WHERE id=$1',[j.usage_id]);
   }
   else if(['english-daily-ai-outfit','thai-daily-outfit-ai','thai-work-ai10'].includes(u.kind)){
    // Daily free slots have no paid balance to restore. Match refundCredit:
    // release this reservation without minting a legacy generation credit.
    await c.query("UPDATE credit_usage SET status='refunded',refunded_at=now() WHERE id=$1",[j.usage_id]);
   }
   else{
    const isUsd=u.credit_column==='usd_premium_remaining',isThaiAccount=u.credit_column==='thai_auto_remaining';
    const col=isUsd?'usd_premium_remaining':isThaiAccount?'thai_auto_remaining':u.credit_column==='hair_remaining'?'hair_remaining':u.credit_column==='generation_remaining'?'generation_remaining':u.kind==='hairstyle'?'hair_remaining':'generation_remaining';
    if(isUsd)await c.query('UPDATE wallets SET usd_premium_remaining=usd_premium_remaining+1 WHERE id=$1 AND usd_premium_cycle=$2 AND usd_premium_expires_at>clock_timestamp()',[u.wallet_id,u.usd_premium_cycle]);
    else await c.query(`UPDATE wallets SET ${col}=${col}+1 WHERE id=$1`,[u.wallet_id]);
    if(u.full_edit_output&&!isUsd&&!isThaiAccount)await c.query('UPDATE wallets SET full_edit_remaining=full_edit_remaining+1 WHERE id=$1',[u.wallet_id]);
    await c.query("UPDATE credit_usage SET status='refunded',refunded_at=now() WHERE id=$1",[j.usage_id]);
   }
  }
  if(action==='confirm'&&u?.kind==='thai-work-ai10'){
   // The reservation and this result must both belong to the replacement's
   // purchased grant. Grant the exact output, never the whole new source.
   const unlock=await c.query(`INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,created_at)
    SELECT $1,$2,true,g.expires_at-interval '7 days'
    FROM thai_work_replacements r JOIN thai_work_ai_grants g ON g.payment_id=r.payment_id AND g.wallet_id=r.wallet_id
    JOIN download_work_jobs m ON m.work_id=r.work_id AND m.wallet_id=r.wallet_id
    WHERE m.wallet_id=$1 AND m.job_id=$2 AND g.work_id=$3
    ON CONFLICT(wallet_id,job_id) DO NOTHING RETURNING job_id`,[walletId,id,u.thai_work_id]);
   if(unlock.rowCount)await c.query('INSERT INTO premium_hair_unlocks(wallet_id,job_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[walletId,id]);
  }
  if(action==='confirm'&&archive)await archive(c);
  if(action==='confirm')await c.query(`UPDATE ai_jobs SET fields=fields||'{"delivery_confirmed":true}'::jsonb,updated_at=now() WHERE id=$1`,[id]);
  else await c.query("UPDATE ai_jobs SET status='failed',error='USER_CANCELLED',result=NULL,result_makeup=NULL,image='\\x'::bytea,mask=NULL,fields=fields-'femaleMakeupReference'-'studioSkinEvidence'-'englishHairFit',updated_at=now() WHERE id=$1",[id]);
  await c.query('COMMIT');return {status:200,ok:true,cancelled:action==='cancel'};
 }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}


// A single correction of an undelivered owned English job. No credit rows or
// balances are touched; cancellation/delivery can still win while AI runs.
export async function claimEnglishProportionCorrection(id,walletId){
 await ready();const {rows}=await pool.query(`UPDATE ai_jobs SET fields=fields||'{"proportion_correction":"processing"}'::jsonb,updated_at=now() WHERE id=$1 AND wallet_id=$2 AND status='completed' AND result IS NOT NULL AND fields->>'interfaceLanguage'='en' AND fields->>'portraitComposition'='en-outfit-body-v1' AND NOT COALESCE((fields->>'delivery_confirmed')::boolean,false) AND fields->>'delivery_pending'='true' AND NOT(fields ? 'proportion_correction') RETURNING result,result_makeup,fields`,[id,walletId]);return rows[0]||null;
}
export async function finishEnglishProportionCorrection(id,walletId,result){
 await ready();const {rowCount}=await pool.query(`UPDATE ai_jobs SET result=$3,result_makeup=$4,fields=fields||'{"proportion_correction":"done"}'::jsonb,updated_at=now() WHERE id=$1 AND wallet_id=$2 AND status='completed' AND fields->>'proportion_correction'='processing' AND NOT COALESCE((fields->>'delivery_confirmed')::boolean,false)`,[id,walletId,result.natural,result.makeup]);return rowCount>0;
}
export async function failEnglishProportionCorrection(id,walletId){await ready();await pool.query(`UPDATE ai_jobs SET fields=fields||'{"proportion_correction":"failed"}'::jsonb,updated_at=now() WHERE id=$1 AND wallet_id=$2 AND status='completed' AND fields->>'proportion_correction'='processing'`,[id,walletId])}
