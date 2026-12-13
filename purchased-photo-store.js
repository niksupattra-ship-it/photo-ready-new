import crypto from 'node:crypto';
import {THAI_PHOTO_ONLY_PACKAGE} from './package-rules.js';
import {saveThaiTopUpPhoto} from './thai-top-up-photo.js';
export const PURCHASED_PHOTO_DAYS=7;
export function createPurchasedPhotoStore(pool,{prepareTopUpRecovery=null}={}){
 let pending;
 const ready=()=>pending||(pending=(async()=>{
  await pool.query(`CREATE TABLE IF NOT EXISTS purchased_photo_files (
   id text PRIMARY KEY,wallet_id text NOT NULL,work_scope text NOT NULL,job_ids text[] NOT NULL,
   image_hash text NOT NULL,token text NOT NULL UNIQUE,package_id text NOT NULL,
   image bytea,preview bytea,width integer NOT NULL,height integer NOT NULL,
   purchased_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT clock_timestamp(),expires_at timestamptz NOT NULL,
   UNIQUE(wallet_id,work_scope,image_hash))`);
  await pool.query('ALTER TABLE purchased_photo_files ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()');
  await pool.query('ALTER TABLE purchased_photo_files ADD COLUMN IF NOT EXISTS editor_project jsonb');
  await pool.query('CREATE INDEX IF NOT EXISTS purchased_photo_expiry_idx ON purchased_photo_files(expires_at)');
  await pool.query('CREATE INDEX IF NOT EXISTS purchased_photo_wallet_idx ON purchased_photo_files(wallet_id,created_at DESC)');
 })().catch(e=>{pending=null;throw e}));
 const metadata='id,work_scope,job_ids,token,package_id,width,height,purchased_at,created_at,updated_at,expires_at';
 const livePaidOutput=`FROM paid_image_unlocks p
   JOIN ai_jobs j ON j.wallet_id=p.wallet_id AND j.id=p.job_id
   WHERE p.wallet_id=$1 AND p.created_at+interval '7 days'>clock_timestamp()
    AND j.status='completed' AND NOT COALESCE(j.fields ? 'photoExpired',false) AND octet_length(j.result)>0`;
 return {ready,
  async recoverTopUpPhotos(walletId){
   if(!prepareTopUpRecovery)return;
   await prepareTopUpRecovery();
   const c=await pool.connect();try{
    await c.query('BEGIN');
    await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[walletId]);
    await saveThaiTopUpPhoto(c,walletId);
    await c.query('COMMIT');
   }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
  },
  async put({walletId,scope,jobIds,lineage=jobIds,packageId,image,preview,width,height,expiresAt=null},db=pool){
   await ready();const hash=crypto.createHash('sha256').update(image).digest('hex');
   // Freeze the expiry to the first paid right, including later edits of a work.
   const row=await db.query(`WITH paid AS (
    SELECT COALESCE(min(created_at),clock_timestamp()) AS at FROM paid_image_unlocks WHERE wallet_id=$1 AND job_id=ANY($4::text[])
    AND ($2 LIKE 'job:%' OR full_edit OR NOT COALESCE((to_jsonb(paid_image_unlocks)->>'photo_only')::boolean,false))
   ),started AS (
    SELECT COALESCE($13::timestamptz-interval '7 days',LEAST(paid.at,COALESCE((SELECT min(purchased_at) FROM purchased_photo_files WHERE wallet_id=$1 AND work_scope=$2),paid.at))) AS at FROM paid
   ) INSERT INTO purchased_photo_files(id,wallet_id,work_scope,job_ids,image_hash,token,package_id,image,preview,width,height,purchased_at,expires_at)
   SELECT $5,$1,$2,$3,$6,$7,$8,$9,$10,$11,$12,at,at+interval '7 days' FROM started WHERE at+interval '7 days'>clock_timestamp()
   ON CONFLICT(wallet_id,work_scope,image_hash) DO UPDATE SET image=EXCLUDED.image,preview=EXCLUDED.preview,updated_at=clock_timestamp()
   WHERE purchased_photo_files.expires_at>clock_timestamp() RETURNING ${metadata}`,
   [walletId,scope,jobIds,lineage,'photo_'+crypto.randomBytes(18).toString('hex'),hash,crypto.randomBytes(32).toString('hex'),packageId,image,preview,width,height,expiresAt]);
   if(!row.rows[0])throw Object.assign(Error('งานนี้พ้นระยะเก็บรูป 7 วันแล้ว ยังบันทึกไฟล์ที่เปิดอยู่ในหน้านี้ได้'),{status:410,code:'photo_expired'});
   return row.rows[0];
  },
  async list(walletId){await ready();return (await pool.query(`SELECT * FROM (SELECT DISTINCT ON(work_scope) ${metadata},(editor_project IS NOT NULL) AS editor_project_stored FROM purchased_photo_files WHERE wallet_id=$1 AND expires_at>clock_timestamp() AND image IS NOT NULL ORDER BY work_scope,created_at ASC,id ASC) AS works ORDER BY created_at DESC,id DESC LIMIT 100`,[walletId])).rows},
  async paidDownloadReceipt(walletId,jobId,paymentId){
   const {rows}=await pool.query(`SELECT p.created_at+interval '7 days' AS expires_at
    FROM payments p JOIN promptpay_work_intents i ON i.intent_id=p.session_id AND i.wallet_id=p.wallet_id AND i.package_id=p.package_id
    JOIN download_payment_receipts r ON r.session_id=p.session_id AND r.wallet_id=p.wallet_id AND r.overlap=false AND r.refund_status='not_required'
    WHERE p.wallet_id=$1 AND i.job_id=$2 AND p.session_id=$3 AND i.channel='direct' AND p.package_id=$4`,[walletId,jobId,paymentId,THAI_PHOTO_ONLY_PACKAGE]);
   return rows[0]||null;
  },
  async unarchivedResults(walletId){
   await ready();
   return (await pool.query(`SELECT p.job_id,p.created_at AS purchased_at,p.created_at+interval '7 days' AS expires_at ${livePaidOutput}
    AND NOT EXISTS (SELECT 1 FROM purchased_photo_files f WHERE f.wallet_id=p.wallet_id AND p.job_id=ANY(f.job_ids)
     AND f.image IS NOT NULL AND f.expires_at>clock_timestamp())
    ORDER BY p.created_at DESC,p.job_id LIMIT 100`,[walletId])).rows;
  },
  async ownedPaidResult(walletId,jobId){
   return (await pool.query(`SELECT j.result ${livePaidOutput} AND p.job_id=$2`,[walletId,jobId])).rows[0]||null;
  },
  async owned(walletId,id){await ready();return (await pool.query(`SELECT ${metadata},image,preview,editor_project,(expires_at<=clock_timestamp()) AS expired FROM purchased_photo_files WHERE wallet_id=$1 AND id=$2`,[walletId,id])).rows[0]||null},
  // Asset and access reads do not need the large editable project or unrelated
  // image blobs. Ownership/expiry metadata is still read fresh for each request.
  async ownedAccess(walletId,id){await ready();return (await pool.query(`SELECT ${metadata},(image IS NOT NULL) AS has_image,(expires_at<=clock_timestamp()) AS expired FROM purchased_photo_files WHERE wallet_id=$1 AND id=$2`,[walletId,id])).rows[0]||null},
  async ownedAsset(walletId,id,kind){
   if(!['image','preview'].includes(kind))throw Object.assign(Error('ชนิดไฟล์ไม่ถูกต้อง'),{status:400});
   await ready();return (await pool.query(`SELECT ${metadata},${kind},(image IS NOT NULL) AS has_image,(expires_at<=clock_timestamp()) AS expired FROM purchased_photo_files WHERE wallet_id=$1 AND id=$2`,[walletId,id])).rows[0]||null;
  },
  // Editing only needs its project and access metadata. Avoid transferring the
  // full-resolution delivery image and preview from PostgreSQL on every open.
  async ownedEditor(walletId,id){await ready();return (await pool.query(`SELECT ${metadata},editor_project,(image IS NOT NULL) AS has_image,(expires_at<=clock_timestamp()) AS expired FROM purchased_photo_files WHERE wallet_id=$1 AND id=$2`,[walletId,id])).rows[0]||null},
  async storeEditor(walletId,id,project){
   await ready();
   const live="wallet_id=$1 AND id=$2 AND image IS NOT NULL AND expires_at>clock_timestamp()";
   const written=await pool.query(`UPDATE purchased_photo_files SET editor_project=$3::jsonb,updated_at=clock_timestamp()
    WHERE ${live} AND editor_project IS NULL RETURNING id,updated_at,true AS stored`,[walletId,id,JSON.stringify(project)]);
   if(written.rows[0])return written.rows[0];
   return (await pool.query(`SELECT id,updated_at,false AS stored FROM purchased_photo_files WHERE ${live}`,[walletId,id])).rows[0]||null;
  },
  async byToken(token,{includeImage=false}={}){
   await ready();
   const imageColumn=includeImage?'image':'(image IS NOT NULL) AS has_image';
   return (await pool.query(`SELECT ${metadata},wallet_id,${imageColumn},(expires_at<=clock_timestamp()) AS expired FROM purchased_photo_files WHERE token=$1`,[token])).rows[0]||null;
  },
  async purge(){await ready();return (await pool.query('UPDATE purchased_photo_files SET image=NULL,preview=NULL,editor_project=NULL WHERE expires_at<=clock_timestamp() AND (image IS NOT NULL OR preview IS NOT NULL OR editor_project IS NOT NULL)')).rowCount},
 };
}
