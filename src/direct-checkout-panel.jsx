import React,{useRef,useState} from 'react';
import './card-checkout-panel.css';
export default function DirectCheckoutPanel({payment,headers,onComplete,onChangePackage,onPreviousOrder}){
 const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[verified,setVerified]=useState(payment.ok===true);
 const flight=useRef(false),input=useRef(null);
 const submit=async()=>{
  if(flight.current)return;flight.current=true;setBusy(true);setMessage('');
  try{
   if(!verified){
    if(!file)throw Error('กรุณาแนบสลิปการชำระเงิน');
    const form=new FormData();form.set('image',file);
    const r=await fetch('/api/payments/direct/'+encodeURIComponent(payment.sessionId)+'/verify',{method:'POST',headers:headers(),body:form,credentials:'same-origin'});
    const data=await r.json();
    if(!r.ok||data.ok!==true||data.status!=='succeeded'||data.sessionId!==payment.sessionId)throw Error(data.message||'ยังยืนยันยอดไม่ได้ กรุณาตรวจสอบสลิปเดิม ไม่ต้องโอนซ้ำ');
    setVerified(true);setFile(null);if(input.current)input.current.value='';
   }
   await onComplete();
  }catch(error){setMessage(error.message||'ยังยืนยันรายการไม่ได้ กรุณาตรวจสอบอีกครั้ง ไม่ต้องโอนซ้ำ')}
  finally{flight.current=false;setBusy(false)}
 };
 return <section className="idprom-card-panel" aria-label="ชำระผ่านพร้อมเพย์โดยตรง">
  <h2>ชำระเงินผ่านพร้อมเพย์</h2>
  <strong className="idprom-card-amount">{Number(payment.amount).toFixed(2)} บาท</strong>
  {!verified&&payment.qrImage&&<><img alt="QR พร้อมเพย์สำหรับชำระเงิน" src={payment.qrImage} style={{display:'block',width:'min(220px, 100%)',height:'auto',margin:'12px auto',background:'#fff'}}/><a download="IDPROM-PromptPay.png" href={payment.qrImage}>บันทึก QR ไปชำระเงิน</a><p>สแกนด้วยแอปธนาคาร ตรวจสอบชื่อผู้รับและยอดก่อนโอน แล้วแนบสลิปด้านล่าง</p></>}
  {payment.expired&&!verified&&<p>ไม่ได้แสดง QR ของรายการนี้แล้ว หากชำระแล้วให้แนบสลิปเดิม ไม่ต้องโอนซ้ำ</p>}
  {!verified&&<label style={{display:'block',padding:'14px',border:'1px dashed #956ee8',borderRadius:12,margin:'12px 0'}}>แนบสลิปการชำระเงิน<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];setMessage('');if(f&&(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>4*1024*1024)){setFile(null);e.target.value='';setMessage('รองรับ JPG, PNG, WebP ขนาดไม่เกิน 4 MB');return}setFile(f||null)}}/></label>}
  <button type="button" disabled={busy||(!file&&!verified)} onClick={()=>void submit()}>{busy?'กำลังตรวจสอบ…':verified?'ยืนยันยอดแล้ว · เปิดรูปหรือเครดิต':'ตรวจสอบสลิปการชำระเงิน'}</button>
  {message&&<p className="idprom-card-message" role="status">{message}</p>}
  {!verified&&onChangePackage&&<button type="button" className="checkout-flow-back" disabled={busy} onClick={onChangePackage}>‹ เปลี่ยนแพ็กเกจ</button>}
  {!verified&&onPreviousOrder&&payment.previousOrders?.filter(old=>old.sessionId!==payment.sessionId).map(old=><button key={old.sessionId} type="button" className="checkout-flow-back" disabled={busy} onClick={()=>onPreviousOrder(old)}>โอนยอดเดิม {old.amount} บาทแล้ว · แนบสลิปเดิม</button>)}
  <small>ตรวจสอบธุรกรรมผ่าน EasySlip · หากโอนแล้วอย่าโอนซ้ำ · เก็บสลิปไว้จนกว่าจะได้รับรูปหรือเครดิต</small>
 </section>;
}
