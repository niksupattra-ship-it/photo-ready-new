import sharp from 'sharp';
import {detectPortraitRetouchFace} from './female-retouch-face-detection.js';

function measureFacePose(face){
 if(face?.points?.length!==5||!face.box)return null;
 const [left,right]=face.points.slice(0,2).sort((a,b)=>a.x-b.x);
 const [nose,mouthLeft,mouthRight]=face.points.slice(2);
 const dx=right.x-left.x,dy=right.y-left.y,span=Math.hypot(dx,dy);
 const width=face.box.w/span;
 if(!(span>=24&&width>=1.4&&width<=3.8))return null;
 const midX=(left.x+right.x)/2,midY=(left.y+right.y)/2;
 const mouthX=(mouthLeft.x+mouthRight.x)/2,mouthY=(mouthLeft.y+mouthRight.y)/2;
 const u=(x,y)=>((x-midX)*dx+(y-midY)*dy)/(span*span);
 const v=(x,y)=>((y-midY)*dx-(x-midX)*dy)/(span*span);
 const noseHeight=v(nose.x,nose.y),mouthHeight=v(mouthX,mouthY);
 if(!(noseHeight>.18&&noseHeight<1.2&&mouthHeight>noseHeight+.12&&mouthHeight<1.8))return null;
 return {
  roll:Math.atan2(dy,dx)*180/Math.PI,
  turn:u(nose.x,nose.y)*.75+u(mouthX,mouthY)*.25,
  lowerFace:mouthHeight,width
 };
}

export async function readFemaleMuseFacePose(image){
 try{
  const {data,info}=await sharp(image,{limitInputPixels:33554432}).rotate()
   .resize(640,640,{fit:'inside',withoutEnlargement:true}).toColourspace('srgb').ensureAlpha()
   .raw().toBuffer({resolveWithObject:true});
  return measureFacePose(await detectPortraitRetouchFace(data,info.width,info.height));
 }catch{return null;}
}

export function femaleMuseFacePoseMismatch(source,result){
 if(!source||!result)return null;
 const reversed=(a,b,min)=>a*b<0&&Math.min(Math.abs(a),Math.abs(b))>=min;
 if(reversed(source.roll,result.roll,3.5)||Math.abs(result.roll-source.roll)>=8)return 'tilt';
 if(reversed(source.turn,result.turn,.08)||Math.abs(result.turn-source.turn)>=.23)return 'turn';
 const widthChange=Math.abs(result.width/source.width-1);
 const lowerFaceChange=Math.abs(result.lowerFace/source.lowerFace-1);
 if(lowerFaceChange>=.34||widthChange>=.2&&lowerFaceChange>=.22)return 'proportions';
 return null;
}

export async function assertFemaleMuseFacePose(source,image,stage){
 if(!source)return;
 const mismatch=femaleMuseFacePoseMismatch(source,await readFemaleMuseFacePose(image));
 if(mismatch){
  throw Object.assign(Error(`FEMALE_FACE_POSE_MISMATCH [${stage}] (${mismatch})`),{status:422});
 }
}
