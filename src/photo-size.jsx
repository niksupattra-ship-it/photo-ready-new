import {downloadPhotoRect,drawDownloadPhoto} from './download-photo-crop.js';
import React,{useEffect,useRef,useState} from 'react';
import {englishPreviewEnabled} from './english-preview.js';

export const PHOTO_SIZES=[
 {id:'original',label:'ขนาดเดิม'},
 {id:'1-inch',label:'1 นิ้ว',width:25,height:33},
 {id:'1.5-inch',label:'1.5 นิ้ว',width:30,height:40},
 {id:'2-inch',label:'2 นิ้ว',width:40,height:53},
 {id:'2.5-inch',label:'2.5 นิ้ว',width:48,height:63},
 {id:'3-inch',label:'3 นิ้ว',width:62,height:78},
 {id:'2x2-inch',label:'2 × 2 นิ้ว',width:51,height:51},
 {id:'33x48',label:'33 × 48 มม.',width:33,height:48},
 {id:'35x45',label:'35 × 45 มม.',width:35,height:45}
];
// International presets use explicit physical dimensions, not Thai inch names.
export const ENGLISH_PHOTO_SIZES=[
 PHOTO_SIZES[0],
 {id:'35x45',label:'35 × 45 mm',width:35,height:45},
 {id:'intl-2x2-inch',label:'2 × 2 in',width:50.8,height:50.8},
 {id:'33x48',label:'33 × 48 mm',width:33,height:48},
 {id:'50x70',label:'50 × 70 mm',width:50,height:70}
];
export const photoSizesForLanguage=(thaiSizes=PHOTO_SIZES)=>englishPreviewEnabled()?ENGLISH_PHOTO_SIZES:thaiSizes;
const ALL_PHOTO_SIZES=[...PHOTO_SIZES,...ENGLISH_PHOTO_SIZES.filter(size=>!PHOTO_SIZES.some(thai=>thai.id===size.id))];
export const DEFAULT_PHOTO_CROP={sizeId:'original',x:.5,y:.5,zoom:1};
export function photoCropRect(width,height,size,crop){
 const ratio=size.width/size.height;
 let w=Math.min(width,height*ratio),h=w/ratio;
 const zoom=Math.max(1,Math.min(3,Number(crop.zoom)||1));w/=zoom;h/=zoom;
 const x=Math.max(w/2,Math.min(width-w/2,(Number.isFinite(crop.x)?crop.x:.5)*width));
 const y=Math.max(h/2,Math.min(height-h/2,(Number.isFinite(crop.y)?crop.y:.5)*height));
 return {x:x-w/2,y:y-h/2,width:w,height:h};
}
function loadPhoto(blob){return new Promise((resolve,reject)=>{
 const url=URL.createObjectURL(blob),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};
 img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('เปิดภาพสำหรับครอปไม่สำเร็จ'))};img.src=url;
})}
// PNG physical dimensions: 300 pixels/inch, matching the millimetre presets.
export async function withPrintResolution(blob,dpi=300){
 const bytes=new Uint8Array(await blob.arrayBuffer()),chunk=new Uint8Array(21),view=new DataView(chunk.buffer);
 view.setUint32(0,9);chunk.set([112,72,89,115],4);view.setUint32(8,Math.round(dpi/0.0254));view.setUint32(12,Math.round(dpi/0.0254));chunk[16]=1;
 let crc=0xffffffff;for(const byte of chunk.subarray(4,17)){crc^=byte;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}view.setUint32(17,(crc^0xffffffff)>>>0);
 return new Blob([bytes.subarray(0,33),chunk,bytes.subarray(33)],{type:'image/png'});
}
async function withJpegPrintResolution(blob,dpi){
 const header=new Uint8Array(await blob.slice(0,18).arrayBuffer());
 const density=Uint8Array.of(1,dpi>>8,dpi&255,dpi>>8,dpi&255);
 const hasJfif=header[2]===255&&header[3]===224&&header[6]===74&&header[7]===70&&header[8]===73&&header[9]===70&&header[10]===0;
 if(hasJfif)return new Blob([blob.slice(0,13),density,blob.slice(18)],{type:'image/jpeg'});
 const jfif=Uint8Array.of(255,224,0,16,74,70,73,70,0,1,1,...density,0,0);
 return new Blob([blob.slice(0,2),jfif,blob.slice(2)],{type:'image/jpeg'});
}

export async function cropPhotoForDownload(blob,crop,{pixelScale=1,type='image/png'}={}){
 const size=ALL_PHOTO_SIZES.find(s=>s.id===crop.sizeId);
 const jpeg=type==='image/jpeg';
 const original=!size?.width;
 const adjusted=crop.freePosition?((crop.zoom||1)!==1||(crop.x??.5)!==.5||(crop.y??.5)!==.5):(crop.zoom||1)>1;
 if(original&&!adjusted&&(!jpeg||blob.type===type))return blob;
 const img=await loadPhoto(blob),target=original?{width:img.naturalWidth,height:img.naturalHeight}:size;
 const rect=crop.freePosition?downloadPhotoRect(img.naturalWidth,img.naturalHeight,target,crop):photoCropRect(img.naturalWidth,img.naturalHeight,target,crop);
 const canvas=document.createElement('canvas');
 canvas.width=original?img.naturalWidth:Math.round(size.width/25.4*300)*pixelScale;
 canvas.height=original?img.naturalHeight:Math.round(size.height/25.4*300)*pixelScale;
 try{
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(jpeg){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)}
  if(crop.freePosition)drawDownloadPhoto(ctx,img,rect,{width:canvas.width,height:canvas.height});else ctx.drawImage(img,rect.x,rect.y,rect.width,rect.height,0,0,canvas.width,canvas.height);
  const out=await new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type===type?resolve(b):reject(Error('สร้างไฟล์รูปไม่สำเร็จ')),type,.97));
  if(original)return out;
  return jpeg?withJpegPrintResolution(out,300*pixelScale):type==='image/png'?withPrintResolution(out,300*pixelScale):out;
 }finally{canvas.width=canvas.height=1}
}

export function PhotoSizeEditor({blob,value,trial,onApply,onClose,sizes=PHOTO_SIZES,pixelScale=1,applyLabel='ใช้ขนาดนี้',busy=false,embedded=false,onChange,actions}){
 sizes=photoSizesForLanguage(sizes);
 const [crop,setCrop]=useState({...value,...(englishPreviewEnabled()&&!sizes.some(size=>size.id===value?.sizeId)?{sizeId:'original'}:{})}),[img,setImg]=useState(null),[error,setError]=useState('');
 const canvasRef=useRef(null),dialogRef=useRef(null),dragRef=useRef(null),changeRef=useRef(onChange);changeRef.current=onChange;
 useEffect(()=>{changeRef.current?.(crop)},[crop]);
 const size=sizes.find(s=>s.id===crop.sizeId)||sizes[0];
 const outputWidth=size.width?Math.round(size.width/25.4*300)*pixelScale:img?.naturalWidth,outputHeight=size.height?Math.round(size.height/25.4*300)*pixelScale:img?.naturalHeight;
 useEffect(()=>{let active=true;loadPhoto(blob).then(image=>{if(active)setImg(image)}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[blob]);
 useEffect(()=>{if(embedded)return;const before=document.activeElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';dialogRef.current?.focus();return()=>{document.body.style.overflow=overflow;before?.focus?.()}},[embedded]);
 useEffect(()=>{
  if(!img||!canvasRef.current)return;const canvas=canvasRef.current;
  const rect=size.width?photoCropRect(img.naturalWidth,img.naturalHeight,size,crop):{x:0,y:0,width:img.naturalWidth,height:img.naturalHeight};
  canvas.width=Math.round(Math.min(1000,rect.width));canvas.height=Math.round(canvas.width*rect.height/rect.width);
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(crop.freePosition)drawDownloadPhoto(ctx,img,rect,{width:canvas.width,height:canvas.height});else ctx.drawImage(img,rect.x,rect.y,rect.width,rect.height,0,0,canvas.width,canvas.height);
 },[img,size,crop]);
 const move=e=>{
  const drag=dragRef.current;if(!drag||!img||!size.width)return;
  const rect=photoCropRect(img.naturalWidth,img.naturalHeight,size,drag.crop);
  const next={...drag.crop,x:drag.crop.x-(e.clientX-drag.x)*rect.width/drag.width/img.naturalWidth,y:drag.crop.y-(e.clientY-drag.y)*rect.height/drag.height/img.naturalHeight};
  const bounded=photoCropRect(img.naturalWidth,img.naturalHeight,size,next);
  setCrop({...next,x:(bounded.x+bounded.width/2)/img.naturalWidth,y:(bounded.y+bounded.height/2)/img.naturalHeight});
 };
 const zoom=n=>setCrop(c=>({...c,zoom:Math.max(1,Math.min(3,n))}));
 const keyDown=e=>{if(e.key==='Escape'){e.stopPropagation();if(!busy)onClose()}if(e.key==='Tab'){const nodes=[...dialogRef.current.querySelectorAll('button:not(:disabled),input:not(:disabled)')];const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialogRef.current)){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};
 const content=<section ref={dialogRef} className={"photo-size-dialog"+(embedded?" photo-size-embedded":"")} role={embedded?undefined:"dialog"} aria-modal={embedded?undefined:true} aria-labelledby={embedded?undefined:"photo-size-title"} tabIndex={embedded?undefined:-1} onKeyDown={embedded?undefined:keyDown}>
   <header><div><h2 id={embedded?undefined:"photo-size-title"}>{embedded?"ปรับขนาดรูป":"ขนาดรูป"}</h2>{!embedded&&<p>ตัวอย่างก่อนดาวน์โหลด</p>}</div>{!embedded&&<button type="button" className="photo-size-close" aria-label="ปิดเลือกขนาดรูป" disabled={busy} onClick={onClose}>×</button>}</header>
   <div className="photo-size-body"><div className="photo-size-preview">
    {error?<p role="alert">{error}</p>:!img?<p role="status">กำลังเตรียมภาพ…</p>:<div className={'photo-size-canvas-wrap '+(size.width?'croppable':'')} style={{'--photo-crop-ratio':size.width?size.width/size.height:img.naturalWidth/img.naturalHeight,aspectRatio:size.width?`${size.width}/${size.height}`:`${img.naturalWidth}/${img.naturalHeight}`}} onPointerDown={e=>{if(!size.width||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);const box=e.currentTarget.getBoundingClientRect();dragRef.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:box.width,height:box.height,crop:{...crop}}}} onPointerMove={move} onPointerUp={()=>{dragRef.current=null}} onPointerCancel={()=>{dragRef.current=null}} onLostPointerCapture={()=>{dragRef.current=null}}>
     <canvas ref={canvasRef} aria-label="ตัวอย่างรูปตามขนาดที่เลือก"/>{size.width&&<div className="photo-size-guides" aria-hidden="true"/>}{trial&&<div className="trial-watermark-grid" aria-hidden="true">{Array.from({length:64},(_,i)=><span key={i}>ตัวอย่าง IDพร้อม</span>)}</div>}
    </div>}
   </div><div className="photo-size-controls">{pixelScale!==1&&outputWidth&&<p aria-live="polite">ไฟล์ดาวน์โหลด {outputWidth} × {outputHeight} px</p>}<div className="photo-size-options" role="group" aria-label="เลือกขนาดรูป">{sizes.map(s=><button type="button" key={s.id} className={crop.sizeId===s.id?'selected':''} aria-pressed={crop.sizeId===s.id} onClick={()=>setCrop({...DEFAULT_PHOTO_CROP,sizeId:s.id})}><strong>{s.label}</strong>{s.width&&<small>{s.width} × {s.height} มม.</small>}</button>)}</div>
    {(size.width||!embedded)&&<div className="photo-size-adjustments">{size.width?<><p className="photo-size-hint">จัดตำแหน่งและขนาดรูปในกรอบ</p><div className="photo-size-zoom"><button type="button" aria-label="ลดซูมครอป" disabled={crop.zoom<=1} onClick={()=>zoom(crop.zoom-.1)}>−</button><input aria-label="ซูมครอป" type="range" min="1" max="3" step=".01" value={crop.zoom} onChange={e=>zoom(Number(e.target.value))}/><button type="button" aria-label="เพิ่มซูมครอป" disabled={crop.zoom>=3} onClick={()=>zoom(crop.zoom+.1)}>+</button><output>{Math.round(crop.zoom*100)}%</output></div><button type="button" className="photo-size-reset" onClick={()=>setCrop({...DEFAULT_PHOTO_CROP,sizeId:size.id})}>จัดตำแหน่งใหม่</button></>:<p className="photo-size-hint">ใช้รูปขนาดเดิมโดยไม่ครอป</p>}</div>}
    {actions&&<div className="photo-size-delivery-actions">{actions({crop,ready:Boolean(img)&&!error})}</div>}
   </div></div>{!embedded&&<footer><button type="button" disabled={busy} onClick={onClose}>ยกเลิก</button><button type="button" className="photo-size-apply" disabled={busy||!img||!!error} onClick={()=>onApply(crop)}>{busy?'กำลังเตรียมไฟล์…':applyLabel}</button></footer>}
  </section>;
 return embedded?content:<div className="photo-size-overlay" onPointerDown={e=>{e.stopPropagation();if(e.target===e.currentTarget&&!busy)onClose()}}>{content}</div>;
}

