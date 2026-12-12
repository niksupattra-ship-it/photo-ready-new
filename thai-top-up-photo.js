import {THAI_ACCOUNT_AUTO5_PACKAGE} from './package-rules.js';

const photoReady="NOT (j.fields ? 'photoExpired') AND octet_length(j.result)>0";
const portrait="j.status='completed' AND j.fields->>'source_only' IS DISTINCT FROM 'true'";
const generation=`FROM ai_jobs j
 LEFT JOIN trial_previews t ON t.id=j.usage_id
 LEFT JOIN credit_usage u ON u.id=j.usage_id`;
const finishedAt='COALESCE(j.completed_at,t.completed_at,u.completed_at,j.updated_at)';

// Freeze the most recent finished portrait while reserving the payment. The
// wallet locks also serialize this selection with retention and guest claims.
export async function pinThaiTopUpPhoto(db,walletId,guestWalletId,claimTrial){
 const guest=/^wal_[a-f0-9]{48}$/.test(guestWalletId)&&guestWalletId!==walletId?guestWalletId:null;
 await db.query('SELECT id FROM wallets WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE',[guest?[walletId,guest]:[walletId]]);
 const {rows:[photo]}=await db.query(`SELECT j.id,j.wallet_id,(${photoReady}) AS available
  ${generation} WHERE ${portrait} AND (j.wallet_id=$1 OR (j.wallet_id=$2
   AND left(j.usage_id,6)='trial_' AND NOT EXISTS (SELECT 1 FROM users WHERE wallet_id=$2)))
  ORDER BY ${finishedAt} DESC,j.id DESC LIMIT 1`,[walletId,guest]);
 if(!photo?.available)return null;
 if(photo.wallet_id!==walletId)await claimTrial(guest,walletId,photo.id,db);
 return photo.id;
}

// The result already lives on ai_jobs. Grant access to this one result for
// seven days from payment, without copying the image or granting lineage rights.
// Old paid orders without a pinned result can recover only a result that had
// finished by the time the order was opened. A frozen null is never replaced.
export async function saveThaiTopUpPhoto(db,walletId,paymentId=null){
 const {rows}=await db.query(`WITH receipts AS (
  SELECT p.created_at AS purchased_at,i.created_at AS opened_at,i.payload
  FROM payments p JOIN promptpay_work_intents i ON i.intent_id=p.session_id AND i.wallet_id=p.wallet_id AND i.package_id=p.package_id
  JOIN direct_slip_claims d ON d.order_id=i.id AND d.wallet_id=p.wallet_id
  WHERE p.wallet_id=$1 AND p.package_id=$2 AND i.channel='direct'
   AND p.created_at+interval '7 days'>clock_timestamp()
   AND (p.session_id=$3 OR ($3::text IS NULL AND NOT COALESCE(i.payload ? 'topUpPhotoJobId',false)))
 ), selected AS (
  SELECT photo.id,min(r.purchased_at) AS purchased_at FROM receipts r
  CROSS JOIN LATERAL (
   SELECT j.id,(${photoReady}) AS available ${generation} WHERE j.wallet_id=$1 AND ${portrait}
    AND CASE WHEN r.payload ? 'topUpPhotoJobId' THEN j.id=r.payload->>'topUpPhotoJobId'
         ELSE ${finishedAt}<=r.opened_at END
   ORDER BY ${finishedAt} DESC,j.id DESC LIMIT 1
  ) photo WHERE photo.available GROUP BY photo.id
 ), saved AS (
  INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit,created_at,photo_only)
  SELECT $1,s.id,false,s.purchased_at,true FROM selected s
  ON CONFLICT(wallet_id,job_id) DO NOTHING RETURNING job_id
 ) SELECT s.id FROM selected s LEFT JOIN paid_image_unlocks existing ON existing.wallet_id=$1 AND existing.job_id=s.id
 WHERE existing.job_id IS NULL OR existing.created_at+interval '7 days'>clock_timestamp()
 ORDER BY s.purchased_at DESC,s.id`,[walletId,THAI_ACCOUNT_AUTO5_PACKAGE,paymentId]);
 return rows[0]?.id||null;
}
