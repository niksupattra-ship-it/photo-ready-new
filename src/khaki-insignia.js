const KHAKI_COLLAR_PINS=[
 {id:'khaki-interior-pair',name:'มหาดไทย',left:'/assets/government-insignia/khaki-interior-left.png',right:'/assets/government-insignia/khaki-interior-right.png',
  previewLeft:'/assets/studio-thumbnails/5379d885fb91b3500c6f.webp',previewRight:'/assets/studio-thumbnails/016281f48254d51dcb72.webp'},
 {id:'khaki-education-pair',name:'ศธ.',left:'/assets/government-insignia/khaki-education-left.png',right:'/assets/government-insignia/khaki-education-right.png',
  previewLeft:'/assets/studio-thumbnails/b24c2ef76cb557c349eb.webp',previewRight:'/assets/studio-thumbnails/48dfb2c63180e9df8b4f.webp'}
];

export const isKhakiUniform=template=>/^\/assets\/government-uniforms\/female-khaki-[a-z-]+\.png(?:\?|$)/.test(template||'');
export const collarPinsForUniform=(template,standardPins)=>isKhakiUniform(template)?KHAKI_COLLAR_PINS:standardPins;

// Visible pin bounds in garment coordinates, registered to the lapel tips
// and the base of the V-neck in the supplied collar reference.
export const KHAKI_COLLAR_SIZE_SCALE=1.05*1.05*1.10;
export const KHAKI_CHEST_SIZE_SCALE=.95*.95;
export const KHAKI_COLLAR_PLACEMENT=Object.freeze({left:490/1504,right:1014/1504,y:515/1285,width:.046*KHAKI_COLLAR_SIZE_SCALE,fixedCenters:true});
const KHAKI_COLLAR_Y_OFFSETS={academic:-2,senior:-3,employee:-13};

export function khakiCollarPlacement(template){
 const name=/female-khaki-([a-z-]+)\.png(?:\?|$)/.exec(template||'')?.[1];
 const offset=KHAKI_COLLAR_Y_OFFSETS[name];
 return Number.isFinite(offset)?{...KHAKI_COLLAR_PLACEMENT,y:KHAKI_COLLAR_PLACEMENT.y+offset/1285}:KHAKI_COLLAR_PLACEMENT;
}

// The pin is 11 px outward and 35 px down from the left collar pin
// in the reference, where the collar centers are 110 px apart.
export function khakiChestCenter(collar,frame){
 const gap=collar.right-collar.left;
 return {x:collar.left-gap*11/110,y:collar.y+gap*frame.w/frame.h*35/110};
}

// Center of the right pocket and level of the nameplate in the khaki artwork.
export function khakiRibbonCenter(collar,frame){
 const gap=collar.right-collar.left;
 return {x:collar.right+gap*.089,centerY:collar.y+gap*frame.w/frame.h*.508};
}

export function collarPinPairForUniform(template,pair){
 if(!pair)return null;
 const khakiPair=KHAKI_COLLAR_PINS.some(pin=>pin.left===pair.left&&pin.right===pair.right);
 return khakiPair===isKhakiUniform(template)?pair:null;
}
