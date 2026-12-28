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
const [commemorative,...otherChestPins]=POLICE_CHEST_PINS;
export const POLICE_CHEST_SELECTIONS=[...POLICE_CHEST_PINS,...otherChestPins.map(pin=>({
 id:`${commemorative.id}+${pin.id}`,
 name:`${commemorative.name} · ${pin.name}`,
 src:pin.src,
 commemorativeSrc:commemorative.src,
 pinIds:[commemorative.id,pin.id]
}))];

export function selectedPoliceChestPinIds(id){
 const selection=POLICE_CHEST_SELECTIONS.find(pin=>pin.id===id);
 return selection?.pinIds||(selection?[selection.id]:[]);
}

export function changePoliceChestPin(currentId,option){
 if(!option)return null;
 const selected=selectedPoliceChestPinIds(currentId);
 const companion=selected.find(id=>option.id===commemorative.id?id!==commemorative.id:id===commemorative.id);
 if(selected.includes(option.id))return POLICE_CHEST_PINS.find(pin=>pin.id===companion)||null;
 if(!companion)return option;
 return POLICE_CHEST_SELECTIONS.find(pin=>pin.pinIds?.includes(companion)&&pin.pinIds.includes(option.id));
}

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
 chest:{x:471/1504,y:699/1285,width:174/1504,otherWidth:137/1504,
  bottom:746/1285,rowGap:16/1285,upperRight:514/1504},
 ribbon:{x:1056/1504,centerY:773/1285,width:268/1504},
 rank:{x:1328/1504,top:947/1285,width:208/1504}
};

export function policeChestPinFrames(frame,placement,option,lowerAspect,upperAspect){
 const singleCommemorative=option.id===commemorative.id;
 const centerX=frame.x+frame.w*placement.x;
 const lowerWidth=frame.w*(singleCommemorative?placement.width:placement.otherWidth);
 const lowerHeight=lowerWidth*lowerAspect;
 const lower={x:centerX-lowerWidth/2,y:frame.y+frame.h*placement.bottom-lowerHeight,w:lowerWidth,h:lowerHeight};
 if(!option.commemorativeSrc)return [lower];
 const upperWidth=frame.w*placement.width,upperHeight=upperWidth*upperAspect;
 // Shift the raised pin just far enough toward the shoulder to clear the collar tip.
 const upperRight=Math.min(centerX+upperWidth/2,frame.x+frame.w*placement.upperRight);
 const upper={x:upperRight-upperWidth,y:lower.y-frame.h*placement.rowGap-upperHeight,w:upperWidth,h:upperHeight};
 return [lower,upper];
}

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
