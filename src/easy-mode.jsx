import {FittedPreviewWatermark} from './preview-watermark.jsx';
import {EnglishExamplePhoto} from './english-example-photo.jsx';
import {AutoHairTile} from './auto-hair-tile.jsx';
import {firstGenerationHairFor} from '../hairstyle-catalog.js';
import {ProcessingIndicator} from './processing-indicator.jsx';
import {PHOTO_EDITING_TITLE,PHOTO_EDITING_WAIT,photoEditingStage} from './processing-copy.js';
import {hairPickerPreview} from './hair-picker-preview.js';
import {backgroundPickerPreview} from './background-picker-preview.js';
import {EasyPreviewImage} from './easy-preview-image.jsx';
import {IdpromSimpleHome} from './idprom-simple-home.jsx';
import {ThaiMobileJourney} from './thai-mobile-journey.jsx';
import './idprom-simple-flow.css';
import {easyPreviewWarmer} from './easy-preview-warmup.js';
import {outfitChoicePreview,outfitPickerPreview,isJobOutfit} from './outfit-choice-preview.js';
import {englishPreviewEnabled,insigniaForLanguage} from './english-preview.js';
import {uniformMatchesSearch} from './uniform-search.js';
import React,{useEffect,useRef,useState} from 'react';
import './easy-mode.css';
import {FemaleFaceCompare} from './female-face-compare.jsx';
import {StudioToolIcon} from './studio-icons.jsx';

/* Lightweight local SVG icons: no font files or new dependencies. */
export function EasyUIIcon({kind,size=22}){
 const drawings={
  adjust:<><path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/></>,
  type:<><circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></>,
  hair:<><path d="M5 11c0-5 3-8 7-8s7 3 7 8v8m-14 0v-8"/><path d="M6 13c1-2 2-3 4-4 3 2 5 2 8 1v4c0 4-2.5 7-6 7s-6-3-6-7"/></>,
  suit:<><path d="m8 4-5 3-1 6 4 2 2-3v9h8v-9l2 3 4-2-1-6-5-3-4 4z"/></>,
  background:<><rect x="3" y="3.5" width="18" height="17" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 18 5-5 3.5 3 3.5-4 4 5"/></>,
  insignia:<><circle cx="12" cy="9" r="5"/><circle cx="12" cy="9" r="2"/><path d="m8.5 13-2 9 5.5-3 5.5 3-2-9"/></>,
  head:<><path d="M5 12c-.5-4.8 2-8.5 7-8.5s7.5 3.7 7 8.5"/><path d="M6 13c2-1 3-3 3.5-5 3 3 5.7 3.8 8.5 4.5v3.4a6 6 0 0 1-12 0z"/></>,
  neck:<><path d="m8 4-5 3-1 6 4 2 2-3v9h8v-9l2 3 4-2-1-6-5-3-4 4z"/></>,
  detail:<><path d="m12 2 1.7 5.4L19 9l-5.3 1.6L12 16l-1.7-5.4L5 9l5.3-1.6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>,
  horizontal:<><path d="M3 12h18m-18 0 4-4m-4 4 4 4m14-4-4-4m4 4-4 4"/></>,
  vertical:<><path d="M12 3v18m0-18L8 7m4-4 4 4m-4 14-4-4m4 4 4-4"/></>,
  scale:<><path d="M4 9V4h5M4 4l6 6m10 5v5h-5m5 0-6-6M4 15v5h5m-5 0 6-6m10-5V4h-5m5 0-6 6"/></>,
  rotation:<><path d="M4 11a8 8 0 1 1 2 7"/><path d="M4 4v7h7"/></>,
  reset:<><path d="M3 11a9 9 0 1 1 3 7"/><path d="M3 4v7h7"/></>,
  download:<><path d="M12 3v12m0 0-5-5m5 5 5-5M4 17v3h16v-3"/></>,
  check:<><path d="m4 12 5 5L20 6"/></>
 };
 return <svg className="easy-ui-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{drawings[kind]||drawings.adjust}</svg>;
}

// The editor remains mounted: all edits, rights checks and exports use the same job.
export function EasyMode({trialCardStrip,adjustments,insignia,resultInsignia,insigniaHandles,onInsigniaStart,onInsigniaTransform,onInsigniaEnd,governmentResult=false,canvasRef,resultCanvasSize,renderVersion,sourcePreview,hasResult,watermarked,ready,busy,processing,status,gender,hairs,selectedHair,templates,backgrounds,currentSuit,pendingSuit='',suitLoading=false,suitPolicy={limited:false,choices:[]},suitChoiceLimit=3,currentBackground,progress=0,onCancelProcess,onUpload,onSourceFile,onHair,onGenerateHair,onConfirmHair,choicesReady=true,hairSelectionPending=false,thaiHairConfirmation=false,finishChangePending=false,onSuit,onBackground,onDownload,onStudio,onHome,onSelectPhotoType,onSelectFaceFinish,onStudioIntent,studioOpening=false,studioOpenError=false,photoTypeSelected=false,faceFinish='natural',memberMenu=null}){
 const preview=useRef(null),modalPreview=useRef(null),stepPreview=useRef(null),[adjustOpen,setAdjustOpen]=useState(false),[tab,setTab]=useState(hasResult?'adjust':'type'),[choice,setChoice]=useState(()=>!englishPreviewEnabled()&&gender==='female'?firstGenerationHairFor('female'):''),[group,setGroup]=useState(''),[suitSearch,setSuitSearch]=useState('');
 useEffect(()=>{const src=canvasRef.current;if(!src)return;const draw=()=>{if(!src.width||!src.height)return;for(const dst of [preview.current,modalPreview.current]){if(!dst)continue;if(dst.width!==src.width||dst.height!==src.height){dst.width=src.width;dst.height=src.height}const ctx=dst.getContext('2d');ctx.clearRect(0,0,dst.width,dst.height);ctx.drawImage(src,0,0)}const thumb=stepPreview.current;if(thumb){thumb.width=60;thumb.height=80;const ctx=thumb.getContext('2d');ctx.clearRect(0,0,60,80);ctx.drawImage(src,0,0,60,80)}};src.addEventListener('studio-paint',draw);const frame=requestAnimationFrame(draw);return()=>{src.removeEventListener('studio-paint',draw);cancelAnimationFrame(frame)}},[canvasRef,hasResult,sourcePreview,renderVersion]);
 useEffect(()=>{setChoice(!englishPreviewEnabled()&&gender==='female'?firstGenerationHairFor('female'):'')},[sourcePreview,gender]);
 const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)').matches),[wizard,setWizard]=useState(false),[collapsed,setCollapsed]=useState(false);
 useEffect(()=>{const mq=window.matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)');const update=()=>setMobile(mq.matches);mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update)},[]);
 useEffect(()=>{if(hasResult){setTab('adjust');setWizard(false);setCollapsed(window.matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)').matches)}},[hasResult]);
 const guidedSource=useRef(null);
 useEffect(()=>{if(sourcePreview&&!hasResult&&!busy&&!processing&&guidedSource.current!==sourcePreview){guidedSource.current=sourcePreview;setTab('type');setWizard(true);setCollapsed(false)}},[sourcePreview,hasResult,busy,processing]);
 const wasProcessing=useRef(false);
 useEffect(()=>{if(wasProcessing.current&&!processing&&hasResult){setWizard(false);setTab('adjust');if(mobile){setCollapsed(true);setAdjustOpen(englishPreviewEnabled())}}wasProcessing.current=Boolean(processing)},[processing,hasResult,mobile]);
 useEffect(()=>{if(processing){setAdjustOpen(false);setWizard(false);if(mobile)setCollapsed(true)}},[processing,mobile]);
 const wizardOpen=wizard&&!hasResult&&Boolean(sourcePreview)&&!processing;
 const wizardTabs=englishPreviewEnabled()?['type','suit','background']:thaiHairConfirmation?['type','suit','hair']:['type','suit'];
 const wizardTitles={type:'เลือกรูปแบบ',hair:'เลือกทรงผม',suit:'เลือกชุด',background:'เลือกพื้นหลัง'};
 const wizardIndex=wizardTabs.indexOf(tab);
 const hairReady=!thaiHairConfirmation||gender!=='female'||choicesReady;
 const typeReady=Boolean(photoTypeSelected);
 const suitReady=Boolean(currentSuit&&!suitLoading);
 const wizardNextAllowed=ready&&!busy&&(tab==='type'?typeReady:tab==='hair'?hairReady:tab==='suit'?suitReady:true);
 const wizardCreateReady=Boolean(sourcePreview&&ready&&!busy&&typeReady&&hairReady&&suitReady);
 const nextWizardStep=()=>{if(!wizardNextAllowed||wizardIndex<0||wizardIndex>=wizardTabs.length-1)return;setTab(wizardTabs[wizardIndex+1]);};
 const createWizardPhoto=()=>{if(!wizardCreateReady||tab!==wizardTabs[wizardTabs.length-1])return;
  if(thaiHairConfirmation)onGenerateHair?.(choice||selectedHair||'');
  else onHair?.();
 };
 const openTab=name=>{if(mobile&&processing)return;if(mobile&&!hasResult&&sourcePreview&&wizardTabs.includes(name)){setAdjustOpen(false);setTab(name);setCollapsed(false);setWizard(true);return}if(mobile&&name==='adjust'&&hasResult){setTab('adjust');setCollapsed(true);setAdjustOpen(true);return}setAdjustOpen(false);setCollapsed(mobile&&tab===name&&!collapsed);setTab(name)};
 useEffect(()=>{if(!adjustOpen)return;const close=e=>{if(e.key==='Escape')setAdjustOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[adjustOpen]);
 useEffect(()=>{if(!adjustOpen||!canvasRef.current||!modalPreview.current)return;const src=canvasRef.current,dst=modalPreview.current;dst.width=src.width;dst.height=src.height;dst.getContext('2d').drawImage(src,0,0)},[adjustOpen,renderVersion,canvasRef]);
 const dismissPanels=()=>{if(!mobile)return;setWizard(false);setCollapsed(true);setAdjustOpen(false)};
 const outsidePanel=e=>{if(e.target.closest?.('.easy-options,.easy-adjust-sheet,.easy-header,.easy-upload,.easy-change'))return;dismissPanels()};
 const choices=hairs;
 const suitCategory=t=>{const g=t.group||'';if(/สมัคร|เชิ้ต|เชิ้ด|สูท/.test(g))return 'สมัครงาน';if(/นักเรียน|นักศึกษา/.test(g))return 'นักเรียน / นักศึกษา';if(/ข้าราชการ|ราชการ/.test(g))return 'ข้าราชการ';if(/ครุย/.test(g))return 'ชุดครุย';return g||'ชุดอื่น ๆ'};
 const eligibleTemplates=templates.filter(t=>['ข้าราชการ','ชุดครุย'].includes(suitCategory(t))||!t.gender||t.gender===gender);
 const preferredCategories=['สมัครงาน','นักเรียน / นักศึกษา','ข้าราชการ','ชุดครุย'];
 const availableCategories=[...new Set(eligibleTemplates.map(suitCategory))];
 const groups=[...preferredCategories.filter(g=>availableCategories.includes(g)),...availableCategories.filter(g=>!preferredCategories.includes(g))];
 const suitLimitReached=Boolean(suitPolicy.limited&&(suitPolicy.choices||[]).length>=suitChoiceLimit);
 const visibleTemplates=eligibleTemplates.filter(t=>(!group||suitCategory(t)===group)&&uniformMatchesSearch(t,suitSearch));
 const [previewIntent,setPreviewIntent]=useState('');
 const categoryPreviews=groups.map(category=>{const t=eligibleTemplates.find(option=>suitCategory(option)===category);return outfitPickerPreview(t,t?.preview||t?.src||t?.template)});
 const predictedPreviews=tab==='suit'&&!group&&!suitSearch.trim()&&previewIntent?
  eligibleTemplates.filter(t=>suitCategory(t)===previewIntent).slice(0,8).map(t=>outfitPickerPreview(t,t.preview||t.src||t.template)):
  tab==='type'||tab==='adjust'||tab==='background'?[...(englishPreviewEnabled()?[]:choices.slice(0,8).map(h=>hairPickerPreview(h.src))),...categoryPreviews]:
  tab==='hair'?categoryPreviews:[];
 const warmKey=sourcePreview||hasResult?predictedPreviews.join('|'):'';
 useEffect(()=>{
  if(!warmKey||busy||processing||navigator.connection?.saveData)return;
  let request;
  // Let the current render finish first. Two low-priority requests at a time
  // prepare only the next visible options; changing tabs drops queued work.
  const timer=setTimeout(()=>{request=easyPreviewWarmer.warm(warmKey.split('|'))},120);
  return()=>{clearTimeout(timer);request?.cancel()};
 },[warmKey,busy,processing]);
 const selectedSuit=templates.find(t=>t.template===currentSuit);
 const suitName=selectedSuit?.name;
 const hairSelection=hasResult?(selectedHair||''):choice;
 const chosenHair=choices.find(h=>h.id===hairSelection);
 const chosenBackground=backgrounds.find(b=>b.id===currentBackground);
 const backgroundColor=/^custom-color-[a-f\d]{6}$/i.test(currentBackground||'')?'#'+currentBackground.slice(-6):null;
 const steps=[
  {label:'อัปโหลดรูป',src:sourcePreview,kind:'upload'},
  {label:'ชนิดรูป',kind:'type',tab:'type',detail:photoTypeSelected?(gender==='female'?'ผู้หญิง · แต่งหน้าอัตโนมัติ':'ผู้ชาย'):'เลือกรูปแบบ'},
  ...(thaiHairConfirmation?[{label:'ทรงผม',src:hairPickerPreview(chosenHair?.src),none:Boolean(sourcePreview||hasResult)&&!hairSelection,kind:(sourcePreview||hasResult)&&!hairSelection?'none':'hair',tab:'hair',detail:hairSelection?chosenHair?.name:'ระบบเลือกให้'}]:[]),
  {label:'ชุด',src:outfitPickerPreview(selectedSuit,selectedSuit?.preview||selectedSuit?.src||currentSuit),kind:'suit',tab:'suit',detail:suitName},
  {label:'พื้นหลัง',src:backgroundPickerPreview(chosenBackground?.src),color:backgroundColor,kind:'background',tab:'background',detail:chosenBackground?.name},
  {label:'สร้างรูป',result:hasResult,kind:'process'}
 ];
 const step=hasResult||processing?steps.length-1:sourcePreview?Math.max(1,steps.findIndex(item=>item.tab===tab)):0;
 // These duplicate notices stay in the live region; existing rights and save flows are unchanged.
 const quietStatus=['รูปนี้ยังไม่ได้รับเครดิตดาวน์โหลด กรุณาเลือกแพ็กเกจ','ดาวน์โหลดรูปแล้ว แต่บันทึกงานไม่สำเร็จ กรุณากดบันทึกอีกครั้ง'].includes(status);
 // Keep other actionable failures above the editor; routine status uses no layout space.
 const actionableStatus=!quietStatus&&/ไม่สำเร็จ|ไม่ได้|ไม่พบ|ไม่ถูกต้อง|ไม่รองรับ|ไม่ครบ|ไม่พร้อม|ไม่ตรง|ต้องใช้|กรุณา|ปลดล็อกเลเยอร์|ปลดล็อกก่อน|เลเยอร์เต็ม|error|failed|network/i.test(status||'');


 // Homepage presentation is separate from the mounted editor and its wizard.
 // The same upload callback still opens the native file chooser directly.
 if(!englishPreviewEnabled()&&(sourcePreview||hasResult)&&templates.length)return <ThaiMobileJourney trialCardStrip={trialCardStrip} sourcePreview={sourcePreview} canvasRef={canvasRef} resultCanvasSize={resultCanvasSize} renderVersion={renderVersion} hasResult={hasResult} watermarked={watermarked} processing={processing} progress={progress} busy={busy} ready={ready} status={status} gender={gender} photoTypeSelected={photoTypeSelected} onSelectPhotoType={onSelectPhotoType} templates={templates} currentSuit={currentSuit} onSuit={onSuit} backgrounds={backgrounds} currentBackground={currentBackground} onBackground={onBackground} suitLoading={suitLoading} suitPolicy={suitPolicy} suitChoiceLimit={suitChoiceLimit} hairs={hairs} selectedHair={selectedHair} onHair={onHair} onGenerateHair={onGenerateHair} onConfirmHair={onConfirmHair} choicesReady={choicesReady} faceFinish={faceFinish} onSelectFaceFinish={onSelectFaceFinish} governmentResult={governmentResult} insignia={insignia} resultInsignia={resultInsignia} insigniaHandles={insigniaHandles} onInsigniaStart={onInsigniaStart} onInsigniaTransform={onInsigniaTransform} onInsigniaEnd={onInsigniaEnd} onDownload={onDownload} onStudio={onStudio} onUpload={onUpload} onSourceFile={onSourceFile} onCancelProcess={onCancelProcess} memberMenu={memberMenu}/>;
 if(!englishPreviewEnabled()&&!hasResult&&!templates.length)return <IdpromSimpleHome onUpload={onUpload} loading={busy||processing} sourcePreview={sourcePreview} status={status} memberMenu={memberMenu}/>;
 if(!sourcePreview&&!hasResult&&!templates.length)return <div onPointerDown={outsidePanel} className="easy-mode easy-landing-page">
  <header className="easy-header"><button className="easy-brand" onClick={onHome} aria-label="กลับหน้าหลัก">IDพร้อม<span>+</span></button><div className="easy-header-actions">{memberMenu}<button className="easy-studio" onPointerEnter={onStudioIntent} onFocus={onStudioIntent} onPointerDown={onStudioIntent} onClick={onStudio} disabled={busy}>{studioOpening?'กำลังเปิด…':studioOpenError?'ลองอีกครั้ง':'เข้า Studio ↗'}</button></div></header>
  <main className="easy-main easy-landing-main">
   <div className="easy-intro"><h1>สร้างรูปติดบัตร<span>ได้ง่าย ๆ ด้วยตัวเอง</span></h1><p>เลือกสไตล์ที่เหมาะกับคุณ สำหรับสมัครงาน ข้าราชการ นักศึกษา และชุดครุย</p></div>
   {actionableStatus?<p className="easy-feedback-alert" role="alert">{status}</p>:<span className="easy-status-live" role="status" aria-live="polite">{status}</span>}
   <section className="easy-landing-hero" aria-label="เริ่มสร้างรูปและดูตัวอย่าง">
    <div className="easy-landing-start">
     <div className="easy-upload easy-landing-upload">
      <div className="easy-upload-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 19H6a4 4 0 0 1-.3-8A6.5 6.5 0 0 1 18 10a4.5 4.5 0 0 1 0 9h-1M12 20V11m-3 3 3-3 3 3"/></svg></div>
      <h2>เริ่มสร้างรูปติดบัตร</h2>
      <button className="easy-primary" disabled={!ready||busy} onClick={onUpload}>อัปโหลดรูป</button>
      <p className="easy-landing-photo-hint">ใช้รูปหน้าตรง แสงสว่างชัดเจน และไม่มีสิ่งบดบังใบหน้า</p>
     </div>
     <p className="easy-landing-payment"><EasyUIIcon kind="download" size={18}/><span>ดูตัวอย่างก่อน เลือกแพ็กเกจเพื่อดาวน์โหลดรูปไม่มีลายน้ำ</span></p>
    </div>
    <div className="easy-landing-examples">
     <p className="easy-landing-example-heading">จากรูปต้นฉบับ สู่รูปพร้อมใช้งาน</p>
     <div className="easy-landing-samples">
      <figure>{englishPreviewEnabled()?<EnglishExamplePhoto id="original-v2" alt="Original photo before editing"/>:<img src="/assets/home-previews/easy-job-v20261030.webp" width="483" height="640" decoding="async" fetchPriority="high" alt="ตัวอย่างรูปชุดสมัครงาน"/>}<figcaption>{englishPreviewEnabled()?"Original photo":"ชุดสมัครงาน"}</figcaption></figure>
      <figure>{englishPreviewEnabled()?<EnglishExamplePhoto id="natural-v2" alt="Natural studio photo without makeup"/>:<img src="/assets/home-previews/easy-government-v20261030.webp" width="483" height="640" decoding="async" alt="ตัวอย่างรูปชุดข้าราชการ"/>}<figcaption>{englishPreviewEnabled()?'Natural finish':'ชุดข้าราชการ'}</figcaption></figure>
      <figure>{englishPreviewEnabled()?<EnglishExamplePhoto id="makeup-v2" alt="Studio photo with natural makeup"/>:<img className="easy-landing-original-photo" src="/assets/home-previews/easy-original-v20261031.webp" width="480" height="640" decoding="async" alt="รูปต้นฉบับก่อนเปลี่ยนชุด"/>}<figcaption>{englishPreviewEnabled()?"Makeup finish":"รูปต้นฉบับ"}</figcaption></figure>
     </div>
    </div>
   </section>
  </main>
 </div>;

 return <div onPointerDown={outsidePanel} className={"easy-mode"+(mobile&&!englishPreviewEnabled()?" idprom-thai-flow":"")+(mobile&&hasResult&&!englishPreviewEnabled()?" idprom-thai-results":"")+(mobile&&adjustOpen&&hasResult?" easy-adjust-open":"")+(mobile&&processing?" easy-is-processing":"")+(!sourcePreview&&!hasResult&&templates.length?" easy-awaiting-photo":"")}>{wizardOpen&&mobile&&<div className="easy-wizard-backdrop" onClick={dismissPanels}/>}<header className="easy-header"><button className="easy-brand" onClick={onHome} aria-label="กลับหน้าหลัก">IDพร้อม<span>+</span></button><div className="easy-header-actions">{memberMenu}<button className="easy-studio" onPointerEnter={onStudioIntent} onFocus={onStudioIntent} onPointerDown={onStudioIntent} onClick={onStudio} disabled={busy}>{studioOpening?'กำลังเปิด…':studioOpenError?'ลองอีกครั้ง':'เข้า Studio ↗'}</button></div></header><main className="easy-main"><div className="easy-intro"><h1>สร้างรูปติดบัตร<span>ได้ง่าย ๆ ด้วยตัวเอง</span></h1>{englishPreviewEnabled()&&<p>อัปโหลดรูป เลือกทรงผม เลือกชุด และดาวน์โหลด</p>}</div><ol className="easy-steps" aria-label="ขั้นตอนและตัวเลือกที่เลือก">{steps.map((item,i)=><li key={item.label} className={i<=step?'active':''} aria-current={i===step?'step':undefined} title={item.detail||item.label}><span className={"easy-step-preview"+(item.src||item.color||item.result||item.none?' has-preview':'')}><b>{i+1}</b>{item.result?<><canvas ref={stepPreview} aria-label="รูปที่ประมวลผลแล้ว"/>{watermarked&&<span className="easy-step-watermark" aria-hidden="true">ตัวอย่าง<br/>IDพร้อม</span>}</>:item.src?<img src={item.src} alt={item.detail||item.label} draggable="false"/>:item.color?<span className="easy-step-color" style={{backgroundColor:item.color}}/>:<StudioToolIcon kind={item.kind==='hair'||item.kind==='suit'||item.kind==='background'?'none':item.kind==='type'?'head':item.kind}/>}</span><span className="easy-step-label">{item.label}</span></li>)}</ol>{actionableStatus?<p className="easy-feedback-alert" role="alert">{status}</p>:<span className="easy-status-live" role="status" aria-live="polite">{status}</span>}{!sourcePreview&&!hasResult&&!templates.length&&<section className="easy-landing-hero" aria-label="แนะนำบริการ"><div className="easy-landing-copy"><ul><li>เปลี่ยนทรงผม ชุด และพื้นหลังได้</li><li>สำหรับสมัครงาน ข้าราชการ และนักศึกษา</li><li>ปรับแต่งรูปได้ตามต้องการ</li></ul></div><div className="easy-landing-samples"><div><div className="easy-original-sample" role="img" aria-label="ตัวอย่างรูปต้นฉบับรวบผม ไม่แต่งหน้า"/><small>รูปต้นฉบับ</small></div><div><img src="/assets/home-previews/easy-job-v20261029.webp" alt="ตัวอย่างรูปสมัครงาน"/><small>รูปสมัครงาน</small></div><div className="easy-desktop-example"><img src="/assets/home-previews/easy-shirt-v20261029.webp" alt="ตัวอย่างรูปเชิ้ตหญิง"/><small>เชิ้ตหญิง</small></div><div className="easy-desktop-example"><img src="/assets/home-previews/easy-government-v20261029.webp" alt="ตัวอย่างรูปชุดข้าราชการ"/><small>ข้าราชการ</small></div></div></section>}<div className={"easy-layout"+(mobile&&collapsed&&!wizardOpen?" easy-collapsed":"")}><section className="easy-preview-card">{mobile&&hasResult&&!englishPreviewEnabled()&&<div className="idprom-simple-result-heading"><strong>รูปของคุณพร้อมแล้ว</strong><span>พอใจแล้วรับรูป หรือเลือกปรับต่อ</span></div>}{!sourcePreview&&!hasResult?<div className="easy-upload"><div className="easy-upload-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 19H6a4 4 0 0 1-.3-8A6.5 6.5 0 0 1 18 10a4.5 4.5 0 0 1 0 9h-1M12 20V11m-3 3 3-3 3 3"/></svg></div><h2>เริ่มสร้างรูปติดบัตร</h2><button className="easy-primary" disabled={!ready||busy} onClick={onUpload}>อัปโหลดรูป</button><p>ใช้รูปหน้าตรง แสงสว่างชัดเจน และไม่มีสิ่งบดบังใบหน้า</p></div>:<><div className="easy-preview">{sourcePreview&&!hasResult&&<img className="easy-source-photo" src={sourcePreview} alt="รูปต้นฉบับที่อัปโหลด"/>}<canvas ref={preview} aria-label="รูปตัวอย่าง" style={{display:sourcePreview&&!hasResult?"none":undefined}}/>{processing&&<div className="easy-processing-overlay" role="status" aria-live="polite" aria-busy={progress<100}><ProcessingIndicator value={progress}/><strong>{progress>=100?'ภาพพร้อมแล้ว':PHOTO_EDITING_TITLE}</strong>{progress<100&&<span className="easy-processing-stage">{photoEditingStage(progress)}</span>}{onCancelProcess&&progress<100&&<button type="button" onClick={onCancelProcess}>ยกเลิก</button>}</div>}{hasResult&&watermarked&&<FittedPreviewWatermark/>}</div>{hasResult&&!englishPreviewEnabled()&&mobile&&<div className="idprom-hair-quicklook" aria-label="ตัวอย่างทรงผมอื่น">{choices.slice(0,3).map(h=><button type="button" key={h.id} disabled={busy} onClick={()=>openTab('hair')} aria-label={'ดูทรงผม '+(h.name||'')}><EasyPreviewImage source={h.src} preview={hairPickerPreview(h.src)} style={h.sharedMale?{objectFit:'contain',objectPosition:'center',transform:'none'}:undefined}/><span>{h.name||'ทรงผม'}</span></button>)}</div>}
 {hasResult&&!englishPreviewEnabled()&&mobile&&<div className="idprom-result-actions" aria-label="ต้องการทำอะไรต่อกับรูปที่สร้างแล้ว">
  <button type="button" className="idprom-result-download" disabled={busy||!ready} onClick={onDownload}>↓ รับรูปไม่มีลายน้ำ</button>
  <button type="button" disabled={busy||!ready} onClick={()=>openTab('hair')}>✂ เปลี่ยนทรงผม</button>
  <button type="button" disabled={busy||!ready} onClick={()=>openTab('suit')}>♙ เปลี่ยนชุด</button>
  {governmentResult&&<button type="button" disabled={busy||!ready} onClick={()=>openTab('insignia')}>◈ เครื่องหมาย</button>}
  <button type="button" disabled={busy||!ready} onClick={onStudio}>⚙ ปรับแต่งเอง</button>
 </div>}<p className="easy-preview-caption">{busy?'กำลังอัปเดตรูป…':suitName||'รูปตัวอย่าง'}</p><button className="easy-change" disabled={busy} onClick={onUpload}>เปลี่ยนรูปต้นฉบับ</button></>}</section><section className={"easy-options"+(wizardOpen?" easy-wizard":"")+(tab==='suit'?" easy-suit-view":"")} role={wizardOpen?"dialog":undefined} aria-label={wizardOpen?"เลือกตัวเลือกรูปทีละขั้นตอน":undefined}>{wizardOpen&&<div className="easy-wizard-heading"><strong>ขั้นตอน {wizardIndex+1}/{wizardTabs.length} · {wizardTitles[tab]}</strong><button onClick={dismissPanels} disabled={busy} aria-label="ย่อรายการเลือก">×</button></div>}{!sourcePreview&&!hasResult&&!templates.length?<div className="easy-welcome easy-landing-details"><h2>สร้างรูปง่าย ๆ ใน<span>ไม่กี่ขั้นตอน</span></h2><p>เพิ่มรูปหน้าตรง เลือกชนิดรูป ชุด และพื้นหลัง ระบบกำหนดทรงผมเริ่มต้นให้อัตโนมัติ</p><div className="easy-landing-features">{[['✂','เปลี่ยนทรงผม','เลือกทรงที่ต้องการ'],['♙','เปลี่ยนชุด','เลือกได้หลายแบบ'],['▣','เปลี่ยนพื้นหลัง','เลือกสีได้'],['✦','ปรับแต่งรูป','จัดวางให้พอดี']].map(([icon,title,desc])=><div key={title}><b>{icon}</b><strong>{title}</strong><small>{desc}</small></div>)}</div><p className="easy-landing-note">ผลลัพธ์อาจแตกต่างจากตัวอย่าง ขึ้นอยู่กับมุมถ่าย แสง ความคมชัด สิ่งบดบังใบหน้า และการประมวลผลภาพ</p></div>:<><nav className="easy-tabs" aria-label="ตัวเลือก">
 {(!hasResult||(thaiHairConfirmation&&gender==='female'))&&<button className={tab==='type'?'active':''} aria-expanded={tab==='type'&&!(mobile&&collapsed)} onClick={()=>openTab('type')}><EasyUIIcon kind="type"/><span>{hasResult?'เมคอัพ':'ชนิดรูป'}</span></button>}
 {hasResult&&<button className={tab==='adjust'?'active':''} disabled={!hasResult} aria-expanded={tab==='adjust'&&!(mobile&&collapsed)} onClick={()=>openTab('adjust')}><EasyUIIcon kind="adjust"/><span>ปรับรูป</span></button>}
 {hasResult&&!englishPreviewEnabled()&&<button className={tab==='hair'?'active':''} aria-expanded={tab==='hair'&&!(mobile&&collapsed)} onClick={()=>openTab('hair')}><EasyUIIcon kind="hair"/><span>ทรงผม</span></button>}
 <button className={tab==='suit'?'active':''} disabled={busy} aria-expanded={tab==='suit'&&!(mobile&&collapsed)} onClick={()=>openTab('suit')}><EasyUIIcon kind="suit"/><span>ชุด</span></button>
 <button className={tab==='background'?'active':''} disabled={busy} aria-expanded={tab==='background'&&!(mobile&&collapsed)} onClick={()=>openTab('background')}><EasyUIIcon kind="background"/><span>พื้นหลัง</span></button>
 {!wizardOpen&&insigniaForLanguage()&&<button className={tab==='insignia'?'active':''} aria-expanded={tab==='insignia'&&!(mobile&&collapsed)} onClick={()=>openTab('insignia')}><EasyUIIcon kind="insignia"/><span>เครื่องหมาย</span></button>}
 </nav><div className="easy-panel" hidden={mobile&&collapsed&&!wizardOpen} ><div className="easy-panel-content">{hasResult&&!englishPreviewEnabled()&&mobile&&!collapsed&&<button type="button" className="idprom-return-result" onClick={()=>{setCollapsed(true);setAdjustOpen(false)}}>← กลับไปดูรูป</button>}{tab==='type'&&<div className="easy-photo-type">{!hasResult&&<div className="easy-type-grid">{[['female','รูปผู้หญิง'],['male','รูปผู้ชาย']].map(([mode,label])=><button type="button" key={mode} className={photoTypeSelected&&gender===mode?'selected':''} aria-pressed={photoTypeSelected&&gender===mode} disabled={busy} onClick={()=>{setChoice('');onSelectPhotoType?.(mode)}}><span className="easy-type-icon" aria-hidden="true">{mode==='female'?'♀':'♂'}</span><strong>{label}</strong></button>)}</div>}{!hasResult&&gender==='female'&&photoTypeSelected&&<div className="idprom-thai-finish-choice"><strong>การแต่งหน้า</strong><div role="group" aria-label="เลือกแต่งหน้าหรือไม่แต่งหน้า"><button type="button" className={faceFinish==='natural'?'selected':''} onClick={()=>onSelectFaceFinish?.('natural')}>ไม่แต่งหน้า</button><button type="button" className={faceFinish!=='natural'?'selected':''} onClick={()=>onSelectFaceFinish?.('makeup')}>แต่งหน้าอ่อน</button></div></div>}</div>}{!englishPreviewEnabled()&&(hasResult||thaiHairConfirmation)&&tab==='hair'&&<><div className="easy-rail">{gender==='female'&&englishPreviewEnabled()&&<button type="button" className={"easy-no-hair"+((hasResult?selectedHair:choice)===''?' selected':'')} aria-pressed={(hasResult?selectedHair:choice)===''} disabled={busy} onClick={()=>{setChoice('');if(hasResult||thaiHairConfirmation)onHair('')}} aria-label={englishPreviewEnabled()?'Auto Select':'ระบบเลือกให้'}><AutoHairTile gender={gender} english={englishPreviewEnabled()} selected={(hasResult?selectedHair:choice)===''}/></button>}{choices.map(h=><button key={h.id} aria-label={'เลือก'+(h.name||'ทรงผม')} className={(hasResult?selectedHair:choice)===h.id?'selected':''} disabled={busy||(h.disabled&&!h.locked)} onClick={()=>{if(h.locked){onHair(h.id);return}setChoice(h.id);if(hasResult||thaiHairConfirmation)onHair(h.id)}}><span className="easy-hair-thumbnail"><EasyPreviewImage source={h.src} preview={hairPickerPreview(h.src)} style={h.sharedMale?{objectFit:'contain',objectPosition:'center',transform:'none'}:undefined}/>{h.locked&&<svg role="img" aria-label="ปลดล็อกทรงผม" viewBox="0 0 24 22"><path d="M2 7 7 1.5h10L22 7 12 20.5Z" fill="#42bfd9" stroke="#249dbb"/><path d="m7 1.5 5 5.5 5-5.5M2 7h20M7 1.5l5 19 5-19" fill="none" stroke="#c7f3fa"/></svg>}</span></button>)}</div></>}{tab==='suit'&&<><label className="uniform-search-field">ค้นหาชุด<input type="search" value={suitSearch} onChange={e=>setSuitSearch(e.target.value)} placeholder="ค้นหาตามชื่อชุดหรือสถาบัน"/></label>{!group&&!suitSearch.trim()?<div className="easy-suit-category-grid" aria-label="เลือกหมวดชุด">{groups.map(g=>{const t=eligibleTemplates.find(t=>suitCategory(t)===g);return <button type="button" key={g} onPointerEnter={()=>setPreviewIntent(g)} onFocus={()=>setPreviewIntent(g)} onPointerDown={()=>setPreviewIntent(g)} onClick={()=>setGroup(g)}><EasyPreviewImage source={outfitChoicePreview(t,t.preview||t.src||t.template)} preview={outfitPickerPreview(t,t.preview||t.src||t.template)}/><strong>{g}</strong></button>})}</div>:<><div className="easy-suit-category-header"><button type="button" onClick={()=>setGroup('')} aria-label="ย้อนกลับไปเลือกหมวดชุด">‹ ย้อนกลับ</button><strong>{group||'ผลการค้นหา'}</strong></div>{!visibleTemplates.length&&<p role="status">ไม่พบชุดที่ตรงกับคำค้น</p>}<div className="easy-suit-grid">{visibleTemplates.map((t,index)=><button key={t.id||t.template} aria-label={t.name||t.title||t.id} aria-pressed={(pendingSuit||currentSuit)===t.template} className={((pendingSuit||currentSuit)===t.template?'selected ':'')+(t.locked||suitLimitReached&&!suitPolicy.choices.includes(t.template)?'easy-suit-locked':'')} disabled={Boolean(t.locked)||(busy&&!suitLoading)||!ready||(suitLimitReached&&!suitPolicy.choices.includes(t.template))} title={t.locked?'ต้องมีสิทธิ์โปร 159 เพื่อเลือกชุดนี้':suitLimitReached&&!suitPolicy.choices.includes(t.template)?`เลือกชุดครบ ${suitChoiceLimit} ชุดแล้ว`:undefined} onClick={()=>{if(!t.locked)onSuit(t)}}><EasyPreviewImage source={outfitChoicePreview(t,t.preview||t.src||t.template)} preview={outfitPickerPreview(t,t.preview||t.src||t.template)} loading={index<12?'eager':'lazy'}/>{!isJobOutfit(t)&&<small>{t.name||t.title}</small>}</button>)}</div></>}</> }{tab==='background'&&<><div className="easy-rail easy-backgrounds">{backgrounds.map(b=><button key={b.id} className={currentBackground===b.id?'selected':''} disabled={busy} onClick={()=>onBackground(b)}><EasyPreviewImage source={b.src} preview={backgroundPickerPreview(b.src)}/><small>{b.name}</small></button>)}</div></>}{insigniaForLanguage()&&tab==='insignia'&&<>{insignia}{governmentResult&&hasResult&&<button type="button" className="idprom-government-insignia-done" onClick={()=>{setTab('adjust');setCollapsed(true)}}>เสร็จแล้ว · กลับไปดูรูป</button>}</>}{tab==='adjust'&&hasResult&&!mobile&&adjustments}</div></div><div className={"easy-actions"+(hasResult?" easy-ready-actions":"")}>{governmentResult&&hasResult&&<button type="button" className="idprom-government-insignia-launch" disabled={busy||!ready} onClick={()=>openTab("insignia")}>🎖 เพิ่ม / เปลี่ยนเครื่องหมายบนรูป</button>}{hasResult&&<button className="easy-link" disabled={busy} onClick={onStudio}>ปรับละเอียดใน Studio →</button>}{thaiHairConfirmation&&hasResult&&(hairSelectionPending||finishChangePending)&&<button type="button" className="easy-primary" disabled={busy||!ready||!currentSuit||!choicesReady} onClick={()=>onConfirmHair?.()}>สร้างรูป</button>}{wizardOpen&&wizardIndex>0&&<button className="easy-wizard-back" disabled={busy} onClick={()=>setTab(wizardTabs[wizardIndex-1])}>ย้อนกลับ</button>}{!hasResult&&wizardOpen?
 (tab!==wizardTabs[wizardTabs.length-1]
  ?<button className="easy-primary" disabled={!wizardNextAllowed} onClick={nextWizardStep}>ถัดไป</button>
  :<button className="easy-primary" disabled={!wizardCreateReady} onClick={createWizardPhoto}>สร้างรูป</button>)
 :!hasResult?<button className="easy-primary" disabled={!sourcePreview||!ready||busy} onClick={()=>{setTab('type');setWizard(true);setCollapsed(false)}}>เลือกต่อ</button>
 :<button className="easy-primary" disabled={busy||!ready} onClick={onDownload}>ดาวน์โหลดรูป</button>}{!hasResult&&<button className="easy-link" disabled={busy} onClick={onStudio}>ปรับละเอียดใน Studio →</button>}</div></>}</section></div></main>{mobile&&adjustOpen&&hasResult&&<><div className="easy-adjust-scrim" onClick={()=>setAdjustOpen(false)} aria-hidden="true"/><section className="easy-adjust-sheet" role="dialog" aria-modal="false" aria-label="ปรับขนาดและตำแหน่ง"><div className="easy-adjust-sheet-controls">{React.isValidElement(adjustments)?React.cloneElement(adjustments,{onDone:()=>setAdjustOpen(false)}):adjustments}</div></section></>}</div>;
}

export function EasyAdjustmentTabs({children,onReset,onDone}){
 const [compact,setCompact]=useState(()=>window.matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)').matches);
 const [selected,setSelected]=useState(null);
 useEffect(()=>{const mq=window.matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)');const update=()=>setCompact(mq.matches);mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update)},[]);
 const groups=React.Children.toArray(children).filter(item=>item.props?.['data-label']);
 const active=groups.find(item=>item.key===selected)||groups[0];
 const card=(item)=>{
  const id=item.props['data-layer-id'],label=item.props['data-label'];
  const kind=label==='หัวและใบหน้า'?'head':label==='คอเสื้อ'?'neck':'detail';
  return <div key={item.key||id} className={'easy-adjust-card easy-adjust-card-'+kind}>
   {!compact&&<header className="easy-adjust-card-heading">
    <span className="easy-adjust-heading-label"><EasyUIIcon kind={kind} size={24}/><strong>{label}</strong></span>
    <button type="button" className="easy-card-reset" disabled={item.props['data-reset-disabled']} onClick={()=>onReset?.(id)}><EasyUIIcon kind="reset" size={17}/>คืนค่า</button>
   </header>}
   <div className="easy-adjust-card-content">{item}</div>
  </div>;
 };
 return <section className="easy-adjustments">{compact?<><div className="easy-adjust-toolbar"><nav className="easy-adjust-tabs" aria-label="ส่วนที่ต้องการปรับ">{groups.map(item=><button type="button" key={item.key} aria-pressed={item===active} onClick={()=>setSelected(item.key)}>{item.props['data-label']}</button>)}</nav>{active&&<button type="button" className="easy-card-reset" disabled={active.props['data-reset-disabled']} onClick={()=>onReset?.(active.props['data-layer-id'])}><EasyUIIcon kind="reset" size={17}/>คืนค่า</button>}</div>{active&&card(active)}<footer className="easy-adjust-actions"><button type="button" className="easy-adjust-finish" onClick={onDone}><EasyUIIcon kind="check" size={17}/>เสร็จสิ้น</button></footer></>:groups.map(card)}</section>;
}






