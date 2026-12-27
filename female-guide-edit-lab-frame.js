import sharp from 'sharp';
import {balancePortraitFill} from './female-portrait-fill-light.js';
import {femaleMasterSize} from './female-body-guide-fit.js';
import {preserveExactFemalePixels} from './female-exact-matting.js';
import {compositeFemaleLabBackground} from './female-lab-output.js';
import {restoreAcademicUniformDetails} from './academic-uniform-details.js';
import {retouchFemaleNativeSkin} from './female-natural-skin-retouch.js';

// PR #279 framing shared by Thai female production and the labs: one uniform transform of the whole native-resolution person.
export {planGuideEditLabFrame} from './src/portrait-full-frame.js';
import {planGuideEditLabFrame} from './src/portrait-full-frame.js';

export async function frameGuideEditLabForeground(png,{headroom,keepUnmeasurable=false,naturalSkinFinish=false}={}){
 const original=await sharp(png).metadata(),size=femaleMasterSize(original.width,original.height);
 const native=await sharp(png).resize(size.width,size.height,{fit:'contain',background:'#00000000'}).ensureAlpha().raw().toBuffer();
 const plan=planGuideEditLabFrame(native,size.width,size.height,{headroom});
 if(!plan){
  if(keepUnmeasurable)return png;
  throw Error('ยังวัดขอบรูปไม่ได้ กรุณาใช้ภาพคนและชุดที่เห็นครบ');
 }
 const scaled=await sharp(native,{raw:{...size,channels:4}}).affine([plan.scale,0,0,plan.scale],{background:'#00000000',interpolator:sharp.interpolators.bicubic}).png().toBuffer();
 const meta=await sharp(scaled).metadata(),x=Math.round(plan.x),y=Math.round(plan.y),left=Math.max(0,-x),top=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y);
 const width=Math.min(meta.width-left,size.width-dx),height=Math.min(meta.height-top,size.height-dy);
 if(width<=0||height<=0)throw Error('จัดรูปเต็มกรอบไม่ได้');
 const visible=await sharp(scaled).extract({left,top,width,height}).png().toBuffer();
 const framed=sharp({create:{...size,channels:4,background:'#00000000'}}).composite([{input:visible,left:dx,top:dy}]);
 if(!naturalSkinFinish)return framed.png().toBuffer();
 // Restore detail at the actual delivery resolution, after the frame's
 // resampling. The local pass leaves the framed alpha and geometry intact.
 const finished=await retouchFemaleNativeSkin(await framed.raw().toBuffer(),size);
 return sharp(finished,{raw:{...size,channels:4}}).png().toBuffer();
}

export async function prepareGuideEditForeground(original,removeBackground,template){
 const {png,alpha}=await preserveExactFemalePixels(original,await removeBackground(original));
 if(!alpha||alpha.min>=250||alpha.max<=5)throw Error('Background removal did not produce a valid portrait');
 return balancePortraitFill(await frameGuideEditLabForeground(await restoreAcademicUniformDetails(png,template)));
}

export async function completeGuideEditLabResult(original,removeBackground,template){return compositeFemaleLabBackground(await prepareGuideEditForeground(original,removeBackground,template));}
