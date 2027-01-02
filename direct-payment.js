import crypto from 'node:crypto';
import multer from 'multer';

const ROOT='https://api.easyslip.com';
const MAX_SLIP=4*1024*1024;
const ORDER_TTL=24*60*60*1000;
const SLIP_SUBMISSION_TTL=7*ORDER_TTL;
export const directQrExpired=row=>Date.now()-new Date(row.created_at).getTime()>ORDER_TTL;
const failure=(code,status=400)=>Object.assign(Error(code),{code,status});
const digits=s=>String(s||'').replace(/[^0-9]/g,'');
function bankReferenceHash(raw){
 const bank=String(raw?.sender?.bank?.id||'');
 const ref=raw?.transRef;
 if(!/^\d{3}$/.test(bank)||typeof ref!=='string'||!/^[A-Za-z0-9_-]{5,128}$/.test(ref))return null;
 return crypto.createHash('sha256').update(bank+':'+ref).digest('hex');
}
export function directPromptpayId(value){
 const s=String(value||'').trim().replace(/[ -]/g,'');
 if(/^0\d{9}$/.test(s))return {msisdn:s};
 if(/^\d{13}$/.test(s))return {natId:s};
 throw failure('direct_promptpay_config',503);
}
function parseTags(payload){
 if(typeof payload!=='string'||payload.length>512)throw failure('direct_qr_invalid',503);
 const tags=new Map();
 for(let i=0;i<payload.length;){const tag=payload.slice(i,i+2),n=payload.slice(i+2,i+4);if(!/^\d{2}$/.test(tag)||!/^\d{2}$/.test(n)||tags.has(tag)||i+4+Number(n)>payload.length)throw failure('direct_qr_invalid',503);tags.set(tag,payload.slice(i+4,i+4+Number(n)));i+=4+Number(n)}
 return tags;
}
function normalizedProxy(value,phone){
 const text=String(value??'').replace(/[ -]/g,'').toLowerCase();
 return phone?text.replace(/^(?:\+66|0066|66)(?=[0-9x*]{9}$)/,'0'):text;
}
const isPromptPayRegistration=account=>String(account?.bankCode||'').trim().toUpperCase()==='PROMPTPAY';
function matchesMasked(mask,full){
 const value=String(mask||'').replace(/[ -]/g,'').toLowerCase(),number=digits(full);
 if(!/^\d+$/.test(number)||! /^[0-9x*]+$/.test(value)||value.length!==number.length||digits(value).length<4)return false;
 return [...value].every((ch,i)=>ch==='x'||ch==='*'||ch===number[i]);
}
export function validateDirectSlip(body,{amount,createdAt,now=Date.now(),promptpayId,registeredAccount}){
 const d=body?.data,raw=d?.rawSlip,m=d?.matchedAccount,receiver=raw?.receiver;
 // The bank's primary amount is mandatory. Some domestic receipts omit
 // countryCode or the converted/local amount. Absence is not a mismatch.
 const present=v=>v!==undefined&&v!==null&&v!=='';
 const equalAmount=v=>typeof v==='number'&&Number.isFinite(v)&&v===amount;
 if(body?.success!==true||!raw)throw failure('direct_slip_unverified');
 if(!equalAmount(raw.amount?.amount)||present(d.amountInSlip)&&!equalAmount(d.amountInSlip)||present(d.amountInOrder)&&!equalAmount(d.amountInOrder)||d.isAmountMatched===false)throw failure('direct_slip_amount_mismatch');
 // Normalize the Thai ISO alpha and numeric codes; a zero/empty conversion
 // record on a confirmed domestic transfer is not the actual transfer amount.
 const normalizeCode=value=>String(value??'').trim().toUpperCase();
 const country=normalizeCode(raw.countryCode),currency=normalizeCode(raw.amount?.local?.currency);
 const domestic=['TH','THA','764'].includes(country),baht=['THB','764'].includes(currency);
 const local=raw.amount?.local?.amount;
 const noConversion=!present(local)||local===0;
 const noCurrency=!currency||currency==='000'||currency==='0';
 const primaryConfirmed=d.isAmountMatched===true&&equalAmount(d.amountInOrder)&&equalAmount(d.amountInSlip);
 const rejectCurrency=()=>{
  const error=failure('direct_slip_currency_mismatch');
  error.currencyDiagnostic={country:domestic?'TH':country?'other':'absent',currency:baht?'THB':noCurrency?'absent':'other',local:noConversion?'absent_or_zero':equalAmount(local)?'matches':'different',primaryConfirmed};
  throw error;
 };
 if(country&&!domestic||!baht&&!noCurrency||(!baht&&!noConversion)||present(local)&&local!==0&&!equalAmount(local))rejectCurrency();
 const proxy=receiver?.account?.proxy,bank=receiver?.account?.bank,account=bank?.account;
 const pp=directPromptpayId(promptpayId),ppNumber=pp.msisdn||pp.natId;
 const normalizeNumber=v=>String(v??'').replace(/[ -]/g,'').toLowerCase();
 const exact=(candidate,expected)=>/^\d+$/.test(normalizeNumber(candidate))&&normalizeNumber(candidate)===expected;
 const domesticProxy=normalizedProxy(proxy?.account,Boolean(pp.msisdn));
 const proxyTypeOk=proxy?.type===(pp.msisdn?'MSISDN':'NATID');
 const exactProxy=proxyTypeOk&&exact(domesticProxy,ppNumber);
 const compatibleProxy=proxyTypeOk&&matchesMasked(domesticProxy,ppNumber);
 const pinnedNumber=digits(registeredAccount?.bankNumber),pinnedBank=String(registeredAccount?.bankCode||'');
 const rawBank=String(receiver?.bank?.id||'');
 const pinned=Boolean(/^\d{6,15}$/.test(pinnedNumber)&&pinnedBank&&pinnedBank===rawBank);
 const exactBank=pinned&&bank?.type==='BANKAC'&&exact(account,pinnedNumber);
 const compatibleBank=pinned&&bank?.type==='BANKAC'&&matchesMasked(account,pinnedNumber);
 // Never approve from a name, a masked account alone, or a successful
 // API response alone. A provider mismatch can be recovered only when
 // authenticated bank data contains a complete destination identifier.
 const independentlyVerified=exactBank||(pinned&&exactProxy&&(!account||compatibleBank));
 // PromptPay receipts may omit receiver.bank or use a different bank
 // representation. The authenticated matchedAccount identifies the full
 // registered proxy; require BOTH exact configured proxy and matching
 // registered account, plus compatible bank-returned proxy digits.
 const matchedProxy=Boolean(m&&exact(normalizedProxy(m.bankNumber,Boolean(pp.msisdn)),ppNumber));
 const pinnedProxy=Boolean(registeredAccount&&exact(normalizedProxy(registeredAccount.bankNumber,Boolean(pp.msisdn)),ppNumber));
 const matchedRegistration=Boolean(m&&pinnedProxy&&pinnedBank&&String(m.bank?.code||'')===pinnedBank);
 const confirmedPromptPay=matchedProxy&&matchedRegistration&&compatibleProxy; // underlying bank-account digits are not the PromptPay alias
 // A wallet transfer can omit the bank or the proxy type. Only the complete
 // receiver proxy from the authenticated receipt can replace a missing match.
 const exactRegisteredProxy=!m&&pinnedProxy&&isPromptPayRegistration(registeredAccount)
  &&(proxyTypeOk||!present(proxy?.type))&&exact(domesticProxy,ppNumber);
 const diagnostic={providerMatched:Boolean(m),registeredAccountPresent:Boolean(registeredAccount),bankMatches:pinned,bankExact:exactBank,bankMaskedMatches:compatibleBank,proxyTypeKnown:proxyTypeOk,proxyExact:exactProxy,proxyMaskedMatches:compatibleProxy,matchedConfiguredProxy:matchedProxy,registeredConfiguredProxy:pinnedProxy,matchedRegistration,receiverProxyPresent:Boolean(proxy?.account),receiverProxyTypePresent:present(proxy?.type),completeReceiverProxyMatches:exact(domesticProxy,ppNumber)};
 const rejectReceiver=code=>{const error=failure(code);error.receiverDiagnostic=diagnostic;throw error};
 if(proxy?.account&&['MSISDN','NATID'].includes(proxy.type)&&!compatibleProxy&&!exactProxy)rejectReceiver('direct_slip_receiver_mismatch');
 if(!m){
  if(!independentlyVerified&&!exactRegisteredProxy)rejectReceiver('direct_slip_account_unmatched');
 }else if(!confirmedPromptPay){
  const registered=digits(m.bankNumber);
  const sameBank=String(m.bank?.code||'')!==''&&String(m.bank.code)===rawBank;
  if(registeredAccount&&(registered!==pinnedNumber||String(m.bank.code)!==pinnedBank))rejectReceiver('direct_slip_receiver_mismatch');
  if(!registered||!sameBank||!(matchesMasked(account,registered)||registered===ppNumber&&compatibleProxy||independentlyVerified))rejectReceiver('direct_slip_receiver_mismatch');
 }
 // Banks can return 0 for the unused conversion record. When the country
 // and currency fields are both absent, require a matched Thai destination.
 const matchedRegisteredBank=m&&String(m.bank?.code||'')===pinnedBank&&exact(m.bankNumber,pinnedNumber)&&matchesMasked(account,pinnedNumber);
 const verifiedThaiDestination=confirmedPromptPay||exactRegisteredProxy||pinned&&/^\d{3}$/.test(pinnedBank)&&(independentlyVerified||matchedRegisteredBank);
 if(local===0&&(!primaryConfirmed||!(domestic||baht||verifiedThaiDestination)))rejectCurrency();
 const date=Date.parse(raw.date),start=new Date(createdAt).getTime();
 if(!Number.isFinite(start)||!Number.isFinite(date)||date<start-30000||date>now+30000||date>start+ORDER_TTL){
  const error=failure('direct_slip_time_mismatch');
  error.timeDiagnostic=!Number.isFinite(start)||!Number.isFinite(date)?'invalid_date':date<start-30000?'before_order':date>now+30000?'future_transfer':'after_order_window';
  throw error;
 }
 const referenceHash=bankReferenceHash(raw);
 if(!referenceHash)throw failure('direct_slip_reference_invalid');
 return {referenceHash,date:new Date(date).toISOString(),providerDuplicate:d.isDuplicate===true};
}
export function createEasySlip({apiKey,promptpayId,fetchImpl=fetch}={}){
 const valid=()=>{try{return Boolean(apiKey&&directPromptpayId(promptpayId))}catch{return false}};
 let health=null,healthFlight=null;const qrCache=new Map();
 async function request(path,body,headers={}){
  if(!valid())throw failure('direct_promptpay_config',503);
  let response,out;try{response=await fetchImpl(ROOT+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+String(apiKey).trim(),...headers},body,redirect:'error',signal:AbortSignal.timeout(20000)});out=await response.json()}catch{throw failure('direct_provider_unavailable',503)}
  if(!response.ok){const error=failure(response.status===404?'direct_slip_not_found':'direct_provider_unavailable',response.status===404?422:503);error.providerStatus=response.status;throw error}
  return out;
 }
 const api={valid,reason:()=>!valid()?'invalid_configuration':health?.reason||null,
  async ready(){
   if(health&&health.until>Date.now())return health.account;
   if(healthFlight)return healthFlight;
   healthFlight=(async()=>{
    try{
     const [info,accounts]=await Promise.all([request('/v2/info'),request('/v2/bank-accounts?limit=100')]);
     const quota=info?.data?.application?.quota?.remaining,items=Array.isArray(accounts?.data?.items)?accounts.data.items:[];
     const id=directPromptpayId(promptpayId),number=id.msisdn||id.natId;
     const matching=items.filter(x=>normalizedProxy(x.bankNumber,Boolean(id.msisdn))===number);
     const account=matching.length===1?matching[0]:accounts?.data?.total===1?items[0]:null;
     if(info?.success!==true||info.data?.branch?.isActive!==true)throw failure('branch_inactive',503);
     if(!(quota===null||Number.isFinite(quota)&&quota>0))throw failure('quota_unavailable',503);
     if(accounts?.success!==true||!account?.bankCode||!/^\d{6,15}$/.test(digits(account.bankNumber)))throw failure('receiver_account_unavailable',503);
     await Promise.all([api.qr(99),api.qr(159)]);
     health={account,until:Date.now()+120000};return account;
    }catch(error){const code=['branch_inactive','quota_unavailable','receiver_account_unavailable','direct_qr_invalid','direct_promptpay_config','direct_provider_unavailable','direct_slip_not_found'].includes(error.code)?error.code:'provider_error';console.warn('IDPROM EasySlip readiness',JSON.stringify({code,httpStatus:Number(error.providerStatus)||0}));health={account:null,reason:code,until:Date.now()+20000};return null}
   })().finally(()=>{healthFlight=null});return healthFlight;
  },
  async qr(amount){
   const cached=qrCache.get(amount);if(cached&&cached.until>Date.now())return cached.image;
   const id=directPromptpayId(promptpayId);
   const result=await request('/v1/qr/generate',JSON.stringify({type:'PROMPTPAY',...id,amount}),{'Content-Type':'application/json'});
   const d=result?.data,t=parseTags(d?.payload),target=parseTags(t.get('29'));
   if(result.status!==200||d.mime!=='image/png'||typeof d.image!=='string'||d.image.length>512000||!/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(d.image)||t.get('53')!=='764'||t.get('58')!=='TH'||Number(t.get('54'))!==amount||target.get('00')!=='A000000677010111'||(id.msisdn?target.get('01')!=='0066'+id.msisdn.slice(1):target.get('02')!==id.natId))throw failure('direct_qr_invalid',503);
   const image='data:image/png;base64,'+d.image;qrCache.set(amount,{image,until:Date.now()+300000});return image;
  },
  async verify(file,order,amount,{findSettledSlip}={}){
   if(!file?.buffer||file.buffer.length>MAX_SLIP||!['image/jpeg','image/png','image/webp'].includes(file.mimetype))throw failure('direct_slip_image');
   // Send typed values rather than multipart strings. Cached checks can
   // reflect an earlier expected amount/account; re-evaluate them once.
   const body={base64:file.buffer.toString('base64'),matchAccount:true,matchAmount:amount,checkDuplicate:true,remark:order.intent_id};
   const check=()=>request('/v2/verify/bank',JSON.stringify(body),{'Content-Type':'application/json'});
   let out=await check();
   // A bank-confirmed reference can already belong to a paid order even
   // when its amount or date does not match the new order.
   const referenceHash=out?.success===true&&bankReferenceHash(out.data?.rawSlip);
   if(referenceHash&&findSettledSlip){
    const used=await findSettledSlip(referenceHash);
    if(used)return {used};
   }
   let account=health?.account||null;
   // A refresh or a restarted service must not depend on the QR cache
   // to know the receiver. Read the branch's registered account when needed.
   const id=directPromptpayId(promptpayId),number=id.msisdn||id.natId;
   const matchedProxy=normalizedProxy(out?.data?.matchedAccount?.bankNumber,Boolean(id.msisdn))===number;
   const raw=out?.data?.rawSlip;
   const needsThaiDestination=!String(raw?.countryCode??'').trim()&&raw?.amount?.local?.amount===0;
   // Do not let the cached bank-account registration from before a
   // dashboard change reject a newly matched PromptPay registration.
   if(!account&&(needsThaiDestination||!out?.data?.matchedAccount)||matchedProxy&&(!account||normalizedProxy(account.bankNumber,Boolean(id.msisdn))!==number||String(account.bankCode||'')!==String(out.data.matchedAccount.bank?.code||''))){
    try{
     const list=await request('/v2/bank-accounts?limit=100');
     if(list?.success===true){
      const items=Array.isArray(list.data?.items)?list.data.items:[];
      if(matchedProxy){const matches=items.filter(x=>normalizedProxy(x.bankNumber,Boolean(id.msisdn))===number&&String(x.bankCode||'')===String(out.data.matchedAccount.bank?.code||''));account=matches.length===1?matches[0]:null}
      else if(!out?.data?.matchedAccount){
       const aliases=items.filter(item=>isPromptPayRegistration(item)&&normalizedProxy(item.bankNumber,Boolean(id.msisdn))===number);
       if(aliases.length===1)account=aliases[0];
       else if(list.data?.total===1)account=items[0]||null;
      }else if(list.data?.total===1)account=items[0]||null;
     }
    }catch{if(matchedProxy)account=null}
   }
   const verify=()=>validateDirectSlip(out,{amount,createdAt:order.created_at,promptpayId,registeredAccount:account});
   try{return verify()}catch(error){
    if(out?.success===true&&out.data?.isDuplicate===true&&['direct_slip_account_unmatched','direct_slip_amount_mismatch'].includes(error.code)&&out.data.rawSlip?.amount?.amount===amount){
     body.checkDuplicate=false;out=await check();return verify();
    }
    throw error;
   }
  }
 };return api;
}

export function registerDirectPayment(app,{store,provider,packageFor,creditPaid,recordDownloadRefund,enabled}){
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:MAX_SLIP,files:1,fields:0,parts:2}});
 const errors={
  direct_payment_not_owned:'ไม่พบรายการชำระเงินของบัญชีนี้',
  direct_slip_amount_or_account:'ยอดเงินหรือบัญชีรับเงินไม่ตรงกับรายการ กรุณาตรวจสอบสลิปเดิม',
  direct_slip_unverified:'ธนาคารยังไม่ยืนยันธุรกรรม กรุณาตรวจสอบสลิปเดิม ไม่ต้องโอนซ้ำ',
  direct_slip_amount_mismatch:'ยอดเงินในสลิปไม่ตรงกับราคาแพ็กเกจ กรุณาแนบสลิปยอดเดิม',
  direct_slip_currency_mismatch:'ข้อมูลสกุลเงินในสลิปไม่ตรง กรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_account_unmatched:'EasySlip ยังจับคู่บัญชีรับเงินไม่ได้ กรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_receiver_mismatch:'ยังยืนยันบัญชีผู้รับไม่ได้ กรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_time_mismatch:'วันเวลาบนสลิปไม่ตรงกับรายการ กรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_already_used:'สลิปนี้เคยถูกใช้แล้ว กรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_replay_warning:'สลิปนี้ใช้ยืนยันการชำระเงินแล้ว หากแนบสลิปซ้ำระบบจะพักสิทธิ์แนบสลิปของท่านชั่วคราว',
  direct_slip_upload_held:'ระบบพักการแนบสลิปของบัญชีนี้ชั่วคราว หากโอนเงินแล้ว ให้ตรวจสอบสถานะรายการเดิมหรือติดต่อทีมงาน',
  direct_slip_not_found:'ยังไม่พบธุรกรรมจากธนาคาร กรุณาตรวจสอบสลิปเดิมอีกครั้ง ไม่ต้องโอนซ้ำ',
  direct_slip_reference_invalid:'ข้อมูลอ้างอิงในสลิปไม่ครบ กรุณาส่งสลิปเดิมให้ทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_image:'กรุณาแนบสลิป JPG, PNG หรือ WebP ขนาดไม่เกิน 4 MB',
  direct_verify_limited:'ส่งสลิปหลายครั้งติดกัน กรุณารอสักครู่แล้วตรวจสอบยอดเดิม หรือติดต่อทีมงาน ไม่ต้องโอนซ้ำ',
  direct_slip_window_closed:'รายการนี้พ้นช่วงตรวจสลิปออนไลน์แล้ว กรุณาส่งสลิปและเลขรายการให้ทีมงาน ไม่ต้องโอนซ้ำ',
  direct_payment_expired:'รายการนี้หมดเวลาสร้าง QR แล้ว หากจ่ายแล้วให้แนบสลิปเดิม ไม่ต้องโอนซ้ำ',
  direct_payment_unconfirmed:'ยังไม่ได้ยืนยันยอด กรุณาแนบสลิปเดิม ไม่ต้องโอนซ้ำ'
 };
 const sendError=(res,e)=>{const code=errors[e.code]?e.code:'direct_provider_unavailable';return res.status(e.status||503).json({error:code,message:e.publicMessage||errors[code]||'ยังยืนยันรายการไม่ได้ กรุณาลองอีกครั้งหรือติดต่อทีมงาน หากโอนแล้วไม่ต้องโอนซ้ำ',...(e.blockedUntil?{blockedUntil:e.blockedUntil}:{})})};
 const uploadHeld=blockedUntil=>Object.assign(failure('direct_slip_upload_held',429),{blockedUntil});
 const rejectReplay=async(row,used,submissionId,imageHash)=>{
  if(!submissionId)throw failure('direct_slip_already_used',409);
  const result=await store.recordDirectSlipReplay(row.wallet_id,used.reference_hash,submissionId,imageHash);
  if(result.blockedUntil)throw uploadHeld(result.blockedUntil);
  if(result.warn){
   const plan=packageFor(used.package_id);
   const error=failure('direct_slip_replay_warning',409);
   if((plan.accountEdits||plan.workEdits)===5)error.publicMessage='สลีปนี้ใช้รับเครดิต 5 ครั้งแล้ว หากแนบสลีปซ้ำระบบจะบล็อคบัญชีของท่านชั่วคราว';
   throw error;
  }
  throw failure('direct_slip_already_used',409);
 };
 const owned=async(req,id)=>{
  if(!req.accountUser||!/^es_[a-f0-9]{36}$/.test(id))throw failure('direct_payment_not_owned',403);
  const row=await store.findByIntent(id);
  if(!row||row.channel!=='direct'||row.wallet_id!==req.accountUser.wallet_id)throw failure('direct_payment_not_owned',403);
  return row;
 };
 const summary=row=>({sessionId:row.intent_id,directCheckout:true,packageKey:row.package_id,packageId:packageFor(row.package_id).price===99?'99':'159',jobId:row.job_id,amount:packageFor(row.package_id).price});
 const previous=async row=>store.previousDirectOrders?(await store.previousDirectOrders(row)).map(old=>({...summary(old),qrImage:null,expired:true})):[];
 const settle=async(row,claim)=>{
  if(!claim||claim.order_id!==row.id||claim.wallet_id!==row.wallet_id)throw failure('direct_payment_unconfirmed',409);
  const out=await creditPaid(row.wallet_id,row.intent_id,row.package_id,row.job_id,{includeImageEntitlements:!packageFor(row.package_id).accountEdits});
  if(row.active||row.state!=='succeeded')await store.settleDirect(row.id,row.intent_id);
  return {ok:true,status:'succeeded',paymentIntentId:row.intent_id,...summary(row),...out};
 };
 const start=async(row)=>{
  if(row.channel!=='direct')throw failure('direct_payment_not_owned',409);
  const id='es_'+row.id.slice(4);
  if(row.active)row=await store.bind(row.id,{id,status:row.state==='succeeded'?'succeeded':'requires_action'});
  const claim=await store.directClaim(row.id);
  if(claim)return settle(row,claim);
  const blockedUntil=await store.directSlipUploadHold(row.wallet_id);
  if(blockedUntil)return {...summary(row),qrImage:null,expired:true,blockedUntil};
  const previousOrders=await previous(row);
  if(!row.active||directQrExpired(row))return {...summary(row),qrImage:null,expired:true,previousOrders};
  if(!enabled||!provider.valid()||!await provider.ready())return {...summary(row),qrImage:null,expired:true,previousOrders};
  return {...summary(row),qrImage:await provider.qr(packageFor(row.package_id).price),previousOrders};
 };
 app.get('/api/payments/methods',async(req,res)=>{res.set('Cache-Control','no-store');const ready=Boolean(enabled&&provider.valid()&&await provider.ready());res.json({directConfigured:Boolean(enabled),directPromptpay:ready,reason:enabled&&!ready?provider.reason()||'temporarily_unavailable':null,card:false})});
 app.post('/api/payments/direct/:id/verify',async(req,res)=>{
  res.set('Cache-Control','no-store');
  let reference;
  try{
   const row=await owned(req,req.params.id);reference=crypto.createHash('sha256').update(row.intent_id).digest('hex').slice(0,12);
   const submitHeader=req.get('X-Idprom-Slip-Submission')||'';
   const submissionId=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(submitHeader)?submitHeader:null;
   const existing=await store.directClaim(row.id);
   if(existing&&(!submissionId||existing.submission_id===submissionId||row.state!=='succeeded'))return res.json(await settle(row,existing));
   const blockedUntil=await store.directSlipUploadHold(row.wallet_id);
   if(blockedUntil)throw uploadHeld(blockedUntil);
   if(!existing&&!row.active&&row.state!=='direct_switched')throw failure('direct_payment_expired',409);
   if(!existing&&Date.now()-new Date(row.created_at).getTime()>SLIP_SUBMISSION_TTL)throw failure('direct_slip_window_closed',410);
   await new Promise((resolve,reject)=>upload.single('image')(req,res,e=>e?reject(failure('direct_slip_image')):resolve()));
   if(existing&&!req.file)return res.json(await settle(row,existing));
   if(!req.file)throw failure('direct_slip_image');
   const imageHash=crypto.createHash('sha256').update(req.file.buffer).digest('hex');
   const used=await store.settledDirectSlip(row.wallet_id,{imageHash});
   if(used)await rejectReplay(row,used,submissionId,imageHash);
   if(existing)return res.json(await settle(row,existing));
   if(!provider.valid())throw failure('direct_promptpay_config',503);
   await store.limitDirectVerification(row.id,row.wallet_id);
   const verifyStarted=performance.now();
   const evidence=await provider.verify(req.file,row,packageFor(row.package_id).price,{
    findSettledSlip:referenceHash=>store.settledDirectSlip(row.wallet_id,{referenceHash})
   });
   if(evidence.used)await rejectReplay(row,evidence.used,submissionId,imageHash);
   const verifiedAt=performance.now();
   const claim=await store.claimDirect(row,{...evidence,imageHash,submissionId});
   const result=await settle(row,claim);
   console.info('IDPROM EasySlip verification',JSON.stringify({reference,code:'confirmed',packageId:row.package_id,providerMs:Math.round(verifiedAt-verifyStarted),settlementMs:Math.round(performance.now()-verifiedAt)}));
   return res.json(result);
  }catch(e){console.warn('IDPROM EasySlip verification',JSON.stringify({reference,code:Object.hasOwn(errors,e.code)?e.code:'direct_provider_unavailable',httpStatus:Number(e.status)||503,...(e.currencyDiagnostic?{currencyDiagnostic:e.currencyDiagnostic}:{}),...(e.receiverDiagnostic?{receiverDiagnostic:e.receiverDiagnostic}:{}),...(e.timeDiagnostic?{timeDiagnostic:e.timeDiagnostic}:{})}));return sendError(res,e)}
 });
 return {start,describe:async row=>({...summary(row),qrImage:null,expired:true,previousOrders:await previous(row)}),configured:()=>Boolean(enabled),enabled:()=>enabled&&provider.valid(),ready:async()=>Boolean(enabled&&provider.valid()&&await provider.ready()),async status(req,res,id){res.set('Cache-Control','no-store');try{const row=await owned(req,id),claim=await store.directClaim(row.id);return res.json(claim?await settle(row,claim):{...summary(row),paymentIntentId:id,ok:false,status:'requires_action',qrImage:null,paymentProcessing:true,expired:!row.active||directQrExpired(row),previousOrders:await previous(row)})}catch(e){return sendError(res,e)}},async confirm(req,res,id){res.set('Cache-Control','no-store');try{const row=await owned(req,id);return res.json(await settle(row,await store.directClaim(row.id)))}catch(e){return sendError(res,e)}},async retry(){
  if(!store.pendingDirectClaims)return;
  for(const row of await store.pendingDirectClaims())try{await settle(row,await store.directClaim(row.id))}catch{console.warn('IDPROM direct payment reconciliation pending')}
 }};
}
