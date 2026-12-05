const KHAKI_COLLAR_PINS=[
 {id:'khaki-interior-pair',name:'มหาดไทย',left:'/assets/government-insignia/khaki-interior-left.png',right:'/assets/government-insignia/khaki-interior-right.png'},
 {id:'khaki-education-pair',name:'ศธ.',left:'/assets/government-insignia/khaki-education-left.png',right:'/assets/government-insignia/khaki-education-right.png'}
];

export const isKhakiUniform=template=>/^\/assets\/government-uniforms\/female-khaki-[a-z-]+\.png(?:\?|$)/.test(template||'');
export const collarPinsForUniform=(template,standardPins)=>isKhakiUniform(template)?KHAKI_COLLAR_PINS:standardPins;

// Coordinates are measured on the supplied transparent khaki shirts.
export const KHAKI_COLLAR_PLACEMENT=Object.freeze({left:.363,right:.637,y:.435,width:.038});

export function collarPinPairForUniform(template,pair){
 if(!pair)return null;
 const khakiPair=KHAKI_COLLAR_PINS.some(pin=>pin.left===pair.left&&pin.right===pair.right);
 return khakiPair===isKhakiUniform(template)?pair:null;
}
