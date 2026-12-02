import React from 'react';
import {AccountFlowDialog} from './account-flow-dialog.jsx';
import './easy-result-exit-prompt.css';

export function EasyResultExitPrompt({onReceive,onExit,onClose,busy=false}){
 return <AccountFlowDialog label="รับรูปนี้ก่อนออกหรือไม่" busy={busy} onClose={onClose} initialFocus=".easy-result-exit-receive">
  <div className="easy-result-exit-backdrop"><section className="easy-result-exit-prompt">
   <button type="button" className="easy-result-exit-close" aria-label="กลับไปดูรูป" onClick={onClose} disabled={busy}>×</button>
   <h2>รับรูปนี้ก่อนออกหรือไม่</h2>
   <p>รูปของคุณพร้อมแล้ว เลือกรับรูปนี้เพื่อไปยังขั้นตอนดาวน์โหลด</p>
   <div className="easy-result-exit-actions">
    <button type="button" className="easy-result-exit-receive" onClick={onReceive} disabled={busy}>รับรูปนี้</button>
    <button type="button" onClick={onExit} disabled={busy}>ออก</button>
   </div>
  </section></div>
 </AccountFlowDialog>;
}
