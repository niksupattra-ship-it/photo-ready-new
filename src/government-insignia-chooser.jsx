import React,{useEffect,useState} from 'react';
import {cleanNameplateText,KHAKI_NAMEPLATE_TEXT_LIMIT} from './khaki-nameplate.js';
import thumbnailMap from './studio-thumbnail-map.json';
import {POLICE_RANKS,POLICE_COLLAR_RIGHT,POLICE_COLLAR_LEFT,selectedPoliceChestPinIds} from './police-insignia.js';
import './government-insignia-chooser.css';

export function KhakiNameplateForm({value,onApply,busy=false}){
 const savedName=value?.name||'',savedPosition=value?.position||'';
 const [name,setName]=useState(savedName),[position,setPosition]=useState(savedPosition),[error,setError]=useState('');
 useEffect(()=>{setName(savedName);setPosition(savedPosition);setError('')},[savedName,savedPosition]);
 const apply=event=>{
  event.preventDefault();
  const nextName=cleanNameplateText(name),nextPosition=cleanNameplateText(position);
  if(!nextName)return;
  setError(onApply({name:nextName,position:nextPosition})||'');
 };
 const remove=()=>{
  const error=onApply(null);
  if(error){setError(error);return}
  setName('');setPosition('');setError('');
 };
 return <form className="idprom-khaki-nameplate" aria-label="แก้ไขป้ายชื่อ" onSubmit={apply}>
  <label>ชื่อ<input type="text" autoComplete="off" maxLength={KHAKI_NAMEPLATE_TEXT_LIMIT} value={name} onChange={e=>{setName(e.target.value);setError('')}} disabled={busy}/></label>
  <label>ตำแหน่ง (ไม่บังคับ)<input type="text" autoComplete="off" maxLength={KHAKI_NAMEPLATE_TEXT_LIMIT} value={position} onChange={e=>{setPosition(e.target.value);setError('')}} disabled={busy}/></label>
  {error&&<p role="alert">{error}</p>}
  <div>
   <button type="submit" disabled={busy||!cleanNameplateText(name)}>ตกลง</button>
   {value&&<button type="button" disabled={busy} onClick={remove}>ล้างข้อความ</button>}
  </div>
 </form>;
}

// This panel uses the existing Studio asset library and its undo/export path.
// It never creates an AI job or chooses a civil-service rank for the customer.
export function GovernmentInsigniaChooser({collarPins=[],chestPins=[],ribbons=[],selected={},pendingSelection=null,busy=false,onChoose,onClose,quickResult=false,compactStudio=false,placementReview=false,onRealDetails=null,realDetailsActive=false,realDetailShouldersOnly=false,nameplate=null,police=false,initialTab=null}){
 const [activeTab,setTab]=useState(initialTab||(police?'rank':'collar'));
 const collarTabs=police?[['rank','ยศ'],['policeRight','ปกคอขวา'],['policeLeft','ปกคอซ้าย']]:[['collar','ปกคอ']];
 const tabs=[...collarTabs,['chest','เข็มติดอก'],['ribbon','แพรแถบ'],...(onRealDetails?[['details',realDetailShouldersOnly?'เครื่องหมายบ่า':'กระดุม/บ่า']]:[]),...(nameplate?[['nameplate','ป้ายชื่อ']]:[])];
 const tab=tabs.some(([id])=>id===activeTab)?activeTab:tabs[0][0];
 const options={collar:collarPins,chest:chestPins,ribbon:ribbons,rank:POLICE_RANKS,policeRight:POLICE_COLLAR_RIGHT,policeLeft:POLICE_COLLAR_LEFT}[tab]||[];
 const selectedIds=police&&tab==='chest'?selectedPoliceChestPinIds(selected.chest):[selected[tab]].filter(Boolean);
 const pending=id=>pendingSelection?.kind===tab&&pendingSelection.id===id;
 // Use prebuilt small WebP menu images. Preserve the original PNG files
 // and paired left/right images for actual placement and full Studio.
 const previewImage=option=>option.previewLeft||option.left||option.src||option.preview;
 const quickPreview=option=>thumbnailMap[previewImage(option)]||previewImage(option);
 return <section className={'idprom-government-insignia'+(quickResult?' idprom-government-insignia--quick':'')+(compactStudio?' idprom-government-insignia--studio':'')} aria-label={police?'เครื่องหมายและป้ายชื่อตำรวจ':'เลือกเครื่องหมายชุดข้าราชการ'}>
  {!quickResult&&!compactStudio&&<header className="idprom-government-insignia-head">
   <div><h3>เครื่องหมายข้าราชการ</h3><p>แตะเครื่องหมายที่ต้องการ ระบบจะจัดวางบนรูปที่สร้างแล้ว</p></div>
   {onClose&&<button type="button" onClick={onClose} aria-label="ปิดเครื่องหมาย">×</button>}
  </header>}
  <nav className="idprom-government-insignia-tabs" aria-label="ประเภทเครื่องหมาย">
   {tabs.map(([id,label])=><button type="button" key={id} className={tab===id?'selected':''} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}
  </nav>
  {tab==='nameplate'&&nameplate?<KhakiNameplateForm key={nameplate.id} {...nameplate} busy={busy}/>:tab==='details'&&onRealDetails?<div className="idprom-government-real-details">
   <button type="button" disabled={busy} onClick={onRealDetails}>{realDetailsActive?(realDetailShouldersOnly?'ใช้เครื่องหมายบ่าเดิม':'ใช้รายละเอียดภาพ AI เดิม'):(realDetailShouldersOnly?'วางเครื่องหมายบ่าจากชุดจริง':'วางกระดุมและบ่าจากชุดจริง')}</button>
  </div>:<>
   <div className="idprom-government-insignia-options">
    <button type="button" className={!selectedIds.length?'selected':''} disabled={busy} aria-busy={pending(null)||undefined} onClick={()=>onChoose(tab,null)}>
     <span className="idprom-government-empty" aria-hidden="true">∅</span><span>ไม่ติด</span>
    </button>
    {options.map((option,i)=><button type="button" key={option.id||option.src||option.left} className={selectedIds.includes(option.id)?'selected':''} disabled={busy} aria-pressed={selectedIds.includes(option.id)} aria-busy={pending(option.id)||undefined} onClick={()=>onChoose(tab,option)}>
     <span className="idprom-government-option-images">
      <img src={quickResult?quickPreview(option):previewImage(option)}
       loading={quickResult&&i<6?'eager':'lazy'}
       fetchPriority={quickResult&&i<3?'high':'auto'}
       width="56" height="56" decoding="async" alt=""
       onError={quickResult?e=>{const fallback=previewImage(option);if(e.currentTarget.dataset.fallback)return;e.currentTarget.dataset.fallback='1';e.currentTarget.src=fallback}:undefined}/>
      {!quickResult&&tab==='collar'&&option.right&&<img src={option.previewRight||option.right} loading="lazy" decoding="async" alt=""/>}
     </span>
     <span>{option.name||option.title||'เครื่องหมาย'}</span>
    </button>)}
   </div>
   {!options.length&&<p className="idprom-government-insignia-note">ไม่มีเครื่องหมายในหมวดนี้</p>}
   {!quickResult&&!compactStudio&&<p className="idprom-government-insignia-help">เลือกแล้วแสดงบนภาพทันที ไม่เรียก AI ใหม่ · ตรวจชนิดเครื่องหมายและสิทธิ์ที่ได้รับจริงก่อนดาวน์โหลด</p>}
  </>}
  {onClose&&<button className="idprom-government-insignia-done" type="button" onClick={onClose}>เสร็จแล้ว · กลับไปดูรูป</button>}
 </section>;
}
