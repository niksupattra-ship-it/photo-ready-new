import React from 'react';
import './trial-photo-cards.css';

export function TrialPhotoCards({cards,activeJobId,disabled,onSelect}){
 if(!cards.length)return null;
 return <section className="trial-photo-cards" aria-label="รูปทดลองที่สร้างแล้ว">
  <h2>รูปทดลองที่สร้างแล้ว</h2>
  <div className="trial-photo-card-list">
   {cards.slice().reverse().map((card,index)=><button key={card.jobId} type="button"
    aria-label={`ดูรูปทดลองที่ ${card.number}`} aria-pressed={card.jobId===activeJobId}
    disabled={disabled} onClick={()=>onSelect(card)}>
    <img src={card.thumbnail} alt="" draggable={false}/>
    <span>{index===0?'ล่าสุด':`รูปที่ ${card.number}`}</span>
   </button>)}
  </div>
 </section>;
}
