import sharp from 'sharp';
import {measureLabHair,labHeadAnchors,labHairRegistration,placeNativeCatalogueHairAtFit} from './female-lab-fixed-guide.js';

// Approved shared female guide. Measurement is read-only; it cannot change source RGB/alpha.
// Keep the existing face-relative registration, but render from the original
// PNG, trimming only completely transparent padding and using one uniform scale.
export async function fitFemaleTrialNativeHair(hair,target,evidence=null,renderScale=1,hairScale=1,hairLift=.082){
 const meta=await sharp(hair,{limitInputPixels:33554432}).metadata();
 if(meta.format!=='png'||!meta.hasAlpha)throw Error('กรุณาใช้ PNG ทรงผมที่มีพื้นหลังโปร่งใส');
 const m=await measureLabHair(hair);
 if(!m)throw Error('ไม่พบจุดจัดวางทรงผมใน PNG');
 const source=m.calibration||{forehead:{x:m.center,y:m.forehead},left:{x:m.anchor.left,y:m.anchor.y},right:{x:m.anchor.right,y:m.anchor.y}};
 const fit=labHairRegistration(labHeadAnchors(target,evidence),source,target,hairScale,hairLift);
 const layer=await placeNativeCatalogueHairAtFit(hair,fit,renderScale);
 if(!layer)throw Error('วาง PNG ทรงผมไม่สำเร็จ');
 return layer;
}
