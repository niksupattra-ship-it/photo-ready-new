export const POLICE_KHAKI_TEMPLATE='/assets/government-uniforms/male-police-khaki.png';
export const isPoliceKhaki=template=>String(template||'').split('?')[0]===POLICE_KHAKI_TEMPLATE;

const artwork=(id,name)=>({id:'police-'+id,name,src:'/assets/government-insignia/police/'+id+'.png'});
export const POLICE_RANKS=[artwork('rank-st','สต.'),artwork('rank-stho','สท.'),artwork('rank-so','สอ.')];
export const POLICE_COLLAR_RIGHT=[artwork('region-3','ภ.3')];
export const POLICE_COLLAR_LEFT=[artwork('province-ub','อบ.'),artwork('province-korat','โคราช'),artwork('province-sr','สร.'),artwork('province-br','บร.'),artwork('province-aj','อจ.')];
export const POLICE_CHEST_PINS=[
 artwork('commemorative','เข็มที่ระลึก'),
 artwork('tps','ตปส'),
 artwork('phithak','พิทักษ์')
];

// The wearer’s right appears on the left of the picture. A single layer can
// carry either pin or both, so each tab changes only its own side.
export const POLICE_COLLAR_PAIRS=[null,...POLICE_COLLAR_RIGHT].flatMap(wearerRight=>
 [null,...POLICE_COLLAR_LEFT].filter(wearerLeft=>wearerRight||wearerLeft).map(wearerLeft=>({
  id:`police-collar:${wearerRight?.id||''}:${wearerLeft?.id||''}`,
  name:[wearerRight?.name,wearerLeft?.name].filter(Boolean).join(' · '),
  left:wearerRight?.src||null,right:wearerLeft?.src||null,
  wearerRight:wearerRight?.id||null,wearerLeft:wearerLeft?.id||null
 })));

export function changePoliceCollar(pair,side,option){
 const wearerRight=side==='policeRight'?(option?.id||null):(pair?.wearerRight||null);
 const wearerLeft=side==='policeLeft'?(option?.id||null):(pair?.wearerLeft||null);
 return POLICE_COLLAR_PAIRS.find(pin=>pin.wearerRight===wearerRight&&pin.wearerLeft===wearerLeft)||null;
}

// Centers and visible artwork widths registered to the current 1504 × 1285 shirt.
export const POLICE_KHAKI_ANCHORS={
 collar:{left:568/1504,right:934/1504,y:510/1285,width:80/1504,
  rightY:505/1285,rightWidth:66/1504},
 chest:{x:470/1504,y:679/1285,width:272/1504},
 ribbon:{x:1056/1504,centerY:773/1285,width:268/1504},
 rank:{x:1328/1504,top:947/1285,width:208/1504}
};

export function policeKhakiPhotoFit(width,height,plate){
 // Register from the dark plate on visible fabric. Keep the default portrait
 // frame available for manual placement when the plate is obscured.
 const scale=plate?plate.w/242:width*108/(768*255);
 const x=plate?plate.x-350*scale:width*180/768-271*scale;
 const y=plate?plate.y-769*scale:height*797/1024-807*scale;
 const frame={x,y,w:1504*scale,h:1285*scale};
 const {rank}=POLICE_KHAKI_ANCHORS;
 const half=frame.w*rank.width/2;
 const sleeveCenter=Math.max(half,Math.min(width-half,frame.x+frame.w*rank.x));
 return {frame,preset:{...POLICE_KHAKI_ANCHORS,rank:{...rank,x:(sleeveCenter-frame.x)/frame.w}},
  needsReview:!plate,confidence:'police-khaki-reference',calibratedTemplate:POLICE_KHAKI_TEMPLATE};
}
