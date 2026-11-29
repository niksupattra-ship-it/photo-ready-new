import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {createFemaleGarmentLayout,createFemaleLabBase,femaleLabChinPlacement,guardCollarRegistration} from './female-portrait-layout.js';
import {prepareFemaleFace} from './female-preplaced-face.js';
import {femaleFaceCropGeometry,FEMALE_FACE_OUTLINE} from './female-preplaced-face-contract.js';
import {seedreamProPayload} from './seedream-pro-payload.js';

// Lab only. Use the previously approved government template as the reference
// coordinate system; never change the production guide or either AI prompt.
const W=768,H=1024;
let referencePromise;
async function reference(){
 if(!referencePromise)referencePromise=(async()=>{
  const outfit=await readFile(new URL('./public/assets/government-uniforms/female-operational.png',import.meta.url));
  return {outfit,layout:await createFemaleGarmentLayout(outfit)};
 })().catch(e=>{referencePromise=null;throw e;});
 return referencePromise;
}
export async function fixedLabFacePlacement(face,layout){
 const span=layout.shoulderSpan,cx=layout.centerX;
 const placed=await sharp(face).resize({width:Math.round(span*.35),height:Math.round(span*.465),fit:'inside'}).png().toBuffer();
 const {width,height}=await sharp(placed).metadata();
 let chin=femaleLabChinPlacement(layout);
 const from=femaleLabChinPlacement({...layout,innerCollarSeatY:null});
 if(chin>from)chin=guardCollarRegistration({garmentAlpha:await sharp(layout.nativeForeground).extractChannel(3).raw().toBuffer(),faceAlpha:await sharp(placed).extractChannel(3).raw().toBuffer(),faceWidth:width,faceHeight:height,w:W,h:H,cx,from,to:chin});
 return {placed,width,height,left:Math.round(cx-width/2),top:Math.round(chin-height),chin,cx,span};
}
async function transformGarment(layout,target,face){
 const scale=target.span/layout.shoulderSpan;
 if(!Number.isFinite(scale)||scale<.5||scale>2)throw Error('Invalid garment scale');
 const resized=await sharp(layout.nativeForeground).resize({width:Math.round(W*scale)}).png().toBuffer();
 const {width,height}=await sharp(resized).metadata();
 const x=Math.round(target.cx-layout.centerX*scale);
 let y=Math.round(target.chin-femaleLabChinPlacement(layout)*scale);
 const alpha=await sharp(resized).ensureAlpha().extractChannel(3).raw().toBuffer();
 const faceAlpha=await sharp(face.placed).extractChannel(3).raw().toBuffer();
 // Move only the garment down if its opaque collar would obscure the
 // original face crop. The actual face pixels and their coordinates stay fixed.
 const overlaps=offset=>{
  for(let fy=0;fy<face.height;fy++)for(let fx=0;fx<face.width;fx++){
   if(faceAlpha[fy*face.width+fx]===0)continue;
   const gx=face.left+fx-x,gy=face.top+fy-offset;
   if(gx>=0&&gx<width&&gy>=0&&gy<height&&alpha[gy*width+gx]>0)return true;
  }
  return false;
 };
 const limit=y+Math.ceil(target.span*.25);
 while(y<=limit&&overlaps(y))y++;
 if(y>limit)throw Error('Could not align collar without obscuring original face');
 const left=Math.max(0,-x),top=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y);
 const iw=Math.min(width-left,W-dx),ih=Math.min(height-top,H-dy);
 if(iw<=0||ih<=0)throw Error('Invalid garment placement');
 const visible=await sharp(resized).extract({left,top,width:iw,height:ih}).png().toBuffer();
 return {visible,left:dx,top:dy,collar:layout.collarTopY*scale+y};
}
// Map the original measured forehead and the two ear-side face contour
// landmarks into the exact rotated/cropped/resized guide coordinates.
// 234/454 are side-of-face anchors near the ears, not detected ear anatomy.
export function labHeadAnchors(target,evidence){
 if(!evidence)return {forehead:{x:target.cx,y:target.top+target.height*.02},left:{x:target.left,y:target.top+target.height*.55},right:{x:target.left+target.width,y:target.top+target.height*.55}};
 const g=femaleFaceCropGeometry(evidence);
 const at=id=>{const p=g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];return {x:target.left+((p.x-g.minX)*g.q+3)*target.width/g.width,y:target.top+((p.y-g.minY)*g.q+3)*target.height/g.height};};
 return {forehead:at(10),left:at(234),right:at(454)};
}
// Derive the upper opening from actual hair pixels. Exclude the wide lower
// neck/chest opening and do not anchor the crown to a transparent stray pixel.
// Older PNGs may contain residual template skin/clothing: use the dark
// connected hair silhouette for guide placement; the original PNG is still
// sent unchanged as the separate hairstyle reference.
export async function measureLabHair(hair){
 const {data,info}=await sharp(hair,{limitInputPixels:33554432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;
 let minX=w,maxX=-1,minY=h,maxY=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>160){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 if(maxX-minX<16||maxY-minY<16)return null;
 const mid=(minX+maxX)/2,upper=Math.min(maxY,minY+Math.round((maxX-minX)*.50));
 // Estimate dark hair pixels using the upper crown, not the lower torso.
 const samples=[];
 for(let y=minY;y<=upper;y+=2)for(let x=Math.round(minX+(maxX-minX)*.20);x<=minX+(maxX-minX)*.80;x+=2){const i=(y*w+x)*4;if(data[i+3]>200)samples.push(Math.max(data[i],data[i+1],data[i+2]));}
 samples.sort((a,b)=>a-b);
 const threshold=Math.min(155,Math.max(75,(samples[Math.floor(samples.length*.30)]||65)+45));
 const dark=(x,y)=>{const i=(y*w+x)*4;return data[i+3]>110&&Math.max(data[i],data[i+1],data[i+2])<=threshold;};
 let l=w,r=-1,t=h,b=-1;
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(dark(x,y)){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(r-l<16||b-t<16)return null;
 const span=r-l+1,center=Math.round((l+r)/2),band=Math.max(2,Math.round(span*.025));
 const filled=y=>{let n=0;for(let x=center-band;x<=center+band;x++)if(dark(x,y))n++;return n>=band;};
 let crown=null,forehead=null,run=0;
 for(let y=t;y<=Math.min(b,t+Math.round(span*.72));y++){
  if(filled(y)){run++;if(run>=3&&crown===null)crown=y-run+1;forehead=null;}
  else if(crown!==null&&run>=3){let clear=true;for(let k=1;k<=Math.max(3,Math.round(span*.025));k++)if(y+k<=b&&filled(y+k)){clear=false;break;}if(clear){forehead=y;break;}}
 }
 if(crown===null||forehead===null)return null;
 const rows=[];
 for(let y=forehead;y<=Math.min(b,forehead+Math.round(span*.57));y++){
  let a=center,z=center;
  while(a>l&&!dark(a,y))a--;
  while(z<r&&!dark(z,y))z++;
  if(!dark(a,y)||!dark(z,y)||z-a<span*.15)continue;
  rows.push({y,left:a,right:z,width:z-a});
 }
 if(rows.length<3)return null;
 const max=Math.max(...rows.map(v=>v.width));
 // First sustained broad opening belongs to temples/ear sides, not the
 // increasingly wide opening at the bottom of long hair.
 const broad=rows.filter(v=>v.width>=max*.90);
 const anchor=broad[Math.floor((broad.length-1)*.25)];
 return {data,info,bounds:{left:l,top:t,right:r,bottom:b},forehead,anchor,rows,threshold,center};
}
export async function fitLabHairBehindFace(hair,target,evidence=null){
 const m=await measureLabHair(hair);
 if(!m)return null;
 const {data,info,bounds,forehead,anchor,rows,threshold}=m;
 const {left,top,right,bottom}=bounds;
 const head=labHeadAnchors(target,evidence),earY=(head.left.y+head.right.y)/2,earX=(head.left.x+head.right.x)/2,earSpan=head.right.x-head.left.x;
 if(earSpan<=0)return null;
 const desired=earSpan*.94; // overlap the original face slightly, behind it
 const initial=desired/anchor.width;
 // Preserve the PNG aspect ratio. Select a uniform scale that matches the
 // measured side landmarks at their actual vertical level, with the forehead
 // opening slightly overlapping the protected original forehead.
 const fitY=head.forehead.y+target.height*.025,delta=Math.max(1,earY-fitY);
 let best=null;
 for(let j=0;j<=60;j++){
  const q=initial*(.66+j*.011);
  if(!Number.isFinite(q)||q<=0||q*(right-left+1)>W*.94)continue;
  const desiredRow=forehead+delta/q;
  let row=rows[0];for(const v of rows)if(Math.abs(v.y-desiredRow)<Math.abs(row.y-desiredRow))row=v;
  const span=row.width*q,err=Math.abs(span-desired)/earSpan+Math.abs(row.y-desiredRow)*q/Math.max(1,target.height)*.7+Math.abs(q/initial-1)*.06;
  if(!best||err<best.err)best={q,row,err};
 }
 if(!best)return null;
 const {q,row}=best,sourceCenter=(row.left+row.right)/2;
 // Keep only the actual hair region for the guide. In particular, do not
 // composite residual face/neck/garment pixels from old reference PNGs.
 const {width:w,height:h}=info;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const peak=Math.max(data[i],data[i+1],data[i+2]);
  if(peak>threshold+30)data[i+3]=0;
  else if(peak>threshold)data[i+3]=Math.round(data[i+3]*(threshold+30-peak)/30);
 }
 const width0=right-left+1,height0=bottom-top+1;
 const trimmed=await sharp(data,{raw:{width:w,height:h,channels:4}}).extract({left,top,width:width0,height:height0}).resize({width:Math.max(1,Math.round(width0*q))}).png().toBuffer();
 const dim=await sharp(trimmed).metadata(),x=Math.round(earX-(sourceCenter-left)*q),y=Math.round(fitY-(forehead-top)*q);
 const sx=Math.max(0,-x),sy=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y),width=Math.min(dim.width-sx,W-dx),height=Math.min(dim.height-sy,H-dy);
 if(width<=0||height<=0)return null;
 return {input:await sharp(trimmed).extract({left:sx,top:sy,width,height}).png().toBuffer(),left:dx,top:dy};
}
export async function createFixedFemaleLabBase(outfit,face,hair=null,evidence=null){
 const canonical=await reference(),target=await fixedLabFacePlacement(face,canonical.layout);
 // Keep the approved reference garment byte-for-byte equivalent to V6.
 const isCanonical=outfit.equals(canonical.outfit);
 const hairLayer=hair?await fitLabHairBehindFace(hair,target,evidence):null;
 if(isCanonical&&!hairLayer)return createFemaleLabBase(outfit,face);
 const garment=isCanonical?{visible:canonical.layout.nativeForeground,left:0,top:0,collar:canonical.layout.collarTopY}:await transformGarment(await createFemaleGarmentLayout(outfit),target,target);
 const {cx,span,chin}=target;
 const {data}=await sharp(face).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let r=0,g=0,b=0,n=0;
 for(let i=0;i<data.length;i+=4)if(data[i+3]>192&&data[i]>data[i+1]&&data[i+1]>data[i+2]){r+=data[i];g+=data[i+1];b+=data[i+2];n++;}
 const colour=n?`rgb(${Math.round(r/n)},${Math.round(g/n)},${Math.round(b/n)})`:'#cba28c';
 const collar=isCanonical?garment.collar:Math.max(chin,garment.collar);
 const neck=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="1024"><path d="M ${cx-span*.10} ${chin-span*.03} L ${cx-span*.12} ${collar+span*.10} L ${cx-span*.22} ${collar+span*.22} L ${cx+span*.22} ${collar+span*.22} L ${cx+span*.12} ${collar+span*.10} L ${cx+span*.10} ${chin-span*.03} Z" fill="${colour}"/></svg>`);
 const garmentLayer={input:garment.visible,left:garment.left,top:garment.top},faceLayer={input:target.placed,left:target.left,top:target.top};
 // Hair is always behind neck, face and garment. Preserve each existing layer's geometry and original stacking order.
 return sharp({create:{width:W,height:H,channels:4,background:'#ffffff'}}).composite([...(hairLayer?[hairLayer]:[]),{input:neck},...(isCanonical?[faceLayer,garmentLayer]:[garmentLayer,faceLayer])]).png().toBuffer();
}
export async function fixedFemaleLabPayload({prompt,order,files,fields}){
 if(order!=='person-outfit-hair')throw Error('Invalid reference order');
 const person=files?.person?.[0]?.buffer,outfit=files?.outfit?.[0]?.buffer,hair=files?.hair?.[0]?.buffer;
 if(!person?.length||!outfit?.length||!hair?.length)throw Error('Missing references');
 const reference=async buffer=>{const meta=await sharp(buffer,{limitInputPixels:33554432}).metadata(),mime={png:'image/png',jpeg:'image/jpeg',webp:'image/webp'}[meta.format];if(!mime)throw Error('Unsupported reference');return 'data:'+mime+';base64,'+buffer.toString('base64');};
 const face=await prepareFemaleFace(person,fields?.femalePreplacedFace),guide=await createFixedFemaleLabBase(outfit,face,hair,fields?.femalePreplacedFace);
 return seedreamProPayload(prompt,['data:image/png;base64,'+guide.toString('base64'),await reference(hair),await reference(outfit)]);
}
