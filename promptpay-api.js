import crypto from 'node:crypto';
import {registerDirectPayment,createEasySlip} from './direct-payment.js';
import {packageFor,checkoutPackage,THAI_CHECKOUT_IDS,THAI_PHOTO_ONLY_PACKAGE,THAI_WORK_AUTO5_PACKAGE,THAI_ACCOUNT_AUTO5_PACKAGE,thaiWorkEditQuantity} from './package-rules.js';
import {verifyPaymentAmount,settleCheckout} from './stripe-payment-validation.js';
import {promptpayIntentStore} from './promptpay-intent-store.js';
const FLOW='idprom_promptpay_v1';
// Protect transfers in flight even after the QR expires. Missing expiry is
// not proof of failure; wait for Stripe to report a terminal state.
const QR_SETTLEMENT_GRACE_MS=10*60*1000;
const qrExpiry=intent=>{const value=intent?.next_action?.promptpay_display_qr_code?.expires_at;return Number.isSafeInteger(value)&&value>0?value*1000:null};
// A Charge or provider error is evidence that an actual payment attempt exists.
 // Do not cancel it on a browser poll or worker tick; keep its receipt available
 // for Stripe reconciliation and support. A zero received amount alone is not
 // proof that a customer's bank did not debit their account.
 const needsPaymentReview=intent=>intent?.status==='requires_payment_method'&&Boolean(intent.latest_charge||intent.last_payment_error);
 const safelyCancelable=intent=>{if(intent?.amount_received!==0||intent.latest_charge||intent.last_payment_error)return false;if(intent?.status==='requires_payment_method')return true;const expiry=qrExpiry(intent);return intent?.status==='requires_action'&&expiry!==null&&Date.now()>=expiry+QR_SETTLEMENT_GRACE_MS};
// Both basic prices remain recognizable for pending historical payments.
const CURRENT=new Set(THAI_CHECKOUT_IDS);
// Old unbound premium reservations used this description with their Stripe key.
const LEGACY_PREMIUM_DESCRIPTION='IDพร้อม — ดาวน์โหลดงานนี้ พร้อมปลดล็อกทรงผมหญิงทั้งหมด';
const publicPackageId=id=>[THAI_WORK_AUTO5_PACKAGE,THAI_ACCOUNT_AUTO5_PACKAGE,'download_159_hair_v1','download_159_ai10_v2','download_159_work_ai10_v3'].includes(id)?'159':[THAI_PHOTO_ONLY_PACKAGE,'download_99_v1'].includes(id)?'99':id==='download_89_v1'?'89':'119';
const keyFor=value=>crypto.createHash('sha256').update(value).digest('hex');
const warnReconciliation=error=>console.warn('IDPROM payment reconciliation pending',String(error?.code||'storage_unavailable').replace(/[^A-Za-z0-9_:-]/g,'').slice(0,40));
async function afterGrant(out,run){
 try{if(await run()!==false)return out}catch(error){warnReconciliation(error)}
 return {...out,reconciliationPending:true};
}
export async function reconcileDuplicatePayment(out,{receiptId,paymentIntentId,amount,stripePost,stripeGet,recordDownloadRefund}={}){
 if(!out?.overlap||!['pending','failed','manual_review'].includes(out.refundStatus)||!/^pi_[A-Za-z0-9]+$/.test(paymentIntentId||'')||!stripePost||!recordDownloadRefund)return out;
 try{
  const refund=out.refundId&&stripeGet?await stripeGet('refunds/'+out.refundId):await stripePost('refunds',{payment_intent:paymentIntentId,amount,reason:'duplicate','metadata[idprom_overlap_receipt]':receiptId},keyFor('idprom-duplicate-refund-v1:'+receiptId));
  if(!/^re_[A-Za-z0-9]+$/.test(refund?.id||'')||!['pending','succeeded','failed','canceled','requires_action'].includes(refund.status)||refund.payment_intent!==paymentIntentId||refund.amount!==amount||refund.currency!=='thb')throw Error('invalid_refund_response');
  const status=refund.status==='requires_action'?'pending':refund.status;
  await recordDownloadRefund(receiptId,status,refund.id,status==='failed'?'provider_refund_failed':status==='canceled'?'provider_refund_canceled':'');
  return {...out,refundStatus:status,refundId:refund.id};
 }catch(error){try{await recordDownloadRefund(receiptId,'failed','',error.code||'refund_unavailable')}catch(storageError){warnReconciliation(storageError)}return {...out,refundStatus:'failed'}}
}
export async function settlePromptpay(intent,creditPaid,options={}){
 if(intent?.status!=='succeeded'||intent.metadata?.flow!==FLOW)throw Error('payment_not_paid');
 const {wallet_id:walletId,package_id:packageId,job_id:jobId=''}=intent.metadata;
 if(!walletId||!/^pi_[A-Za-z0-9]+$/.test(intent.id||'')||(!CURRENT.has(packageId)&&!['79_v2','89_image_v3','159_v4','159_v5','89_v4','159_v6'].includes(packageId)))throw Error('invalid_payment_metadata');
 const offer=packageFor(packageId);
 verifyPaymentAmount(intent,offer);if(offer.requiresImage&&!jobId)throw Error('image_required');
 const out=await creditPaid(walletId,intent.id,packageId,jobId);
 const reconciled=await reconcileDuplicatePayment(out,{...options,receiptId:intent.id,paymentIntentId:intent.id,amount:intent.amount});
 if(CURRENT.has(packageId)&&options.onSettlement)return afterGrant(reconciled,()=>options.onSettlement(intent,reconciled));
 return reconciled;
}
function stripePromptpayInstructions(value){
 try{
  const url=new URL(value);
  if(url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&(url.hostname==='stripe.com'||url.hostname.endsWith('.stripe.com')))return url.href;
 }catch{}
 return null;
}
function details(intent){
 const qr=intent.status==='requires_action'?intent.next_action?.promptpay_display_qr_code:null;
 const expiry=qrExpiry(intent),review=needsPaymentReview(intent),waiting=review||intent.status==='processing'||intent.status==='requires_action'&&((expiry!==null&&Date.now()>=expiry)||!qr?.image_url_png);
 const hostedQr=qr&&!waiting?stripePromptpayInstructions(qr.hosted_instructions_url):null;
 return {paymentIntentId:intent.id,status:intent.status,amount:intent.amount/100,qrImage:waiting?null:qr?.image_url_png||null,
  ...(hostedQr?{hostedQr}:{}),expiresAt:waiting?null:qr?.expires_at||null,paymentProcessing:waiting,paymentNeedsReview:review,
  jobId:intent.metadata?.job_id||'',packageId:publicPackageId(intent.metadata?.package_id),packageKey:intent.metadata?.package_id};
}
export function registerPromptpayApi(app,{validateWorkAiPurchase=async()=>true,hasWorkAiPurchase=async()=>false,stripePost,stripeGet,ensureWallet,getAiJobPhotoAvailability,creditPaid,isUnlocked=async()=>false,isPremium=async()=>false,scopeForJob=async(w,id)=>'job:'+id,walletRights=async()=>({}),intentStore=promptpayIntentStore,recordDownloadRefund,pendingDownloadRefunds=async()=>[],observeStatus=()=>{},appUrl='',cardOnly=false,cardPublishableKey='',directConfig=null}={}){
 const direct=directConfig?registerDirectPayment(app,{store:intentStore,provider:createEasySlip(directConfig),packageFor,creditPaid,recordDownloadRefund,enabled:directConfig.enabled===true}):null;
 let reconciliationFlight=null;
 const missingPhoto=async(wallet,jobId,offer)=>{
  if(!offer.requiresImage)return null;
  const job=jobId&&await getAiJobPhotoAvailability(jobId,wallet);
  if(job?.photoExpired||job?.status==='completed'&&!job.hasResult)return 'photo_expired';
  if(job?.status!=='completed')return 'image_required';
  return null;
 };
 const rejectPhoto=(res,code)=>code==='photo_expired'
  ?res.status(410).json({error:code,message:'รูปที่เลือกไม่พร้อมส่ง กรุณากลับไปกดดาวน์โหลดรูปเดิมอีกครั้ง หรือสร้างรูปใหม่หากรูปหมดอายุ'})
  :res.status(400).json({error:code,message:'กรุณาเปิดรูปที่สร้างสำเร็จก่อนชำระเงิน'});
 const retryProvider=res=>res.set('Retry-After','2').status(503).json({error:'payment_request_in_progress',message:'ระบบกำลังตรวจสอบรายการเดิม กรุณากดตรวจสอบอีกครั้ง ไม่ต้องชำระซ้ำ'});
 const settlementOptions={stripePost,stripeGet,recordDownloadRefund,onSettlement:intent=>reconcileSiblings(intent.metadata.wallet_id,intent.metadata.job_id,intent.id)};
 const paymentScope=(wid,job,offer)=>offer===THAI_ACCOUNT_AUTO5_PACKAGE&&!job?'account:thai-auto5':scopeForJob(wid,job);
 const covered=async(wid,job,offer)=>offer===THAI_ACCOUNT_AUTO5_PACKAGE?false:offer===THAI_WORK_AUTO5_PACKAGE?hasWorkAiPurchase(wid,await scopeForJob(wid,job)):['download_159_ai10_v2','download_159_work_ai10_v3'].includes(offer)?false:offer==='download_159_hair_v1'?isPremium(wid,job):isUnlocked(wid,job);
 const closeGranted=async(row,id,out)=>!row||out.reconciliationPending?out:afterGrant(out,()=>intentStore.close(row.id,id));
 const owned=async(req)=>{const id=String(req.params.id||'');if(!req.accountUser)throw Error('payment_not_owned');if(!/^pi_[A-Za-z0-9]+$/.test(id))throw Error('invalid_payment_id');const intent=await stripeGet('payment_intents/'+id);if(intent.id!==id||intent.metadata?.wallet_id!==req.accountUser.wallet_id||intent.metadata?.flow!==FLOW)throw Error('payment_not_owned');return intent};
 const cancel=async intent=>{
  // One guard for every caller, not just the public cancellation endpoint.
  if(!safelyCancelable(intent))return intent;
  const fresh=await stripeGet('payment_intents/'+intent.id);
  if(fresh?.id!==intent.id||fresh.metadata?.flow!==FLOW||fresh.metadata?.wallet_id!==intent.metadata?.wallet_id||fresh.metadata?.package_id!==intent.metadata?.package_id)throw Error('payment_reservation_mismatch');
  if(!safelyCancelable(fresh))return fresh;
  try{
   const stopped=await stripePost('payment_intents/'+fresh.id+'/cancel',{},keyFor('idprom-cancel-v1:'+fresh.id));
   if(!['canceled','succeeded','processing'].includes(stopped?.status))throw Error('payment_cancel_unconfirmed');return stopped;
  }catch(error){
   const latest=await stripeGet('payment_intents/'+fresh.id);
   if(latest?.id===fresh.id&&['canceled','succeeded','processing'].includes(latest.status))return latest;
   throw error;
  }
 };
 const checkoutState=async row=>{
  // Stripe may prune an idempotency key after 24 hours. An unbound reservation
  // older than that window must be reconciled, never recreated blindly.
  if(!row.intent_id&&row.created_at&&Date.now()-new Date(row.created_at).getTime()>23*60*60*1000)throw Error('payment_recovery_required');
  if(cardOnly&&!row.intent_id&&row.payload?.['payment_method_types[0]']!=='card')throw Error('payment_recovery_required');
  const session=row.intent_id?await stripeGet('checkout/sessions/'+row.intent_id):await stripePost('checkout/sessions',row.payload,row.idempotency_key);
  if(!/^cs_[A-Za-z0-9_]+$/.test(session?.id||'')||session.metadata?.wallet_id!==row.wallet_id||(session.metadata?.job_id||'')!==row.job_id||session.metadata?.package_id!==row.package_id||session.mode!=='payment'||session.currency!=='thb'||session.amount_total!==packageFor(row.package_id).price*100)throw Error('payment_reservation_mismatch');
  if(session.url){const url=new URL(session.url);if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw Error('invalid_checkout_url')}
  await intentStore.bind(row.id,{id:session.id,status:session.payment_status==='paid'?'succeeded':session.status||'open'});
  return session;
 };
 const settleSession=async(session,expectedWallet)=>{
  const out=await settleCheckout(session,creditPaid,expectedWallet);
  const reconciled=await reconcileDuplicatePayment(out,{...settlementOptions,receiptId:session.id,paymentIntentId:session.payment_intent,amount:session.amount_total});
  if(CURRENT.has(session.metadata?.package_id))return afterGrant(reconciled,()=>reconcileSiblings(session.metadata.wallet_id,session.metadata.job_id,session.id));
  return reconciled;
 };
 const resolve=async(intent,{row=null,requestedJobId='',allowCancel=true}={})=>{
  const wid=intent.metadata?.wallet_id,jobId=intent.metadata?.job_id,offer=intent.metadata?.package_id;
  const scope=CURRENT.has(offer)?await paymentScope(wid,jobId,offer):null;
  if(intent.status==='succeeded'){
   const out=await closeGranted(row,intent.id,await settlePromptpay(intent,creditPaid,settlementOptions));
   return {...details(intent),ok:true,...out,workId:scope,...(requestedJobId?{requestedJobId}:{})};
  }
  if(CURRENT.has(offer)&&await covered(wid,jobId,offer)){
   const stopped=allowCancel?await cancel(intent):intent;if(row)await intentStore.bind(row.id,stopped);
   if(stopped.status==='succeeded')return resolve(stopped,{row,requestedJobId});
   if(row&&stopped.status==='canceled')await intentStore.close(row.id,intent.id);
   return {...details(stopped),...await walletRights(wid),ok:true,status:'work_unlocked',paidElsewhere:true,unlocked:true,premiumHair:await isPremium(wid,jobId),qrImage:null,hostedQr:null,workId:scope,paymentProcessing:!['canceled','succeeded'].includes(stopped.status),...(requestedJobId?{requestedJobId}:{})};
  }
  const expired=intent.next_action?.promptpay_display_qr_code?.expires_at;
  if(allowCancel&&((expired&&expired*1000<=Date.now())||intent.status==='requires_payment_method'))intent=await cancel(intent);
  if(row){await intentStore.bind(row.id,intent);if(intent.status==='canceled')await intentStore.close(row.id,intent.id)}
  if(intent.status==='succeeded')return resolve(intent,{row,requestedJobId});
  return {...details(intent),...(cardOnly&&intent.status!=='canceled'?{qrImage:null,hostedQr:null,expiresAt:null,paymentProcessing:true,paymentNeedsReview:true}:{}),...(row?.watch_pending?{qrImage:null,hostedQr:null,expiresAt:null,paymentProcessing:!['canceled','succeeded'].includes(intent.status)}:{}),ok:false,workId:scope,...(requestedJobId?{requestedJobId}:{})};
 };
 const getIntent=async row=>{
  if(row.intent_id)return stripeGet('payment_intents/'+row.intent_id);
  if(cardOnly)throw Error('payment_recovery_required');
  if(row.created_at&&Date.now()-new Date(row.created_at).getTime()>23*60*60*1000)throw Error('payment_recovery_required');
  const offer=packageFor(row.package_id);
  // Labels can change after a creation response is lost. Reuse the reserved
  // description, including the exact legacy value for older null-payload rows.
  const description=typeof row.payload?.description==='string'?row.payload.description:row.package_id==='download_159_hair_v1'?LEGACY_PREMIUM_DESCRIPTION:`IDพร้อม — ${offer.name}`;
  const intent=await stripePost('payment_intents',{amount:offer.price*100,currency:'thb','payment_method_types[0]':'promptpay','payment_method_data[type]':'promptpay','payment_method_data[billing_details][email]':row.email,confirm:'true',description,'metadata[flow]':FLOW,'metadata[wallet_id]':row.wallet_id,'metadata[package_id]':row.package_id,...(row.job_id?{'metadata[job_id]':row.job_id}:{})},row.idempotency_key);
  if(!/^pi_[A-Za-z0-9]+$/.test(intent?.id||'')||intent.metadata?.flow!==FLOW||intent.metadata?.wallet_id!==row.wallet_id||intent.metadata?.package_id!==row.package_id||(intent.metadata?.job_id||'')!==row.job_id||intent.amount!==offer.price*100||intent.currency!=='thb')throw Error('payment_reservation_mismatch');
  await intentStore.bind(row.id,intent);return intent;
 };
 const locate=async intent=>{
  let row=await intentStore.findByIntent(intent.id);
  if(!row&&CURRENT.has(intent.metadata?.package_id)){
   const scope=await paymentScope(intent.metadata.wallet_id,intent.metadata.job_id,intent.metadata.package_id),adopted=await intentStore.adopt({walletId:intent.metadata.wallet_id,scope,intent});
   if(adopted.intent_id===intent.id)row=adopted;
   else if(!['succeeded','canceled'].includes(intent.status)){
    // An old QR can already be paid. Track it without canceling either QR.
    if(intentStore.watchPending)row=await intentStore.watchPending({walletId:intent.metadata.wallet_id,scope,intent});
    return {intent,row,conflict:true};
   }
  }
  return {intent,row,conflict:row?.watch_pending===true&&!['succeeded','canceled'].includes(intent.status)};
 };
 const reconcileWork=async({wallet_id:wid,work_scope:scope,paid_id:paidId})=>{
  try{
   const row=await intentStore.findActive(wid,scope);
   if(!row||!await covered(wid,row.job_id,row.package_id)){await intentStore.finishReconcile(wid,scope,'',paidId);return}
   if(row.intent_id===paidId){await intentStore.close(row.id,paidId);await intentStore.finishReconcile(wid,scope,'',paidId);return}
   if(row.channel==='direct'){await intentStore.finishReconcile(wid,scope,'',paidId);return}
   if(row.channel==='checkout'){
    const session=await checkoutState(row);
    if(session.payment_status==='paid'){await intentStore.close(row.id,session.id);await settleSession(session)}
    else if(session.status==='open')throw Error('payment_processing');
    else if(session.status==='expired')await intentStore.close(row.id,session.id);
    else throw Error('payment_processing');
   }else{
    const intent=await cancel(await getIntent(row));await intentStore.bind(row.id,intent);
    if(intent.status==='succeeded'){await intentStore.close(row.id,intent.id);await settlePromptpay(intent,creditPaid,settlementOptions)}
    else if(intent.status==='canceled')await intentStore.close(row.id,intent.id);
    else throw Error('payment_processing');
   }
   await intentStore.finishReconcile(wid,scope,'',paidId);
  }catch(error){await intentStore.finishReconcile(wid,scope,error.code||error.message||'reconciliation_failed',paidId);console.warn('IDPROM payment reconciliation pending',String(error.code||'provider_unavailable').slice(0,40));return false}
 };
 const reconcileSiblings=async(wid,jobId,paidId)=>{
  // Grant already committed. A durable work item survives provider failure,
  // stopped browser timers and a process restart without weakening the grant.
  if(!intentStore.queueReconcile)return;
  if(!jobId)return;
  try{const scope=await scopeForJob(wid,jobId);await intentStore.queueReconcile(wid,scope,jobId,paidId);return await reconcileWork({wallet_id:wid,work_scope:scope,paid_id:paidId})}
  catch(error){warnReconciliation(error);return false}
 };
 const reconcileReservation=async row=>{
  try{
   const checkout=row.channel==='checkout';
   if(!CURRENT.has(row.package_id)||!row.intent_id||(!checkout&&row.channel!=='promptpay')||!(checkout?/^cs_[A-Za-z0-9_]+$/:/^pi_[A-Za-z0-9]+$/).test(row.intent_id))throw Error('payment_reservation_mismatch');
   // Poll existing provider objects only; expired QR cleanup uses the safety guard.
   let payment=await stripeGet((checkout?'checkout/sessions/':'payment_intents/')+row.intent_id);
   const amount=checkout?payment?.amount_total:payment?.amount;
   if(payment?.id!==row.intent_id||payment.metadata?.wallet_id!==row.wallet_id||(payment.metadata?.job_id||'')!==row.job_id||payment.metadata?.package_id!==row.package_id||payment.currency!=='thb'||!Number.isSafeInteger(amount)||amount!==packageFor(row.package_id).price*100||(checkout?payment.mode!=='payment':payment.metadata?.flow!==FLOW)||await paymentScope(row.wallet_id,row.job_id,row.package_id)!==row.work_scope)throw Error('payment_reservation_mismatch');
   if(!checkout)observeStatus(payment,'worker');
   if(!checkout&&safelyCancelable(payment))payment=await cancel(payment);
   if(checkout?payment.payment_status==='paid':payment.status==='succeeded'){
    const out=checkout?await settleSession(payment,row.wallet_id):await settlePromptpay(payment,creditPaid,settlementOptions);
    await closeGranted(row,payment.id,out);
   }else{
    await intentStore.bind(row.id,{id:payment.id,status:payment.status});
    if(checkout?payment.status==='expired':payment.status==='canceled')await intentStore.close(row.id,payment.id);
   }
  }catch(error){warnReconciliation(error)}
 };
 app.post('/api/payments/promptpay',async(req,res)=>{try{
  res.set('Cache-Control','no-store');const user=req.accountUser;if(!user)return res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบใหม่'});
  if(cardOnly)return res.status(409).json({error:'promptpay_paused',message:'พักการรับชำระ PromptPay ชั่วคราว กรุณาโหลดหน้าเว็บใหม่เพื่อชำระผ่านบัตรเครดิตหรือเดบิต หากจ่ายแล้วอย่าจ่ายซ้ำ'});
  const offer=checkoutPackage(req.body?.packageId),jobId=String(req.body?.jobId||'');
  if(offer.accountEdits&&jobId)return res.status(400).json({error:'unexpected_photo'});
  const photoError=await missingPhoto(user.wallet_id,jobId,offer);if(photoError)return rejectPhoto(res,photoError);
  const scope=await paymentScope(user.wallet_id,jobId,offer.id);if(thaiWorkEditQuantity(offer.id)&&(scope.startsWith('job:')||!await validateWorkAiPurchase(user.wallet_id,scope)))return res.status(409).json({error:'photo_work_required',message:'กรุณาเปิดรูปหน้าตรงให้พร้อมในสตูดิโอก่อน'});await ensureWallet(user.wallet_id);
  const attempt=String(req.get('X-Checkout-Attempt')||'');if(!/^[A-Za-z0-9_-]{16,80}$/.test(attempt))return res.status(400).json({error:'invalid_attempt'});
  const exactPhoto=offer.photoOnly||req.body?.exactPhoto===true;
  const photoMatches=row=>!exactPhoto||row.job_id===jobId;
  const photoMismatch=()=>res.status(409).json({error:'checkout_photo_mismatch',message:'มีรายการชำระเงินค้างอยู่สำหรับรูปอื่นในงานนี้ กรุณาตรวจสอบหรือยกเลิกรายการเดิมก่อน'});
  const pending=String(req.body?.pendingPaymentIntentId||'');
  if(pending){
   if(!/^pi_[A-Za-z0-9]+$/.test(pending))throw Error('invalid_payment_id');
   const old=await stripeGet('payment_intents/'+pending);
   if(old.id!==pending||old.metadata?.flow!==FLOW||old.metadata?.wallet_id!==user.wallet_id||!CURRENT.has(old.metadata?.package_id))throw Error('payment_not_owned');
   if(offer.accountEdits&&old.metadata.package_id===offer.id&&old.status==='succeeded'){
    const row=await intentStore.findByIntent(old.id);
    return res.json(await resolve(old,{row}));
   }
   // A prior QR for a different work remains untouched. Recover the active
   // payment for this work from the server-side coordinator below.
   let oldScope;try{oldScope=await paymentScope(user.wallet_id,old.metadata.job_id,old.metadata.package_id)}catch(error){if(error.status!==404)throw error}
   if(oldScope===scope){
   if(!photoMatches({job_id:old.metadata.job_id}))return photoMismatch();
   const adopted=await intentStore.adopt({walletId:user.wallet_id,scope,intent:old});
   if(adopted.intent_id===old.id){const out=await resolve(old,{row:adopted,requestedJobId:jobId});if((out.ok&&await covered(user.wallet_id,jobId,offer.id))||old.status==='processing'||(!out.ok&&out.status!=='canceled'))return res.json(out)}
   else if(old.status==='succeeded')await resolve(old,{requestedJobId:jobId});
   else if(old.status!=='canceled'){
    const found=await locate(old),out=await resolve(found.intent,{row:found.row,requestedJobId:jobId});
    if(out.ok&&await covered(user.wallet_id,jobId,offer.id))return res.json(out);
    if(!out.ok&&out.status!=='canceled')return res.json({...out,qrImage:null,hostedQr:null,expiresAt:null,paymentProcessing:true});
   }   }
  }
  if(await covered(user.wallet_id,jobId,offer.id))return res.status(409).json({error:'already_unlocked',message:'งานนี้ปลดล็อกแล้ว กรุณาดาวน์โหลดโดยไม่ต้องชำระซ้ำ'});
  let row=await intentStore.reserve({walletId:user.wallet_id,scope,packageId:offer.id,jobId,email:user.email,attempt,payload:{description:`IDพร้อม — ${offer.name}`}});
  if(!photoMatches(row))return photoMismatch();
  if(row.channel==='checkout'){
   const session=await checkoutState(row);
   if(session.payment_status==='paid'){await closeGranted(row,session.id,await settleSession(session));if(await covered(user.wallet_id,jobId,offer.id))return res.status(409).json({error:'already_unlocked',message:'งานนี้ปลดล็อกแล้ว กรุณาดาวน์โหลดโดยไม่ต้องชำระซ้ำ'});row=await intentStore.reserve({walletId:user.wallet_id,scope,packageId:offer.id,jobId,email:user.email,attempt,payload:{description:`IDพร้อม — ${offer.name}`}})}
   else if(session.status==='expired'){await intentStore.close(row.id,session.id);row=await intentStore.reserve({walletId:user.wallet_id,scope,packageId:offer.id,jobId,email:user.email,attempt,payload:{description:`IDพร้อม — ${offer.name}`}})}
   else return res.status(409).json({error:'payment_pending_checkout',checkoutUrl:session.url,message:'มีรายการชำระเงินเดิมของงานนี้ กรุณาดำเนินการรายการเดิม ไม่ต้องจ่ายซ้ำ'});
   if(!photoMatches(row))return photoMismatch();
   if(row.channel==='checkout')return res.status(409).json({error:'payment_finished',message:'ตรวจสอบรายการเดิมแล้ว กรุณาเริ่มรายการใหม่อีกครั้ง'});
  }
  let intent=await getIntent(row),out=await resolve(intent,{row,requestedJobId:jobId});
  if((out.status==='canceled'&&row.attempt_key!==attempt)||(out.ok&&row.package_id!==offer.id&&!await covered(user.wallet_id,jobId,offer.id))){
   row=await intentStore.reserve({walletId:user.wallet_id,scope,packageId:offer.id,jobId,email:user.email,attempt,payload:{description:`IDพร้อม — ${offer.name}`}});
   if(!photoMatches(row))return photoMismatch();
   intent=await getIntent(row);out=await resolve(intent,{row,requestedJobId:jobId});
  }
  if(!out.ok&&!out.qrImage&&!out.paymentProcessing&&!['processing','canceled'].includes(out.status))throw Error('qr_unavailable');
  res.json(out);
 }catch(e){console.error('IDPROM checkout: QR create',e);if(e.code==='idempotency_key_in_use')return retryProvider(res);if(e.status===410)return rejectPhoto(res,'photo_expired');if(e.message==='payment_recovery_required')return res.status(409).json({error:'payment_recovery_required',message:'ยังยืนยันรายการเดิมไม่ได้ กรุณาติดต่อเจ้าหน้าที่เพื่อตรวจสอบรายการ ไม่ต้องชำระเงินซ้ำ'});res.status(e.message==='payment_not_owned'?403:400).json({error:'promptpay_create_failed',message:'สร้าง QR ไม่สำเร็จ กรุณาลองอีกครั้ง'})}});
 app.get('/api/payments/promptpay/recovery',async(req,res)=>{
  res.set('Cache-Control','no-store');
  const wallet=req.accountUser?.wallet_id;
  if(!wallet)return res.status(401).json({error:'auth_required'});
  try{
   const row=await intentStore.latestPhotoReceipt(wallet);
   res.json({payment:row?{walletId:wallet,paymentIntentId:row.intent_id,jobId:row.job_id,packageKey:row.package_id,packageId:publicPackageId(row.package_id),status:row.state,qrImage:null}:null});
  }catch(error){warnReconciliation(error);res.status(503).json({error:'payment_recovery_unavailable'})}
 });
 app.get('/api/payments/promptpay/:id',async(req,res)=>{if(direct&&/^es_[a-f0-9]{36}$/.test(req.params.id))return direct.status(req,res,req.params.id);try{
  res.set('Cache-Control','no-store');const found=await locate(await owned(req));
  observeStatus(found.intent,'status');
  const out=await resolve(found.intent,{row:found.row,allowCancel:req.query?.observe!=='1'});
  if(found.conflict&&!out.ok&&out.status!=='canceled')return res.json({...out,qrImage:null,hostedQr:null,expiresAt:null,paymentProcessing:true});
  if(req.query?.observe==='1'&&out.hostedQr)return res.json({...out,hostedQr:null});
  res.json(out);
 }catch(e){console.error('IDPROM checkout: QR status',e);if(e.code==='idempotency_key_in_use')return retryProvider(res);res.status(e.message==='payment_not_owned'?403:400).json({error:e.message,message:'ตรวจสอบการชำระเงินไม่สำเร็จ กรุณาลองอีกครั้ง'})}});
 app.post('/api/payments/promptpay/:id/cancel',async(req,res)=>{try{
  const intent=await owned(req),row=await intentStore.findByIntent(intent.id);
  if(intent.status==='succeeded'||(CURRENT.has(intent.metadata?.package_id)&&await covered(req.accountUser.wallet_id,intent.metadata.job_id,intent.metadata.package_id)))return res.json(await resolve(intent,{row}));
  if(needsPaymentReview(intent))return res.status(409).json({error:'payment_needs_review',message:'Stripe ยังไม่ยืนยันยอดรายการเดิม หากเงินถูกหัก กรุณาส่งสลิปให้ทีมงานตรวจสอบ ไม่ต้องชำระซ้ำ'});
  if(intent.status==='processing')return res.status(409).json({error:'payment_processing',message:'กำลังยืนยันยอด กรุณารอและตรวจสอบอีกครั้ง ไม่ต้องจ่ายซ้ำ'});
  if(!['canceled','succeeded'].includes(intent.status)&&!safelyCancelable(intent))return res.status(409).json({error:'payment_qr_active',message:'QR เดิมยังไม่หมดอายุ หากจ่ายแล้วให้ตรวจสอบรายการเดิม ไม่ต้องชำระเงินซ้ำ'});
  const canceled=await cancel(intent);if(row){await intentStore.bind(row.id,canceled);if(canceled.status==='canceled')await intentStore.close(row.id,intent.id)}
  if(canceled.status==='succeeded')return res.json(await resolve(canceled,{row}));if(canceled.status!=='canceled')return res.status(409).json({error:'payment_processing',message:'ยังยืนยันรายการเดิมไม่ได้ ไม่ต้องชำระเงินซ้ำ'});res.json({...details(canceled),ok:false});
 }catch(e){console.error('IDPROM checkout: QR cancel',e);res.status(400).json({error:'cancel_failed',message:'ยังปิดรายการเดิมไม่ได้ กรุณาตรวจสอบการชำระเงินอีกครั้ง'})}});
 app.get('/api/payments/promptpay/:id/image',async(req,res)=>{try{
  const found=await locate(await owned(req)),out=await resolve(found.intent,{row:found.row});if(out.ok||out.status==='canceled'||found.conflict||out.paymentProcessing)return res.status(409).json({error:'already_unlocked_or_closed',...out,qrImage:null,hostedQr:null});
  const raw=out.qrImage;if(!raw)return res.sendStatus(404);
  const url=new URL(raw);if(url.protocol!=='https:'||!['stripe.com','stripecdn.com'].some(host=>url.hostname===host||url.hostname.endsWith('.'+host)))throw Error('invalid_qr_host');
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});if(!response.ok||!response.headers.get('content-type')?.startsWith('image/png'))throw Error('qr_download_failed');
  const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>2*1024*1024)throw Error('qr_too_large');
  res.set({'Content-Type':'image/png','Content-Disposition':`attachment; filename="IDPROM-PromptPay-${found.intent.id.slice(3).slice(-8)}.png"`,'Cache-Control':'no-store'}).send(bytes);
 }catch(e){console.error('IDPROM checkout: QR image',e);res.status(400).json({error:'qr_download_failed'})}});
 return {settleSession,confirmDirect:(req,res,id)=>direct?direct.confirm(req,res,id):res.status(404).json({error:'direct_payment_unavailable'}),observeIntent(intent){observeStatus(intent,'webhook')},async settleIntent(intent){
  observeStatus(intent,'webhook');
  return settlePromptpay(intent,creditPaid,settlementOptions);
 },retryReconciliations(){
  if(reconciliationFlight)return reconciliationFlight;
  reconciliationFlight=(async()=>{
  if(direct)await direct.retry().catch(()=>warnReconciliation(Error('direct_reconciliation_pending')));
  if(intentStore.pendingSettlements){
   const rows=await intentStore.pendingSettlements();
   // Provider reads for independent reservations can run together. Keep
   // writes for the same wallet in order and bound Stripe request concurrency.
   const wallets=new Map();
   for(const row of rows){const group=wallets.get(row.wallet_id)||[];group.push(row);wallets.set(row.wallet_id,group)}
   const groups=[...wallets.values()];
   for(let offset=0;offset<groups.length;offset+=4)await Promise.all(groups.slice(offset,offset+4).map(async group=>{for(const row of group)await reconcileReservation(row)}));
  }
  if(intentStore.pendingReconciliations)for(const item of await intentStore.pendingReconciliations())await reconcileWork(item);
  for(const receipt of await pendingDownloadRefunds())try{
   if(receipt.session_id.startsWith('es_'))continue; // bank transfer overlaps require manual refund, never Stripe
   const checkout=receipt.session_id.startsWith('cs_'),payment=await stripeGet((checkout?'checkout/sessions/':'payment_intents/')+receipt.session_id);
   if(payment.metadata?.wallet_id!==receipt.wallet_id||payment.metadata?.package_id!==receipt.package_id||!CURRENT.has(receipt.package_id)||(receipt.package_id===THAI_PHOTO_ONLY_PACKAGE?'job:'+payment.metadata.job_id:await scopeForJob(receipt.wallet_id,payment.metadata.job_id))!==receipt.work_scope)throw Error('refund_receipt_mismatch');
   const out=checkout?await settleSession(payment):await settlePromptpay(payment,creditPaid,settlementOptions);
   if(out.refundStatus==='manual_review'&&recordDownloadRefund)await recordDownloadRefund(receipt.session_id,'failed','','refund_payment_intent_unavailable');
  }catch(error){if(recordDownloadRefund)await recordDownloadRefund(receipt.session_id,'failed','',error.code||'verification_unavailable');console.warn('IDPROM refund reconciliation pending',String(error.code||'verification_unavailable').slice(0,40))}
  })().finally(()=>{reconciliationFlight=null});return reconciliationFlight;
 },async checkout(req,res){try{
  res.set('Cache-Control','no-store');
  const user=req.accountUser;if(!user)return res.status(401).json({error:'auth_required',message:'กรุณาเข้าสู่ระบบก่อนชำระเงิน'});
  const offer=checkoutPackage(req.body?.packageId),jobId=String(req.body?.jobId||'');if(offer.accountEdits&&(!cardOnly||jobId))return res.status(400).json({error:jobId?'unexpected_photo':'promptpay_required'});
  const photoError=await missingPhoto(user.wallet_id,jobId,offer);if(photoError)return rejectPhoto(res,photoError);
  const scope=await paymentScope(user.wallet_id,jobId,offer.id);if(thaiWorkEditQuantity(offer.id)&&(scope.startsWith('job:')||!await validateWorkAiPurchase(user.wallet_id,scope)))return res.status(409).json({error:'photo_work_required'});
  if(await covered(user.wallet_id,jobId,offer.id))return res.status(409).json({error:'already_unlocked',message:'งานนี้ปลดล็อกแล้ว กรุณาดาวน์โหลดโดยไม่ต้องชำระซ้ำ'});
  await ensureWallet(user.wallet_id);const attempt=String(req.get('X-Checkout-Attempt')||crypto.randomBytes(18).toString('hex'));if(!/^[A-Za-z0-9_-]{16,80}$/.test(attempt))return res.status(400).json({error:'invalid_attempt'});
  const embedded=cardOnly&&req.body?.embedded===true&&/^pk_(?:live|test)_[A-Za-z0-9]+$/.test(cardPublishableKey);
  const base=appUrl||`${req.protocol}://${req.get('host')}`,payload={mode:'payment','line_items[0][price_data][currency]':'thb','line_items[0][price_data][unit_amount]':offer.price*100,'line_items[0][price_data][product_data][name]':`IDพร้อม — ${offer.name}`,'line_items[0][quantity]':1,'payment_method_types[0]':cardOnly?'card':'promptpay',...(embedded?{ui_mode:'embedded',redirect_on_completion:'if_required',return_url:`${base}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,customer_email:user.email,locale:'th'}:{success_url:`${base}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${base}/?payment=cancelled`}),'metadata[wallet_id]':user.wallet_id,'metadata[package_id]':offer.id,'metadata[job_id]':jobId};
  const wantsDirect=req.body?.paymentMethod==='direct'||(direct?.configured()&&req.body?.paymentMethod!=='card');
  const directReady=wantsDirect&&Boolean(await direct?.ready());
  if(wantsDirect&&!directReady)return res.status(503).json({error:'direct_provider_unavailable',message:'ระบบพร้อมเพย์ยังไม่พร้อม กรุณาลองใหม่ หากโอนแล้วไม่ต้องโอนซ้ำ'});
  const channel=directReady?'direct':'checkout';
  const switchDirectId=channel==='direct'&&req.body?.confirmUnpaid===true&&/^es_[a-f0-9]{36}$/.test(req.body?.switchDirectId||'')?req.body.switchDirectId:'';
  const switchLegacyCheckoutId=channel==='direct'&&req.body?.confirmUnpaid===true&&/^pqr_[a-f0-9]{36}$/.test(req.body?.switchLegacyCheckoutId||'')?req.body.switchLegacyCheckoutId:'';
  const row=await intentStore.reserve({walletId:user.wallet_id,scope,packageId:offer.id,jobId,email:user.email,attempt,channel,payload:channel==='direct'?null:payload,switchDirectId,switchLegacyCheckoutId});
  if((offer.photoOnly||req.body?.exactPhoto===true||offer.accountEdits)&&row.job_id!==jobId)return res.status(409).json({error:'checkout_photo_mismatch',message:'มีรายการชำระเงินค้างอยู่สำหรับรูปอื่นในงานนี้ กรุณาตรวจสอบหรือยกเลิกรายการเดิมก่อน'});
  if(row.channel==='direct'){
   if(direct&&channel==='direct'&&row.package_id!==offer.id&&row.job_id===jobId&&row.active&&row.intent_id)return res.status(409).json({error:'direct_package_switch_required',previousOrder:await direct.describe(row),message:'หากยังไม่ได้โอน สามารถเปลี่ยนแพ็กเกจได้ หากโอนแล้วให้แนบสลิปของรายการเดิม'});
   if(!direct||row.package_id!==offer.id||row.job_id!==jobId)return res.status(409).json({error:'payment_package_mismatch',message:'มีรายการโอนเงินเดิมค้างอยู่ กรุณาตรวจสอบรายการเดิมก่อน ไม่ต้องโอนซ้ำ'});
   try{return res.json(await direct.start(row))}catch{return res.status(503).json({error:'direct_provider_unavailable',message:'ยังเปิด QR พร้อมเพย์ไม่ได้ กรุณาตรวจสอบรายการเดิม หากโอนแล้วไม่ต้องโอนซ้ำ'})}
  }
  if(row.channel!=='checkout')return res.status(409).json({error:'payment_pending_promptpay',paymentIntentId:row.intent_id,message:'มีรายการ PromptPay เดิมค้างอยู่ กรุณาตรวจสอบรายการเดิมก่อน ไม่ต้องชำระซ้ำ'});
  if(row.state==='checkout_superseded_unbound')return res.status(409).json({error:'payment_expired',message:'รายการเดิมถูกเก็บไว้แล้ว กรุณาเลือกแพ็กเกจอีกครั้ง'});
  // Never create a Stripe session on a request explicitly choosing direct QR.
  // An unbound old card reservation can only be superseded with confirmation;
  // bound sessions still use the existing read/settle/review checks below.
  if(wantsDirect&&!row.intent_id){
   if(row.active&&!row.watch_pending&&row.state==='creating'&&row.job_id===jobId&&/^pqr_[a-f0-9]{36}$/.test(row.id))return res.status(409).json({error:'direct_legacy_unbound',legacyReservationId:row.id,message:'พบรายการเปิดหน้าชำระเงินเดิมที่ยังไม่สำเร็จ หากยังไม่ได้ชำระ สามารถเริ่มพร้อมเพย์ใหม่ได้'});
   return res.status(409).json({error:'payment_recovery_required',message:'ยังยืนยันรายการเดิมไม่ได้ กรุณาติดต่อทีมงานหากชำระแล้ว ไม่ต้องโอนซ้ำ'});
  }
  const session=await checkoutState(row);
  if(session.payment_status==='paid'){const out=await closeGranted(row,session.id,await settleSession(session));return res.json({ok:true,status:'succeeded',...out,sessionId:session.id,jobId:row.job_id,packageKey:row.package_id})}
  if(session.status==='expired'){await intentStore.close(row.id,session.id);return res.status(409).json({error:'payment_expired',message:'รายการเดิมหมดอายุแล้ว กรุณาเริ่มรายการใหม่'})}
  if(wantsDirect){
   // Only close an open, unpaid card-only session without a PaymentIntent.
   // Never expire a session with a possible payment attempt to switch channels.
   if(session.status==='open'&&session.payment_status==='unpaid'&&!session.payment_intent&&Array.isArray(session.payment_method_types)&&session.payment_method_types.length===1&&session.payment_method_types[0]==='card'){
    try{await stripePost('checkout/sessions/'+session.id+'/expire',{},keyFor('idprom-switch-direct:'+session.id));const expired=await checkoutState(row);if(expired.status==='expired'&&expired.payment_status==='unpaid'&&!expired.payment_intent){await intentStore.close(row.id,session.id);return res.status(409).json({error:'payment_expired',message:'ปิดรายการบัตรเดิมที่ยังไม่ได้ชำระแล้ว กรุณากดเลือกแพ็กเกจอีกครั้งเพื่อเปิด QR พร้อมเพย์'})}}catch{}
   }
   return res.status(409).json({error:'payment_pending_checkout',message:'พบรายการบัตรเดิมที่ยังต้องตรวจสอบยอด กรุณาติดต่อทีมงานหากชำระแล้ว ไม่ต้องชำระซ้ำ'});
  }
  if(cardOnly&&(!Array.isArray(session.payment_method_types)||session.payment_method_types.length!==1||session.payment_method_types[0]!=='card'))return res.status(409).json({error:'payment_pending_checkout',message:'มีรายการชำระเงินเดิมค้างอยู่ กรุณาติดต่อทีมงานเพื่อตรวจสอบก่อน ไม่ต้องจ่ายซ้ำ'});
  if(cardOnly&&row.package_id!==offer.id)return res.status(409).json({error:'payment_package_mismatch',message:'มีรายการชำระเงินแพ็กเกจเดิมค้างอยู่ กรุณาตรวจสอบรายการเดิมก่อน'});
  const summary={sessionId:session.id,packageId:publicPackageId(row.package_id),packageKey:row.package_id,jobId:row.job_id,workId:scope,amount:session.amount_total/100};
  if(session.ui_mode==='embedded'||row.payload?.ui_mode==='embedded'){
   if(!embedded||session.status!=='open'||typeof session.client_secret!=='string'||!session.client_secret.startsWith(session.id+'_secret_')||session.livemode!==(cardPublishableKey.startsWith('pk_live_')))return res.status(409).json({error:'embedded_checkout_unavailable',message:'ยังเปิดรายการชำระเงินเดิมไม่ได้ กรุณาตรวจสอบรายการเดิม ไม่ต้องชำระซ้ำ'});
   return res.json({...summary,embedded:true,clientSecret:session.client_secret,publishableKey:cardPublishableKey});
  }
  if(!session.url)return res.status(409).json({error:'payment_pending_checkout',message:'กำลังตรวจสอบรายการเดิม ไม่ต้องชำระซ้ำ'});
  res.json({...summary,url:session.url});
 }catch(error){console.error('Stripe checkout:',error);if(error.status===410)return rejectPhoto(res,'photo_expired');if(error.message==='payment_recovery_required')return res.status(409).json({error:'payment_recovery_required',message:'ยังยืนยันรายการเดิมไม่ได้ กรุณาติดต่อเจ้าหน้าที่เพื่อตรวจสอบรายการ ไม่ต้องชำระเงินซ้ำ'});res.status(400).json({error:'checkout_failed',message:'สร้างรายการชำระเงินไม่สำเร็จ กรุณาลองอีกครั้ง'})}}};
}
