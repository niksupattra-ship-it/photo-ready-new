import React,{useEffect,useRef,useState} from 'react';
import {createBrowserId} from './browser-compat.js';
import {requestPromptpay} from './promptpay-request.js';
import './card-checkout-panel.css';
export default function DirectCheckoutPanel({payment,headers,onComplete,onChangePackage,onPreviousOrder}){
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
   <div className="direct-panel-brand"><span className="direct-pp-logo" aria-hidden="true">พร้อมเพย์<strong>Prompt<span>Pay</span></strong></span><h2>ชำระเงินผ่านพร้อมเพย์</h2></div>
   <div className="direct-panel-total"><span>ยอดชำระ</span><strong className="idprom-card-amount">{Number(payment.amount).toFixed(2)} บาท</strong></div>
  </header>
  {payment.legacyPaymentReview&&!legacyAcknowledged&&!verified&&!blockedUntil&&payment.qrImage&&<div className="direct-panel-notice" role="status"><p>มีรายการเดิมที่ยังต้องตรวจสอบ หากชำระเงินแล้วไม่ต้องโอนซ้ำ กรุณาติดต่อทีมงานพร้อมหลักฐาน</p><button type="button" className="checkout-flow-back" onClick={()=>setLegacyAcknowledged(true)}>ยังไม่ได้ชำระรายการเดิม · เปิด QR พร้อมเพย์</button></div>}
  <div className={'direct-panel-grid'+(!verified&&showQr?'':' direct-panel-single')}>
   {!verified&&showQr&&<div className="direct-panel-qr">
    <h3><span>1</span> สแกน QR เพื่อชำระเงิน</h3>
    <img className="direct-qr-image" alt="QR พร้อมเพย์สำหรับชำระเงิน" src={payment.qrImage}/>
    <a className="direct-qr-save" download="IDPROM-PromptPay.png" href={payment.qrImage}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4" strokeLinecap="round" strokeLinejoin="round"/></svg>บันทึก QR</a>
    <p>ตรวจสอบชื่อผู้รับและยอดเงินก่อนโอน</p>
   </div>}
   <div className="direct-panel-verify">
    {!verified&&<h3><span>{showQr?'2':'1'}</span> แนบสลิปการชำระเงิน</h3>}
    {blockedUntil&&!verified&&<p className="direct-panel-notice" role="status">พักการแนบสลิปถึง {new Date(blockedUntil).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})} น. หากโอนแล้ว กดตรวจสอบยอดเดิมหรือติดต่อทีมงาน</p>}
    {payment.expired&&!verified&&!blockedUntil&&<p className="direct-panel-notice">ไม่ได้แสดง QR ของรายการนี้แล้ว หากชำระแล้วให้แนบสลิปเดิม ไม่ต้องโอนซ้ำ</p>}
    {!verified&&!blockedUntil&&<label className={'direct-slip-upload'+(file?' has-file':'')}>
     <svg className="direct-slip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 3h7l5 5v13H5V3h2Zm7 0v6h5M8 13h8M8 17h6" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <strong>{file?'เลือกสลิปแล้ว':'เลือกไฟล์สลิป'}</strong>
     <span className="direct-slip-filename">{file?file.name:'JPG, PNG, WebP · ไม่เกิน 4 MB'}</span>
     <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];submission.current=null;setMessage('');if(f&&(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>4*1024*1024)){setFile(null);e.target.value='';setMessage('รองรับ JPG, PNG, WebP ขนาดไม่เกิน 4 MB');return}setFile(f||null)}}/>
    </label>}
    <button className="direct-verify-action" type="button" disabled={busy||(!verified&&(!file||Boolean(blockedUntil)))} onClick={()=>void submit()}>{busy?'กำลังตรวจสอบ…':verified?'ยืนยันยอดแล้ว · เปิดรูปหรือเครดิต':'ตรวจสอบสลิปการชำระเงิน'}</button>
    {busy&&<p className="idprom-card-message" role="status">{verified?'ยืนยันยอดแล้ว กำลังอัปเดตบัญชี…':'กำลังตรวจสอบสลิปกับ EasySlip…'}</p>}
    {message&&<p className="idprom-card-message" role="status">{message}</p>}
    {!verified&&<button type="button" className="checkout-flow-back" disabled={busy} onClick={()=>void submit({checkOnly:true})}>ตรวจสอบยอดที่เคยส่ง</button>}
    {!blockedUntil&&<p className="direct-panel-notice">โอนแล้วไม่ต้องโอนซ้ำ หากไม่ได้รับเครดิต ให้แนบสลิปเดิมอีกครั้ง</p>}
   </div>
  </div>
  <footer className="direct-panel-footer">
   {!verified&&onChangePackage&&<button type="button" className="checkout-flow-back" disabled={busy} onClick={onChangePackage}>‹ เปลี่ยนแพ็กเกจ</button>}
   {!verified&&onPreviousOrder&&payment.previousOrders?.filter(old=>old.sessionId!==payment.sessionId).map(old=><button key={old.sessionId} type="button" className="checkout-flow-back" disabled={busy} onClick={()=>onPreviousOrder(old)}>โอนยอดเดิม {old.amount} บาทแล้ว · แนบสลิปเดิม</button>)}
   <small>เลขรายการ {payment.sessionId}</small>
  </footer>
 </section>;
}
