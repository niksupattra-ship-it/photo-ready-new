import React,{useId} from 'react';
import './member-menu.css';

const icons={
 profile:<><circle cx="10" cy="8" r="3.5"/><path d="M3 21v-2a7 7 0 0 1 14 0v2m2-13v6m-3-3h6"/></>,
 photos:<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 4-4 4 3 4-5 4 5"/></>,
 credits:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-6 2v6m-3-3h6"/></>,
 receipt:<><path d="M6 3h9l3 3v15H6zM14 3v4h4M9 11h6m-6 4h3"/></>,
 code:<><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 10v4m4-4v4m4-4v4"/></>,
 login:<><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M4 12h11m-4-4 4 4-4 4"/></>,
 logout:<><path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m10-8H9m7-4 4 4-4 4"/></>,
 next:<path d="m9 6 6 6-6 6"/>
};

function MenuIcon({kind}){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{icons[kind]}</svg>;
}

export function MemberMenuAction({kind,onClick,className='',children}){
 return <button type="button" className={'idprom-member-action '+className} onClick={onClick}>
  <span className="idprom-member-action-icon"><MenuIcon kind={kind}/></span>
  <span className="idprom-member-action-text">{children}</span>
  {kind!=='logout'&&<span className="idprom-member-action-next"><MenuIcon kind="next"/></span>}
 </button>;
}

export function MemberMenu({open,onToggle,loggedIn,email,balance,onBalance,secondaryBalance,onLeavePrivateTrial,onLogout,children}){
 const panelId=useId();
 const initial=(email?.trim()||'ส').charAt(0).toUpperCase();
 const label=loggedIn?'บัญชีสมาชิก':'เมนูสมาชิก';
 return <div className="idprom-member-menu">
  <button type="button" className="idprom-member-trigger" onClick={onToggle} aria-label={label} aria-expanded={open} aria-controls={open?panelId:undefined} title={label}>
   {loggedIn?<span aria-hidden="true">{initial}</span>:<MenuIcon kind="profile"/>}
  </button>
  {open&&<section id={panelId} className="idprom-member-popover" aria-label={label}>
   <header className="idprom-member-profile">
    <span className="idprom-member-avatar" aria-hidden="true">{loggedIn?initial:<MenuIcon kind="profile"/>}</span>
    <div><strong>สมาชิก IDพร้อม</strong>{loggedIn&&<span>{email||'เข้าสู่ระบบแล้ว'}</span>}</div>
   </header>
   {loggedIn&&balance&&<div className="idprom-member-credit">
    <button type="button" className="idprom-member-balance" onClick={onBalance} aria-live="polite">
     <span className="idprom-member-balance-label">{balance.label}</span>
     <span className="idprom-member-balance-value">
      {balance.amount!=null?<><strong>{balance.amount}</strong><span>{balance.unit}</span></>:<span>{balance.value}</span>}
     </span>
    </button>
    {secondaryBalance&&<p className="idprom-member-secondary-balance">{secondaryBalance}</p>}
    {onLeavePrivateTrial&&<button type="button" className="idprom-member-trial-exit" onClick={onLeavePrivateTrial}>ออกจากโหมดทดสอบส่วนตัวเพื่อใช้เครดิต</button>}
   </div>}
   <div className="idprom-member-links">{children}</div>
   {onLogout&&<footer className="idprom-member-session"><MemberMenuAction kind="logout" onClick={onLogout}>ลงชื่อออก</MemberMenuAction></footer>}
  </section>}
 </div>;
}
