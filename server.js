import {registerThaiServicePages} from './thai-service-pages.js';
import {registerRetiredSurfaces} from './retired-surfaces.js';
import {databaseServiceFor,registerStorageInspection} from './storage-inspection.js';
import {femaleBytesHash} from './female-request-proof.js';
import {protectedImagePreview,PROTECTED_PREVIEW_VERSION} from './protected-image-preview.js';
import {femalePromptCacheKeyForOutfit} from './female-prompt-cache-key.js';
import {usesFemaleExactPrompt} from './female-portrait-prompt.js';
import {usesMaleLabProcess} from './male-lab-contract.js';
import {registerSeedreamProLab} from './seedream-pro-lab.js';
import {registerFemaleProductionLab} from './female-production-lab.js';
import {registerApimartLab} from './apimart-lab.js';
import {registerFemaleGuideEditLab} from './female-guide-edit-lab.js';
import {seedreamLabPayload} from './seedream-review-transport.js';
import {runwayCreditState,runwayPortraitQuota} from './runway-female-lab-transport.js';
import {requestRunwayPayload} from './runway-composite-provider.js';
import {sanitizeAiError} from './ai-error-sanitizer.js';
import {isThaiPremiumJobSuit} from './thai-female-suit-policy.js';
import {basicThaiHairRequestAllowed,THAI_BASIC_AI_MESSAGE} from './thai-basic-ai-policy.js';
import {PORTRAIT_UPLOAD_LIMITS} from './portrait-upload-limits.js';
import {loadCurrentHairReference} from './english-current-hair.js';
import {correctEnglishProportions,validateEnglishProportionMetrics} from './english-proportion-correction.js';
import {createBundledModnetSession,MODNET_MODEL_SHA256} from './modnet-model.js';
import {publicAssetHeaders,privateResponseHeaders,serveCompressedVisionAssets} from './public-assets-cache.js';
import {downloadPolicy} from './download-policy-store.js';
import {recoverPortraitWork} from './portrait-work-recovery.js';
import {readFile} from 'node:fs/promises';
import {preparePortraitUpload} from './portrait-upload.js';
import {PRODUCTION_HAIR_CATALOG,isTrialHairAllowed,downloadHairAllowed,THAI_FREE_FEMALE_HAIR_IDS,THAI_FREE_MALE_HAIR_IDS,FIRST_GENERATION_FEMALE_HAIR} from './hairstyle-catalog.js';
import {THAI_DAILY_TRIAL_MESSAGE,ENGLISH_DAILY_TRIAL_MESSAGE} from './thai-daily-trial-copy.js';
import {trialRequestIdentity} from './trial-request-identity.js';
import {isEnglishStudioFreeHair} from './src/english-studio-hair-policy.js';
import {processProductionPortrait,validateProductionPortrait} from './production-portrait-pipeline.js';
import {portraitProviderForUsage} from './private-apimart-provider.js';
import {createMakeupRequestAudit} from './makeup-generation-audit.js';
import {isSinglePassPortrait} from './single-pass-portrait-policy.js';
import {FEMALE_SINGLE_FINISH_VERSION} from './female-single-finish-policy.js';
import {generateMakeupFromCompletedNatural,shouldUseNaturalMasterMakeup,NATURAL_MASTER_MAKEUP_VERSION} from './natural-master-makeup.js';
import {requiresOriginalPortraitInput,validateOriginalPortraitUpload} from './original-portrait-ai.js';
import {generateJobOutfit,isJobOutfitTemplate} from './job-outfit-ai.js';
import {registerYoucamHairApi} from './youcam-hair-api.js';
import {refineBackgroundAlpha} from './background-edge-refine.js';
import {hairRootTargetInstruction} from './hair-root-target.js';
import {registerPasswordResetApi} from './password-reset-api.js';
import {registerPromptpayApi,settlePromptpay} from './promptpay-api.js';
import {verifyStripeSignature,settleCheckout} from './stripe-payment-validation.js';
import {HAIRSTYLE_FIT_POLICY,HAIRSTYLE_PROPORTION_POLICY} from './hairstyle-fit-policy.js';
import {selectedHairstyleRule} from './hairstyle-rules.js';
import {validateProject} from './saved-work-store.js';
import {registerSavedWorkApi} from './saved-work-api.js';
import {createPurchasedPhotoStore} from './purchased-photo-store.js';
import {pinThaiTopUpPhoto} from './thai-top-up-photo.js';
import {registerPurchasedPhotoApi} from './purchased-photo-api.js';
import {registerSourceDownloadApi} from './source-download-api.js';
import {startSavedWorkRetentionCleanup} from './saved-work-retention-worker.js';
import {createPortraitRetention,startPortraitRetention} from './photo-retention.js';
import {promptpayIntentStore} from './promptpay-intent-store.js';
import express from "express";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import {editHairstyle,providerStatus} from "./hairstyle-engine/index.js";
import { fileURLToPath } from "url";
import {newWallet,getWallet,getWalletBalance,getThaiWorkCreditBalance,ensureWallet,creditPaid,recordDownloadRefund,pendingDownloadRefunds,redeemPromo199,redeemPromoPackage,reserveCredit,reserveThaiAccountCredit,reserveUsdPremiumCredit,reserveTrialPreview,englishDailyAiOutfitAccess,thaiWorkAiPurchaseAllowed,prepareThaiWorkAi,reserveThaiWorkAi,thaiWorkAiAccess,thaiWorkReplacementGrant,replaceThaiWorkSource,thaiAutoFiveOutput,thaiDailyOutfitAiAccess,commitCredit,refundCredit,walletHistory,imageEntitlements,creditOutputFullEdit,trialOptionAccess} from "./payment-store.js";
import {createAiJob,getAiJobBySubmission,createSourceDownloadJob,claimAiJob,touchAiJob,completeAiJob,failAiJob,getAiJob,getAiJobPhotoAvailability,getAiJobResult,getAiJobEditContext,getAiJobsAccess,queuedAiJobs,claimTrialImage,settleAiJobDelivery,exposePaidReplacement,prepareAiJobStorage,recordAiPhotoUse,claimEnglishProportionCorrection,finishEnglishProportionCorrection,failEnglishProportionCorrection,queueFemaleAlternateFinish,claimFemaleAlternateFinish,touchFemaleAlternateFinish,completeFemaleAlternateFinish,failFemaleAlternateFinish,queuedFemaleAlternateFinishes} from "./job-store.js";
import {checkoutPackage,packageFor} from './package-rules.js';
import {registerUser,loginUser,authUser,walletHasAccount,createPasswordReset,resetPassword} from "./auth-store.js";

import {hasPrivateTrial,isPrivateOwner,registerPrivateTrial} from "./private-trial.js";
import {isUnlimitedPreview,unlimitedPreviewRights,unlimitedPreviewCredit} from "./unlimited-preview.js";
import {requestDownloadPolicy} from './account-feature-policy.js';
import pg from 'pg';
import {createPremiumDownloadCredits} from './premium-download-credits.js';
import {PREMIUM_DOWNLOAD_BATCHES} from './premium-download-batches.js';
import {activateConfiguredPremiumAccounts} from './premium-download-support.js';
import {createPackageUnlockCodeStore} from './package-unlock-code-store.js';
import {registerPackageUnlockCodeApi} from './package-unlock-code-api.js';
import {PACKAGE_UNLOCK_CODES,readConfiguredPackageUnlockCodes} from './package-unlock-codes.js';
import {createDownloadAuditStore} from './download-audit-store.js';
import {createDownloadAuditAuth,registerDownloadAuditApi} from './download-audit-api.js';

const dir=path.dirname(fileURLToPath(import.meta.url));
const app=express();
// Customer data and payment responses must never enter a shared edge cache.
app.use(['/api','/receive'],privateResponseHeaders);
registerRetiredSurfaces(app);
const inspectionPool=new pg.Pool({max:1,connectionTimeoutMillis:5000,idleTimeoutMillis:5000,statement_timeout:5000,connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==='disable'||/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL||'')?false:{rejectUnauthorized:false}});
inspectionPool.on('error',()=>{});
registerStorageInspection(app,{pool:inspectionPool});
// Read-only deployment identity: lets operators distinguish a queued release
// from the version actually serving requests, without exposing environment data.
app.get('/api/version',(_req,res)=>res.set('Cache-Control','no-store').json({
 release:'original-upload-restored-v1',
 commit:process.env.RAILWAY_GIT_COMMIT_SHA||null,
 photoFramingRequired:false
}));
let paymentApi;
app.set("trust proxy",1);

const APP_URL=(process.env.APP_URL||"").replace(/\/$/,"");
function walletId(req){return req.accountUser?.wallet_id||String(req.get("X-Wallet-Id")||"").trim()}
const premiumCreditPool=new pg.Pool({max:2,connectionTimeoutMillis:5000,connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==='disable'||/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL||'')?false:{rejectUnauthorized:false}});
const premiumDownloadCredits=createPremiumDownloadCredits(premiumCreditPool,{prepare:downloadPolicy.ready,batches:PREMIUM_DOWNLOAD_BATCHES,allowed:downloadPolicy.allowed,premiumHair:downloadPolicy.premiumHair});
const packageUnlockCodes=[...PACKAGE_UNLOCK_CODES,...readConfiguredPackageUnlockCodes(process.env.IDPROM_EXTRA_PACKAGE_CODES)];
const packageUnlockCodeStore=createPackageUnlockCodeStore(premiumCreditPool,{prepare:downloadPolicy.ready,codes:packageUnlockCodes,allowed:downloadPolicy.allowed,premiumHair:downloadPolicy.premiumHair});
// Audit storage has its own bounded connection. It cannot consume the pool
// serving purchases, rights or images, and its availability never gates them.
const downloadAuditEnabled=()=>process.env.DOWNLOAD_AUDIT_ENABLED!=='0';
const downloadAuditPool=new pg.Pool({max:1,connectionTimeoutMillis:1000,idleTimeoutMillis:10000,statement_timeout:1800,query_timeout:6000,connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==='disable'||/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL||'')?false:{rejectUnauthorized:false}});
downloadAuditPool.on('error',()=>console.warn('Download audit storage temporarily unavailable'));
const downloadAuditStore=createDownloadAuditStore(downloadAuditPool);
setTimeout(()=>{if(downloadAuditEnabled())void downloadAuditStore.ready().then(()=>console.info('Download audit storage ready')).catch(()=>console.warn('Download audit storage unavailable; image delivery remains enabled'))},1000).unref();
const accountPolicy=req=>requestDownloadPolicy(req,downloadPolicy,{getJobsAccess:getAiJobsAccess,premiumCredits:premiumDownloadCredits,usdPremiumStatus:getWallet});
async function activateSupportDownloadCredits(attempt=0){
 let retry=false;
 try{
  const report=await activateConfiguredPremiumAccounts(premiumCreditPool,premiumDownloadCredits,PREMIUM_DOWNLOAD_BATCHES);
  console.info('Premium download support activation:',{granted:report.granted,active:report.results.filter(row=>row.state==='active').length,missing:report.results.filter(row=>row.state==='missing').length,conflicts:report.results.filter(row=>row.state==='conflict').length});
  retry=report.retryable;
 }catch{console.warn('Premium download support activation unavailable; authenticated activation remains enabled');retry=true}
 if(retry&&attempt<3)setTimeout(()=>void activateSupportDownloadCredits(attempt+1),15000).unref();
}
setTimeout(()=>void activateSupportDownloadCredits(),1500).unref();
async function stripePost(endpoint,params,idempotencyKey){
  const key=process.env.STRIPE_SECRET_KEY;if(!key)throw new Error("ยังไม่ได้ตั้งค่า STRIPE_SECRET_KEY");
  const body=new URLSearchParams();for(const [k,v] of Object.entries(params))if(v!==undefined&&v!==null)body.append(k,String(v));
  const signal=AbortSignal.timeout(20000);
  for(let attempt=0;;attempt++){
   const r=await fetch(`https://api.stripe.com/v1/${endpoint}`,{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/x-www-form-urlencoded",...(idempotencyKey?{"Idempotency-Key":idempotencyKey}:{})},body,signal});
   const data=await r.json();if(r.ok)return data;
   const busy=r.status===409&&Boolean(idempotencyKey)&&(data?.error?.type==='idempotency_error'||data?.error?.code==='idempotency_key_in_use');
   if(!busy||attempt>=2)throw Object.assign(Error(busy?'Stripe request in progress':'Stripe request failed'),{code:busy?'idempotency_key_in_use':data?.error?.code});
   await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
  }
}
async function stripeGet(endpoint){
  const key=process.env.STRIPE_SECRET_KEY;if(!key)throw new Error("ยังไม่ได้ตั้งค่า STRIPE_SECRET_KEY");
  const r=await fetch(`https://api.stripe.com/v1/${endpoint}`,{headers:{Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(20000)});
  const data=await r.json();if(!r.ok)throw new Error(data?.error?.message||"Stripe request failed");return data
}

// Stripe requires the exact raw request body for webhook signature verification.
app.post("/api/payments/stripe-webhook",express.raw({type:"application/json"}),async(req,res)=>{
  try{
    if(!verifyStripeSignature(req.body,req.get("stripe-signature"),process.env.STRIPE_WEBHOOK_SECRET))return res.status(400).send("Invalid Stripe signature");
    const event=JSON.parse(req.body.toString("utf8")),session=event.data?.object;
    if((event.type==="checkout.session.completed"||event.type==="checkout.session.async_payment_succeeded")&&session?.payment_status==="paid"){
      if(session.metadata?.wallet_id)await paymentApi.settleSession(session);
    }
    if(event.type==='payment_intent.succeeded'&&session?.metadata?.flow==='idprom_promptpay_v1')await paymentApi.settleIntent(session);
    if(['payment_intent.payment_failed','payment_intent.processing','payment_intent.canceled'].includes(event.type)&&session?.metadata?.flow==='idprom_promptpay_v1')paymentApi.observeIntent?.(session);
    res.json({received:true});
  }catch(e){console.error("Stripe webhook:",e);res.status(500).send("Webhook failed")}
});
app.use('/api/saved-work',express.json({limit:"64mb"}));
app.use(express.json({limit:"64kb"}));
registerPasswordResetApi(app,{createPasswordReset,resetPassword});
// Whitelisted diagnostics never include customer photos, tokens or raw browser errors.
const checkoutDiagnosticWindow=new Map();
app.post('/api/payments/checkout-diagnostic',(req,res)=>{
 const now=Date.now(),key=req.ip;for(const [ip,entry] of checkoutDiagnosticWindow)if(now-entry.start>60000)checkoutDiagnosticWindow.delete(ip);
 if(!checkoutDiagnosticWindow.has(key)&&checkoutDiagnosticWindow.size>=10000)return res.sendStatus(429);
 const entry=checkoutDiagnosticWindow.get(key)||{start:now,count:0};checkoutDiagnosticWindow.set(key,entry);if(++entry.count>20)return res.sendStatus(429);
 const clean=value=>String(value||'').replace(/[^a-zA-Z0-9_:.\-]/g,'').slice(0,80);
 const stage=clean(req.body?.stage);if(!['refresh_wallet','save_draft','create_session','read_response','redirect'].includes(stage))return res.sendStatus(400);
 console.warn('IDPROM checkout:',JSON.stringify({event:req.body?.code==='memory_backup'?'backup_warning':'client_failure',attemptId:clean(req.body?.attemptId),stage,code:clean(req.body?.code),primaryCode:clean(req.body?.primaryCode),backupCode:clean(req.body?.backupCode),httpStatus:Number(req.body?.httpStatus)||0,packageId:clean(req.body?.packageId)}));res.sendStatus(204);
});
app.use('/api/payments/checkout',(req,res,next)=>{
 const attemptId=String(req.get('X-Checkout-Attempt')||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80);
 const json=res.json.bind(res);res.json=body=>{console.info('IDPROM checkout:',JSON.stringify({event:res.statusCode>=400?'server_rejected':'session_created',attemptId,status:res.statusCode,code:res.statusCode>=400?String(body?.error||'checkout_failed').slice(0,120):undefined,packageId:String(req.body?.packageId||'').slice(0,40)}));return json(body)};next();
});
// Authenticate telemetry with the isolated connection too. It never queues
// behind, initializes, or consumes the main account/auth storage pool.
registerDownloadAuditApi(app,{store:downloadAuditStore,authUser:createDownloadAuditAuth(downloadAuditPool),isOwner:isPrivateOwner,enabled:downloadAuditEnabled});
// Signed-in requests always use the account wallet, including from another device.
app.use(async(req,res,next)=>{try{if(req.get('authorization')){const user=await authUser(req);if(!user)return res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบใหม่'});req.accountUser=user}next()}catch(e){next(e)}});

app.post("/api/auth/register",async(req,res)=>{res.set('Cache-Control','no-store');try{const wid=walletId(req);if(!wid)return res.status(400).json({error:"wallet_required"});await ensureWallet(wid);const out=await registerUser(req.body?.email,req.body?.password,wid);if(!out.ok){const messages={invalid_email:"กรุณากรอกอีเมลให้ถูกต้อง",weak_password:"รหัสผ่านต้องมี 8–128 ตัวอักษร",email_exists:"อีเมลนี้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ",wallet_in_use:"บัญชีนี้ถูกผูกกับสมาชิกแล้ว"};return res.status(409).json({error:out.error,message:messages[out.error]||"สมัครสมาชิกไม่สำเร็จ"})}res.json(out)}catch(e){console.error("Register:",e);res.status(500).json({error:"register_failed",message:"สมัครสมาชิกไม่สำเร็จ"})}});
// New clients request authentication alone; legacy clients still receive bundled credits.
app.post("/api/auth/login",async(req,res)=>{try{const out=await loginUser(req.body?.email,req.body?.password);if(!out.ok)return res.status(401).json({error:out.error,message:"อีเมลหรือรหัสผ่านไม่ถูกต้อง"});res.set('Cache-Control','no-store');if(req.body?.sessionOnly===true)return res.json(out);const [wallet,trial]=await Promise.all([getWallet(out.walletId),trialOptionAccess(out.walletId,trialDeviceFingerprint(req,res,out.walletId))]);if(!wallet)throw Error('wallet_not_found');res.json({...out,...wallet,...trial})}catch(e){console.error("Login:",e);res.status(500).json({error:"login_failed",message:"เข้าสู่ระบบไม่สำเร็จ"})}});
app.get("/api/auth/me",async(req,res)=>{res.set("Cache-Control","no-store");try{const u=req.accountUser||await authUser(req);if(!u)return res.status(401).json({error:"auth_required"});res.json({email:u.email,walletId:u.wallet_id})}catch(e){res.status(500).json({error:"auth_failed"})}});
// Payment return fallback: verify the Checkout Session directly with Stripe and
// credit the SAME wallet. This makes paid credits work even if the webhook is delayed.
// creditPaid() is idempotent by session_id, so webhook + return confirmation cannot double-credit.
app.post("/api/payments/confirm",async(req,res)=>{
  try{
    const wid=walletId(req),sessionId=String(req.body?.sessionId||"").trim();
    if(!wid||!sessionId)return res.status(400).json({error:"payment_confirmation_required"});
    if(/^es_[a-f0-9]{36}$/.test(sessionId))return paymentApi.confirmDirect(req,res,sessionId);
    const session=await stripeGet(`checkout/sessions/${encodeURIComponent(sessionId)}`);
    const out=await paymentApi.settleSession(session,wid);
  res.json({ok:true,...out,packageKey:session.metadata?.package_id,jobId:String(session.metadata?.job_id||'')});
  }catch(e){console.error("Stripe confirm:",e);const status=e.status||500;res.status(status).json({error:status<500?e.message:"payment_confirm_failed",message:e.message||"ตรวจสอบการชำระเงินไม่สำเร็จ"})}
});
app.post("/api/wallet",async(req,res)=>{const current=walletId(req);const w=current&&await getWallet(current)||await newWallet();res.json({...w,...await trialOptionAccess(w.walletId,trialDeviceFingerprint(req,res,w.walletId)),...await accountPolicy(req).summary(w.walletId),...unlimitedPreviewRights(req,w.walletId)})});
// A credit display reads current counters without migrations or image-right repair.
app.get('/api/wallet/balance',async(req,res)=>{const started=Date.now();res.set('Cache-Control','no-store');try{
 const id=walletId(req);if(!id)return res.status(404).json({error:'wallet_not_found'});
 const data=await getWalletBalance(id,trialDeviceFingerprint(req,res,id));
 if(!data)return res.status(404).json({error:'wallet_not_found'});
 res.json({...data,...await accountPolicy(req).summary(id),...unlimitedPreviewRights(req,id)});
}catch(error){const stage=['wallet_counter','trial_policy'].includes(error.balanceStage)?error.balanceStage:'credit_read',code=/^[A-Z0-9_]{1,32}$/.test(String(error.code||''))?String(error.code):'READ_UNAVAILABLE';console.error('Wallet balance:',JSON.stringify({stage,code,elapsedMs:Date.now()-started}));res.status(503).json({error:'wallet_balance_unavailable',stage,code,message:'ยังอ่านเครดิตไม่ได้ กรุณาลองอีกครั้ง'})}});
// Credit refreshes need balances and rights, not the account-history query.
// The default route retains history for existing account views.
app.get("/api/wallet",async(req,res)=>{res.set("Cache-Control","no-store");try{
 const id=walletId(req);if(!id)return res.status(404).json({error:"wallet_not_found"});
 const summary=req.query?.summary==='1';
 const workCredits=req.accountUser&&thaiWorkAiReady?getThaiWorkCreditBalance(id).catch(error=>{
  console.error('Wallet photo credit balance:',error.code||'READ_UNAVAILABLE');
 }):undefined;
 const [w,trial,history,photoCredits]=await Promise.all([getWallet(id),trialOptionAccess(id,trialDeviceFingerprint(req,res,id)),summary?undefined:walletHistory(id),workCredits]);
 if(!w)return res.status(404).json({error:"wallet_not_found"});
 res.json({...w,...trial,...await accountPolicy(req).summary(id),...unlimitedPreviewRights(req,id),...photoCredits,...(summary?{}:{history})});
}catch(e){console.error("Wallet:",e);res.status(500).json({error:"wallet_storage_failed"})}});
registerPrivateTrial(app,{walletId,getWallet,appUrl:APP_URL});
app.post("/api/promo/free199",async(req,res)=>{try{const wid=walletId(req);if(!wid)return res.status(400).json({error:"wallet_required"});const out=await redeemPromo199(wid,req.body?.code);if(!out.ok){const messages={invalid:"โค้ดไม่ถูกต้อง",used:"โค้ดนี้ถูกใช้แล้ว",wallet_used:"เครื่องนี้เคยรับเครดิตโค้ดฟรีแล้ว"};return res.status(409).json({error:out.reason,message:messages[out.reason]||"ใช้โค้ดไม่ได้"})}res.json(out)}catch(e){console.error("Free 199 promo:",e);res.status(500).json({error:"promo_failed",message:"ใช้โค้ดไม่สำเร็จ"})}});
app.post('/api/promo/redeem',async(req,res)=>{
 try{
  const user=req.accountUser||await authUser(req);if(!user)return res.status(401).json({error:'auth_required',message:'กรุณาสมัครสมาชิกหรือเข้าสู่ระบบเพื่อรับเครดิตฟรี'});
  const wid=user.wallet_id,jobId=String(req.body?.jobId||'');
  if(jobId){const [job]=await getAiJobsAccess([jobId],wid);if(!job||job.status!=='completed'||!String(job.usage_id||'').startsWith('trial_'))return res.status(403).json({error:'image_not_owned',message:'ไม่พบรูปทดลองของบัญชีนี้'})}
  const out=await redeemPromoPackage(wid,req.body?.code,jobId);
  if(!out.ok)return res.status(409).json({error:out.reason,message:out.reason==='used'?'ลิงก์นี้ถูกใช้แล้ว':'ลิงก์ไม่ถูกต้อง'});
  res.json(out);
 }catch(e){console.error('Promo redemption:',e);res.status(500).json({error:'promo_failed',message:'รับเครดิตไม่สำเร็จ กรุณาลองใหม่'})}
});
registerPackageUnlockCodeApi(app,{store:packageUnlockCodeStore,authUser});
// New purchases are Thai-only. Existing Stripe settlement and receipt recovery remain active.
app.post('/api/payments/checkout',(req,res)=>paymentApi.checkout(req,res));
const paymentStatusLog=new Map();
function logPromptpayStatus(intent,source){
 const reference=crypto.createHash('sha256').update(String(intent.id)).digest('hex').slice(0,12),now=Date.now();
 const state=String(intent.status||'').replace(/[^a-z_]/g,'').slice(0,30);
 const amountReceived=Number.isSafeInteger(intent.amount_received)?intent.amount_received:null;
 const statusCode=value=>typeof value==='string'&&/^[a-z0-9_]{1,64}$/.test(value)?value:undefined;
 const failureCode=statusCode(intent.last_payment_error?.code),cancellationReason=statusCode(intent.cancellation_reason);
 const signature=JSON.stringify([state,amountReceived,failureCode,cancellationReason]),previous=paymentStatusLog.get(reference);
 if(previous?.signature===signature&&now-previous.at<5*60*1000)return;
 if(paymentStatusLog.size>=1000)paymentStatusLog.delete(paymentStatusLog.keys().next().value);
 paymentStatusLog.set(reference,{signature,at:now});
 console.info('IDPROM PromptPay status',JSON.stringify({reference,source,state,amountReceived,live:intent.livemode===true,chargeAttached:Boolean(intent.latest_charge),failureCode,cancellationReason}));
}
const prepareTopUpPhoto=async(walletId,sourceWalletId)=>{
 await Promise.all([prepareAiJobStorage(),downloadPolicy.ready()]);
 return db=>pinThaiTopUpPhoto(db,walletId,sourceWalletId,downloadPolicy.claim);
};
paymentApi=registerPromptpayApi(app,{validateWorkAiPurchase:thaiWorkAiPurchaseAllowed,hasWorkAiPurchase:async(wallet,work)=>(await thaiWorkAiAccess(wallet,work)).owned,stripePost,stripeGet,ensureWallet,getAiJobPhotoAvailability,creditPaid,recordDownloadRefund,pendingDownloadRefunds,observeStatus:logPromptpayStatus,cardOnly:true,directConfig:{enabled:process.env.EASYSLIP_ENABLED==='1',apiKey:process.env.EASYSLIP_API_KEY||'',promptpayId:process.env.PROMPTPAY_ID||''},cardPublishableKey:process.env.STRIPE_PUBLISHABLE_KEY||'',appUrl:APP_URL,scopeForJob:(wid,id)=>downloadPolicy.scopeForJob(wid,id),walletRights:getWallet,isUnlocked:(wid,id)=>downloadPolicy.allowed(wid,id),isPremium:(wid,id)=>downloadPolicy.premiumHair(wid,id),prepareTopUpPhoto});
const reconcilePayments=()=>{void paymentApi.retryReconciliations().catch(error=>console.warn('IDPROM payment reconciliation:',error.code||'storage_unavailable'))};
setTimeout(reconcilePayments,2000).unref();
setInterval(reconcilePayments,15000).unref();
// All public free generation paths share the signed browser and network quota.
function trialDeviceFingerprint(req,res,wid){
  return trialRequestIdentity(req,res,wid,{
    secret:process.env.TRIAL_DEVICE_SECRET||process.env.STRIPE_WEBHOOK_SECRET||process.env.STRIPE_SECRET_KEY,
    onRailway:Boolean(process.env.RAILWAY_ENVIRONMENT_ID),
    secure:req.secure||APP_URL.startsWith('https://')
  });
}
async function requireCredit(req,res,kind){
  if(req.body?.interfaceLanguage==='en'){res.status(410).json({error:'feature_retired',message:'กรุณารีเฟรชเพื่อใช้งานเว็บภาษาไทย'});return null}
  const wid=walletId(req);
  if(!wid){res.status(402).json({error:'credit_required',message:'กรุณารีเฟรชหน้าแล้วลองใหม่'});return null}
  // Explicit private testing never consumes purchased credits or normal trial quota.
  if((kind==='ai-finish'||kind==='hairstyle')&&(isPrivateOwner(req,wid)||req.get('X-IDPROM-Private-Trial')==='1')){
    if(!hasPrivateTrial(req,wid)){res.status(403).json({error:'private_trial_inactive',message:'กรุณาเปิดลิงก์ทดสอบส่วนตัวอีกครั้ง'});return null}
    const wallet=await getWallet(wid);
    if(!wallet){res.status(403).json({error:'private_trial_inactive'});return null}
    return {usageId:'private_full_'+crypto.randomBytes(18).toString('hex'),trialPreview:false,generationRemaining:wallet.generationRemaining,hairRemaining:wallet.hairRemaining};
  }
  if(kind==='ai-finish'||kind==='hairstyle'){
   // Legacy synchronous routes must recover the same paid source too, rather
   // than bypass the per-photo package by omitting downloadWorkId.
   const uploaded=req.files?.image?.[0]||req.file;
   if(!req.body?.downloadWorkId&&uploaded?.buffer){
    const work=await downloadPolicy.paidWorkForSource(wid,uploaded.buffer,req.files?.originalSource?.[0]?.buffer||null);
    if(work){req.body||={};req.body.downloadWorkId=work}
   }
   if(!downloadHairAllowed(req.body?.hairId)) {res.status(400).json({error:'invalid_hairstyle',message:'กรุณาเลือกทรงผมจากรายการปัจจุบัน'});return null}
   const chosen=PRODUCTION_HAIR_CATALOG.find(h=>h.id===req.body?.hairId);
   const englishRequest=req.body?.interfaceLanguage==='en';
   const englishWallet=englishRequest?await getWallet(wid):null;
   if(req.body?.downloadWorkId){
    const bundle=await reserveThaiWorkAi(wid,req.body.downloadWorkId,'',req.accountUser?.wallet_id===wid);
    if(bundle.owned){if(bundle.credit)return bundle.credit;res.status(bundle.error==='auth_required'?401:402).json({error:bundle.error,message:bundle.error==='auth_required'?'กรุณาเข้าสู่ระบบเพื่อใช้สิทธิ์ตัดต่ออัตโนมัติของรูปนี้':bundle.error==='thai_work_ai_expired'?'สิทธิ์ตัดต่ออัตโนมัติสำหรับรูปนี้หมดอายุแล้ว':'ใช้สิทธิ์ตัดต่ออัตโนมัติสำหรับรูปนี้ครบแล้ว'});return null}
    const basic=await downloadPolicy.basicThaiAiWork(wid,req.body.downloadWorkId);
    if(basic){
     if(!basicThaiHairRequestAllowed(req.body,kind,basic.templates)){res.status(403).json({error:'thai_basic_free_hair_only',message:THAI_BASIC_AI_MESSAGE});return null}
     return {usageId:'free_'+crypto.randomBytes(18).toString('hex'),trialPreview:true,generationRemaining:0,hairRemaining:0};
    }
   }
   // English Studio's two free styles per gender are different from Thai's.
   // Use the SAME source of truth as the English picker, including subsequent
   // changes to a completed portrait. Do not run the Thai premium-hair check.
   if(englishRequest&&chosen&&!isEnglishStudioFreeHair(chosen.id,chosen.gender)&&!englishWallet?.usdPremiumActive){
    res.status(403).json({error:'premium_hair_required',message:'Choose a 30-day package to unlock Diamond hairstyles.'});return null;
   }
   const thaiWallet=englishRequest?null:await getWallet(wid);
   if(!englishRequest&&thaiWallet?.thaiAutoRemaining>0){
    if(req.accountUser?.wallet_id!==wid){res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบด้วยบัญชีที่ซื้อเครดิต'});return null}
    const credit=await reserveThaiAccountCredit(wid,kind);
    if(credit)return credit;
   }
   // Older paid balances remain available after the current account credits.
   if(!englishRequest){
    const legacy=thaiWallet;
    if(Number(legacy?.generationRemaining||0)+Number(legacy?.hairRemaining||0)>0){
     if(req.accountUser?.wallet_id!==wid){res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบด้วยบัญชีที่ซื้อสิทธิ์เดิม'});return null}
     const credit=await reserveCredit(wid,kind);
     if(credit?.usageId)return {...credit,trialPreview:false};
    }
   }
   // Preview allowance never overrides an owned paid-work grant, legacy paid source, or available paid credits.
   if(!englishRequest&&isUnlimitedPreview(req,wid)&&!thaiWallet?.usdPremiumPurchased&&!(uploaded?.buffer&&await downloadPolicy.paidWorkForSource(wid,uploaded.buffer,req.files?.originalSource?.[0]?.buffer||null)))return unlimitedPreviewCredit();
   if(!englishRequest&&(thaiWallet?.hasThaiAutoCredits||thaiWallet?.thaiAutoRemaining>0)){
    const authenticated=req.accountUser?.wallet_id===wid;
    res.status(authenticated?402:401).json(authenticated
     ?{error:'thai_account_ai_exhausted',message:'เครดิตตัดต่ออัตโนมัติหมดแล้ว ยังวางชุดและปรับรูปด้วยมือในสตูดิโอได้'}
     :{error:'auth_required',message:'กรุณาเข้าสู่ระบบด้วยบัญชีที่ซื้อเครดิต'});
    return null;
   }
   // Keep the previous paid-source editing policy for historical Thai packages.
   if(!englishRequest&&req.body?.downloadWorkId&&uploaded?.buffer){
    const paidWork=await downloadPolicy.paidWorkForSource(wid,uploaded.buffer,req.files?.originalSource?.[0]?.buffer||null);
    if(paidWork===req.body.downloadWorkId){
     const premiumHair=chosen&&!(chosen.gender==='female'?THAI_FREE_FEMALE_HAIR_IDS:THAI_FREE_MALE_HAIR_IDS).includes(chosen.id);
     const premiumSuit=isThaiPremiumJobSuit(req.body.neckOutfitReferencePath);
     if((premiumHair||premiumSuit)&&!await accountPolicy(req).canGeneratePremiumHair(wid,paidWork)){
      res.status(403).json({error:premiumHair?'premium_hair_required':'premium_suit_required',message:'เลือกโปร 159 บาทเพื่อปลดล็อกชุดและทรงผมเพิ่มเติม'});return null;
     }
     return {usageId:'free_'+crypto.randomBytes(18).toString('hex'),trialPreview:true,generationRemaining:0,hairRemaining:0};
    }
   }
   // Purchased English Premium continues using its existing 20-credit cycle.
   const premiumWallet=englishWallet||thaiWallet;
   if(premiumWallet?.usdPremiumPurchased){
    if(req.accountUser?.wallet_id!==wid){res.status(401).json({error:'auth_required',message:'Sign in to access your Premium AI generations.'});return null}
    const credit=await reserveUsdPremiumCredit(wid,kind);
    if(credit.usageId)return credit;
    res.status(402).json({error:'usd_premium_credits_exhausted',message:'All 20 AI generations have been used, or your 30-day Premium access has ended. You can still download saved photos.'});
    return null;
   }
   const fingerprint=trialDeviceFingerprint(req,res,wid);
   if(!fingerprint){res.status(503).json({error:'trial_unavailable'});return null}
   const daily=await reserveTrialPreview(wid,fingerprint);
   if(!daily){
    res.status(402).json({error:englishRequest?'english_ai_daily_limit':'daily_trial_limit',message:englishRequest?ENGLISH_DAILY_TRIAL_MESSAGE:THAI_DAILY_TRIAL_MESSAGE});
   }
   return daily;
  }
  res.status(403).json({error:'unsupported_generation'});return null;
}

const upload=multer({
  storage:multer.memoryStorage(),
  limits:PORTRAIT_UPLOAD_LIMITS
});
const privateGenerationAccess=(req,wid)=>(isPrivateOwner(req,wid)||req.get('X-IDPROM-Private-Trial')==='1')&&hasPrivateTrial(req,wid);
registerYoucamHairApi(app,{
 upload,dir,walletId,getWallet,hasPrivateTrial:privateGenerationAccess,getAiJobResult,reserveUsdPremiumCredit,commitCredit,refundCredit,
 readFreeTrial:(req,res,wid)=>thaiDailyOutfitAiAccess(wid,trialDeviceFingerprint(req,res,wid)),
 reserveFreeTrial:(req,res,wid)=>reserveTrialPreview(wid,trialDeviceFingerprint(req,res,wid)),
 photoEditAccess:async(req,wid,jobId,reserve)=>{
  const scope=await downloadPolicy.scopeForJob(wid,jobId);
  const work=await thaiWorkAiAccess(wid,scope);
  if(work.owned){
   if(!reserve)return {remaining:work.remaining,bucket:'paid'};
   return reserveThaiWorkAi(wid,scope,'',req.accountUser?.wallet_id===wid);
  }
  const account=await getWallet(wid);
  if(account?.thaiAutoRemaining>0||account?.hasThaiAutoCredits&&!account.generationRemaining&&!account.hairRemaining){
   if(!reserve)return {remaining:account.thaiAutoRemaining,bucket:'paid'};
   if(req.accountUser?.wallet_id!==wid)return {owned:true,error:'auth_required'};
   const credit=await reserveThaiAccountCredit(wid,'hairstyle');
   return credit?{owned:true,credit}:{owned:true,error:'thai_account_ai_exhausted'};
  }
  return await downloadPolicy.photoOnly(wid,jobId)?{trial:true}:null;
 },
 freeTrialMessage:THAI_DAILY_TRIAL_MESSAGE
});
registerSourceDownloadApi(app,{upload,walletId,ensureWallet,metadata:buffer=>sharp(buffer).metadata(),createSourceDownloadJob,downloadPolicy});

// V77: zero-per-image-cost portrait matting after AI using MODNet + ONNX Runtime WebAssembly.
// Uses onnxruntime-web instead of the native onnxruntime-node package so container builds do not need native NuGet binaries.
// The model only predicts an alpha matte. RGB pixels from the exact AI PNG are retained;
// no beauty/skin/sharpen/denoise/color pass is applied here.
let modnetSessionPromise=null,modnetReady=false;
async function getModnetSession(){
 if(modnetSessionPromise)return modnetSessionPromise;
 modnetSessionPromise=createBundledModnetSession(dir).then(session=>{modnetReady=true;return session}).catch(error=>{modnetReady=false;modnetSessionPromise=null;throw error});
 return modnetSessionPromise;
}


async function modnetRemoveBackground(input,{refine=true}={}){
  const sharp=(await import("sharp")).default;
  const ort=await import("onnxruntime-web/wasm");
  const src=sharp(input,{failOn:"none"});
  const meta=await src.metadata();
  const W=meta.width,H=meta.height;
  if(!W||!H) throw new Error("อ่านขนาดภาพไม่ได้");
  const target=512;
  let nw,nh;
  if(Math.max(H,W)<target || Math.min(H,W)>target){
    if(W>=H){nh=target;nw=Math.floor(W/H*target)}else{nw=target;nh=Math.floor(H/W*target)}
  }else{nw=W;nh=H}
  nw=Math.max(32,nw-(nw%32));nh=Math.max(32,nh-(nh%32));
  const {data}=await sharp(input).removeAlpha().resize(nw,nh,{fit:"fill",kernel:"lanczos3"}).raw().toBuffer({resolveWithObject:true});
  const plane=nw*nh,tensorData=new Float32Array(3*plane);
  for(let i=0;i<plane;i++){
    tensorData[i]=(data[i*3]/255-.5)/.5;
    tensorData[plane+i]=(data[i*3+1]/255-.5)/.5;
    tensorData[2*plane+i]=(data[i*3+2]/255-.5)/.5;
  }
  const session=await getModnetSession();
  const inputName=session.inputNames[0];
  const out=await session.run({[inputName]:new ort.Tensor("float32",tensorData,[1,3,nh,nw])});
  const output=out[session.outputNames[0]];
  const matte=output.data;
  const dims=output.dims||[];
  const oh=Number(dims[dims.length-2]||nh),ow=Number(dims[dims.length-1]||nw);
  if(!Number.isFinite(ow)||!Number.isFinite(oh)||ow*oh!==matte.length){
    throw new Error(`MODNet output shape ผิดปกติ: ${JSON.stringify(dims)} / ${matte.length}`);
  }

  // V78: build the alpha image explicitly. Do not join a raw one-channel Buffer directly:
  // that path produced row-stride/banding artefacts on the WASM deployment.
  const alphaSmall=Buffer.alloc(ow*oh);
  for(let i=0;i<alphaSmall.length;i++){
    const v=Number(matte[i]);
    alphaSmall[i]=Math.max(0,Math.min(255,Math.round((Number.isFinite(v)?v:0)*255)));
  }
  // V79: resize ONLY the matte. Force the resized result back to one grayscale channel.
  // Sharp may otherwise expand a raw 1-channel image to multiple channels on some builds.
  const alphaResult=await sharp(alphaSmall,{raw:{width:ow,height:oh,channels:1}})
    .resize(W,H,{fit:"fill",kernel:"lanczos3"})
    .greyscale()
    .raw()
    .toBuffer({resolveWithObject:true});
  const alpha=alphaResult.data;
  if(alphaResult.info.width!==W || alphaResult.info.height!==H || alphaResult.info.channels!==1 || alpha.length!==W*H){
    throw new Error(`MODNet alpha resize ผิดขนาด: ${alphaResult.info.width}x${alphaResult.info.height} ch=${alphaResult.info.channels}`);
  }

  // Keep the 01-AI-RAW image at full W×H. Never resize/downsample the portrait RGB.
  // Converting the decoded pixels to sRGB only guarantees a stable 3-channel raw layout for RGBA packing.
  const rgbResult=await sharp(input).toColourspace("srgb").removeAlpha().raw().toBuffer({resolveWithObject:true});
  const rgb=rgbResult.data;
  if(rgbResult.info.width!==W || rgbResult.info.height!==H || rgbResult.info.channels!==3 || rgb.length!==W*H*3){
    throw new Error(`MODNet RGB decode ผิดขนาด: ${rgbResult.info.width}x${rgbResult.info.height} ch=${rgbResult.info.channels}`);
  }
  const refinedAlpha=refine?refineBackgroundAlpha(alpha,rgb,W,H,ow,oh):alpha;
  const rgba=Buffer.allocUnsafe(W*H*4);
  for(let i=0,j=0,k=0;i<W*H;i++,j+=3,k+=4){
    rgba[k]=rgb[j];rgba[k+1]=rgb[j+1];rgba[k+2]=rgb[j+2];rgba[k+3]=Math.round(255*(refinedAlpha[i]/255)**2);
  }
  return sharp(rgba,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
}

// Isolated Seedream sandbox: caller supplies their own Ark key; no wallet or production image pipeline.
const seedreamSandboxUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3,fields:2,parts:5,fieldSize:64*1024}});
const sandboxJobs=new Map();
app.get('/api/seedream-sandbox/:id',(req,res)=>{
 res.set('Cache-Control','no-store');
 const job=sandboxJobs.get(req.params.id);
 if(!job)return res.status(404).json({error:'งานหมดอายุหรือเซิร์ฟเวอร์เริ่มใหม่'});
 if(job.png)return res.type('png').send(job.png);
 if(job.error)return res.status(502).json({error:job.error});
 res.status(202).json({status:'processing'});
});
app.post('/api/seedream-sandbox',seedreamSandboxUpload.fields([{name:'person',maxCount:1},{name:'outfit',maxCount:1},{name:'hair',maxCount:1}]),async(req,res)=>{
 res.set('Cache-Control','no-store');
 try{
 const key=String(req.body?.key||'').trim(),prompt=String(req.body?.prompt||'');
 if(!key||!prompt.trim()||prompt.length>20000)return res.status(400).json({error:'กรุณากรอก API key และ Prompt'});
 const image=['person','outfit','hair'].map(name=>{const file=req.files?.[name]?.[0];if(!file||!['image/png','image/jpeg','image/webp'].includes(file.mimetype))throw Error('กรุณาแนบภาพทั้งสามรูป');return 'data:'+file.mimetype+';base64,'+file.buffer.toString('base64')});
 if(sandboxJobs.size>=20)return res.status(503).json({error:'หน้าทดลองเต็ม กรุณารอ'});
 const {randomUUID}=await import('node:crypto');const id=randomUUID(),job={};sandboxJobs.set(id,job);setTimeout(()=>sandboxJobs.delete(id),600000).unref();
 res.status(202).json({id});
 void (async()=>{try{
 job.png=(await requestRunwayPayload({key,payload:seedreamLabPayload(prompt,image)})).png;
 }catch(e){job.error=String(e.message||'Request failed').slice(0,1000)}})();
 }catch(e){res.status(400).json({error:String(e.message||'Request failed').slice(0,1000)})}
});

registerSeedreamProLab(app);
registerFemaleProductionLab(app,{removeBackground:buffer=>modnetRemoveBackground(buffer,{refine:false}),runwayFemaleOwner:req=>isPrivateOwner(req,walletId(req)),runwayMaleOwner:req=>isPrivateOwner(req,walletId(req))});
registerApimartLab(app,{removeBackground:buffer=>modnetRemoveBackground(buffer,{refine:false})});
registerFemaleGuideEditLab(app,{removeBackground:buffer=>modnetRemoveBackground(buffer,{refine:false})});


app.post("/api/remove-background",upload.single("image"),async(req,res)=>{
  try{
    if(!req.file) return res.status(400).send("กรุณาเลือกรูป");
    const data=await modnetRemoveBackground(req.file.buffer);
    res.set("Content-Type","image/png");
    res.set("X-Background-Provider","MODNet-local");
    res.set("Cache-Control","no-store");
    res.send(data);
  }catch(e){
    console.error(e);
    res.status(500).send("MODNet ลบพื้นหลังไม่สำเร็จ: "+e.message);
  }
});


// V114: separate provider engine; no Hair Donor, no mask upload, no implicit fallback.
app.get("/api/hairstyle/providers",(req,res)=>res.json({selected:"runway",providers:{runway:{configured:Boolean(process.env.RUNWAYML_API_SECRET)}}}));
// Public generation uses durable, owned AI jobs. The old synchronous transports
// returned clean pixels without a download grant; reject them before AI/credits.
app.post(['/api/hairstyle/edit','/api/ai-finish','/api/job-outfit/generate'],(_req,res)=>res.status(410).set('Cache-Control','no-store').json({error:'async_jobs_required',message:'กรุณารีเฟรชหน้าเว็บเพื่อใช้ระบบสร้างภาพล่าสุด'}));
app.post("/api/hairstyle/edit",upload.single("image"),async(req,res)=>{
 let creditUse=null;
 try{
  creditUse=await requireCredit(req,res,"hairstyle");if(!creditUse)return;
  const result=await editHairstyle({portrait:req.file,hairId:req.body?.hairId,hairRootTarget:req.body?.hairRootTarget,root:dir});
  res.set("Content-Type","image/png");res.set("Cache-Control","no-store");
  res.set("X-Hairstyle-Provider",result.provider);
  res.set("X-Hairstyle-Cache",result.cache||"MISS");
  if(result.requestId)res.set("X-Request-Id",result.requestId);
  await commitCredit(creditUse.usageId);
  res.set("X-Credits-Remaining",String(creditUse.credits));
  res.send(result.png);
 }catch(error){
  if(creditUse)await refundCredit(creditUse.usageId);
  console.error("Hairstyle engine:",sanitizeAiError(error.message),error.requestId||"");
  res.status(error.status>=400&&error.status<600?error.status:500).send(error.message);
 }
});

// Paid photo editing and private testing take precedence over the free quota.
app.get('/api/thai-outfit-ai/access',async(req,res)=>{
 try{
  const wid=walletId(req);
  if(!wid)return res.status(403).set('Cache-Control','no-store').json({allowed:false,remaining:0});
  const jobId=String(req.query.jobId||'');
  if(privateGenerationAccess(req,wid))return res.set('Cache-Control','private, no-store').json({allowed:true,remaining:null});
  const ownsPaidPhoto=/^job_[a-f0-9]{36}$/.test(jobId)&&await downloadPolicy.allowedJobs(wid,[jobId]);
  if(req.query.automaticOutput==='1'){
   const automaticOutput=req.accountUser?.wallet_id===wid&&await thaiAutoFiveOutput(wid,jobId,{pending:true});
   return res.set('Cache-Control','private, no-store').json({automaticOutput:Boolean(automaticOutput)});
  }

  if(ownsPaidPhoto){
   const workId=await downloadPolicy.scopeForJob(wid,jobId);
   const work=await thaiWorkAiAccess(wid,workId);
   if(work.owned){
    const grant=req.accountUser?.wallet_id===wid&&await thaiWorkReplacementGrant(wid,jobId);
    return res.set('Cache-Control','private, no-store').json({allowed:work.remaining>0,paid:true,remaining:work.remaining,automaticEdits:work.automaticEdits,workId,replaceSource:grant?.active===true});
   }
  }
  if(req.accountUser?.wallet_id===wid){
   const legacy=await getWallet(wid),remaining=Number(legacy?.generationRemaining||0)+Number(legacy?.hairRemaining||0);
   if(legacy?.thaiAutoRemaining>0||legacy?.hasThaiAutoCredits&&!remaining&&(ownsPaidPhoto||!isUnlimitedPreview(req,wid)))return res.set('Cache-Control','private, no-store').json({allowed:legacy.thaiAutoRemaining>0,paid:true,remaining:legacy.thaiAutoRemaining,accountCredits:true});
   if(remaining>0)return res.set('Cache-Control','private, no-store').json({allowed:true,paid:true,remaining,legacyCredits:true});
  }
  if(ownsPaidPhoto&&!await downloadPolicy.photoOnly(wid,jobId))return res.set('Cache-Control','private, no-store').json({allowed:true,remaining:null});
  if(!ownsPaidPhoto&&isUnlimitedPreview(req,wid))return res.set('Cache-Control','private, no-store').json({allowed:true,remaining:null,unlimitedPreview:true});
  return res.set('Cache-Control','private, no-store').json(await thaiDailyOutfitAiAccess(wid,trialDeviceFingerprint(req,res,wid)));
 }catch(error){console.warn('Thai outfit quota unavailable',error.code||'unavailable');return res.status(503).set('Cache-Control','no-store').json({allowed:false,remaining:0})}
});
// English AI outfit eligibility is read-only. The PNG path never calls this.
app.get('/api/english-ai-outfit/access',async(req,res)=>{
 try{
  const wid=walletId(req);
  if(!wid)return res.status(403).set('Cache-Control','no-store').json({allowed:false,remaining:0});
  return res.set('Cache-Control','private, no-store').json(await englishDailyAiOutfitAccess(wid,trialDeviceFingerprint(req,res,wid)));
 }catch(error){console.warn('English outfit eligibility unavailable',error.code||'unavailable');return res.status(503).set('Cache-Control','no-store').json({allowed:false})}
});
const aiFinishHandler=async(req,res)=>{
 let creditUse=req.preReservedCreditUse||null;
 try{
  const input=req.files?.image?.[0];
  try{validateProductionPortrait(input,req.body)}catch(e){return res.status(400).send(e.message)}
  if(req.files?.mask?.length)return res.status(400).send('ขั้นตอนใหม่ไม่ใช้ mask กรุณารีเฟรชหน้าเว็บ');
  if(!creditUse){creditUse=await requireCredit(req,res,req.body?.creditKind==='hairstyle'?'hairstyle':'ai-finish');if(!creditUse)return;}
  const provider=portraitProviderForUsage(creditUse.usageId,{fields:req.body});
  if(!provider.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า '+provider.keyName+' บนเซิร์ฟเวอร์'),{status:503});
  // Matting must be available before spending on external image generation.
  await getModnetSession();
  const currentHair=await loadCurrentHairReference(req.body,walletId(req),getAiJobResult);
  const selectedMakeup=req.body?.portraitMode==='female'&&req.body?.femaleEyeStyle==='makeup';
  const audit=createMakeupRequestAudit(provider.requestPortrait,{requirePolicy:selectedMakeup&&isSinglePassPortrait(req.body)});
  const data=await processProductionPortrait({input,fields:req.body,currentHair,root:dir,removeBackground:input=>modnetRemoveBackground(input,{refine:false}),onStage:req.onPortraitStage,onMakeupVariant:async png=>{req.aiMakeupVariant=png},key:provider.key,requestPortrait:audit.requestPortrait});
  req.makeupGenerationAudit=audit.snapshot();
  if(!req.deferCreditCommit)await commitCredit(creditUse.usageId);
  res.set('Cache-Control','no-store');res.set('X-Credits-Remaining',String(creditUse.credits));
  return res.type('image/png').send(data);
 }catch(e){
  if(creditUse)await refundCredit(creditUse.usageId);
  console.error('Combined portrait:',sanitizeAiError(e.message));
  return res.status(e.status>=400&&e.status<600?e.status:500).send('ประมวลผลไม่สำเร็จ: '+sanitizeAiError(e.message));
 }
};

app.post("/api/ai-finish",upload.fields([{name:"image",maxCount:1},{name:"mask",maxCount:1}]),aiFinishHandler);


// Optional, post-head outfit finishing for job-interview templates ONLY.
// Reuse one result per owned AI job + selected template to avoid repeated paid AI calls.
const jobOutfitGenerationCache=new Map();
app.post('/api/job-outfit/generate',upload.fields([{name:'image',maxCount:1},{name:'head',maxCount:1}]),async(req,res)=>{
 try{
  const wid=walletId(req),jobId=String(req.body?.jobId||''),templatePath=String(req.body?.templatePath||'');
  if(!wid||!/^job_[a-f0-9]{36}$/.test(jobId))return res.status(403).send('ไม่พบสิทธิ์งานที่สร้าง');
  if(!isJobOutfitTemplate(templatePath))return res.status(400).send('รองรับเฉพาะชุดสมัครงาน');
  const owned=await getAiJobPhotoAvailability(jobId,wid);
  if(!owned||owned.status!=='completed'||!owned.hasResult)return res.status(403).send('ต้องใช้รูปที่ประมวลผลสำเร็จจากบัญชีนี้');
  if(!req.files?.image?.[0]?.buffer||!req.files?.head?.[0]?.buffer||req.files.image[0].mimetype!=='image/png'||req.files.head[0].mimetype!=='image/png')return res.status(400).send('กรุณาส่งภาพ PNG หลังประมวลผล');
  // Each caller must prove account access even when another request already
  // generated a cached Premium result for this owned job.
  const plan=await getWallet(wid);
  if(plan?.usdPremiumPurchased&&req.accountUser?.wallet_id!==wid)return res.status(401).send('Sign in to use Premium AI generations.');
  const cacheKey=jobId+'|'+templatePath;
  let current=jobOutfitGenerationCache.get(cacheKey);
  if(!current){
   // Publish the pending promise before reserving credit or starting AI. Concurrent taps
   // and HTTP retries must share the same reservation and provider request.
   current=Promise.resolve().then(async()=>{
    if(!process.env.RUNWAYML_API_SECRET)throw Object.assign(Error('AI ใส่ชุดยังไม่พร้อม'),{status:503,publicMessage:'AI ใส่ชุดยังไม่พร้อม'});
    let paidUse=null;
    const scope=await downloadPolicy.scopeForJob(wid,jobId);
    if(await downloadPolicy.basicThaiAiWork(wid,scope))throw Object.assign(Error('thai_basic_free_hair_only'),{status:403,publicMessage:THAI_BASIC_AI_MESSAGE});
    if(!plan?.usdPremiumPurchased){const access=await reserveThaiWorkAi(wid,scope,'',req.accountUser?.wallet_id===wid);if(access.owned){if(!access.credit)throw Object.assign(Error(access.error),{status:access.error==='auth_required'?401:402});paidUse=access.credit}else if(isThaiPremiumJobSuit(templatePath)&&!await accountPolicy(req).canGeneratePremiumHair(wid,scope))throw Object.assign(Error('premium_suit_required'),{status:403})}
    if(plan?.usdPremiumPurchased){
     paidUse=await reserveUsdPremiumCredit(wid,'ai-finish');
     if(!paidUse.usageId)throw Object.assign(Error('credits_exhausted'),{status:402,publicMessage:'No Premium AI generations left. Manual outfit selection remains available.'});
    }
    try{
     const result=await generateJobOutfit({root:dir,templatePath,image:req.files.image[0].buffer,head:req.files.head[0].buffer,placement:req.body?.placement,headFrame:req.body?.headFrame,key:process.env.RUNWAYML_API_SECRET,removeBackground:buffer=>modnetRemoveBackground(buffer,{refine:false})});
     if(!result?.png?.length)throw Error('AI did not return a completed photo');
     if(paidUse)await commitCredit(paidUse.usageId);
     return result;
    }catch(error){if(paidUse)await refundCredit(paidUse.usageId).catch(()=>{});throw error}
   });
   jobOutfitGenerationCache.set(cacheKey,current);
   current.catch(()=>{if(jobOutfitGenerationCache.get(cacheKey)===current)jobOutfitGenerationCache.delete(cacheKey)});
   setTimeout(()=>{if(jobOutfitGenerationCache.get(cacheKey)===current)jobOutfitGenerationCache.delete(cacheKey)},30*60*1000).unref?.();
  }
  const result=await current;
  return res.type('png').set('Cache-Control','no-store').send(result.png);
 }catch(error){console.error('Job outfit AI:',error.code||error.message);return res.status(error.status>=400&&error.status<600?error.status:502).send(error.publicMessage||'สร้างชุดสมัครงานด้วย AI ไม่สำเร็จ')}
});

const activeAiJobs=new Set();
function captureResponse(){
 let statusCode=200,headers={},payload=null,doneResolve;
 const done=new Promise(r=>doneResolve=r);
 const res={headersSent:false,status(code){statusCode=code;return this},set(k,v){headers[String(k).toLowerCase()]=String(v);return this},type(v){headers['content-type']=v;return this},json(v){payload=Buffer.from(JSON.stringify(v));this.headersSent=true;doneResolve();return this},send(v){payload=Buffer.isBuffer(v)?v:Buffer.from(String(v??''));this.headersSent=true;doneResolve();return this}};
 return {res,done,get:()=>({statusCode,headers,payload})};
}
async function runAiJob(id){
 if(activeAiJobs.has(id))return;activeAiJobs.add(id);let job=null,heartbeat=null;const started=Date.now();
 try{
  job=await claimAiJob(id);if(!job)return;
  heartbeat=setInterval(()=>{void touchAiJob(id).catch(e=>console.error('AI heartbeat:',id,e.message))},30000);heartbeat.unref?.();
  const req={body:job.fields||{},files:{image:[{buffer:job.image,originalname:job.image_name,mimetype:job.image_type}],mask:job.mask?[{buffer:job.mask,originalname:job.mask_name,mimetype:job.mask_type}]:[]},deferCreditCommit:Boolean(job.fields?.delivery_pending),preReservedCreditUse:{usageId:job.usage_id,credits:null},get(name){return String(name).toLowerCase()==='x-wallet-id'?job.wallet_id:''}};
  req.onPortraitStage=async stage=>{console.info('AI stage',id,stage,Date.now()-started+'ms');await touchAiJob(id,stage)};
  const cap=captureResponse();await aiFinishHandler(req,cap.res);await cap.done;const out=cap.get();
  if(out.statusCode>=200&&out.statusCode<300&&out.payload?.length){
   await completeAiJob(id,out.payload,req.aiMakeupVariant,job.fields?.femaleEyeStyle==='makeup'?req.makeupGenerationAudit?.makeupPolicyVersion:null);
   if(job.fields?.femaleEyeStyle==='makeup')console.info('Makeup generation audit',id,{route:'direct',...req.makeupGenerationAudit});
   if(req.makeupGenerationAudit?.femaleRequestProof)console.info('Female job proof:',JSON.stringify({jobId:id,...req.makeupGenerationAudit.femaleRequestProof,deliveredPngSha256:femaleBytesHash(out.payload)}));
   console.info('AI job completed',id,{hasMakeup:Boolean(req.aiMakeupVariant),elapsedMs:Date.now()-started});
  }else{
   const failure=sanitizeAiError(out.payload?.toString('utf8')||`AI processing failed (${out.statusCode})`);
   console.error('AI job failed',id,{httpStatus:out.statusCode,error:failure});
   await refundCredit(job.usage_id);await failAiJob(id,failure);
  }
 }catch(e){console.error('AI job failed',id,e);if(job?.usage_id)try{await refundCredit(job.usage_id)}catch{};try{await failAiJob(id,e.message)}catch{}}finally{clearInterval(heartbeat);console.info('AI job worker stopped',id,Date.now()-started+'ms');activeAiJobs.delete(id)}
}
// Query by a random wallet-scoped upload nonce, so a lost POST response can
// attach to the existing AI job without re-uploading or spending another credit.
app.get('/api/ai-jobs/submission/:nonce',async(req,res)=>{
 const nonce=String(req.params.nonce||'');
 if(!/^[a-f0-9]{32}$/.test(nonce))return res.status(400).json({error:'invalid_submission_id'});
 try{
  const existing=await getAiJobBySubmission(walletId(req),nonce);
  res.set('Cache-Control','private, no-store');
  if(!existing)return res.status(404).json({error:'submission_not_found'});
  return res.json({jobId:existing.id,status:existing.status,downloadWorkId:existing.downloadWorkId||'',trialPreview:existing.trialPreview});
 }catch(e){console.error('AI submission lookup:',e.code||'lookup_failed');res.status(503).json({error:'submission_lookup_failed'})}
});
app.post('/api/ai-jobs',(req,res,next)=>{
 const started=Date.now(),requestId=crypto.randomBytes(8).toString('hex');
 res.set('X-IDPROM-Request-ID',requestId);
 req.once('aborted',()=>console.warn('AI upload interrupted',JSON.stringify({requestId,elapsedMs:Date.now()-started,expectedBytes:Number(req.get('content-length')||0)})));
 res.once('finish',()=>{if(res.statusCode>=400)console.info('AI submit response:',JSON.stringify({requestId,status:res.statusCode,elapsedMs:Date.now()-started}));});
 next();
},upload.fields([{name:'image',maxCount:1},{name:'mask',maxCount:1},{name:'originalSource',maxCount:1}]),async(req,res)=>{
 let createdJobId=null,creditUse=null,stage='validate';const started=Date.now();
 const requestId=res.get('X-IDPROM-Request-ID');
 const logStage=(next,extra={})=>{stage=next;console.info('AI submit:',JSON.stringify({requestId,stage,elapsedMs:Date.now()-started,...extra}))};
 try{
  if(usesFemaleExactPrompt(req.body)||req.body.portraitMode==='male'&&req.body.maleLabProcessVersion){
   delete req.body.keepCurrentHair;
   delete req.body.preserveHairJobId;
  }
  await preparePortraitUpload(req,{policy:downloadPolicy,wallet:walletId(req),recoverWork:recoverPortraitWork,isOriginalRequest:requiresOriginalPortraitInput});
  const image=req.files?.image?.[0],mask=req.files?.mask?.[0],originalSource=req.files?.originalSource?.[0];
  if(!image)return res.status(400).json({error:'image_required'});
  logStage('upload_ready',{imageBytes:image.buffer.length,sourceBytes:originalSource?.buffer?.length||0,storedSource:req.is('application/json')!==false});
  try{if(req.body?.studioSkinVersion==='studio-original-ai-v3'&&(req.body.femaleEyeStyle||'natural')!=='natural')throw Error('กรุณารีเฟรชหน้าเว็บเพื่อใช้ขั้นตอนปรับแสงผิวล่าสุด');validateProductionPortrait(image,req.body);validateOriginalPortraitUpload(req.body,image,originalSource);if(mask)throw Error('ขั้นตอนใหม่ไม่ใช้ mask');if(originalSource&&(!originalSource.buffer?.length||!['image/png','image/jpeg','image/webp'].includes(originalSource.mimetype)))throw Error('กรุณาใช้ต้นฉบับ PNG, JPG หรือ WEBP')}catch(e){return res.status(400).json({error:'invalid_portrait',message:e.message})}
  if(req.body?.mode==='hair-inpaint'&&!mask)return res.status(400).json({error:'mask_required'});
  const submissionId=String(req.body?.submissionId||'');
  if(submissionId&&!/^[a-f0-9]{32}$/.test(submissionId))return res.status(400).json({error:'invalid_submission_id'});
  // Check before reserving credits. A repeated upload or reconnected tab
  // receives the existing job, even if its first response disappeared.
  if(submissionId){
   const existing=await getAiJobBySubmission(walletId(req),submissionId);
   if(existing)return res.status(202).set('Cache-Control','private, no-store').json({jobId:existing.id,status:existing.status,downloadWorkId:existing.downloadWorkId||'',trialPreview:existing.trialPreview,recovered:true});
  }
  // New Thai full-outfit jobs must not silently run an obsolete generation route.
  // Recover a submitted job above, even when it used an older contract; reject only NEW jobs, before reserving any entitlement.
  if(req.body.thaiOutfitAiVersion==='th-full-outfit-ai-v1'&&req.body.portraitComposition==='en-outfit-body-v1'&&((req.body.portraitMode==='male'&&!usesMaleLabProcess(req.body))||(req.body.portraitMode==='female'&&!usesFemaleExactPrompt(req.body))))return res.status(400).json({error:'invalid_portrait',message:'กรุณารีเฟรชหน้าเว็บเพื่อใช้ขั้นตอนสร้างภาพล่าสุด'});
  const creditKind=req.body?.creditKind==='hairstyle'?'hairstyle':'ai-finish';
  req.body.downloadWorkId=await recoverPortraitWork(downloadPolicy,walletId(req),req.body);
  await loadCurrentHairReference(req.body,walletId(req),getAiJobResult);
  // Recover an exact owned paid source before the per-work hair gate.
  const anchor=String(req.body.thaiReplacementJobId||'');
  delete req.body.thaiReplacementJobId;
  if(anchor&&!req.body.downloadWorkId&&req.body.interfaceLanguage!=='en'
      &&!isPrivateOwner(req,walletId(req))&&req.get('X-IDPROM-Private-Trial')!=='1'){
   if(!/^job_[a-f0-9]{36}$/.test(anchor))return res.status(400).json({error:'invalid_source_job'});
   if(!req.accountUser||req.accountUser.wallet_id!==walletId(req))return res.status(401).json({error:'auth_required'});
   await downloadPolicy.ready();
   req.body.downloadWorkId=await replaceThaiWorkSource(walletId(req),anchor,image.buffer,originalSource?.buffer,image.mimetype);
   if(!req.body.downloadWorkId)return res.status(403).json({error:'paid_source_replacement_unavailable',message:'ยังยืนยันสิทธิ์เปลี่ยนรูปจากแพ็กเกจนี้ไม่ได้ กรุณาเปิดรูปที่ซื้อแล้วและลองอีกครั้ง'});
  }
  if(!req.body.downloadWorkId&&downloadPolicy.paidWorkForSource)req.body.downloadWorkId=await downloadPolicy.paidWorkForSource(walletId(req),image.buffer,originalSource?.buffer||null);
  logStage('reserve_credit',{kind:creditKind});
  creditUse=await requireCredit(req,res,creditKind);
  if(!creditUse){logStage('rejected',{status:res.statusCode});return}
  logStage('persist_job');
  const downloadWorkId=await downloadPolicy.beginWork(walletId(req),image.buffer,String(req.body?.downloadWorkId||''),req.get('X-IDPROM-Saved-Work')||'',originalSource?.buffer||null,{imageType:image.mimetype,originalType:originalSource?.mimetype||image.mimetype});
  // beginWork verifies the immutable raw-source hash and wallet ownership first.
  // Original-AI jobs then use those proven original bytes, even for an older
  // work whose separate canonical input was previously levelled or encoded.
  // Existing field name is retained for saved-job compatibility; it now describes the shared lab viewport for either gender.
  const pinned=requiresOriginalPortraitInput(req.body)?originalSource:await downloadPolicy.inputForWork(walletId(req),downloadWorkId),fields={...req.body,downloadWorkId,femalePromptCacheKey:usesFemaleExactPrompt(req.body)?femalePromptCacheKeyForOutfit(req.body.neckOutfitReferencePath,req.body.thaiWholeHeadGuideVersion):null,femaleFrameVersion:(usesFemaleExactPrompt(req.body)||usesMaleLabProcess(req.body))?'seedream-lab-preframed-v1':null,delivery_pending:true,delivery_confirmed:false};
  // Only the immutable, owned work input reaches generation. A raw-upload proof
  // does not authorize substituting unrelated pixels beside that proof.
   if(!pinned.buffer.equals(image.buffer)){
    if(fields.studioSkinVersion||fields.maleLabProcessVersion){
     // Ownership and the untouched-source proof have already been checked.
     // Return that exact frozen input so the browser can measure it once more;
     // never apply a mask from a different encoder/orientation to these pixels.
     await refundCredit(creditUse.usageId);creditUse=null;
     return res.status(409).set({'X-IDPROM-Canonical-Input':'1','Content-Type':pinned.mimetype,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}).send(pinned.buffer);
    }
    delete fields.faceIdentityBox;delete fields.englishHairFit;
   }
  const jobImage={...image,buffer:pinned.buffer,mimetype:pinned.mimetype,originalname:'portrait-input'+(pinned.mimetype==='image/jpeg'?'.jpg':pinned.mimetype==='image/webp'?'.webp':'.png')};
  const id=await createAiJob({walletId:walletId(req),usageId:creditUse.usageId,fields,image:jobImage,mask});
  createdJobId=id;await downloadPolicy.attach(walletId(req),downloadWorkId,id);
  res.status(202).json({downloadWorkId,jobId:id,status:'queued',generationRemaining:Number(creditUse.generationRemaining||0),hairRemaining:Number(creditUse.hairRemaining||0),trialPreview:Boolean(creditUse.trialPreview)});
  logStage('queued',{jobId:id});setImmediate(()=>runAiJob(id));
 }catch(e){
  // A racing retry can find the original job inside the wallet-locked DB
  // transaction. Refund ONLY the new unused reservation, not that job.
  if(e.code==='duplicate_ai_submission'&&e.activeJobId){
   if(creditUse)await refundCredit(creditUse.usageId).catch(err=>console.error('AI retry credit refund:',err.code||'error'));
   creditUse=null;
   const existing=await getAiJobBySubmission(walletId(req),String(req.body?.submissionId||'')).catch(()=>null);
   return res.status(202).set('Cache-Control','private, no-store').json({jobId:e.activeJobId,status:existing?.status||'queued',downloadWorkId:existing?.downloadWorkId||'',trialPreview:existing?.trialPreview,recovered:true});
  }
  // Log the failed stage before refund/storage recovery can itself wait.
  console.error('AI submit:',JSON.stringify({requestId,stage,elapsedMs:Date.now()-started,errorCode:String(e.code||'job_create_failed').replace(/[^a-zA-Z0-9_:-]/g,'').slice(0,80)}));
  if(createdJobId)try{await failAiJob(createdJobId,'work_binding_failed')}catch(cleanupError){console.error('AI binding cleanup:',cleanupError.code||'storage_error')}
  if(creditUse)await refundCredit(creditUse.usageId);console.error('Create AI job:',e);
  if(res.headersSent)return;
  if(!createdJobId&&['55P03','57014','40P01','40001'].includes(e.code)){
   return res.status(503).set('Retry-After','2').json({error:'portrait_storage_busy',message:'ระบบกำลังเตรียมรับรูป กรุณารอสักครู่'});
  }
  res.status(e.status||500).json({error:e.code==='active_ai_job'?'active_ai_job':e.code==='original_upload_required'?'original_upload_required':'job_create_failed',message:e.message,...(e.code==='active_ai_job'&&e.activeJobId?{activeJobId:e.activeJobId}:{})});
 }
});
// A new alternate uses the owned source, outfit and hair. Only a fresh
// provider request uses a slot. The worker reuses the reservation on restart.
const activeFemaleAlternateFinishes=new Set();
async function runFemaleAlternateFinish(id){
 if(activeFemaleAlternateFinishes.has(id))return;
 activeFemaleAlternateFinishes.add(id);
 let claimed=null,heartbeat=null,finish=null,finishCredit=null;
 try{
  claimed=await claimFemaleAlternateFinish(id);
  if(!claimed)return;
  const fields=claimed.fields||{},wid=claimed.wallet_id;
  finish=fields.alternateFinish;
  const access=fields.alternateAccountUsageId?{owned:false}:await reserveThaiWorkAi(wid,fields.downloadWorkId,'finish:'+id+':'+finish);
  if(access.owned){if(!access.credit)throw Error(access.error);finishCredit=access.credit}
  else if(fields.interfaceLanguage!=='en'&&await downloadPolicy.basicThaiAiWork(wid,fields.downloadWorkId))throw Error('thai_basic_free_hair_only');
  if(!['natural','makeup'].includes(finish)||fields.femaleFinishSingleVersion!==FEMALE_SINGLE_FINISH_VERSION)throw Error('Invalid alternate finish');
  heartbeat=setInterval(()=>{void touchFemaleAlternateFinish(id).catch(()=>{})},30000);heartbeat.unref?.();
  let result;
  const provider=portraitProviderForUsage(claimed.usage_id);
  if(!provider.key)throw Object.assign(Error('ยังไม่ได้ตั้งค่า '+provider.keyName),{status:503});
  const legacyAiMakeup=!usesFemaleExactPrompt(fields)&&shouldUseNaturalMasterMakeup(fields,finish);
  const audit=createMakeupRequestAudit(provider.requestPortrait,{requirePolicy:legacyAiMakeup});
  if(legacyAiMakeup){
   // Preserve the established makeup appearance: edit the ACTUAL completed
   // Natural output with the old dedicated AI makeup prompt. Do NOT regenerate
   // the face/hair from the original upload or apply local color filters.
   const naturalJob=await getAiJobResult(id,wid);
   if(naturalJob?.status!=='completed'||!naturalJob.result?.length)throw Error('Completed Natural image is unavailable; original result preserved');
   console.info('Alternate finish from completed Natural master',id,NATURAL_MASTER_MAKEUP_VERSION);
   result=await generateMakeupFromCompletedNatural({
    natural:naturalJob.result,fields,key:provider.key,requestPortrait:audit.requestPortrait
   });
  }else{
   // Makeup -> Natural has no Natural master. Keep the existing original-upload
   // generation route; never treat a Makeup image as Natural by stripping color.
   const original=await downloadPolicy.inputForWork(wid,fields.downloadWorkId);
   if(!original?.buffer?.length)throw Error('Original portrait is no longer available; the existing result is preserved');
   await getModnetSession();
   const nextFields={...fields,femaleEyeStyle:finish};
   delete nextFields.femaleFinishPair;
   validateProductionPortrait(original,nextFields);
   const currentHair=await loadCurrentHairReference(nextFields,wid,getAiJobResult);
   result=await processProductionPortrait({
    input:original,fields:nextFields,root:dir,currentHair,
    removeBackground:source=>modnetRemoveBackground(source,{refine:false}),
    key:provider.key,
    requestPortrait:audit.requestPortrait,onStage:async stage=>{console.info('Alternate finish stage',id,stage)}
   });
  }
  if(!await completeFemaleAlternateFinish(id,wid,finish,result,legacyAiMakeup?NATURAL_MASTER_MAKEUP_VERSION:null,finish==='makeup'?audit.snapshot().makeupPolicyVersion:null))throw Error('Alternate finish was superseded');
  if(finishCredit)await commitCredit(finishCredit.usageId);
  if(finish==='makeup')console.info('Makeup generation audit',id,{route:'alternate',...audit.snapshot()});
  console.info('Alternate finish completed',id,finish);
 }catch(error){
  console.error('Alternate finish error',id,error?.code||error?.message);
  if(finishCredit)await refundCredit(finishCredit.usageId).catch(()=>{});
  if(claimed&&finish)await failFemaleAlternateFinish(id,finish).catch(()=>{});
 }finally{clearInterval(heartbeat);activeFemaleAlternateFinishes.delete(id)}
}
app.post('/api/ai-jobs/:id/finish',async(req,res)=>{
 res.set('Cache-Control','private, no-store');
 try{
  const finish=String(req.body?.finish||''),hair=String(req.body?.hairId||'original'),outfit=String(req.body?.templatePath||'');
  if(!['natural','makeup'].includes(finish)||hair.length>160||outfit.length>512)return res.status(400).json({error:'invalid_finish_request'});
  const wid=walletId(req),id=req.params.id;
  if(!wid||!/^job_[a-f0-9]{36}$/.test(id))return res.status(400).json({error:'invalid_finish_request'});
  const [paid,wallet]=await Promise.all([downloadPolicy.allowedJobs(wid,[id]),getWallet(wid)]);
  const work=paid&&await thaiWorkAiAccess(wid,await downloadPolicy.scopeForJob(wid,id));
  const privateTrial=privateGenerationAccess(req,wid);
  const accountCredit=!work?.owned&&!privateTrial&&(wallet?.thaiAutoRemaining>0||wallet?.hasThaiAutoCredits&&!wallet.generationRemaining&&!wallet.hairRemaining&&(paid||!isUnlimitedPreview(req,wid)));
  if((work?.owned||accountCredit)&&req.accountUser?.wallet_id!==wid)return res.status(401).json({error:'auth_required'});
  const free=!accountCredit&&(!paid||await downloadPolicy.photoOnly(wid,id))&&!wallet?.usdPremiumPurchased&&!privateTrial;
  const fingerprint=free?trialDeviceFingerprint(req,res,wid):null;
  const reserve=free?db=>!paid&&isUnlimitedPreview(req,wid)?unlimitedPreviewCredit():reserveTrialPreview(wid,fingerprint,db):null;
  const reserveAccount=accountCredit?db=>reserveThaiAccountCredit(wid,'ai-finish',db):null;
  const result=await queueFemaleAlternateFinish(id,wid,finish,hair,outfit,reserve,reserveAccount,work?.owned&&work.remaining===0);
  if(result.status===202)setImmediate(()=>runFemaleAlternateFinish(req.params.id));
  else if(result.status===200&&finish==='makeup')console.info('Makeup generation audit',req.params.id,{route:'stored-result',providerCalls:0,makeupPolicyVersion:result.makeupPolicyVersion||null});
  return res.status(result.status).json(result.error==='daily_trial_limit'?{...result,message:THAI_DAILY_TRIAL_MESSAGE}:result);
 }catch(error){console.error('Alternate finish request:',error.code||'error');return res.status(503).json({error:'alternate_finish_unavailable'})}
});
app.post('/api/ai-jobs/:id/:action',async(req,res,next)=>{
 if(!['cancel','confirm'].includes(req.params.action))return next();
 if(req.params.action==='confirm'&&req.is('multipart/form-data'))return next();
 try{const result=await settleAiJobDelivery(req.params.id,walletId(req),req.params.action);res.status(result.status).json(result)}
 catch(e){console.error('AI job settlement:',e);res.status(500).json({error:'job_settlement_failed'})}
});
// Studio submits the finished frame and confirms delivery in the same transaction.
app.post('/api/ai-jobs/:id/confirm',upload.single('image'),async(req,res)=>{
 res.set('Cache-Control','private, no-store');
 try{
  const wid=req.accountUser?.wallet_id,id=req.params.id;
  if(!wid)return res.status(401).json({error:'auth_required'});
  const edit=await thaiAutoFiveOutput(wid,id,{pending:true});
  if(!edit||!req.file)return res.status(403).json({error:'automatic_output_required'});
  const image=await sharp(req.file.buffer,{limitInputPixels:33554432}).png().toBuffer();
  const {width,height}=await sharp(image).metadata();
  if(!width||!height||width>8192||height>8192)return res.status(400).json({error:'invalid_image'});
  const preview=await sharp(image).resize({width:180,height:220,fit:'inside',withoutEnlargement:true}).webp({quality:78}).toBuffer();
  await purchasedPhotoStore.ready();
  const result=await settleAiJobDelivery(id,wid,'confirm',db=>purchasedPhotoStore.put({
   walletId:wid,scope:'auto5:'+id,jobIds:[id],packageId:'159',image,preview,width,height,expiresAt:edit.expires_at
  },db));
  res.status(result.status).json(result);
 }catch(error){console.error('Automatic edit delivery:',error.code||'unavailable');res.status(error.status||500).json({error:'job_settlement_failed'})}
});
app.post('/api/ai-jobs/:id/proportions',async(req,res)=>{
 const wid=walletId(req);let claimed=false;
 try{
  const metrics=validateEnglishProportionMetrics(req.body);
  const job=await claimEnglishProportionCorrection(req.params.id,wid);
  if(!job)return res.status(409).json({error:'correction_unavailable'});
  claimed=true;await getModnetSession();
  const provider=portraitProviderForUsage(job.usage_id);
  const result=await correctEnglishProportions({portrait:job.result,fields:job.fields,metrics,root:dir,key:provider.key,requestPortrait:provider.requestPortrait,hasMakeup:Boolean(job.result_makeup),removeBackground:png=>modnetRemoveBackground(png,{refine:false})});
  if(!await finishEnglishProportionCorrection(req.params.id,wid,result))return res.status(409).json({error:'job_no_longer_pending'});
  res.set('Cache-Control','no-store').json({ok:true});
 }catch(error){if(claimed)await failEnglishProportionCorrection(req.params.id,wid).catch(()=>{});console.error('English proportion correction:',req.params.id,error.message);res.status(error.status===400?400:502).json({error:'proportion_correction_failed'})}
});
app.get('/api/ai-jobs/:id',async(req,res)=>{try{const j=await getAiJob(req.params.id,walletId(req));if(!j)return res.status(404).json({error:'job_not_found'});if(j.photoExpired)return res.status(410).json({error:'photo_expired',message:'รูปนี้หมดอายุแล้ว กรุณาเพิ่มรูปและเริ่มใหม่'});res.json(j)}catch(e){res.status(500).json({error:'job_status_failed'})}});
app.get('/api/ai-jobs/:id/result',async(req,res)=>{res.set('Cache-Control','private, no-store').set('Vary','Authorization, X-Wallet-Id');try{
 const wid=walletId(req);
 if(await walletHasAccount(wid)&&req.accountUser?.wallet_id!==wid)return res.status(401).send('กรุณาเข้าสู่ระบบบัญชีที่เป็นเจ้าของรูป');
 await recordAiPhotoUse(req.params.id,wid);
 const j=await getAiJobResult(req.params.id,wid,Boolean(req.query.finish));if(!j)return res.status(404).send('ไม่พบงาน');
 if(j.photoExpired)return res.status(410).send('รูปนี้หมดอายุแล้ว กรุณาเพิ่มรูปและเริ่มใหม่');
 if(j.status==='failed')return res.status(409).send(j.error||'ประมวลผลไม่สำเร็จ');if(j.status!=='completed'||!j.result)return res.status(202).send('กำลังประมวลผล');
 if(req.query.finish&&!['natural','makeup'].includes(req.query.finish))return res.status(400).send('รูปแบบภาพไม่ถูกต้อง');
 let chosen=j.result;
 if(j.femaleFinishSingleVersion===FEMALE_SINGLE_FINISH_VERSION&&req.query.finish){
  if(req.query.finish===j.femaleEyeStyle)chosen=j.result;
  else if(req.query.finish===j.alternateFinish&&j.alternateFinishStatus==='completed'&&j.result_makeup)chosen=j.result_makeup;
  else return res.status(202).send('กำลังประมวลผลแบบที่เลือก');
 }else if(req.query.finish==='makeup'){
  if(!j.result_makeup)return res.status(404).send('งานนี้ยังไม่มีภาพแต่งหน้า');
  chosen=j.result_makeup;
 }
 const unlocked=await accountPolicy(req).allowed(wid,req.params.id,{savedWorkId:req.get('X-IDPROM-Saved-Work')||''});
 const composing=!unlocked&&String(j.usage_id||'').startsWith('ai10_')&&req.query.clean!=='1'&&req.accountUser?.wallet_id===wid&&await thaiAutoFiveOutput(wid,req.params.id,{pending:true,replacementOnly:true});
 const trial=!unlocked&&!(composing&&await exposePaidReplacement(req.params.id,wid));
 if(req.query.clean==='1'&&trial)return res.status(403).set('Cache-Control','no-store').json({error:'photo_not_unlocked',message:'รูปนี้ยังไม่ปลดล็อกดาวน์โหลด'});
 const delivered=trial?await protectedImagePreview(chosen):chosen;
 res.type('png').set('Cache-Control','private, no-store').set('Vary','Authorization, X-Wallet-Id').set('X-IDPROM-Trial',trial?'1':'0').set('X-IDPROM-Protected-Preview',trial?PROTECTED_PREVIEW_VERSION:'').send(delivered);
}catch(e){res.status(500).send('โหลดผลลัพธ์ไม่สำเร็จ')}});
app.post('/api/images/:id/claim',async(req,res)=>{try{
 const user=req.accountUser||await authUser(req);if(!user)return res.status(401).json({error:'auth_required'});
 const source=String(req.body?.sourceWalletId||'');
 if(source===user.wallet_id)return res.json({ok:true});
 if(!source||await walletHasAccount(source))return res.status(403).json({error:'image_account_mismatch',message:'รูปนี้อยู่ในบัญชีอื่น กรุณาเข้าสู่ระบบบัญชีเดิม'});
 await downloadPolicy.claim(source,user.wallet_id,req.params.id);
 if(!await claimTrialImage(req.params.id,source,user.wallet_id)&&!(await getAiJobsAccess([req.params.id],user.wallet_id)).length)return res.status(404).json({error:'trial_image_not_found'});
 res.json({ok:true});
}catch(e){res.status(500).json({error:'image_claim_failed'})}});
app.get('/api/images/:id/rights',async(req,res)=>{res.set('Cache-Control','no-store');try{
 const wid=walletId(req),policy=accountPolicy(req),options={savedWorkId:req.get('X-IDPROM-Saved-Work')||''};
 if(await walletHasAccount(wid)&&req.accountUser?.wallet_id!==wid)return res.status(401).json({error:'auth_required'});
 const unlocked=await policy.allowed(wid,req.params.id,options);
 // Account-wide owner/private access is not a paid grant for this work.
 const paidDownload=await downloadPolicy.allowed(wid,req.params.id,options);
 const work=await downloadPolicy.scopeForJob(wid,req.params.id);
 const [basic,photoOnly]=await Promise.all([downloadPolicy.basicThaiAiWork(wid,work),paidDownload&&downloadPolicy.photoOnly?.(wid,req.params.id)]);
 const photo=req.query.prepareCheckout==='1'?await getAiJobPhotoAvailability(req.params.id,wid,{recordUse:true}):null;
 res.json({unlocked,fullEdit:unlocked&&!photoOnly,premiumHair:await policy.premiumHair(wid,req.params.id),paidDownload,...(photoOnly?{photoOnly:true}:{}),basicFreeHairOnly:Boolean(basic),basicAiOutfitTemplates:basic?.templates||[],...(req.query.prepareCheckout==='1'?{photoAvailable:photo?.status==='completed'&&photo.hasResult&&!photo.photoExpired}:{})});
}catch(e){res.status(e.status||503).json({error:'output_rights_unavailable'})}});
app.post('/api/images/:id/suits',async(req,res)=>{res.set('Cache-Control','no-store');try{
 const templates=Array.isArray(req.body?.templates)?req.body.templates:[];if(templates.length>2)return res.status(400).json({message:'ข้อมูลชุดไม่ถูกต้อง'});
 const wid=walletId(req),policy=accountPolicy(req);
 if(await walletHasAccount(wid)&&req.accountUser?.wallet_id!==wid)return res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบบัญชีที่เป็นเจ้าของรูป'});

 res.json(await policy.suits(wid,req.params.id,templates,req.get('X-IDPROM-Saved-Work')||'',req.body?.currentTemplate||''));
}catch(e){res.status(e.status||503).json({message:e.message||'ตรวจสอบชุดไม่สำเร็จ กรุณาลองใหม่'})}});
app.post('/api/images/:id/unlock',async(req,res)=>{res.set('Cache-Control','no-store');try{
 if(!req.accountUser)return res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบเพื่อใช้สิทธิ์ดาวน์โหลด'});
 const policy=accountPolicy(req),out=await policy.redeem(req.accountUser.wallet_id,req.params.id,{premium:req.body?.premium===true});
 res.status(out.ok?200:402).json({...out,...await getWallet(req.accountUser.wallet_id),...await policy.summary(req.accountUser.wallet_id)});
}catch(e){res.status(e.status||503).json({error:'unlock_failed',message:'ยังปลดล็อกไม่ได้ กรุณาลองใหม่ ไม่ต้องจ่ายซ้ำ'})}});

const resumeQueuedAiJobs=async()=>{try{for(const id of await queuedAiJobs())setImmediate(()=>runAiJob(id));for(const id of await queuedFemaleAlternateFinishes())setImmediate(()=>runFemaleAlternateFinish(id))}catch(e){console.error('Resume AI jobs:',e)}};
setTimeout(()=>{void getModnetSession().then(()=>console.info('MODNet ready')).catch(e=>console.error('MODNet warmup:',e.message))},2000).unref();
setTimeout(resumeQueuedAiJobs,1500);
setInterval(resumeQueuedAiJobs,60000);


async function savedWorkRights(wid,project,workId='',policy=downloadPolicy){
 const ids=validateProject(project);
 if(await policy.legacyAllows(wid,workId,ids))return true;
 return policy.allowedJobs(wid,ids);
}

registerSavedWorkApi(app,{savedWorkRights,downloadPolicy,policyForRequest:accountPolicy});
const purchasedPhotoPool=new pg.Pool({max:2,connectionTimeoutMillis:5000,statement_timeout:15000,connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==='disable'||/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL||'')?false:{rejectUnauthorized:false}});
purchasedPhotoPool.on('error',()=>console.warn('Purchased photo storage unavailable'));
const purchasedPhotoStore=createPurchasedPhotoStore(purchasedPhotoPool,{prepareTopUpRecovery:()=>Promise.all([prepareAiJobStorage(),promptpayIntentStore.ready()])});
registerPurchasedPhotoApi(app,{store:purchasedPhotoStore,policy:downloadPolicy,getJobContext:getAiJobEditContext,automaticOutput:thaiAutoFiveOutput,replacementGrant:thaiWorkReplacementGrant});
const purgePurchasedPhotos=()=>purchasedPhotoStore.purge().catch(()=>console.warn('Purchased photo cleanup will retry'));
setTimeout(purgePurchasedPhotos,10000).unref();
setInterval(purgePurchasedPhotos,60*60*1000).unref();
startPortraitRetention(createPortraitRetention(purchasedPhotoPool,{
 prepare:()=>Promise.all([prepareAiJobStorage(),downloadPolicy.ready(),promptpayIntentStore.ready(),purchasedPhotoStore.ready()])
}));


// V31: return a useful response for multipart failures instead of a generic Railway upstream error.
app.use((err,req,res,next)=>{
  if(err instanceof multer.MulterError){
    console.error("Upload error:",err.code,err.message);
    return res.status(413).send("อัปโหลดภาพไม่สำเร็จ: "+err.message);
  }
  if(err){
    console.error("Request error:",err);
    if(!res.headersSent) return res.status(400).send("รับข้อมูลภาพไม่สำเร็จ: "+(err.message||"request error"));
  }
  next(err);
});

let packageCodesReady=false,thaiWorkAiReady=false;
async function prepareThaiCreditStorage(){
 try{
  await prepareThaiWorkAi();thaiWorkAiReady=true;
  await packageUnlockCodeStore.ready();packageCodesReady=true;
 }catch(error){
  console.error(thaiWorkAiReady?'Package unlock code schema unavailable':'Thai work AI schema unavailable',error.code||error.message);
  if(['55P03','57014','40P01'].includes(error.code))setTimeout(()=>void prepareThaiCreditStorage(),15000).unref();
 }
}
void prepareThaiCreditStorage();
app.get("/api/health",(req,res)=>res.status(modnetReady?200:503).json({ok:modnetReady,provider:"MODNet-local",configured:true,mattingReady:modnetReady,thaiWorkAiReady,packageCodesReady,additionalPackageCodeCount:packageUnlockCodes.length-PACKAGE_UNLOCK_CODES.length,mattingModelSha256:MODNET_MODEL_SHA256,removeBgCreditRequired:false,databaseService:databaseServiceFor(process.env.DATABASE_URL)}));
// Keep the original Thai photo-information/catalogue page indexable at its own URL.
app.get(['/id-photo','/id-photo/'],async(_req,res)=>{
 try{
  const base=await readFile(path.join(dir,'dist','index.html'),'utf8');
  const html=base
   .replace('<link rel="canonical" href="https://idpromth.com/">','<link rel="canonical" href="https://idpromth.com/id-photo/">')
   .replace('<meta property="og:url" content="https://idpromth.com/">','<meta property="og:url" content="https://idpromth.com/id-photo/">');
  res.set({'Cache-Control':'no-cache','Content-Language':'th'}).type('html').send(html);
 }catch(error){console.error('Thai guide unavailable:',error.message);res.status(503).send('Temporary guide unavailable')}
});

registerThaiServicePages(app,path.join(dir,'dist'));
// Expose the public Android association without serving other dotfiles.
app.get('/.well-known/assetlinks.json',(_req,res)=>{
 res.sendFile(path.join(dir,'dist','.well-known','assetlinks.json'),{dotfiles:'allow'});
});
app.use(serveCompressedVisionAssets(path.join(dir,"dist")));
app.use(express.static(path.join(dir,"dist"),{setHeaders:publicAssetHeaders}));
app.use((req,res)=>res.set("Cache-Control","no-cache").sendFile(path.join(dir,"dist","index.html")));
app.listen(process.env.PORT||3000,()=>{
 console.log("BG Remover ready");
 void runwayCreditState(process.env.RUNWAYML_API_SECRET).then(state=>console.info('Runway account credit status:',state));
 void runwayPortraitQuota(process.env.RUNWAYML_API_SECRET).then(quota=>console.info('Runway portrait usage:',JSON.stringify(quota??'unavailable')));
});
startSavedWorkRetentionCleanup();










