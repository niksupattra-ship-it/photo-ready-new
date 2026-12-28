import React,{useEffect,useRef,useState} from 'react';
import {createBrowserId} from './browser-compat.js';
import {requestPromptpay} from './promptpay-request.js';
import {PurchaseSummary} from './purchase-delivery.jsx';
import {THAI_ACCOUNT_AUTO5_PACKAGE} from '../package-rules.js';
import './card-checkout-panel.css';
export default function DirectCheckoutPanel({payment,preview,headers,onComplete,onChangePackage,onPreviousOrder}){
 const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[verified,setVerified]=useState(()=>payment.ok===true?payment:null);
 const flight=useRef(false),input=useRef(null),submission=useRef(null);
 const [legacyAcknowledged,setLegacyAcknowledged]=useState(false);
 const [blockedUntil,setBlockedUntil]=useState(payment.blockedUntil||'');
 useEffect(()=>{
  if(!blockedUntil)return;
  const timer=setTimeout(()=>{setBlockedUntil('');setMessage('')},Math.max(0,Date.parse(blockedUntil)-Date.now()));
  return ()=>clearTimeout(timer);
 },[blockedUntil]);
 const showQr=Boolean(!blockedUntil&&payment.qrImage&&(!payment.legacyPaymentReview||legacyAcknowledged));
 const legacyReview=Boolean(payment.legacyPaymentReview&&!legacyAcknowledged&&!verified&&!blockedUntil&&payment.qrImage);
 const submit=async({checkOnly=false}={})=>{
  if(flight.current)return;flight.current=true;setBusy(true);setMessage('');
  try{
   let confirmed=verified;
   if(!confirmed){
    const id=encodeURIComponent(payment.sessionId);
    let checkout;
    if(checkOnly)checkout=await requestPromptpay('/api/payments/promptpay/'+id,{headers:headers()});
    else{
     if(!file)throw Error('กรุณาแนบสลิปการชำระเงิน');
     if(!submission.current)submission.current=createBrowserId();
     const form=new FormData();form.set('image',file);
     const uploadHeaders=new Headers(headers());uploadHeaders.set('X-Idprom-Slip-Submission',submission.current);
     checkout=await requestPromptpay('/api/payments/direct/'+id+'/verify',{method:'POST',headers:uploadHeaders,body:form,timeoutMs:65000});
    }
    const {response,data}=checkout;
    if(!checkOnly&&response.status<500)submission.current=null;
    if(data?.blockedUntil)setBlockedUntil(data.blockedUntil);
    if(!checkOnly&&['direct_slip_replay_warning','direct_slip_upload_held'].includes(data?.error)){
     setFile(null);if(input.current)input.current.value='';
    }
    if(!response.ok||data?.ok!==true||data.status!=='succeeded'||data.sessionId!==payment.sessionId)throw Error(data?.message||'ยังยืนยันยอดไม่ได้ กรุณาแนบสลิปของรายการเดิม ไม่ต้องโอนซ้ำ');
    confirmed=data;setVerified(data);setFile(null);if(input.current)input.current.value='';
   }
   await onComplete(confirmed);
  }catch(error){setMessage(error.message||'ยังยืนยันรายการไม่ได้ กรุณาตรวจสอบอีกครั้ง ไม่ต้องโอนซ้ำ')}
  finally{flight.current=false;setBusy(false)}
 };
 return <section className="idprom-card-panel idprom-direct-panel" aria-label="ชำระผ่านพร้อมเพย์โดยตรง">
  <header className="direct-panel-heading">
   <div className="direct-panel-brand"><h2>{verified?'ชำระเงินสำเร็จ':'ชำระเงิน'}</h2><span className="direct-pp-logo">Prompt<span>Pay</span></span></div>
   <div className="direct-panel-summary">
    <PurchaseSummary compact preview={preview} price={String(payment.amount)} creditTopUp={payment.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE}/>
    <div className="direct-panel-total"><span>ยอดชำระ</span><strong className="idprom-card-amount">{Number(payment.amount).toFixed(2)} <small>บาท</small></strong></div>
   </div>
  </header>
  {legacyReview&&<div className="direct-panel-notice direct-panel-alert" role="status"><p>มีรายการเดิมรอตรวจสอบ หากโอนแล้ว ติดต่อทีมงานพร้อมสลิปและอย่าโอนซ้ำ</p><button type="button" className="checkout-flow-back" onClick={()=>setLegacyAcknowledged(true)}>ยังไม่ได้โอน · เปิด QR</button></div>}
  <div className={'direct-panel-grid'+(!verified&&showQr?'':' direct-panel-single')}>
   {!verified&&showQr&&<div className="direct-panel-qr">
    <h3><span>1</span> สแกน QR ในแอปธนาคาร</h3>
    <img className="direct-qr-image" alt="QR พร้อมเพย์สำหรับชำระเงิน" src={payment.qrImage}/>
    <a className="direct-qr-save" download="IDPROM-PromptPay.png" href={payment.qrImage}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4" strokeLinecap="round" strokeLinejoin="round"/></svg>บันทึก QR</a>
    <p>ตรวจสอบชื่อผู้รับและยอดเงินก่อนโอน</p>
   </div>}
   <div className="direct-panel-verify" aria-busy={busy}>
    {!verified&&<h3><span>{showQr?'2':'1'}</span> แนบสลิป</h3>}
    {blockedUntil&&!verified&&<p className="direct-panel-notice direct-panel-alert" role="status">พักการแนบสลิปถึง {new Date(blockedUntil).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})} น. หากโอนแล้ว ให้ตรวจสอบยอดเดิมหรือติดต่อทีมงาน</p>}
    {payment.expired&&!verified&&!blockedUntil&&<p className="direct-panel-notice direct-panel-alert">รายการนี้ไม่มี QR ให้สแกน หากโอนแล้วให้ใช้สลิปเดิมและอย่าโอนซ้ำ</p>}
    {!verified&&!blockedUntil&&<label className={'direct-slip-upload'+(file?' has-file':'')}>
     <svg className="direct-slip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 3h7l5 5v13H5V3h2Zm7 0v6h5M8 13h8M8 17h6" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <strong>{file?'เลือกสลิปแล้ว':'เลือกไฟล์สลิป'}</strong>
     <span className="direct-slip-filename">{file?file.name:'JPG, PNG, WebP · ไม่เกิน 4 MB'}</span>
     <input ref={input} type="file" aria-label="เลือกไฟล์สลิป" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];submission.current=null;setMessage('');if(f&&(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>4*1024*1024)){setFile(null);e.target.value='';setMessage('รองรับ JPG, PNG, WebP ขนาดไม่เกิน 4 MB');return}setFile(f||null)}}/>
    </label>}
    <button className="direct-verify-action" type="button" disabled={busy||(!verified&&(!file||Boolean(blockedUntil)))} onClick={()=>void submit()}>{busy?(verified?'กำลังเปิดงาน…':'กำลังตรวจสอบ…'):verified?'เปิดรูปหรือเครดิต':'ตรวจสอบสลิป'}</button>
    {message&&<p className="idprom-card-message" role="status">{message}</p>}
    {!verified&&<div className="direct-panel-recovery">
     {!blockedUntil&&!payment.expired&&!legacyReview&&<p className="direct-panel-notice">โอนแล้วใช้สลิปเดิม กรุณาอย่าโอนซ้ำ</p>}
     <button type="button" className="checkout-flow-back" disabled={busy} onClick={()=>void submit({checkOnly:true})}>ตรวจสอบยอดที่เคยส่ง</button>
    </div>}
   </div>
  </div>
  <footer className="direct-panel-footer">
   {!verified&&<div className="direct-panel-order-actions">
    {onChangePackage&&<button type="button" className="checkout-flow-back" disabled={busy} onClick={onChangePackage}><span aria-hidden="true">‹ </span>เปลี่ยนแพ็กเกจ</button>}
    {onPreviousOrder&&payment.previousOrders?.filter(old=>old.sessionId!==payment.sessionId).map(old=><button key={old.sessionId} type="button" className="checkout-flow-back" disabled={busy} onClick={()=>onPreviousOrder(old)}>แนบสลิปรายการเดิม {old.amount} บาท</button>)}
   </div>}
   <small>เลขรายการ <span>{payment.sessionId}</span></small>
  </footer>
 </section>;
}
