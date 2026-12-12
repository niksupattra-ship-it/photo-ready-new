export const POLICE_KHAKI_TEMPLATE='/assets/government-uniforms/male-police-khaki.png';
export const isPoliceKhaki=template=>String(template||'').split('?')[0]===POLICE_KHAKI_TEMPLATE;

const artwork=(id,name)=>({id:'police-'+id,name,src:'/assets/government-insignia/police/'+id+'.png'});
export const POLICE_RANKS=[artwork('rank-st','สต.'),artwork('rank-stho','สท.'),artwork('rank-so','สอ.')];
export const POLICE_COLLAR_RIGHT=[artwork('region-3','ภ.3')];
export const POLICE_COLLAR_LEFT=[artwork('province-ub','อบ.'),artwork('province-korat','โคราช'),artwork('province-sr','สร.'),artwork('province-br','บร.'),artwork('province-aj','อจ.')];
export const POLICE_CHEST_PINS=[artwork('commemorative','เข็มที่ระลึก')];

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

// Centers and visible artwork widths measured in the supplied 752 × 642.5
// reference. All three rank variants share the same width and top edge.
export const POLICE_KHAKI_ANCHORS={
 collar:{left:312/752,right:441/752,y:210/642.5,width:50/752,
  rightY:205/642.5,rightWidth:42/752},
 chest:{x:201/752,y:350/642.5,width:136/752},
 ribbon:{x:551/752,centerY:407/642.5,width:143/752},
 rank:{x:700/752,top:490/642.5,width:104/752}
};

export function policeKhakiPhotoFit(width,height,plate){
 // Use the shirt’s black plate as a scale and offset anchor. When it has
 // been obscured, start with the plate coordinates of the stock male guide.
 const scale=plate?plate.w/255:width*108/(768*255);
 const x=(plate?.x??width*180/768)-271*scale;
 const y=(plate?.y??height*797/1024)-807*scale;
 const frame={x,y,w:1504*scale,h:1285*scale};
 const {rank}=POLICE_KHAKI_ANCHORS;
 const half=frame.w*rank.width/2;
 const sleeveCenter=Math.max(half,Math.min(width-half,frame.x+frame.w*rank.x));
 return {frame,preset:{...POLICE_KHAKI_ANCHORS,rank:{...rank,x:(sleeveCenter-frame.x)/frame.w}},
  needsReview:!plate,confidence:'police-khaki-reference',calibratedTemplate:POLICE_KHAKI_TEMPLATE};
}
