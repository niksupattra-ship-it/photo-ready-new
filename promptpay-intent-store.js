import crypto from 'node:crypto';
import pg from 'pg';
import {directQrExpired} from './direct-payment.js';
import {THAI_BASIC_CHECKOUT_IDS,THAI_CHECKOUT_IDS,THAI_WORK_CHECKOUT_IDS} from './package-rules.js';

// The first request is committed before contacting Stripe. Every replica can
// recover an interrupted creation using its exact key and frozen parameters.
export function createPromptpayIntentStore(pool,{prepare=async()=>{}}={}){
 let initialized;
 const ready=()=>initialized||(initialized=(async()=>{
  await prepare();const c=await pool.connect();try{
  await c.query('BEGIN');await c.query("SET LOCAL lock_timeout='5s'");await c.query("SET LOCAL statement_timeout='15s'");await c.query('SELECT pg_advisory_xact_lock(714269047)');
  await c.query(`CREATE TABLE IF NOT EXISTS promptpay_work_intents(
   id text PRIMARY KEY,wallet_id text NOT NULL,work_scope text NOT NULL,package_id text NOT NULL,
   job_id text NOT NULL,email text NOT NULL,attempt_key text NOT NULL,idempotency_key text NOT NULL,
   channel text NOT NULL DEFAULT 'promptpay',payload jsonb,
   intent_id text UNIQUE,state text NOT NULL DEFAULT 'creating',active boolean NOT NULL DEFAULT true,
   created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),
   UNIQUE(wallet_id,package_id,attempt_key))`);
  await c.query('ALTER TABLE promptpay_work_intents ADD COLUMN IF NOT EXISTS watch_pending boolean NOT NULL DEFAULT false');
  await c.query('CREATE UNIQUE INDEX IF NOT EXISTS promptpay_work_one_active ON promptpay_work_intents(wallet_id,work_scope) WHERE active');
  await c.query('CREATE INDEX IF NOT EXISTS promptpay_work_pending_settlement ON promptpay_work_intents(updated_at,id) WHERE active AND intent_id IS NOT NULL');
  await c.query(`CREATE TABLE IF NOT EXISTS promptpay_work_reconciliation(wallet_id text NOT NULL,work_scope text NOT NULL,job_id text NOT NULL,paid_id text NOT NULL,pending boolean NOT NULL DEFAULT true,error_code text,updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(wallet_id,work_scope))`);
  await c.query(`CREATE TABLE IF NOT EXISTS direct_slip_claims(
   order_id text PRIMARY KEY REFERENCES promptpay_work_intents(id),
   wallet_id text NOT NULL, reference_hash text NOT NULL UNIQUE,
   transfer_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
  await c.query('ALTER TABLE direct_slip_claims ADD COLUMN IF NOT EXISTS image_hash text, ADD COLUMN IF NOT EXISTS submission_id text');
  await c.query('CREATE INDEX IF NOT EXISTS direct_slip_claims_wallet_image_idx ON direct_slip_claims(wallet_id,image_hash) WHERE image_hash IS NOT NULL');
  await c.query(`CREATE TABLE IF NOT EXISTS direct_slip_replays(
   wallet_id text NOT NULL, reference_hash text NOT NULL, submission_id text NOT NULL,
   seen_at timestamptz NOT NULL DEFAULT now(),
   PRIMARY KEY(wallet_id,reference_hash,submission_id))`);
  await c.query(`CREATE TABLE IF NOT EXISTS direct_slip_upload_holds(
   wallet_id text PRIMARY KEY, blocked_until timestamptz NOT NULL)`);
  await c.query('ALTER TABLE promptpay_work_intents ADD COLUMN IF NOT EXISTS direct_verify_count integer NOT NULL DEFAULT 0');
  await c.query('ALTER TABLE promptpay_work_intents ADD COLUMN IF NOT EXISTS direct_verified_at timestamptz');
  await c.query('COMMIT');
  }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
 })().catch(error=>{initialized=null;throw error}));
 const transaction=async(walletId,scope,run)=>{
  await ready();const c=await pool.connect();try{
   await c.query('BEGIN');await c.query("SET LOCAL lock_timeout='5s'");await c.query("SET LOCAL statement_timeout='15s'");
   await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',['promptpay:'+walletId+':'+scope]);
   const out=await run(c);await c.query('COMMIT');return out;
  }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
 };
 return {ready,
  async reserve({walletId,scope,packageId,jobId,email,attempt,channel='promptpay',payload=null,switchDirectId='',directOnly=false,pinTopUpPhoto=null}){
   return transaction(walletId,scope,async c=>{
    // A stale client can retry an old basic checkout after the price cutover.
    // Keep its exact historical reservation/key even when its public alias now
    // resolves to 99; never create a second charge for the same basic attempt.
    const replayPackages=THAI_BASIC_CHECKOUT_IDS.includes(packageId)?THAI_BASIC_CHECKOUT_IDS:THAI_WORK_CHECKOUT_IDS.includes(packageId)?THAI_WORK_CHECKOUT_IDS:[packageId];
    const replay=await c.query('SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND package_id=ANY($2::text[]) AND attempt_key=$3 ORDER BY created_at,id LIMIT 1',[walletId,replayPackages,attempt]);
    if(replay.rows[0]&&replay.rows[0].work_scope!==scope)throw Error('payment_attempt_mismatch');
    if(replay.rows[0]&&!(directOnly&&channel==='direct'))return replay.rows[0];
    // Stripe is retired for new purchases. Preserve old rows, release only
    // their active-checkout slot, and continue reconciliation of bound receipts.
    // Unbound abandoned reservations were never exposed as a payable session.
    let legacyPaymentReview=false;
    if(directOnly&&channel==='direct'){
     await c.query("UPDATE promptpay_work_intents SET active=false,watch_pending=CASE WHEN intent_id IS NOT NULL THEN true ELSE watch_pending END,state=CASE WHEN intent_id IS NULL AND state='creating' THEN 'checkout_superseded_unbound' ELSE state END,updated_at=now() WHERE wallet_id=$1 AND work_scope=$2 AND active AND channel<>'direct'",[walletId,scope]);
     const legacy=await c.query("SELECT 1 FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND channel<>'direct' AND watch_pending AND intent_id IS NOT NULL AND state NOT IN ('succeeded','canceled','expired') LIMIT 1",[walletId,scope]);
     legacyPaymentReview=legacy.rowCount>0;
    }else{
     const watched=await c.query('SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND watch_pending ORDER BY created_at,id LIMIT 1',[walletId,scope]);
     if(watched.rows[0])return watched.rows[0];
    }
    const withReview=row=>legacyPaymentReview?{...row,legacyPaymentReview:true}:row;
    if(replay.rows[0])return withReview(replay.rows[0]);
    const active=await c.query('SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND active FOR UPDATE',[walletId,scope]);
    const current=active.rows[0];
    if(current){
     if(!switchDirectId||current.channel!=='direct'||channel!=='direct'||current.intent_id!==switchDirectId||current.job_id!==jobId||(current.package_id===packageId&&!directQrExpired(current)))return withReview(current);
     // Supersede the display, not the bank transfer. The old slip remains
     // verifiable under its original order. Never switch a claimed transfer.
     const claimed=await c.query('SELECT 1 FROM direct_slip_claims WHERE order_id=$1',[current.id]);
     if(claimed.rowCount||current.state==='succeeded'||current.direct_verified_at&&Date.now()-new Date(current.direct_verified_at).getTime()<60000)return withReview(current);
     await c.query("UPDATE promptpay_work_intents SET active=false,state='direct_switched',updated_at=now() WHERE id=$1",[current.id]);
    }
    if(jobId){
     // Serialize new checkout attempts with photo cleanup. A successful
     // reservation pins the photo before Stripe can accept a payment.
     await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
     const photo=await c.query(`SELECT id FROM ai_jobs WHERE id=$1 AND wallet_id=$2 AND status='completed'
      AND NOT (fields ? 'photoExpired') AND octet_length(result)>0`,[jobId,walletId]);
     if(!photo.rows.length)throw Object.assign(Error('photo_expired'),{status:410});
    }
    if(pinTopUpPhoto)payload={...payload,topUpPhotoJobId:await pinTopUpPhoto(c)};
    const key=crypto.createHash('sha256').update(channel==='checkout'?JSON.stringify(['idprom_checkout_v1',walletId,packageId,jobId,attempt]):'idprom_promptpay_v1'+walletId+packageId+attempt).digest('hex');
    const inserted=await c.query(`INSERT INTO promptpay_work_intents(id,wallet_id,work_scope,package_id,job_id,email,attempt_key,idempotency_key,channel,payload)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,['pqr_'+crypto.randomBytes(18).toString('hex'),walletId,scope,packageId,jobId,email,attempt,key,channel,payload]);
    return withReview(inserted.rows[0]);
   });
  },
  async previousDirectOrders(row){await ready();return (await pool.query("SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND job_id=$3 AND channel='direct' AND state='direct_switched' AND intent_id IS NOT NULL AND created_at>now()-interval '7 days' ORDER BY created_at DESC LIMIT 12",[row.wallet_id,row.work_scope,row.job_id])).rows},
  async directClaim(id){await ready();return (await pool.query('SELECT * FROM direct_slip_claims WHERE order_id=$1',[id])).rows[0]||null},
  async directSlipUploadHold(walletId){
   await ready();
   const {rows}=await pool.query('SELECT blocked_until FROM direct_slip_upload_holds WHERE wallet_id=$1 AND blocked_until>now()',[walletId]);
   return rows[0]?.blocked_until||null;
  },
  async settledDirectSlip(walletId,{referenceHash=null,imageHash=null}){
   await ready();
   const {rows}=await pool.query(`SELECT d.order_id,d.reference_hash,d.submission_id,i.package_id
    FROM direct_slip_claims d JOIN promptpay_work_intents i ON i.id=d.order_id AND i.wallet_id=d.wallet_id
    WHERE d.wallet_id=$1 AND i.state='succeeded'
     AND (d.reference_hash=$2 OR d.image_hash=$3) LIMIT 1`,[walletId,referenceHash,imageHash]);
   return rows[0]||null;
  },
  async recordDirectSlipReplay(walletId,referenceHash,submissionId,imageHash){
   return transaction(walletId,'direct-slip-replays',async c=>{
    const hold=await c.query('SELECT blocked_until FROM direct_slip_upload_holds WHERE wallet_id=$1 AND blocked_until>now()',[walletId]);
    if(hold.rowCount)return {blockedUntil:hold.rows[0].blocked_until};
    // Keep only recent submits. Transport retries carry the same submission ID.
    await c.query("DELETE FROM direct_slip_replays WHERE wallet_id=$1 AND seen_at<=now()-interval '24 hours'",[walletId]);
    const inserted=await c.query(`INSERT INTO direct_slip_replays(wallet_id,reference_hash,submission_id)
     VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING submission_id`,[walletId,referenceHash,submissionId]);
    await c.query('UPDATE direct_slip_claims SET image_hash=$3 WHERE wallet_id=$1 AND reference_hash=$2 AND image_hash IS NULL',[walletId,referenceHash,imageHash]);
    const {rows:[{replays}]}=await c.query(`SELECT count(*)::int AS replays FROM direct_slip_replays
     WHERE wallet_id=$1 AND reference_hash=$2`,[walletId,referenceHash]);
    if(inserted.rowCount&&replays>=4){
     const {rows:[hold]}=await c.query(`INSERT INTO direct_slip_upload_holds(wallet_id,blocked_until)
      VALUES($1,now()+interval '24 hours') ON CONFLICT(wallet_id)
      DO UPDATE SET blocked_until=EXCLUDED.blocked_until RETURNING blocked_until`,[walletId]);
     return {blockedUntil:hold.blocked_until};
    }
    return {warn:replays>=3};
   });
  },
  async claimDirect(row,evidence){
   return transaction(row.wallet_id,row.work_scope,async c=>{
    const locked=(await c.query("SELECT * FROM promptpay_work_intents WHERE id=$1 AND wallet_id=$2 AND channel='direct' FOR UPDATE",[row.id,row.wallet_id])).rows[0];
    if(!locked||(!locked.active&&locked.state!=='direct_switched')||locked.intent_id!==row.intent_id)throw Object.assign(Error('direct_payment_not_owned'),{code:'direct_payment_not_owned',status:409});
    const prior=(await c.query('SELECT * FROM direct_slip_claims WHERE order_id=$1',[row.id])).rows[0];
    if(prior&&prior.reference_hash===evidence.referenceHash)return prior;
    if(prior)throw Object.assign(Error('direct_slip_already_used'),{code:'direct_slip_already_used',status:409});
    const inserted=(await c.query(`INSERT INTO direct_slip_claims(order_id,wallet_id,reference_hash,transfer_at,image_hash,submission_id)
     VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING *`,[row.id,row.wallet_id,evidence.referenceHash,evidence.date,evidence.imageHash??null,evidence.submissionId??null])).rows[0];
    if(!inserted)throw Object.assign(Error('direct_slip_already_used'),{code:'direct_slip_already_used',status:409});
    return inserted;
   });
  },
  async limitDirectVerification(id,wid){
   await ready();const q=await pool.query("UPDATE promptpay_work_intents SET direct_verify_count=CASE WHEN direct_verified_at<now()-interval '1 hour' THEN 1 ELSE direct_verify_count+1 END,direct_verified_at=now() WHERE id=$1 AND wallet_id=$2 AND channel='direct' AND (active OR state='direct_switched') AND (direct_verify_count<15 OR direct_verified_at<now()-interval '1 hour') AND (direct_verified_at IS NULL OR direct_verified_at<now()-interval '5 seconds') RETURNING id",[id,wid]);
   if(!q.rows.length)throw Object.assign(Error('direct_verify_limited'),{code:'direct_verify_limited',status:429});
  },
  async pendingDirectClaims(){await ready();return (await pool.query("SELECT i.* FROM promptpay_work_intents i JOIN direct_slip_claims d ON d.order_id=i.id WHERE i.channel='direct' AND (i.active OR i.state='direct_switched') ORDER BY d.created_at LIMIT 10")).rows},
  async bind(id,intent){await ready();const q=await pool.query("UPDATE promptpay_work_intents SET intent_id=COALESCE(intent_id,$2),state=CASE WHEN channel='direct' AND state='succeeded' THEN state WHEN state='direct_switched' AND $3<>'succeeded' THEN state ELSE $3 END,updated_at=now() WHERE id=$1 AND state<>'checkout_superseded_unbound' AND (intent_id IS NULL OR intent_id=$2) RETURNING *",[id,intent.id,intent.status]);if(!q.rows[0])throw Error('payment_reservation_mismatch');return q.rows[0]},
  async close(id,intentId){await ready();await pool.query('UPDATE promptpay_work_intents SET active=false,watch_pending=false,updated_at=now() WHERE id=$1 AND intent_id=$2',[id,intentId])},
  async settleDirect(id,intentId){
   await ready();
   const {rows}=await pool.query("UPDATE promptpay_work_intents SET active=false,watch_pending=false,state='succeeded',updated_at=now() WHERE id=$1 AND intent_id=$2 AND channel='direct' RETURNING id",[id,intentId]);
   if(!rows.length)throw Error('payment_reservation_mismatch');
  },
  async findByIntent(intentId){await ready();return (await pool.query('SELECT * FROM promptpay_work_intents WHERE intent_id=$1',[intentId])).rows[0]||null},
  async findActive(walletId,scope){await ready();return (await pool.query('SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND active',[walletId,scope])).rows[0]||null},
  async latestPhotoReceipt(walletId){
   await ready();
   const {rows}=await pool.query(`SELECT i.intent_id,i.job_id,i.package_id,i.channel,
    CASE WHEN p.session_id IS NOT NULL THEN 'succeeded' ELSE i.state END AS state
    FROM promptpay_work_intents i
    LEFT JOIN ai_jobs j ON j.id=i.job_id AND j.wallet_id=i.wallet_id
    LEFT JOIN payments p ON p.session_id=i.intent_id AND p.wallet_id=i.wallet_id
    WHERE i.wallet_id=$1 AND i.intent_id IS NOT NULL
     AND i.package_id=ANY($2::text[]) AND i.created_at>now()-interval '7 days'
     AND ((i.channel='direct' AND (i.active OR i.state='direct_switched' OR p.session_id IS NOT NULL))
      OR (i.channel IN ('promptpay','checkout') AND p.session_id IS NOT NULL))
     AND ((i.job_id='' AND i.channel='direct' AND p.session_id IS NULL AND i.active)
      OR (i.job_id<>'' AND j.status='completed' AND NOT (j.fields ? 'photoExpired') AND octet_length(j.result)>0
      AND NOT EXISTS (SELECT 1 FROM purchased_photo_files f WHERE f.wallet_id=i.wallet_id
       AND i.job_id=ANY(f.job_ids) AND f.image IS NOT NULL AND f.expires_at>now())))
    AND (i.channel='direct' OR i.intent_id LIKE 'pi_%')
    ORDER BY CASE WHEN i.active AND i.channel='direct' AND p.session_id IS NULL THEN 0 ELSE 1 END,i.created_at DESC,i.id DESC LIMIT 1`,[walletId,THAI_CHECKOUT_IDS]);
   return rows[0]||null;
  },
  async pendingSettlements(){
   await ready();
   // Claim a small oldest-checked batch atomically. Touch even failed provider
   // reads so one unavailable payment cannot starve later paid reservations.
   // Unbound rows need their original creation/recovery path, never this poller.
   return (await pool.query(`WITH pending AS (
    SELECT id FROM promptpay_work_intents WHERE (active OR watch_pending) AND intent_id IS NOT NULL
     AND channel IN ('checkout','promptpay') AND package_id=ANY($1::text[])
    ORDER BY updated_at,id LIMIT 10 FOR UPDATE SKIP LOCKED
   ) UPDATE promptpay_work_intents r SET updated_at=clock_timestamp()
    FROM pending p WHERE r.id=p.id RETURNING r.*`,[THAI_CHECKOUT_IDS])).rows;
  },
  async queueReconcile(walletId,scope,jobId,paidId){await ready();await pool.query('INSERT INTO promptpay_work_reconciliation(wallet_id,work_scope,job_id,paid_id) VALUES($1,$2,$3,$4) ON CONFLICT(wallet_id,work_scope) DO UPDATE SET job_id=EXCLUDED.job_id,paid_id=EXCLUDED.paid_id,pending=true,error_code=NULL,updated_at=now()',[walletId,scope,jobId,paidId])},
  async pendingReconciliations(){await ready();return (await pool.query('SELECT * FROM promptpay_work_reconciliation WHERE pending ORDER BY updated_at LIMIT 10')).rows},
  async finishReconcile(walletId,scope,error='',paidId){await ready();await pool.query('UPDATE promptpay_work_reconciliation SET pending=$3,error_code=NULLIF($4,\'\'),updated_at=now() WHERE wallet_id=$1 AND work_scope=$2 AND ($5::text IS NULL OR paid_id=$5)',[walletId,scope,Boolean(error),String(error).replace(/[^a-zA-Z0-9_:-]/g,'').slice(0,80),paidId||null])},
  async watchPending({walletId,scope,intent}){
   return transaction(walletId,scope,async c=>{
    const known=await c.query('SELECT * FROM promptpay_work_intents WHERE intent_id=$1',[intent.id]);if(known.rows[0])return known.rows[0];
    await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
    const q=await c.query(`INSERT INTO promptpay_work_intents(id,wallet_id,work_scope,package_id,job_id,email,attempt_key,idempotency_key,intent_id,state,active,watch_pending)
     VALUES($1,$2,$3,$4,$5,$6,$7,'',$8,$9,false,true) ON CONFLICT(intent_id) DO NOTHING RETURNING *`,['pqr_'+crypto.randomBytes(18).toString('hex'),walletId,scope,intent.metadata.package_id,intent.metadata.job_id||'','','watch:'+intent.id,intent.id,intent.status]);return q.rows[0]||(await c.query('SELECT * FROM promptpay_work_intents WHERE intent_id=$1',[intent.id])).rows[0];
   });
  },
  async adopt({walletId,scope,intent}){
   return transaction(walletId,scope,async c=>{
    const known=await c.query('SELECT * FROM promptpay_work_intents WHERE intent_id=$1',[intent.id]);if(known.rows[0])return known.rows[0];
    const active=await c.query('SELECT * FROM promptpay_work_intents WHERE wallet_id=$1 AND work_scope=$2 AND active',[walletId,scope]);if(active.rows[0])return active.rows[0];
    const q=await c.query(`INSERT INTO promptpay_work_intents(id,wallet_id,work_scope,package_id,job_id,email,attempt_key,idempotency_key,intent_id,state)
     VALUES($1,$2,$3,$4,$5,$6,$7,'',$8,$9) RETURNING *`,['pqr_'+crypto.randomBytes(18).toString('hex'),walletId,scope,intent.metadata.package_id,intent.metadata.job_id||'','','adopt:'+intent.id,intent.id,intent.status]);return q.rows[0];
   });
  }
 };
}
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000,ssl:process.env.DATABASE_URL?.includes('localhost')?false:{rejectUnauthorized:false}});
export const promptpayIntentStore=createPromptpayIntentStore(pool);
