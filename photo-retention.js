import {PURCHASED_PHOTO_DAYS} from './purchased-photo-store.js';

const policyVersion='new-portrait-retention-v1';
const batchSize=24;

// A paid archive, photo unlock or work credit takes precedence over inactivity.
// Active payment attempts pin the whole work until the payment worker closes them.
const candidates=`WITH
 payable_photos AS (
  SELECT i.wallet_id,COALESCE(i.payload->>'topUpPhotoJobId',i.job_id) AS job_id,i.work_scope FROM promptpay_work_intents i
  WHERE (i.channel<>'direct' AND (i.active OR i.watch_pending))
    OR (i.channel='direct' AND (i.active OR (i.state='direct_switched' AND i.intent_id IS NOT NULL))
     AND (i.created_at>now()-interval '7 days' OR EXISTS (SELECT 1 FROM direct_slip_claims s WHERE s.order_id=i.id)))
 ),
 work_entitlements AS (
  SELECT m.wallet_id,m.work_id,min(p.created_at)+$3::int*interval '1 day' AS expires_at
  FROM paid_image_unlocks p JOIN download_work_jobs m ON m.wallet_id=p.wallet_id AND m.job_id=p.job_id
  WHERE p.full_edit OR NOT p.photo_only GROUP BY m.wallet_id,m.work_id
  UNION ALL SELECT wallet_id,work_id,expires_at FROM thai_work_ai_grants
  UNION ALL SELECT r.wallet_id,r.work_id,g.expires_at FROM thai_work_replacements r
   JOIN thai_work_ai_grants g ON g.wallet_id=r.wallet_id AND g.payment_id=r.payment_id
  UNION ALL SELECT wallet_id,work_scope,expires_at FROM purchased_photo_files WHERE work_scope LIKE 'dwork_%'
 ),
 work_deadlines AS (
  SELECT wallet_id,work_id,max(expires_at) AS expires_at FROM work_entitlements GROUP BY wallet_id,work_id
 ),
 archive_jobs AS (
  SELECT f.wallet_id,job.id,max(f.expires_at) AS expires_at FROM purchased_photo_files f
  CROSS JOIN LATERAL unnest(f.job_ids) job(id) GROUP BY f.wallet_id,job.id
 ),
 job_candidates AS (
  SELECT j.id,j.wallet_id,j.updated_at,j.photo_used_at
  FROM ai_jobs j
  LEFT JOIN download_work_jobs m ON m.wallet_id=j.wallet_id AND m.job_id=j.id
  LEFT JOIN download_works w ON w.wallet_id=m.wallet_id AND w.id=m.work_id
  LEFT JOIN work_deadlines d ON d.wallet_id=m.wallet_id AND d.work_id=m.work_id
  LEFT JOIN paid_image_unlocks p ON p.wallet_id=j.wallet_id AND p.job_id=j.id
  LEFT JOIN archive_jobs a ON a.wallet_id=j.wallet_id AND a.id=j.id
  WHERE ($2::text[] IS NULL OR j.wallet_id=ANY($2)) AND j.created_at >= $1
   AND j.status IN ('completed','failed')
   AND (j.result IS NOT NULL OR j.result_makeup IS NOT NULL OR octet_length(j.image)>0 OR j.mask IS NOT NULL)
   AND COALESCE(j.fields->>'alternateFinishStatus','') NOT IN ('queued','processing')
   AND COALESCE(j.fields->>'proportion_correction','')<>'processing'
   AND COALESCE(GREATEST(d.expires_at,a.expires_at,p.created_at+$3::int*interval '1 day',
    CASE WHEN left(j.usage_id,4)='use_' THEN j.created_at+$3::int*interval '1 day' END),
    GREATEST(j.updated_at,j.photo_used_at,w.photo_used_at)+interval '24 hours') <= now()
   AND NOT EXISTS (SELECT 1 FROM payable_photos i WHERE i.wallet_id=j.wallet_id
    AND (i.job_id=j.id OR i.work_scope=m.work_id))
 ),
 work_candidates AS (
  SELECT w.id,w.wallet_id,w.photo_used_at FROM download_works w
  LEFT JOIN work_deadlines d ON d.wallet_id=w.wallet_id AND d.work_id=w.id
  WHERE ($2::text[] IS NULL OR w.wallet_id=ANY($2)) AND w.created_at >= $1
   AND w.canonical_image IS NOT NULL
   AND COALESCE(d.expires_at,GREATEST(w.created_at,w.photo_used_at)+interval '24 hours') <= now()
   AND NOT EXISTS (SELECT 1 FROM download_work_jobs m JOIN ai_jobs j ON j.wallet_id=m.wallet_id AND j.id=m.job_id
    WHERE m.wallet_id=w.wallet_id AND m.work_id=w.id
     AND (j.status IN ('queued','processing') OR j.result IS NOT NULL OR j.result_makeup IS NOT NULL
      OR GREATEST(j.updated_at,j.photo_used_at)+interval '24 hours' > now() AND d.expires_at IS NULL))
   AND NOT EXISTS (SELECT 1 FROM payable_photos i WHERE i.wallet_id=w.wallet_id
    AND (i.work_scope=w.id OR EXISTS (SELECT 1 FROM download_work_jobs m
     WHERE m.wallet_id=w.wallet_id AND m.work_id=w.id AND m.job_id=i.job_id)))
 )`;

export function createPortraitRetention(pool,{prepare}){
 let initialized;
 const ready=()=>initialized||(initialized=(async()=>{
  await prepare();
  await pool.query('INSERT INTO download_policy(version) VALUES($1) ON CONFLICT DO NOTHING',[policyVersion]);
  const {rows:[row]}=await pool.query('SELECT activated_at::text AS since FROM download_policy WHERE version=$1',[policyVersion]);
  return row.since;
 })().catch(error=>{initialized=null;throw error}));

 async function purge(){
  const since=await ready(),client=await pool.connect();
  try{
   await client.query('BEGIN');
   await client.query("SET LOCAL lock_timeout='2s'");
   const {rows:[state]}=await client.query('SELECT pg_try_advisory_xact_lock(714269083) AS locked');
   if(!state.locked){await client.query('ROLLBACK');return 0}
   // Payment and credit settlement lock the same wallets. Recheck eligibility
   // in a fresh snapshot after acquiring those locks.
   const values=[since,null,PURCHASED_PHOTO_DAYS,batchSize];
   const {rows}=await client.query(`${candidates}
    SELECT w.id FROM wallets w WHERE w.id IN (
      SELECT wallet_id FROM (
        (SELECT wallet_id FROM job_candidates ORDER BY id LIMIT $4)
        UNION (SELECT wallet_id FROM work_candidates ORDER BY id LIMIT $4)
      ) pending
    ) ORDER BY w.id FOR UPDATE SKIP LOCKED`,values);
   if(!rows.length){await client.query('COMMIT');return 0}
   values[1]=rows.map(row=>row.id);
   const jobs=await client.query(`${candidates}
    UPDATE ai_jobs j SET image='\\x'::bytea,mask=NULL,result=NULL,result_makeup=NULL,
     fields=(j.fields-'femaleMakeupReference'-'studioSkinEvidence'-'englishHairFit')||'{"photoExpired":true}'::jsonb
    FROM (SELECT * FROM job_candidates ORDER BY id LIMIT $4) expired
    WHERE j.id=expired.id AND j.wallet_id=expired.wallet_id AND j.updated_at=expired.updated_at
     AND j.photo_used_at IS NOT DISTINCT FROM expired.photo_used_at`,values);
   const works=await client.query(`${candidates}
    UPDATE download_works w SET canonical_image=NULL,canonical_type=NULL
    FROM (SELECT * FROM work_candidates ORDER BY id LIMIT $4) expired
    WHERE w.id=expired.id AND w.wallet_id=expired.wallet_id
     AND w.photo_used_at IS NOT DISTINCT FROM expired.photo_used_at`,values);
   await client.query('COMMIT');
   return jobs.rowCount+works.rowCount;
  }catch(error){await client.query('ROLLBACK');throw error}
  finally{client.release()}
 }
 return {ready,purge};
}

export function startPortraitRetention(store){
 let announced=false;
 const run=async()=>{
  let delay=15*60*1000;
  try{
   const count=await store.purge();
   if(!announced){
    console.info('Portrait retention ready',{unpaidHours:24,purchasedDays:PURCHASED_PHOTO_DAYS});
    announced=true;
   }
   if(count)console.info('Expired portrait storage cleared',{count});
   if(count>=batchSize)delay=60000;
  }catch(error){console.warn('Portrait retention cleanup will retry',error.code||'cleanup_failed');delay=60000}
  finally{setTimeout(run,delay).unref()}
 };
 setTimeout(run,10000).unref();
}
