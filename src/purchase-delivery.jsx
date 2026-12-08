import {EnglishDownload} from './english-download.jsx';
import {deliverImage} from './image-download.js';
import {interfaceLocale,localizedLink} from './english-preview.js';
import React,{useEffect,useRef,useState} from 'react';
import {AccountFlowDialog} from './account-flow-dialog.jsx';
import {PhotoSizeEditor,DEFAULT_PHOTO_CROP} from './photo-size.jsx';
import {WorkAi10Notice} from './work-ai10-notice.jsx';
import './purchase-delivery.css';
export function PurchaseSummary({preview,price,creditTopUp=false}){return <div className="purchase-summary">{preview&&<img src={preview} alt="รูปที่เลือกซื้อ"/>}<div><strong>{creditTopUp?'เติมเครดิตตัดต่ออัตโนมัติ 5 ครั้ง':price==='159'?'รับรูปนี้ + ตัดต่ออัตโนมัติ 5 ครั้ง':'รับรูปนี้'}{price&&<> · {price} บาท</>}</strong><small>{creditTopUp?'เพิ่มเครดิตในบัญชี':'สำหรับรูปที่แสดงนี้'}</small></div></div>}
const cropKey=crop=>JSON.stringify([crop?.sizeId||'original',crop?.x??.5,crop?.y??.5,crop?.zoom??1,crop?.freePosition===true]);
function DeliveryIcon({kind}){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='download'?<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>:kind==='open'?<><path d="M14 3h7v7M21 3l-11 11"/><path d="M10 3H3v18h18v-7"/></>:<><path d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/></>}</svg>}
function LegacyPurchaseReceipt({receipt,onClose,onRetry,onPrepareSize,onHistory,onAutomaticDownload}){
 const [file,setFile]=useState(null),[message,setMessage]=useState(''),[selectedCrop,setSelectedCrop]=useState(()=>receipt.crop||{...DEFAULT_PHOTO_CROP});
 const surface=useRef(null),latest=useRef({receipt,onPrepareSize,onAutomaticDownload});latest.current={receipt,onPrepareSize,onAutomaticDownload};
 const selectedKey=cropKey(selectedCrop),preparedKey=cropKey(receipt.crop),targetKey=cropKey(receipt.targetCrop);
 useEffect(()=>{const url=URL.createObjectURL(receipt.blob);setFile({url,blob:receipt.blob});return()=>URL.revokeObjectURL(url)},[receipt.blob]);
 useEffect(()=>{
  const current=latest.current.receipt;
  if(selectedKey===cropKey(current.crop)&&!current.preparing&&!current.prepareError)return;
  if(cropKey(current.targetCrop)===selectedKey&&(current.preparing||current.prepareError))return;
  const timer=setTimeout(()=>{void latest.current.onPrepareSize({...selectedCrop})},250);return()=>clearTimeout(timer);
 },[selectedKey,preparedKey,targetKey,receipt.preparing,receipt.prepareError]);
 useEffect(()=>setMessage(''),[selectedKey]);
 useEffect(()=>{
  if(!receipt.autoDownloadKey)return;
  const result=latest.current.onAutomaticDownload?.(latest.current.receipt,surface.current);
  if(result==='requested')setMessage('ส่งคำขอดาวน์โหลดไฟล์ความละเอียดเต็มแล้ว');
  else if(result==='failed')setMessage('ยังเริ่มดาวน์โหลดอัตโนมัติไม่ได้ กรุณากดดาวน์โหลดรูป');
 },[receipt.receiptKey,receipt.autoDownloadKey]);
 const copy=async()=>{try{await navigator.clipboard.writeText(new URL(localizedLink(receipt.archive.receiveUrl),location.origin).href);setMessage('คัดลอกลิงก์รูปตามขนาดที่เลือกแล้ว')}catch{setMessage('คัดลอกไม่ได้ กรุณาเปิดหน้ารับรูปแล้วคัดลอกที่อยู่จากเบราว์เซอร์')}};
 const event=(type,crop)=>{try{receipt.audit?.delivery?.(type,{method:'save_link',sizeId:crop.sizeId})}catch{}};
 const actions=({crop,ready:previewReady})=>{
  const waiting=receipt.preparing||cropKey(crop)!==preparedKey,ready=previewReady&&!waiting&&file?.blob===receipt.blob;
  return <><a className="purchase-primary" href={file?.url} download={receipt.name||'IDPROM-photo.png'} aria-disabled={!ready} onClick={e=>{if(!ready){e.preventDefault();return}event('download_requested',crop);setMessage('ส่งคำขอดาวน์โหลดแล้ว กรุณาตรวจไฟล์ในเครื่อง')}}><DeliveryIcon kind="download"/>ดาวน์โหลดรูป</a><a className="purchase-secondary" href={file?.url} target="_blank" rel="noopener" aria-disabled={!ready} onClick={e=>{if(!ready){e.preventDefault();return}event('save_clicked',crop)}}><DeliveryIcon kind="open"/>เปิดรูปเพื่อบันทึก</a><button className="purchase-secondary" disabled={!ready||!receipt.archive} onClick={copy}><DeliveryIcon kind="copy"/>คัดลอกลิงก์รับรูป</button>
   {waiting&&!receipt.prepareError&&<p role="status">กำลังเตรียมไฟล์ตามขนาดที่เลือก…</p>}
   {receipt.prepareError&&<div className="purchase-error" role="status">{receipt.prepareError}<button onClick={()=>onPrepareSize(crop)}>ลองเตรียมรูปอีกครั้ง</button></div>}
   {ready&&receipt.archive&&<a className="purchase-receive-link" href={localizedLink(receipt.archive.receiveUrl)} target="_blank" rel="noopener">เปิดหน้ารับรูปที่เก็บไว้</a>}
   {ready&&receipt.archiving&&<p role="status">กำลังเก็บลิงก์รูปตามขนาดที่เลือก…</p>}
   {ready&&receipt.error&&<div className="purchase-error" role="status">{receipt.error}<button onClick={onRetry}>ลองเก็บลิงก์อีกครั้ง</button></div>}
   {message&&<p role="status">{message}</p>}
   <p className="purchase-hint">โหลดไม่ได้? เปิดลิงก์รับรูปใน Chrome หรือ Safari</p>
  </>;
 };
 return <AccountFlowDialog label="รับรูป" onClose={onClose}><div className="purchase-surface"><section ref={surface} className="purchase-page purchase-receipt purchase-receipt-size"><header className="purchase-receipt-header"><strong>IDพร้อม <em>Studio</em></strong><h1><span aria-hidden="true">✓</span> {receipt.paid?'ชำระเงินสำเร็จ':'รูปพร้อมดาวน์โหลด'}</h1><button onClick={onClose} aria-label="ปิดหน้ารับรูป">×</button></header><PhotoSizeEditor embedded blob={receipt.sourceBlob||receipt.blob} value={receipt.crop||DEFAULT_PHOTO_CROP} sizes={receipt.sizes} pixelScale={receipt.pixelScale||2} onChange={setSelectedCrop} actions={actions}/><footer className="purchase-receipt-footer"><button className="purchase-link" onClick={onHistory}>ดูรูปที่ซื้อแล้ว · เก็บไฟล์รับรูป 7 วัน</button><button className="purchase-link" onClick={onClose}>กลับไปแต่งรูป</button></footer></section></div></AccountFlowDialog>;
}
export function PurchaseReceipt(props){return <EnglishPurchaseReceipt {...props}/>}
function EnglishPurchaseReceipt({receipt,onClose,onPrepareSize,onAutomaticDownload,onNewPhoto,onRetry}){
 const surface=useRef(null);
 const [noticeDismissed,setNoticeDismissed]=useState(false);
 const notice=receipt.showWorkAi10Notice&&!noticeDismissed&&<WorkAi10Notice count={receipt.workEditCount||10} onAcknowledge={()=>{
  setNoticeDismissed(true);
  surface.current?.querySelector('.en-download-primary')?.focus();
 }}/>;
 useEffect(()=>{if(receipt.autoDownloadKey)onAutomaticDownload?.(receipt,surface.current)},[receipt.receiptKey,receipt.autoDownloadKey]);
 return <EnglishDownload paidSuccess={true} codeReceipt={receipt.codeReceipt} fileAction={receipt.deviceFile&&<button type="button" className="purchase-secondary" onClick={()=>deliverImage(receipt.deviceFile.blob,receipt.deviceFile.name,{onEvent:receipt.audit?.delivery})}>{interfaceLocale()==='th-TH'?'บันทึกไฟล์ลงเครื่อง':'Save file to device'}</button>} readyNotice={<>{notice}{receipt.serverResult&&<div className="purchase-hint"><p>{interfaceLocale()==='th-TH'?'รูปจากระบบก่อนปรับใน Studio':'Server photo before Studio edits'}</p><button type="button" className="purchase-secondary" onClick={()=>deliverImage(receipt.sourceBlob,receipt.sourceName)}>{interfaceLocale()==='th-TH'?'บันทึกไฟล์จากระบบ':'Save server photo'}</button></div>}{receipt.error&&<div className="purchase-error" role="status"><p>{receipt.error}</p><button type="button" onClick={onRetry}>{interfaceLocale()==='th-TH'?'ลองเก็บประวัติอีกครั้ง':'Retry saving to Purchased Photos'}</button></div>}</>} onNewPhoto={receipt.archive?.id&&!receipt.archiving&&!receipt.preparing?onNewPhoto:null} blob={receipt.sourceBlob||receipt.blob} value={receipt.crop||DEFAULT_PHOTO_CROP} pixelScale={receipt.pixelScale||2} surfaceRef={surface} onClose={onClose} onDownload={async(file,choice)=>{
  if(!surface.current?.isConnected)throw Error('Reopen Download to save this photo.');
  const extension=file.type==='application/pdf'?'pdf':file.type==='image/jpeg'?'jpg':'png';
  const name='IDPROM-'+choice.sizeId+(extension==='pdf'?(interfaceLocale()==='th-TH'?'-A4':'-Letter'):'')+'.'+extension;
  try{receipt.audit?.emit('file_prepared',{sizeId:choice.sizeId,fileType:file.type,byteSize:file.size})}catch{}
  deliverImage(file,name,{onEvent:receipt.audit?.delivery});
  const crop={sizeId:choice.sizeId,x:choice.x,y:choice.y,zoom:choice.zoom,freePosition:choice.freePosition===true};
  if(cropKey(crop)!==cropKey(receipt.crop))void onPrepareSize?.(crop);
 }}/>;
}
export function PurchasedPhotos({request,headers,onClose,onOpen,onEdit,onPreload,onPreloadItem,onSignIn}){
 const locale=interfaceLocale(),english=locale!=='th-TH',t=(th,en)=>english?en:th;
 const active=useRef(false),opening=useRef(null),previewBlobs=useRef(new Map());
 const [items,setItems]=useState(null),[error,setError]=useState(''),[needsSignIn,setNeedsSignIn]=useState(false),[busy,setBusy]=useState(''),[urls,setUrls]=useState({}),[serverOffset,setServerOffset]=useState(0);
 useEffect(()=>{const controller=new AbortController(),owned=[];active.current=true;
  (async()=>{try{
   const r=await request('/api/purchased-photos',{headers:headers(),cache:'no-store',signal:controller.signal});
   if(r.status===401){if(active.current)setNeedsSignIn(true);return}
   const data=await r.json();
   if(!r.ok)throw Error(english?'Unable to load your purchased photos.':data.message||'ยังเปิดรูปที่ซื้อไม่ได้');
   if(!active.current)return;
   if(!Array.isArray(data.items))throw Error(t('โหลดรายการไม่สำเร็จ กรุณาลองใหม่','Could not load the photo list. Please try again.'));
   setItems(data.items);
   // Prepare owned editable layers before a photo is chosen, in parallel
   // with the lightweight thumbnails shown in this purchase-history list.
   onPreload?.(data.items);
   setServerOffset(Number.isFinite(Date.parse(data.serverNow))?Date.parse(data.serverNow)-Date.now():0);
   for(const item of data.items){
    if(!item.previewUrl)continue;
    try{
     const response=await request(item.previewUrl,{headers:headers(),cache:'no-store',signal:controller.signal});
     if(!response.ok)continue;
     const blob=await response.blob();
     if(controller.signal.aborted)break;
     previewBlobs.current.set(item.id,blob);
     const url=URL.createObjectURL(blob);owned.push(url);setUrls(previous=>({...previous,[item.id]:url}));
    }catch{if(controller.signal.aborted)break}
   }
  }catch(e){if(active.current)setError(e.message||t('โหลดรายการไม่สำเร็จ กรุณาลองใหม่','Could not load your photos. Please try again.'))}})();
  return()=>{active.current=false;controller.abort();opening.current?.abort();owned.forEach(url=>URL.revokeObjectURL(url))};
 },[]);
 const edit=async item=>{
  if(opening.current||!onEdit)return;
  const controller=new AbortController();opening.current=controller;setBusy(item.id);setError('');
  try{await onEdit(item,previewBlobs.current.get(item.id)||null);if(active.current&&!controller.signal.aborted)onClose()}
  catch(e){if(active.current&&!controller.signal.aborted)setError(english?'Could not open this photo for editing. Please try again.':e.message||'ยังเปิดงานแก้ไขไม่ได้')}
  finally{if(opening.current===controller)opening.current=null;if(active.current)setBusy('')}
 };
 const open=async item=>{
  if(opening.current)return;
  const controller=new AbortController();opening.current=controller;setBusy(item.id);setError('');
  try{
   const r=await request(item.imageUrl,{headers:headers(),cache:'no-store',signal:controller.signal});
   if(r.status===401){if(active.current)setNeedsSignIn(true);return}
   if(!r.ok)throw Error(r.status===410?t('รูปนี้หมดระยะเก็บ 7 วันแล้ว','This photo is no longer available after the 7-day period.'):t('ยังเปิดรูปไม่ได้ กรุณาลองใหม่ ไม่ต้องชำระซ้ำ','Could not open this photo. Please try again; no additional payment is needed.'));
   const blob=await r.blob();
   if(!blob.size||!/^image\/(png|jpeg|webp)$/.test(blob.type))throw Error(t('ยังรับไฟล์รูปไม่สำเร็จ กรุณาลองใหม่','The image could not be loaded. Please try again.'));
   if(active.current&&!controller.signal.aborted)await onOpen(blob,item);
  }catch(e){if(active.current&&!controller.signal.aborted)setError(e.message||t('ยังเปิดรูปไม่ได้','Could not open this photo.'))}
  finally{if(opening.current===controller)opening.current=null;if(active.current)setBusy('')}
 };
 return <AccountFlowDialog label={t('รูปที่ซื้อแล้ว','Purchased Photos')} onClose={onClose}>
  <div className="purchase-surface"><section className="purchase-page purchased-photo-page">
   <header><strong>IDพร้อม <em>Studio</em></strong><button type="button" onClick={onClose} aria-label={t('ปิดรูปที่ซื้อแล้ว','Close purchased photos')}>×</button></header>
   <h1>{t('รูปที่ซื้อแล้ว','Purchased Photos')}</h1>
   {error&&<p className="purchase-error" role="status">{error}</p>}
   {needsSignIn&&<div className="purchase-error"><p role="status">{t('เข้าสู่ระบบด้วยบัญชีที่ใช้ชำระเงินหรือใช้โค้ดเพื่อเปิดรูปที่ซื้อแล้ว','Sign in with the account you used to pay or redeem the code.')}</p>{onSignIn&&<button type="button" className="purchase-secondary" onClick={onSignIn}>{t('เข้าสู่ระบบ','Sign in')}</button>}</div>}
   {!items&&!error&&!needsSignIn&&<p role="status">{t('กำลังโหลดรูปที่ซื้อแล้ว…','Loading your purchased photos…')}</p>}
   {items?.length===0&&<p>{t('ยังไม่มีไฟล์รับรูปที่เก็บไว้ในช่วง 7 วันนี้','No purchased photos are available within the last 7 days.')}</p>}
   {items?.map((item,i)=>{
    const remaining=Math.max(0,Math.ceil((Date.parse(item.expiresAt)-Date.now()-serverOffset)/86400000));
    return <article className="purchased-photo-row" key={item.id} onPointerEnter={()=>onPreloadItem?.(item)} onFocusCapture={()=>onPreloadItem?.(item)}>
     {urls[item.id]?<img src={urls[item.id]} alt={t('รูปที่ซื้อ ','Purchased photo ')+(i+1)}/>:<div className="purchased-photo-placeholder"/>}
     <div className="purchased-photo-info">
      <strong>{t('รูป ','Photo ')+item.id.slice(-6).toUpperCase()}</strong>
      <small>{new Date(item.purchasedAt).toLocaleString(locale,{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'})+(english?' (UTC+07:00)':'')}</small>
      {item.serverResult&&<small>{t('รูปจากระบบก่อนปรับใน Studio','Server photo before Studio edits')}</small>}
      <span>{english?remaining+' '+(remaining===1?'day':'days')+' remaining':'เหลือเวลาเก็บอีก '+remaining+' วัน'}</span>
     </div>
     <div className="purchased-photo-actions">
      {onEdit&&!item.photoOnly&&!item.serverResult&&<button type="button" className="purchase-secondary" disabled={!!busy} onClick={()=>edit(item)}><DeliveryIcon kind="open"/>{busy===item.id?t('กำลังเปิด…','Opening…'):t('เปิดแก้ไขรูป','Edit Photo')}</button>}
      <button type="button" className="purchase-primary" disabled={!!busy} onClick={()=>open(item)}><DeliveryIcon kind="download"/>{busy===item.id?t('กำลังเปิด…','Opening…'):t('รับรูป','Download')}</button>
     </div>
    </article>
   })}
   <p className="purchase-hint">{t('ดาวน์โหลดซ้ำได้ภายใน 7 วัน','You can download again within 7 days')}
    <span>{t('เมื่อครบกำหนด ระบบลบไฟล์รับรูปที่เก็บไว้','After that, the stored download file will be deleted')}</span>
   </p>
  </section></div>
 </AccountFlowDialog>;
}
