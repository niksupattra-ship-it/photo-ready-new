import React from 'react';
import './work-ai10-notice.css';

export function WorkAi10Notice({onAcknowledge,count=10}){
 return <aside className="purchase-work-ai-notice" aria-label="สิทธิ์ตัดต่ออัตโนมัติ">
  <strong>ได้สิทธิ์ตัดต่ออัตโนมัติ {count} ครั้ง</strong>
  {count===5&&<p>ใช้ได้ทุกชุดและทุกทรงผม เมื่อใช้ครบแล้วยังวางชุดเองได้ในสตูดิโอ</p>}
  <p>กรุณาดาวน์โหลดรูปทุกครั้งที่สร้างสำเร็จ</p>
  <p>สามารถเรียกคืนรูปที่แสดงผลครั้งแรกเท่านั้น</p>
  <button type="button" onClick={onAcknowledge}>ตกลง</button>
 </aside>;
}
