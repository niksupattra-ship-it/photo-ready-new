import React,{useRef,useState} from 'react';
import {AccountFlowDialog} from './account-flow-dialog.jsx';
import {WorkAi10Notice} from './work-ai10-notice.jsx';
import './package-code-dialog.css';

export function PackageCodeDialog({code='',onCode,onSubmit,onClose,onSignIn,isAuthenticated=false,hasOutput=false,busy=false,message='',result=null}){
 const [noticeDismissed,setNoticeDismissed]=useState(false);
 const done=useRef(null);
 const showNotice=result?.packageId==='159'&&result.workAi10===true&&!noticeDismissed;
 const acknowledge=()=>{setNoticeDismissed(true);done.current?.focus()};
 return <AccountFlowDialog label="ใส่โค้ด" initialFocus={result?'#idprom-package-code-done':'#idprom-package-code'} busy={busy} onClose={onClose}>
  <div className="package-code-backdrop"><section className="package-code-card" aria-busy={busy}>
   <button type="button" className="package-code-close" aria-label="ปิดใส่โค้ด" disabled={busy} onClick={onClose}>×</button>
   <span className="package-code-brand">IDพร้อม</span>
   <h2>{result?'ใช้โค้ดสำเร็จ':'ใส่โค้ด'}</h2>
   {result?.accountTopUp?<><p className="package-code-success" role="status">{result.reused?'โค้ดนี้เติมเครดิตให้บัญชีแล้ว':`เติมเครดิตตัดต่ออัตโนมัติ ${result.credits} ครั้งแล้ว`}</p><p>ตัดต่ออัตโนมัติคงเหลือ {result.remaining} ครั้ง</p><button type="button" className="package-code-primary" id="idprom-package-code-done" onClick={onClose}>ตกลง</button></>:result?<><p className="package-code-success" role="status">ปลดล็อกโปร {result.packageId} บาทสำหรับรูปนี้แล้ว</p><ul><li>ดาวน์โหลดภาพไม่มีลายน้ำ</li><li>เลือกชุดได้ {result.packageId==='159'?5:3} ชุด</li><li>{result.packageId==='159'?'ปลดล็อกทรงผมพรีเมียม':'ทรงผมพื้นฐาน'}</li></ul>{showNotice&&<WorkAi10Notice onAcknowledge={acknowledge}/>}<button type="button" ref={done} className="package-code-primary" id="idprom-package-code-done" onClick={onClose}>กลับไปดาวน์โหลดรูป</button></>:<form onSubmit={e=>{e.preventDefault();if(!busy&&isAuthenticated&&code.trim())onSubmit?.()}}>
    <label htmlFor="idprom-package-code">โค้ด</label>
    <input id="idprom-package-code" name="package-code" value={code} onChange={e=>onCode?.(e.target.value)} disabled={busy} maxLength={120} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="กรอกโค้ดของคุณ"/>
    {!hasOutput&&<p>โค้ดเติมเครดิตใช้ได้ก่อนสร้างรูป</p>}
    {message&&<p className="package-code-error" role="alert">{message}</p>}
    {isAuthenticated?<button type="submit" className="package-code-primary" disabled={busy||!code.trim()}>{busy?'กำลังตรวจสอบโค้ด…':'ใช้โค้ด'}</button>:<button type="button" className="package-code-primary" disabled={busy} onClick={onSignIn}>เข้าสู่ระบบ</button>}
   </form>}
  </section></div>
 </AccountFlowDialog>;
}
