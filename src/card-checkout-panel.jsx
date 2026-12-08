import React,{useEffect,useRef,useState} from 'react';
import './card-checkout-panel.css';

let stripeFlight;
function loadStripeJs(){
 if(typeof window.Stripe==='function')return Promise.resolve(window.Stripe);
 if(stripeFlight)return stripeFlight;
 stripeFlight=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://js.stripe.com/v3/';script.async=true;
  const timeout=setTimeout(()=>{script.remove();reject(Error('โหลด Stripe ไม่สำเร็จ'))},15000);
  script.onload=()=>{clearTimeout(timeout);typeof window.Stripe==='function'?resolve(window.Stripe):reject(Error('โหลด Stripe ไม่สำเร็จ'))};
  script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error('โหลด Stripe ไม่สำเร็จ'))};
  document.head.appendChild(script);
 }).catch(error=>{stripeFlight=null;throw error});
 return stripeFlight;
}
export default function CardCheckoutPanel({payment,onComplete}){
 const host=useRef(null),completeRef=useRef(onComplete),busyRef=useRef(false),mounted=useRef(false);
 completeRef.current=onComplete;
 const [stage,setStage]=useState('loading'),[message,setMessage]=useState(''),[retry,setRetry]=useState(0);
 const confirm=async()=>{
  if(busyRef.current||!mounted.current)return;
  busyRef.current=true;setStage('checking');setMessage('กำลังตรวจสอบยอดกับ Stripe…');
  try{await completeRef.current()}catch(error){if(mounted.current){setStage('confirm-error');setMessage('ยังยืนยันยอดไม่ได้ กรุณาตรวจสอบรายการเดิมอีกครั้ง ไม่ต้องชำระเงินซ้ำ')}}
  finally{busyRef.current=false}
 };
 useEffect(()=>{
  let active=true,checkout;mounted.current=true;setStage('loading');setMessage('');
  const container=host.current;
  (async()=>{
   try{
    const Stripe=await loadStripeJs();if(!active)return;
    const stripe=Stripe(payment.publishableKey,{locale:'th'});
    checkout=await stripe.initEmbeddedCheckout({fetchClientSecret:async()=>payment.clientSecret,onComplete:()=>{if(active)void confirm()}});
    if(!active){checkout.destroy();return}
    checkout.mount(container);setStage('ready');
   }catch(error){if(active){setStage('load-error');setMessage('ยังเปิดช่องกรอกบัตรไม่ได้ กรุณาลองเปิดรายการเดิมอีกครั้ง')}}
  })();
  return()=>{active=false;mounted.current=false;checkout?.destroy()};
 },[payment.sessionId,payment.clientSecret,payment.publishableKey,retry]);
 return <section className="idprom-card-panel" aria-label="ชำระผ่านบัตรเครดิตหรือเดบิต">
  <h2>ชำระด้วยบัตรเครดิต / เดบิต</h2><strong className="idprom-card-amount">{payment.amount} บาท</strong>
  {payment.sessionOnlyDraft&&<p>ระบบจะเก็บรูปที่สร้างสำเร็จไว้ให้ หากกลับเข้ามาใหม่หลังยืนยันบัตรสามารถเปิดรูปที่ซื้อแล้วได้</p>}
  <div ref={host} className="idprom-card-stripe-host" hidden={stage!=='ready'&&stage!=='loading'}/>
  {stage==='loading'&&<p role="status">กำลังเปิดหน้าชำระเงินที่ปลอดภัย…</p>}
  {message&&<p role="status" className="idprom-card-message">{message}</p>}
  {stage==='load-error'&&<button type="button" onClick={()=>setRetry(v=>v+1)}>เปิดรายการเดิมอีกครั้ง</button>}
  {stage==='confirm-error'&&<button type="button" onClick={()=>void confirm()}>ตรวจสอบยอดอีกครั้ง</button>}
  <small>ชำระเงินผ่าน Stripe · เว็บไซต์ไม่จัดเก็บหมายเลขบัตรหรือรหัสความปลอดภัย</small>
 </section>;
}
