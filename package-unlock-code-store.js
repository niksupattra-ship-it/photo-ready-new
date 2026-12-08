import crypto from 'node:crypto';
import {ACCOUNT_CREDIT_CODE_PACKAGE,normalizePackageUnlockCode} from './package-unlock-code-format.js';
import {createThaiWorkAiCredits,grantThaiAccountCredits,grantThaiPhotoOffer} from './thai-work-ai-credits.js';
import {packageFor,THAI_ACCOUNT_AUTO5_PACKAGE,THAI_PHOTO_ONLY_PACKAGE,THAI_WORK_AUTO5_PACKAGE} from './package-rules.js';

const packageIds=['89','99','159',ACCOUNT_CREDIT_CODE_PACKAGE];
const packageIdSql=packageIds.map(id=>"'"+id+"'").join(',');

const failure=(code,status,message)=>Object.assign(Error(message),{code,status});
const invalidCode=()=>failure('package_code_invalid',400,'โค้ดไม่ถูกต้อง กรุณาตรวจสอบแล้วลองอีกครั้ง');
const usedCode=()=>failure('package_code_used',409,'โค้ดนี้ถูกใช้แล้ว');
const missingJob=()=>failure('image_not_owned',404,'ไม่พบรูปที่ประมวลผลสำเร็จของบัญชีนี้ กรุณาสร้างรูปก่อนใช้โค้ด');
const accountMismatch=()=>failure('verified_account_mismatch',403,'บัญชีเปลี่ยนแล้ว กรุณาเข้าสู่ระบบด้วยบัญชีเดิม');

export {normalizePackageUnlockCode};
export function hashPackageUnlockCode(value){
 const code=normalizePackageUnlockCode(value);
 return code?crypto.createHash('sha256').update(code).digest('hex'):'';
}

// Photo codes use the checkout grants and account codes update the editing balance.
// The finite code ledger stays separate from balances and payment receipts.
export function createPackageUnlockCodeStore(pool,{prepare=async()=>{},codes=[],allowed=async()=>false,premiumHair=async()=>false}={}){
 const catalog=new Map();
 for(const entry of codes){
  const {codeHash,packageId,packageKey,workAi10,allowAccountTopUp,accountCredits}=entry||{};
  const validKey=packageKey===undefined||(!workAi10&&(packageId==='99'&&packageKey===THAI_PHOTO_ONLY_PACKAGE||packageId==='159'&&packageKey===THAI_WORK_AUTO5_PACKAGE));
  const validCredits=packageId===ACCOUNT_CREDIT_CODE_PACKAGE
   ?Number.isInteger(accountCredits)&&accountCredits>0&&accountCredits<=2147483647
   :accountCredits===undefined;
  if(typeof codeHash!=='string'||!/^[a-f0-9]{64}$/.test(codeHash)||!packageIds.includes(packageId)||!validKey||!validCredits||
   (workAi10!==undefined&&(workAi10!==true||packageId!=='159'))||
   (allowAccountTopUp!==undefined&&(allowAccountTopUp!==true||packageKey!==THAI_WORK_AUTO5_PACKAGE)))throw Error('invalid_package_unlock_code_config');
  const prior=catalog.get(codeHash);
  if(prior&&(prior.packageId!==packageId||prior.packageKey!==packageKey||prior.workAi10!==workAi10||prior.allowAccountTopUp!==allowAccountTopUp||prior.accountCredits!==accountCredits))throw Error('conflicting_package_unlock_code_config');
  catalog.set(codeHash,{packageId,packageKey,workAi10,allowAccountTopUp,accountCredits});
 }
 const workAi=[...catalog.values()].some(entry=>entry.workAi10||entry.packageKey===THAI_WORK_AUTO5_PACKAGE)?createThaiWorkAiCredits(pool,{prepare}):null;
 let initialized;
 const ready=()=>initialized||(initialized=(async()=>{
  await prepare();if(workAi)await workAi.ready();
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   await c.query("SET LOCAL lock_timeout='5s'");
   await c.query("SET LOCAL statement_timeout='30s'");
   await c.query('SELECT pg_advisory_xact_lock(714269049)');
   await c.query(`CREATE TABLE IF NOT EXISTS package_unlock_code_redemptions(
    code_hash text PRIMARY KEY CHECK(code_hash ~ '^[a-f0-9]{64}$'),
    package_id text NOT NULL CHECK(package_id IN (${packageIdSql})),
    user_id text NOT NULL,wallet_id text NOT NULL REFERENCES wallets(id),
    work_scope text NOT NULL,job_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now())`);
   const {rows:[constraint]}=await c.query("SELECT pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid=to_regclass('package_unlock_code_redemptions') AND conname='package_unlock_code_redemptions_package_id_check' AND convalidated");
   if(!packageIds.every(id=>constraint?.definition?.includes("'"+id+"'")))await c.query(`ALTER TABLE package_unlock_code_redemptions
    DROP CONSTRAINT IF EXISTS package_unlock_code_redemptions_package_id_check,
    ADD CONSTRAINT package_unlock_code_redemptions_package_id_check CHECK(package_id IN (${packageIdSql}))`);
   await c.query('CREATE INDEX IF NOT EXISTS package_unlock_code_redemptions_work_idx ON package_unlock_code_redemptions(wallet_id,work_scope)');
   await c.query('COMMIT');
  }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
 })().catch(error=>{initialized=null;throw error}));
 return {ready,
  async redeem(verifiedUser,value,jobId){
   const userId=verifiedUser?.id,wallet=verifiedUser?.wallet_id;
   if(typeof userId!=='string'||!userId||typeof wallet!=='string'||!wallet)throw accountMismatch();
   const codeHash=hashPackageUnlockCode(value),entry=catalog.get(codeHash);
   if(!entry)throw invalidCode();
   const {packageId,workAi10,accountCredits}=entry;
   const creditPromo=packageId===ACCOUNT_CREDIT_CODE_PACKAGE;
   if(creditPromo&&jobId!=='')throw failure('package_code_account_only',400,'โค้ดนี้ใช้เติมเครดิตเข้าบัญชี กรุณาลองใส่โค้ดอีกครั้งจากหน้าแรก');
   const packageTopUp=entry.allowAccountTopUp===true&&jobId==='';
   const accountTopUp=creditPromo||packageTopUp;
   if(!accountTopUp&&(typeof jobId!=='string'||!jobId||jobId.length>200))throw missingJob();
   const packageKey=packageTopUp?THAI_ACCOUNT_AUTO5_PACKAGE:entry.packageKey;
   const offer=packageKey?packageFor(packageKey):null;
   const workEdits=offer?.workEdits||0;
   await ready();const c=await pool.connect();
   try{
    await c.query('BEGIN');
    await c.query("SET LOCAL lock_timeout='5s'");
    await c.query("SET LOCAL statement_timeout='30s'");
    const lock=await c.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE',[wallet]);
    if(!lock.rowCount)throw accountMismatch();
    // A request/session selects the candidate; current account ownership in the
    // database is authoritative, never a body email or wallet header.
    const account=await c.query('SELECT id,wallet_id FROM users WHERE id=$1 AND wallet_id=$2 FOR SHARE',[userId,wallet]);
    if(!account.rowCount)throw accountMismatch();
    let ownedWorkId;
    if(!accountTopUp){
     const job=await c.query(`SELECT id FROM ai_jobs j WHERE id=$1 AND wallet_id=$2 AND status='completed'
      AND NOT COALESCE(to_jsonb(j)->'fields' ? 'photoExpired',false)
      AND (NOT $3::boolean OR COALESCE(to_jsonb(j)->'fields'->>'source_only','false')<>'true') FOR SHARE`,[jobId,wallet,Boolean(offer)]);
     if(!job.rowCount)throw missingJob();
     const mapping=await c.query(`SELECT w.id AS owned_work_id FROM download_work_jobs m
      LEFT JOIN download_works w ON w.id=m.work_id AND w.wallet_id=m.wallet_id AND m.wallet_id=$2
      WHERE m.job_id=$1`,[jobId,wallet]);
     ownedWorkId=mapping.rows[0]?.owned_work_id;
     if(mapping.rowCount&&!ownedWorkId)throw missingJob();
    }
    const workScope=creditPromo?'account:promo-credit':packageTopUp?'account:thai-auto5':!offer?.photoOnly&&ownedWorkId||'job:'+jobId;
    const existing=await c.query('SELECT user_id,wallet_id,work_scope,package_id,job_id FROM package_unlock_code_redemptions WHERE code_hash=$1',[codeHash]);
    const sameRedemption=row=>row?.user_id===userId&&row.wallet_id===wallet&&row.work_scope===workScope&&row.package_id===packageId&&(!offer||row.job_id===jobId);
    const result=async(reused,thaiAutoRemaining)=>{
     if(accountTopUp&&thaiAutoRemaining===undefined){
      const {rows:[balance]}=await c.query('SELECT thai_auto_remaining FROM wallets WHERE id=$1',[wallet]);
      thaiAutoRemaining=Number(balance.thai_auto_remaining);
     }
     await c.query('COMMIT');
     return {ok:true,packageId,jobId,workScope,reused,...(workAi10?{workAi10:true}:{}),...(packageKey?{packageKey}:{}),...(accountTopUp?{thaiAutoRemaining}:{}),...(creditPromo?{accountCredits}:{})};
    };
    if(existing.rowCount){
     if(!sameRedemption(existing.rows[0]))throw usedCode();
     return await result(true);
    }
    if((workAi10||workEdits)&&(!ownedWorkId||!await workAi.eligible(wallet,workScope,c)))throw failure('package_code_work_expired',409,'งานนี้หมดระยะใช้งานแล้ว โค้ดยังไม่ถูกใช้ กรุณาใช้กับรูปใหม่');
    const equivalent=!accountTopUp&&(workEdits||workAi10?(await c.query(`SELECT 1 FROM thai_work_ai_grants
     WHERE wallet_id=$1 AND work_id=$2 AND ($3::boolean OR expires_at>clock_timestamp()) LIMIT 1`,[wallet,workScope,Boolean(workEdits)])).rowCount>0
     :packageId==='159'?await premiumHair(wallet,jobId,{db:c}):await allowed(wallet,jobId,{db:c}));
    if(equivalent)throw failure('image_already_unlocked',409,'งานนี้ปลดล็อกโปรนี้แล้ว โค้ดยังไม่ถูกใช้ เก็บไว้ใช้กับงานใหม่ได้');
    const inserted=await c.query(`INSERT INTO package_unlock_code_redemptions(code_hash,package_id,user_id,wallet_id,work_scope,job_id)
     VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(code_hash) DO NOTHING RETURNING code_hash`,[codeHash,packageId,userId,wallet,workScope,jobId]);
    if(!inserted.rowCount){
     const prior=await c.query('SELECT user_id,wallet_id,work_scope,package_id,job_id FROM package_unlock_code_redemptions WHERE code_hash=$1',[codeHash]);
     if(!sameRedemption(prior.rows[0]))throw usedCode();
     return await result(true);
    }
    if(accountTopUp)return await result(false,await grantThaiAccountCredits(c,wallet,accountCredits??offer.accountEdits));
    if(offer)await grantThaiPhotoOffer(c,{walletId:wallet,jobId,offer,grantId:'code:'+codeHash,workAi});
    else{
     await c.query(`INSERT INTO paid_image_unlocks(wallet_id,job_id,full_edit) VALUES($1,$2,true)
      ON CONFLICT(wallet_id,job_id) DO UPDATE SET full_edit=paid_image_unlocks.full_edit OR EXCLUDED.full_edit`,[wallet,jobId]);
     if(packageId==='159')await c.query('INSERT INTO premium_hair_unlocks(wallet_id,job_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[wallet,jobId]);
     if(workAi10)await workAi.grant(c,wallet,jobId,'code:'+codeHash);
    }
    return await result(false);
   }catch(error){await c.query('ROLLBACK');throw error}finally{c.release()}
  }
 };
}
