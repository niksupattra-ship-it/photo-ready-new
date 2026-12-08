import React,{useEffect,useRef,useState} from 'react';
import {deliverImage} from './image-download.js';
import {requestPromptpay} from './promptpay-request.js';
import {SUPPORT_EMAIL} from './help-topics.js';
import './promptpay-panel.css';
export default function PromptpayPanel({payment,headers,onPaid,onExpired,onSignIn}){
 const [qrImage,setQrImage]=useState(payment.qrImage);
 const [hostedQr,setHostedQr]=useState(payment.hostedQr||null);
 const [processing,setProcessing]=useState(payment.status==='processing'||payment.paymentProcessing===true);
 const [message,setMessage]=useState(processing?'กำลังยืนยันการชำระเงิน…':'รอการชำระเงิน'),[checking,setChecking]=useState(false),[expired,setExpired]=useState(false),[terminalAfterReport,setTerminalAfterReport]=useState(false),[covered,setCovered]=useState(false),[imageError,setImageError]=useState(false),[downloading,setDownloading]=useState(false),[needsSignIn,setNeedsSignIn]=useState(false);
 const callbacks=useRef({headers,onPaid,onExpired});callbacks.current={headers,onPaid,onExpired};const checkRef=useRef(null),lifecycleRef=useRef(null),downloadRef=useRef(null),actionRef=useRef(null),coveredRef=useRef(false);
 useEffect(()=>{
  let stopped=false,activeCheck=null,finished=false,settling=false,automaticStopped=false,customerReportedPayment=false,timer,resume;const lifecycle=new AbortController();lifecycleRef.current=lifecycle;downloadRef.current=null;actionRef.current=null;
  const stopAutomaticPolling=()=>{automaticStopped=true;clearInterval(timer);window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',resume)};
  const hideQr=()=>{downloadRef.current=null;setDownloading(false);setQrImage(null);setHostedQr(null)};
  coveredRef.current=false;setCovered(false);setExpired(false);setTerminalAfterReport(false);setNeedsSignIn(false);setImageError(false);setDownloading(false);setProcessing(payment.status==='processing'||payment.paymentProcessing===true);setQrImage(payment.qrImage);setHostedQr(payment.hostedQr||null);
  const check=async(replace=false)=>{if(stopped||finished||settling||actionRef.current||(!replace&&activeCheck))return;activeCheck?.abort();const request=new AbortController();activeCheck=request;setChecking(true);
   try{const {response:r,data}=await requestPromptpay('/api/payments/promptpay/'+encodeURIComponent(payment.paymentIntentId),{headers:callbacks.current.headers(),signal:request.signal});if(r.status===401){if(!stopped&&!request.signal.aborted&&activeCheck===request){stopAutomaticPolling();setNeedsSignIn(true);setMessage('เข้าสู่ระบบด้วยบัญชีที่ใช้ชำระเงิน เพื่อเปิดรายการเดิม ไม่ต้องชำระเงินซ้ำ')}return}if(!r.ok)throw Error(data?.message||'ตรวจสอบไม่สำเร็จ');
    if(stopped||request.signal.aborted||activeCheck!==request)return;
    setNeedsSignIn(false);
    if(!data||typeof data!=='object')throw Error('ตรวจสอบรายการไม่สำเร็จ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
    if(data.ok===true&&['succeeded','work_unlocked'].includes(data.status)){coveredRef.current=true;setCovered(true);settling=true;setMessage(payment.jobId?'ยืนยันยอดแล้ว กำลังเตรียมรูป…':'ยืนยันยอดแล้ว กำลังอัปเดตเครดิต…');try{await callbacks.current.onPaid(data,payment);if(!stopped&&!request.signal.aborted&&activeCheck===request)finished=true}finally{settling=false}return}
    if(data.status==='canceled'||data.status==='expired'){
     stopAutomaticPolling();setExpired(true);setTerminalAfterReport(customerReportedPayment);hideQr();
     setMessage(customerReportedPayment?'รายการเดิมสิ้นสุดก่อน Stripe ยืนยันยอด หากบัญชีถูกหักแล้ว กรุณาส่งสลิปให้ทีมงานตรวจสอบและอย่าจ่ายซ้ำ':'รายการเดิมสิ้นสุดแล้ว หากบัญชีถูกหัก กรุณาส่งสลิปให้ทีมงานก่อนจ่ายอีกครั้ง');
     return;
    }
    const pending=data.status==='processing'||data.paymentProcessing===true||(data.expiresAt&&Date.now()>=data.expiresAt*1000);
    const canShowQr=!pending&&!customerReportedPayment;
    setExpired(false);setTerminalAfterReport(false);setProcessing(!canShowQr);
    if(canShowQr){setQrImage(data.qrImage||null);setHostedQr(data.hostedQr||null)}else hideQr();
    setMessage(data.paymentNeedsReview?'Stripe ยังไม่ยืนยันยอดรายการนี้ หากบัญชีถูกหักแล้ว กรุณาแจ้งทีมงานพร้อมสลิป ไม่ต้องชำระซ้ำ':customerReportedPayment&&data.status==='requires_action'&&!data.paymentProcessing?'Stripe ยังไม่ยืนยันยอด หากบัญชีถูกหักแล้ว กรุณาอย่าจ่ายซ้ำ และแจ้งทีมงานพร้อมสลิป':pending?'กำลังยืนยันการชำระเงิน…':'รอการชำระเงิน');
   }catch(e){if(!stopped&&!request.signal.aborted&&activeCheck===request)setMessage(e.message||'ตรวจสอบไม่สำเร็จ กดตรวจสอบอีกครั้ง')}finally{if(activeCheck===request){activeCheck=null;if(!stopped)setChecking(false)}}
  };
  checkRef.current=(reported=false)=>{
   if(reported&&!finished&&!coveredRef.current){customerReportedPayment=true;hideQr();setProcessing(true);setMessage('กำลังตรวจสอบยอดกับ Stripe…')}
   return check(true);
  };void check();timer=setInterval(()=>{if(!automaticStopped&&document.visibilityState==='visible')void check()},5000);
  // A request suspended by iOS may still appear pending when the tab returns.
  resume=()=>{if(!automaticStopped&&document.visibilityState==='visible')void check(true)};window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);
  return()=>{stopped=true;activeCheck?.abort();lifecycle.abort();stopAutomaticPolling();checkRef.current=null;if(lifecycleRef.current===lifecycle)lifecycleRef.current=null};
 },[payment.paymentIntentId]);
 const download=async()=>{const lifecycle=lifecycleRef.current;if(!lifecycle||lifecycle.signal.aborted||downloadRef.current||coveredRef.current)return;const task={};downloadRef.current=task;setDownloading(true);
  try{
   setMessage('กำลังเตรียม QR…');
   const {response:r,data:blob}=await requestPromptpay('/api/payments/promptpay/'+encodeURIComponent(payment.paymentIntentId)+'/image',{headers:callbacks.current.headers(),signal:lifecycle.signal,read:'blob'});
   if(lifecycle.signal.aborted||lifecycleRef.current!==lifecycle||downloadRef.current!==task||coveredRef.current)return;
   if(r.status===409){setMessage('กำลังตรวจสอบรายการเดิม ไม่ต้องชำระเงินซ้ำ');await checkRef.current?.();return}
   if(!r.ok||!blob?.size)throw Error('บันทึก QR ไม่สำเร็จ กรุณาลองอีกครั้ง');
   const suffix=payment.paymentIntentId.slice(3).replace(/[^A-Za-z0-9]/g,'').slice(-8);
   const delivery=deliverImage(blob,`IDPROM-PromptPay-${suffix}.png`);
   setMessage(delivery==='panel'?`QR ${suffix} พร้อมบันทึก เปิดแอปธนาคารแล้วเลือกรูปของรายการนี้`:`ส่งคำขอบันทึก QR ${suffix} แล้ว เลือกไฟล์ของรายการนี้ในแอปธนาคาร`);
  }
  catch(e){if(!lifecycle.signal.aborted&&lifecycleRef.current===lifecycle&&downloadRef.current===task)setMessage(e.message||'เตรียม QR ไม่สำเร็จ กรุณาลองอีกครั้ง')}
  finally{if(downloadRef.current===task){downloadRef.current=null;if(!lifecycle.signal.aborted)setDownloading(false)}}
 };
 const changePackage=async()=>{const lifecycle=lifecycleRef.current;if(!lifecycle||lifecycle.signal.aborted||actionRef.current||checking)return;const task={};actionRef.current=task;setChecking(true);
  try{await callbacks.current.onExpired(payment)}
  catch(e){if(!lifecycle.signal.aborted&&lifecycleRef.current===lifecycle)setMessage(e.message||'ยังเปลี่ยนแพ็กเกจไม่ได้ กรุณาตรวจรายการเดิมอีกครั้ง')}
  finally{if(actionRef.current===task){actionRef.current=null;if(!lifecycle.signal.aborted&&lifecycleRef.current===lifecycle)setChecking(false)}}
 };
 return <div className="idprom-qr-panel"><h2>สแกนจ่าย PromptPay</h2><strong className="idprom-qr-amount">{payment.amount} บาท</strong>{payment.sessionOnlyDraft&&<p>เปิดหน้านี้ไว้เพื่อเก็บการปรับแต่งล่าสุด หากกลับเข้ามาใหม่ ระบบยังรับรูปจากรายการเดิมได้</p>}{!expired&&!covered&&!needsSignIn&&!processing&&qrImage&&<>{imageError?<p role="alert">โหลดภาพ QR ไม่สำเร็จ <button onClick={()=>{setImageError(false)}}>โหลดอีกครั้ง</button></p>:<img className="idprom-qr-image" src={qrImage} alt={`QR ชำระเงิน ${payment.amount} บาท`} onError={()=>setImageError(true)}/>}<div className="idprom-qr-help"><strong>วิธีจ่ายบนมือถือเครื่องนี้</strong><ol><li>กดบันทึก QR</li><li>เปิดแอปธนาคาร แล้วเลือก QR รายการ {payment.paymentIntentId.slice(3).replace(/[^A-Za-z0-9]/g,'').slice(-8)}</li><li>ยืนยันจ่าย แล้วกลับเว็บเพื่อรับรูป</li></ol></div><button className="idprom-qr-save" disabled={downloading} onClick={download}>{downloading?'กำลังเตรียม QR…':'บันทึก QR'}</button>{hostedQr&&<p><a href={hostedQr} target="_blank" rel="noopener noreferrer">เปิด QR รายการนี้บน Stripe</a></p>}</>}<p className="idprom-qr-status" role="status">{message}</p><div className="idprom-qr-actions">{needsSignIn&&onSignIn?<button className="idprom-qr-check" onClick={onSignIn}>เข้าสู่ระบบ</button>:<><button className="idprom-qr-check" disabled={checking} onClick={()=>checkRef.current?.(!expired&&!covered)}>{checking?'กำลังตรวจสอบ…':expired||covered?'ตรวจสอบการชำระเงิน':'จ่ายแล้ว ตรวจสอบยอด'}</button>{((expired&&!terminalAfterReport)||covered)&&<button className="idprom-qr-check" disabled={checking} onClick={changePackage}>{covered?'กลับไปยังรูป':'กลับไปเลือกแพ็กเกจ'}</button>}</>}</div><small>จ่ายแล้วไม่ต้องสแกนซ้ำ · สิทธิ์อัปเดตเมื่อยืนยันยอดสำเร็จ</small>{(processing||expired)&&!covered&&<p><a href={'mailto:'+SUPPORT_EMAIL+'?subject='+encodeURIComponent('IDพร้อม ตรวจสอบการชำระเงิน '+payment.paymentIntentId)}>แจ้งทีมงานพร้อมสลิป</a></p>}<p className="idprom-qr-stay-notice"><span aria-hidden="true">!</span><strong>จ่ายแล้วกลับมาหน้านี้ ระบบตรวจสอบยอดให้อัตโนมัติ</strong></p></div>;
}




