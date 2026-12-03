import React from 'react';
import './work-ai10-notice.css';

export function WorkAi10Notice({onAcknowledge}){
 return <aside className="purchase-work-ai-notice" aria-label="สิทธิ์ตัดต่ออัตโนมัติ">
  <strong>ได้สิทธิ์ตัดต่ออัตโนมัติ 10 ครั้ง</strong>
  <p>กรุณาดาวน์โหลดรูปทุกครั้งที่สร้างรูปสำเร็จ</p>
  <p>สำหรับงานนี้ สามารถเรียกคืนรูปที่แสดงผลครั้งล่าสุดเท่านั้น</p>
  <button type="button" onClick={onAcknowledge}>ตกลง</button>
 </aside>;
}
