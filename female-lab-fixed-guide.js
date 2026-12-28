import sharp from 'sharp';
import {visibleEarLayer} from './lab-visible-ear-layer.js';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createFemaleGarmentLayout,femaleLabChinPlacement,guardCollarRegistration} from './female-portrait-layout.js';
import {prepareFemaleFace,labVisibleForeheadLayer,originalFemaleHairLayer} from './female-preplaced-face.js';
import {hairPreviewTransform} from './female-lab-legacy-hair-fit.js';
import {calibrateLabHairPreview} from './female-lab-hair-calibration.js';
import {femaleFaceCropGeometry,FEMALE_FACE_OUTLINE,parseFemaleFaceEvidence} from './female-preplaced-face-contract.js';
import {seedreamProPayload} from './seedream-pro-payload.js';
import {measureUniformAnchors} from './src/portrait-uniform-fit.js';
import {measureGuideCollarOpening} from './guide-collar-opening.js';
import {FEMALE_NAVY_BUTTON_UP_TEMPLATE,FEMALE_NAVY_BUTTON_UP_PROPORTIONS,FEMALE_WIDE_ROUND_NECK_HEAD_RISE,usesFemaleWideRoundNeckFit} from './female-guide-settings.js';

// The approved government template is the reference for legacy guide modes.
const W=768,H=1024;
export const LAB_GUIDE_RENDER_SCALE=2;
const navyButtonUpFilename=FEMALE_NAVY_BUTTON_UP_TEMPLATE.split('/').at(-1);
const JOB_OUTFIT_GUIDE_REFERENCES=new Map([
 ['female-job-white-button-up-shirt.png','female-white-shirt.png'],
 [navyButtonUpFilename,'female-job-navy-notch-white-shirt.png'],
 ['female-job-black-blazer-white-open-collar.png','female-job-navy-white-collar.png'],
 ['male-job-black-blazer-white-shirt.png','male-job-dark-suit-open-collar.png'],
]);
const jobOutfitAnchors=new Map();
const jobOutfitAsset=name=>readFile(new URL('./public/assets/job-uniforms/'+name,import.meta.url));

async function jobOutfitGuideReference(outfit,{templatePath,uploadName}){
 const prefix='/assets/job-uniforms/';
 if(templatePath&&(typeof templatePath!=='string'||!templatePath.startsWith(prefix)))return null;
 const name=templatePath?templatePath.slice(prefix.length):uploadName;
 const reference=JOB_OUTFIT_GUIDE_REFERENCES.get(name);
 if(!reference)return null;
 // The lab also accepts arbitrary uploads. Match both the name and bytes.
 if(!templatePath){
  const stock=await jobOutfitAsset(name);
  if(!outfit.equals(stock))return null;
 }
 if(!jobOutfitAnchors.has(reference)){
  const anchors=jobOutfitAsset(reference).then(createFemaleGarmentLayout)
   .then(layout=>({centerX:layout.centerX,shoulderSpan:layout.shoulderSpan,chinY:femaleLabChinPlacement(layout)}))
   .catch(error=>{jobOutfitAnchors.delete(reference);throw error;});
  jobOutfitAnchors.set(reference,anchors);
 }
 return jobOutfitAnchors.get(reference);
}
// Scope the revised proportions to the four explicit khaki catalogue assets.
// Recognize stock bytes in the upload lab even if the original filename is lost.
const KHAKI_GUIDE_NAMES=['female-khaki-operational.png','female-khaki-academic.png','female-khaki-senior.png','female-khaki-employee.png'];
const KHAKI_PREFIX='/assets/government-uniforms/';
let khakiStockHashes;
export async function isKhakiGuideOutfit(outfit,templatePath){
 if(templatePath)return KHAKI_GUIDE_NAMES.some(name=>templatePath===KHAKI_PREFIX+name);
 khakiStockHashes??=Promise.all(KHAKI_GUIDE_NAMES.map(async name=>createHash('sha256').update(await readFile(new URL('./public'+KHAKI_PREFIX+name,import.meta.url))).digest('hex'))).then(values=>new Set(values)).catch(error=>{khakiStockHashes=null;throw error;});
 return (await khakiStockHashes).has(createHash('sha256').update(outfit).digest('hex'));
}
// Keep one scale for the intact crop. Balance measured face width and height
// instead of letting the tighter of two old caps shrink long or wide faces.
// Increase only the existing female khaki guide by another 10%, not 10 percentage points.
export const FEMALE_KHAKI_GUIDE_GROWTH=1.04*1.10;
export function khakiGuideFaceScale({span,measuredWidth,measuredHeight,cropWidth,cropHeight,multiplier=1,growth=FEMALE_KHAKI_GUIDE_GROWTH}){
 if(![span,measuredWidth,measuredHeight,cropWidth,cropHeight,multiplier].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid khaki face proportions');
 return Math.min(
  Math.sqrt((span*.30/measuredWidth)*(span*.43/measuredHeight))*Math.min(1,multiplier),
  span*.34/measuredWidth,span*.46/measuredHeight,span*.36/cropWidth,span*.49/cropHeight
 )*growth;
}
async function placeKhakiGuideFace(face,layout,target,evidence,multiplier,neckRise,growth){
 const raw=await sharp(layout.nativeForeground).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const uniform=measureUniformAnchors(raw.data,raw.info.width,raw.info.height);
 // Measure shoulder-to-shoulder width, not the widest torso/sleeve bounds.
 const span=Math.min(layout.shoulderSpan,uniform.shoulderWidth);
 const g=evidence?femaleFaceCropGeometry(evidence):null;
 const at=id=>g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];
 const meta=await sharp(face).metadata();
 const cropWidth=g?.width??meta.width,cropHeight=g?.height??meta.height;
 const measuredWidth=g?(at(454).x-at(234).x)*g.q:cropWidth,measuredHeight=g?(at(152).y-at(10).y)*g.q:cropHeight;
 if(measuredWidth<=0||measuredHeight<=0)return raiseGuideHeadForNeck(target,neckRise);
 const q=khakiGuideFaceScale({span,measuredWidth,measuredHeight,cropWidth,cropHeight,multiplier,growth});
 const anchorX=g?(at(152).x-g.minX)*g.q+3:cropWidth/2;
 const anchorY=g?(at(152).y-g.minY)*g.q+3:cropHeight;
 // Keep the registered chin and the selected garment fixed. Reserve room for
 // the selected hair; if a crop is unusually tall or wide, reduce both axes.
 const scale=Math.min(q,(target.chin-24)/Math.max(1,anchorY), (layout.centerX-8)/Math.max(1,anchorX),(W-layout.centerX-8)/Math.max(1,cropWidth-anchorX));
 if(!(scale>0))return raiseGuideHeadForNeck(target,neckRise);
 const placed=await sharp(face).resize({width:Math.max(1,Math.round(cropWidth*scale)),height:Math.max(1,Math.round(cropHeight*scale)),fit:'inside'}).png().toBuffer();
 const {width,height}=await sharp(placed).metadata(),chinX=anchorX*width/cropWidth,chinY=anchorY*height/cropHeight;
 const left=Math.round(layout.centerX-chinX);
 let top=Math.round(target.chin-chinY)-Math.round(height*neckRise);
 const alpha=await sharp(placed).extractChannel(3).raw().toBuffer();
 const overlaps=y0=>{for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const xx=x+left,yy=y+y0;
  if(xx>=0&&xx<W&&yy>=0&&yy<H&&alpha[y*width+x]>160&&raw.data[(yy*W+xx)*4+3]>96)return true;
 }return false;};
 while(top>0&&overlaps(top))top--;
 if(left<0||left+width>W||top<0||top+height>H||overlaps(top))return raiseGuideHeadForNeck(target,neckRise);
 return {...target,placed,width,height,left,top,chin:top+chinY,cx:layout.centerX,span:layout.shoulderSpan};
}
let referencePromise;
async function reference(){
 if(!referencePromise)referencePromise=(async()=>{
  const outfit=await readFile(new URL('./public/assets/government-uniforms/female-operational.png',import.meta.url));
  return {outfit,layout:await createFemaleGarmentLayout(outfit)};
 })().catch(e=>{referencePromise=null;throw e;});
 return referencePromise;
}
export async function fixedLabFacePlacement(face,layout,{legacy=false,headScale=1,faceSpan=layout.shoulderSpan}={}){
 const span=layout.shoulderSpan,cx=layout.centerX;
 const previous=await sharp(face).resize({width:Math.round(span*.35),height:Math.round(span*.465),fit:'inside'}).png().toBuffer();
 const priorSize=await sharp(previous).metadata();
 let chin=femaleLabChinPlacement(layout);
 const from=femaleLabChinPlacement({...layout,innerCollarSeatY:null});
 if(chin>from)chin=guardCollarRegistration({garmentAlpha:await sharp(layout.nativeForeground).extractChannel(3).raw().toBuffer(),faceAlpha:await sharp(previous).extractChannel(3).raw().toBuffer(),faceWidth:priorSize.width,faceHeight:priorSize.height,w:W,h:H,cx,from,to:chin});
 const placed=legacy?previous:await sharp(face).resize({width:Math.round(faceSpan*.32*headScale),height:Math.round(faceSpan*.43*headScale),fit:'inside'}).png().toBuffer();
 const {width,height}=await sharp(placed).metadata();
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
 return {visible,left:dx,top:dy,collar:layout.collarTopY*scale+y,scale,sourceLeft:left,sourceTop:top,sourceWidth:iw,sourceHeight:ih};
}
// Render the native garment from the original asset at the final guide size.
// Geometry is measured on the existing 768px proxy, so registration, margins,
// and the approved body/face proportions do not depend on output resolution.
export async function nativeGarmentRegistration(outfit,layout,ratio){
 const {data,info}=await sharp(outfit).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const u=measureUniformAnchors(data,info.width,info.height),scale=layout.shoulderSpan/u.shoulderWidth;
 const x=Math.round(layout.centerX-u.centerX*scale)*ratio,y=Math.round(layout.collarTopY-u.collarTopY*scale)*ratio;
 const width=Math.max(1,Math.round(info.width*scale))*ratio,height=Math.max(1,Math.round(info.height*scale))*ratio;
 return {x,y,width,height};
}
async function renderNativeGarment(outfit,layout,ratio){
 const {x,y,width,height}=await nativeGarmentRegistration(outfit,layout,ratio);
 const resized=await sharp(outfit).resize({width,height,fit:'fill'}).png().toBuffer();
 const sx=Math.max(0,-x),sy=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y);
 const iw=Math.min(width-sx,W*ratio-dx),ih=Math.min(height-sy,H*ratio-dy);
 if(iw<=0||ih<=0)throw Error('Invalid native garment layout');
 const visible=await sharp(resized).extract({left:sx,top:sy,width:iw,height:ih}).png().toBuffer();
 return sharp({create:{width:W*ratio,height:H*ratio,channels:4,background:'#00000000'}}).composite([{input:visible,left:dx,top:dy}]).png().toBuffer();
}
// Match the reference shoulder span within the canvas. Women's garments
// scale around their existing collar so the approved head and neck still fit.
async function alignJobGuideGarment(outfit,layout,reference,matchOutfitHead){
 const {data}=await sharp(layout.nativeForeground).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {bounds}=measureUniformAnchors(data,W,H);
 const centerX=matchOutfitHead?reference.centerX:layout.centerX;
 const from=matchOutfitHead?femaleLabChinPlacement(layout):layout.collarTopY;
 const to=matchOutfitHead?reference.chinY:from;
 const scale=Math.min(
  reference.shoulderSpan/layout.shoulderSpan,
  (centerX-8)/(layout.centerX-bounds.l),
  (W-8-centerX)/(bounds.r+1-layout.centerX),
  (H-8-to)/(bounds.b+1-from)
 );
 const y=value=>value==null?value:to+(value-from)*scale;
 const aligned={
  ...layout,centerX,shoulderSpan:layout.shoulderSpan*scale,
  shoulderTopY:y(layout.shoulderTopY),collarTopY:y(layout.collarTopY),
  neckSeatY:y(layout.neckSeatY),innerCollarSeatY:y(layout.innerCollarSeatY)
 };
 aligned.nativeForeground=await renderNativeGarment(outfit,aligned,1);
 return aligned;
}
async function coversMoreFace(aligned,native,{placed,left,top,width,height}){
 const alpha=png=>sharp(png).extractChannel(3).raw().toBuffer();
 const [cloth,originalCloth,face]=await Promise.all([alpha(aligned.nativeForeground),alpha(native.nativeForeground),alpha(placed)]);
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const xx=left+x,yy=top+y;
   if(xx<0||xx>=W||yy<0||yy>=H||face[y*width+x]<=160)continue;
   const i=yy*W+xx;
   if(cloth[i]>96&&originalCloth[i]<=96)return true;
  }
 }
 return false;
}
async function renderRegisteredGarment(outfit,layout,garment,ratio){
 if(ratio===1)return {input:garment.visible,left:garment.left,top:garment.top};
 const native=await renderNativeGarment(outfit,layout,ratio);
 if(!garment.scale)return {input:native,left:0,top:0};
 const scaledWidth=Math.round(W*garment.scale);
 // Match sharp's proxy aspect-ratio rounding, then render at final resolution.
 const scaledHeight=Math.round(H*scaledWidth/W);
 const resized=await sharp(native).resize({width:scaledWidth*ratio,height:scaledHeight*ratio,fit:'fill'}).png().toBuffer();
 const input=await sharp(resized).extract({left:garment.sourceLeft*ratio,top:garment.sourceTop*ratio,width:garment.sourceWidth*ratio,height:garment.sourceHeight*ratio}).png().toBuffer();
 return {input,left:garment.left*ratio,top:garment.top*ratio};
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
// Calibration belongs to the exact PNG bytes, never to the person.
// Source points are measured on the selected template's forehead opening and
// ear-side contours in normalized image coordinates. Preserve the native crown.
const calibratedTemplates={
 '80':{forehead:[494/1024,177/1024],left:[326/1024,350/1024],right:[674/1024,350/1024]},
 '79':{forehead:[278/512,83/512],left:[162/512,157/512],right:[348/512,157/512]},
 '81':{forehead:[236/464,126/548],left:[145/464,200/548],right:[319/464,200/548]},
 '14':{forehead:[620/1248,249/1248],left:[385/1248,510/1248],right:[866/1248,510/1248]},
 '5':{forehead:[232/464,103/548],left:[128/464,180/548],right:[333/464,180/548]},
 // The male catalogue PNGs have different fringe/opening shapes. These
 // measured source anchors use the same registration contract as the female
 // references, with no gender-specific geometric warp.
 '36':{forehead:[232/464,234/548],left:[110/464,340/548],right:[379/464,340/548]},
 '82':{forehead:[500/1056,311/1408],left:[235/1056,525/1408],right:[780/1056,525/1408]},
 '83':{forehead:[532/1086,391/1448],left:[267/1086,579/1448],right:[831/1086,579/1448]},
 '84':{forehead:[554/1086,319/1448],left:[270/1086,579/1448],right:[847/1086,579/1448]},
 '85':{forehead:[532/1086,304/1448],left:[304/1086,464/1448],right:[793/1086,464/1448]},
 '86':{forehead:[520/1056,267/1408],left:[290/1056,470/1408],right:[742/1056,470/1408]},
 '87':{forehead:[232/464,159/548],left:[93/464,290/548],right:[367/464,290/548]}
};
const digest=buffer=>createHash('sha256').update(buffer).digest('hex');
let calibrationsPromise;
async function sourceCalibration(hair,w,h){
 calibrationsPromise??=Promise.all(Object.entries(calibratedTemplates).map(async([id,points])=>{
  const bytes=await readFile(new URL('./public/assets/seedream-hairstyles/references/'+id+'.png',import.meta.url));
  return [digest(bytes),{id,points}];
 })).then(entries=>new Map(entries)).catch(error=>{calibrationsPromise=null;throw error});
 const found=(await calibrationsPromise).get(digest(hair));
 if(!found)return null;
 const p=Object.fromEntries(Object.entries(found.points).map(([key,[x,y]])=>[key,{x:x*w,y:y*h}]));
 return {...p,id:found.id};
}
export function labHairRegistration(head,source,target,hairScale=1,hairLift=.082){
 const sourceWidth=source.right.x-source.left.x,headWidth=head.right.x-head.left.x;
 const sourceSideY=(source.left.y+source.right.y)/2,headSideY=(head.left.y+head.right.y)/2;
 const widthScale=headWidth/sourceWidth;
 if(!Number.isFinite(widthScale)||widthScale<=0)return null;
 const heightScale=(headSideY-head.forehead.y)/Math.max(1,sourceSideY-source.forehead.y);
 // A single uniform scale is anchored to the ear-side span, with a small
 // vertical correction based on the measured forehead-to-side distance.
 const q=widthScale*Math.max(.94,Math.min(1.08,.8+.2*heightScale/widthScale))*hairScale;
 const tx=(head.left.x+head.right.x)/2-q*(source.left.x+source.right.x)/2;
 // Raise the hairstyle a further 5% of the placed face height.
 const ty=head.forehead.y-target.height*hairLift-q*source.forehead.y;
 return {q,tx,ty};
}
// Derive the upper opening from actual hair pixels. Exclude the wide lower
// neck/chest opening and do not anchor the crown to a transparent stray pixel.
// Older PNGs may contain residual template skin/clothing: use the dark
// connected hair silhouette for guide placement; the original PNG is still
// sent unchanged as the separate hairstyle reference.
export async function measureLabHair(hair){
 const {data,info}=await sharp(hair,{limitInputPixels:33554432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info,calibration=await sourceCalibration(hair,w,h);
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
 let forehead=null;
 const rows=[];
 // The parting may be bright or transparent. Require a real two-sided
 // opening of substantial width, not the narrow bright line at the crown.
 for(let y=t;y<=Math.min(b,t+Math.round(span*.72));y++){
  if(filled(y))continue;
  let a=center,z=center;
  while(a>l&&!dark(a,y))a--;
  while(z<r&&!dark(z,y))z++;
  if(!dark(a,y)||!dark(z,y)||z-a<span*.15)continue;
  if(forehead===null)forehead=y;
  if(y<=forehead+Math.round(span*.45))rows.push({y,left:a,right:z,width:z-a});
 }
 if(calibration)forehead=calibration.forehead.y;
 if(forehead===null)return null;
 if(rows.length<3&&!calibration)return null;
 const max=Math.max(...rows.map(v=>v.width));
 // First sustained broad opening belongs to temples/ear sides, not the
 // increasingly wide opening at the bottom of long hair.
 const broad=rows.filter(v=>v.width>=max*.90);
 const anchor=broad[Math.floor((broad.length-1)*.25)];
 return {data,info,bounds:{left:l,top:t,right:r,bottom:b},forehead,anchor,rows,threshold,center,calibration};
}
// A prepared catalogue PNG is a fixed photographic layer: scale all pixels and
// transparent openings together. No adaptive thresholding, stretching or warping.
export function nativeCatalogueHairRegistration(head,source,target,hairScale=1,hairLift=.082){
 const span=source.right.x-source.left.x;
 const q=(head.right.x-head.left.x)/span*hairScale;
 if(!Number.isFinite(q)||q<=0)return null;
 return {q,tx:(head.left.x+head.right.x)/2-q*(source.left.x+source.right.x)/2,ty:head.forehead.y-target.height*hairLift-q*source.forehead.y};
}
export async function placeNativeCatalogueHair(hair,source,head,target,renderScale=1,hairScale=1,hairLift=.082){
 const fit=nativeCatalogueHairRegistration(head,source,target,hairScale,hairLift);
 return placeNativeCatalogueHairAtFit(hair,fit,renderScale);
}
export async function placeNativeCatalogueHairAtFit(hair,fit,renderScale=1){
 if(!fit)return null;
 const {q,tx,ty}=fit,{data,info}=await sharp(hair,{limitInputPixels:33554432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;
 let l=w,r=-1,t=h,b=-1;
 // Trim ONLY completely transparent padding; preserve every original nonzero alpha.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(r<l||b<t)return null;
 const sw=r-l+1,sh=b-t+1;
 const width=Math.max(1,Math.round(sw*q*renderScale));
 if(width>W*renderScale*.94)return null;
 const png=await sharp(hair).ensureAlpha().extract({left:l,top:t,width:sw,height:sh}).resize({width}).png().toBuffer();
 const size=await sharp(png).metadata(),x=Math.round((tx+l*q)*renderScale),y=Math.round((ty+t*q)*renderScale);
 const sx=Math.max(0,-x),sy=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y),iw=Math.min(size.width-sx,W*renderScale-dx),ih=Math.min(size.height-sy,H*renderScale-dy);
 if(iw<=0||ih<=0)return null;
 return {input:sx===0&&sy===0&&iw===size.width&&ih===size.height?png:await sharp(png).extract({left:sx,top:sy,width:iw,height:ih}).png().toBuffer(),left:dx,top:dy};
}

export async function fitLabHairBehindFace(hair,target,evidence=null,renderScale=1,hairScale=1,hairLift=.082){
 const meta=await sharp(hair,{limitInputPixels:33554432}).metadata();
 const prepared=await sourceCalibration(hair,meta.width,meta.height);
 if(prepared&&(prepared.id==='36'||Number(prepared.id)>=82&&Number(prepared.id)<=87))return placeNativeCatalogueHair(hair,prepared,labHeadAnchors(target,evidence),target,renderScale,hairScale,hairLift);
 const m=await measureLabHair(hair);
 if(!m)return null;
 const {data,info,bounds,forehead,anchor,rows,threshold,calibration}=m;
 const {left,top,right,bottom}=bounds;
 const head=labHeadAnchors(target,evidence);
 const source=calibration||{forehead:{x:m.center,y:forehead},left:{x:anchor.left,y:anchor.y},right:{x:anchor.right,y:anchor.y}};
 const fit=labHairRegistration(head,source,target,hairScale,hairLift);
 if(!fit)return null;
 const {q,tx,ty}=fit;
 if(q*(right-left+1)>W*.94)return null;
 // Keep only the actual hair region for the guide. In particular, do not
 // composite residual face/neck/garment pixels from old reference PNGs.
 const {width:w,height:h}=info;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const peak=Math.max(data[i],data[i+1],data[i+2]);
  // Keep crown highlights and the parting in the original hair asset.
  // Remove brighter template skin below the measured hairline only.
  const cutoff=y<forehead?Math.max(200,threshold+45):threshold+30;
  if(peak>cutoff)data[i+3]=0;
  else if(peak>cutoff-30)data[i+3]=Math.round(data[i+3]*(cutoff-peak)/30);
 }
 const width0=right-left+1,height0=bottom-top+1;
 const hairWidth=Math.max(1,Math.round(width0*q)),hairHeight=Math.max(1,Math.round(height0*hairWidth/width0));
 const trimmed=await sharp(data,{raw:{width:w,height:h,channels:4}}).extract({left,top,width:width0,height:height0}).resize({width:hairWidth*renderScale,height:hairHeight*renderScale,fit:'fill'}).png().toBuffer();
 const dim=await sharp(trimmed).metadata(),x=Math.round(tx+left*q)*renderScale,y=Math.round(ty+top*q)*renderScale;
 const sx=Math.max(0,-x),sy=Math.max(0,-y),dx=Math.max(0,x),dy=Math.max(0,y),width=Math.min(dim.width-sx,W*renderScale-dx),height=Math.min(dim.height-sy,H*renderScale-dy);
 if(width<=0||height<=0)return null;
 return {input:await sharp(trimmed).extract({left:sx,top:sy,width,height}).png().toBuffer(),left:dx,top:dy};
}
// Translate the assembled head only; do not scale face, hair or garment.
export function raiseGuideHeadForNeck(target,rise=0){
 if(!Number.isFinite(rise)||rise<0||rise>.05)throw Error('Invalid neck rise');
 if(!rise)return target;
 return liftGuideHead(target,target.height*rise);
}
function liftGuideHead(target,pixels){
 const dy=Math.max(0,Math.min(Math.floor(target.top),Math.round(pixels)));
 return {...target,top:target.top-dy,chin:target.chin-dy};
}
async function scaleRegisteredFace(target,multiplier,keepInside=false){
 const placed=await sharp(target.placed).resize({width:Math.max(1,Math.round(target.width*multiplier)),height:Math.max(1,Math.round(target.height*multiplier)),fit:'inside'}).png().toBuffer();
 const {width,height}=await sharp(placed).metadata();
 const left=Math.round(target.cx+(target.left-target.cx)*width/target.width),top=Math.round(target.chin+(target.top-target.chin)*height/target.height);
 return {...target,placed,width,height,left:keepInside?Math.max(0,Math.min(W-width,left)):left,top:keepInside?Math.max(0,Math.min(H-height,top)):top};
}
export function extendedGuideNeckBacking({cx,span,chin,collar,colour,renderScale=LAB_GUIDE_RENDER_SCALE,growth=1,widthScale=1}){
 const upper=span*.10*widthScale,base=span*.12*widthScale;
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W*renderScale}" height="${H*renderScale}" viewBox="0 0 768 1024"><path ${growth===1?'':`transform="translate(${cx} ${chin}) scale(${growth}) translate(${-cx} ${-chin})"`} d="M ${cx-upper} ${chin-span*.03} L ${cx-base} ${collar+span*.10} L ${cx-span*.22} ${collar+span*.22} L ${cx-span*.27} ${Math.min(H,collar+span*.65)} L ${cx+span*.27} ${Math.min(H,collar+span*.65)} L ${cx+span*.22} ${collar+span*.22} L ${cx+base} ${collar+span*.10} L ${cx+upper} ${chin-span*.03} Z" fill="${colour}"/></svg>`);
}
async function splitHairAtEarLevel(layer,target,evidence,renderScale,lab=false){
 const {left,right}=labHeadAnchors(target,evidence);
 const g=lab?femaleFaceCropGeometry(evidence):null;
 const eyeY=g?target.top+(-g.minY*g.q+3)*target.height/g.height:(left.y+right.y)/2;
 const split=Math.round(eyeY*renderScale)-layer.top;
 const {width,height}=await sharp(layer.input).metadata();
 if(split<=0)return {behind:layer,front:null};
 if(split>=height)return {behind:null,front:layer};
 const [upper,lower]=await Promise.all([
  sharp(layer.input).extract({left:0,top:0,width,height:split}).png().toBuffer(),
  sharp(layer.input).extract({left:0,top:split,width,height:height-split}).png().toBuffer()
 ]);
 return {
  behind:{input:lower,left:layer.left,top:layer.top+split},
  front:{input:upper,left:layer.left,top:layer.top}
 };
}

// Lab-only: one uniform transform fits the three measured anchors without
// moving the face or deforming the hairstyle PNG. No fixed vertical lift.
export function labAnchorRegistrationV2(head,source){
 const keys=['forehead','left','right'];
 const weights=[2,1,1],total=4;
 const mean=points=>keys.reduce((a,k,i)=>({x:a.x+weights[i]*points[k].x/total,y:a.y+weights[i]*points[k].y/total}),{x:0,y:0});
 const a=mean(source),b=mean(head);
 let dot=0,norm=0;
 for(let i=0;i<keys.length;i++){
  const k=keys[i],x=source[k].x-a.x,y=source[k].y-a.y;
  dot+=weights[i]*(x*(head[k].x-b.x)+y*(head[k].y-b.y));
  norm+=weights[i]*(x*x+y*y);
 }
 const widthScale=(head.right.x-head.left.x)/(source.right.x-source.left.x);
 if(!Number.isFinite(widthScale)||widthScale<=0||!(norm>0)||!Number.isFinite(dot))return null;
 // Protect registration against an incorrectly detected vertical anchor.
 const q=Math.max(widthScale*.90,Math.min(widthScale*1.10,dot/norm));
 return {q,tx:b.x-q*a.x,ty:b.y-q*a.y};
}
// Optimize the placement of the entire hair PNG, not its pixels. Use the
// actual opening and face contour, and protect the eyes from accidental overlap.
export function optimizeLabHairOpening({head,polygon,eyes,source,target,alpha,width,height,initial,bounds}){
 if(!initial||!(initial.q>0)||!alpha||!polygon?.length)return initial;
 const fh=target.height,span=head.right.x-head.left.x;
 if(!(span>0&&fh>0))return initial;
 const sample=(x,y,fit)=>{
  const u=Math.round((x-fit.tx)/fit.q),v=Math.round((y-fit.ty)/fit.q);
  return u>=0&&u<width&&v>=0&&v<height?alpha[(v*width+u)*4+3]/255:0;
 };
 const rows=[];
 // Use the forehead and temples only. Lower cheeks need not be covered
 // by a short hairstyle, and long hair must retain its native silhouette.
 for(const level of [.10,.16,.22,.28,.34,.40,.46,.52]){
  const y=target.top+fh*level,xs=[];
  for(let i=0;i<polygon.length;i++){
   const a=polygon[i],b=polygon[(i+1)%polygon.length];
   if((a.y<=y&&b.y>y)||(b.y<=y&&a.y>y))xs.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
  }
  if(xs.length<2)continue;
  const l=Math.min(...xs),r=Math.max(...xs);
  if(r-l<span*.15)continue;
  rows.push({y,l,r,level});
 }
 // The reference itself determines whether a fringe is intended. Never
 // erase that fringe or force an exterior contact where the template is open.
 const refForehead=source.forehead.y,refSideY=(source.left.y+source.right.y)/2;
 const sourceSpan=source.right.x-source.left.x;
 const refSample=(x,y)=>sample(x,y,{q:1,tx:0,ty:0});
 const samples=[];
 for(const {y,l,r,level} of rows){
  const yy=refForehead+(y-head.forehead.y)*Math.max(1,refSideY-refForehead)/Math.max(1,(head.left.y+head.right.y)/2-head.forehead.y);
  const center=(source.left.x+source.right.x)/2;
  // Limit contact constraints to the outer upper-face region. For styles
  // with open temples, don't invent hair or shift to cover the ears.
  for(const side of [-1,1]){
   const x=side<0?l:r;
   for(const offset of [.035,.075]){
    const reference=refSample(center+side*sourceSpan*(.5+offset),yy);
    if(reference>.65)samples.push({x:x+side*span*offset,y,desired:1,w:2.4});
   }
   samples.push({x:x-side*span*.055,y,desired:0,w:level<.25?1:2.5});
  }
  for(const frac of [.25,.5,.75]){
   const ref=refSample(center+(frac-.5)*sourceSpan,yy);
   if(ref<.35||level>=.40)samples.push({x:l+(r-l)*frac,y,desired:0,w:level>=.40?7:2});
  }
 }
 for(const e of eyes||[])for(const dx of [-.04,0,.04])for(const dy of [-.025,0,.025])samples.push({x:e.x+span*dx,y:e.y+fh*dy,desired:0,w:14});
 const mid=(head.left.x+head.right.x)/2,srcMid=(source.left.x+source.right.x)/2;
 const top=bounds?.top??0;
 const crown=initial.ty+initial.q*top;
 const cost=fit=>{
  let s=0;
  for(const p of samples){const a=sample(p.x,p.y,fit);s+=p.w*(p.desired?1-a:a);}
  const q=fit.q,shiftX=fit.tx+q*srcMid-mid,shiftY=fit.ty+q*top-crown;
  s+=22*Math.abs(Math.log(q/initial.q))+12*Math.abs(shiftX)/span+18*Math.abs(shiftY)/fh;
  // Keep the crown inside the frame. Never solve a mismatch by clipping it.
  if(fit.ty+q*top<0)s+=1000;
  return s;
 };
 let best=initial,bestCost=cost(initial);
 const baseline=bestCost;
 for(let k=-5;k<=7;k++){
  const q=initial.q*(1+k*.02);
  for(let dx=-2;dx<=2;dx++)for(let dy=-10;dy<=7;dy++){
   const candidate={q,tx:mid-q*srcMid+dx*span*.008,ty:initial.ty+initial.q*refForehead-q*refForehead+dy*fh*.015};
   const c=cost(candidate);
   if(c<bestCost){best=candidate;bestCost=c;}
  }
 }
 return baseline-bestCost>=.5?best:initial;
}

// Register the old preview transform against the current PNG. Catalogue preview
// landmarks are measured in the browser; the transparent PNG's own opening
// establishes its source coordinate system. Do not assume preview and PNG sizes match.
function labLocalLandmarks(evidence){
 const v=parseFemaleFaceEvidence(evidence),g=femaleFaceCropGeometry(v),c=Math.cos(-g.angle),s=Math.sin(-g.angle);
 const ids=[10,33,263,127,356,234,454,152];
 const points=Object.fromEntries(ids.map(id=>{
  const dx=v.points[id].x*v.width-g.mid.x,dy=v.points[id].y*v.height-g.mid.y;
  return [id,{x:c*dx-s*dy,y:s*dx+c*dy}];
 }));
 return {g,points};
}
function labSourceLandmarks(source,reference,width,height){
 const span=source.right.x-source.left.x,mid=(source.left.x+source.right.x)/2,sideY=(source.left.y+source.right.y)/2;
 if(!(span>0))throw Error('Invalid source hair opening');
 let points=null,method='legacy-opening-estimate';
 if(reference){
  try{
   const p=labLocalLandmarks(reference).points,refSpan=p[454].x-p[234].x;
   if(!(refSpan>0))throw Error('Invalid preview span');
   const q=span/refSpan,refMid=(p[234].x+p[454].x)/2;
   points=Object.fromEntries(Object.entries(p).map(([id,v])=>[id,{x:mid+(v.x-refMid)*q,y:source.forehead.y+(v.y-p[10].y)*q}]));
   method='legacy-preview-landmarks';
  }catch{/* Unavailable or incompatible preview: estimate only the transparent opening. */}
 }
 if(!points){
  const d=Math.max(span*.28,sideY-source.forehead.y),eyeY=source.forehead.y+d*.82;
  points={10:source.forehead,33:{x:mid-span*.34,y:eyeY},263:{x:mid+span*.34,y:eyeY},
   127:{x:source.left.x+span*.035,y:sideY-d*.23},356:{x:source.right.x-span*.035,y:sideY-d*.23},
   234:source.left,454:source.right,152:{x:mid,y:source.forehead.y+Math.max(span*1.12,d*1.9)}};
 }
 return {points:Object.fromEntries(Object.entries(points).map(([id,p])=>[id,{x:p.x/width,y:p.y/height}])),method};
}
export async function fitLabRegisteredHairV2(hair,target,evidence,renderScale=1,hairScale=1,hairLift=0,onFit,reference,hairId){
 const meta=await sharp(hair,{limitInputPixels:33554432}).metadata();
 if(meta.format!=='png'||!meta.hasAlpha||!evidence)throw Error('Invalid lab hair reference');
 const m=await measureLabHair(hair);
 if(!m||(!m.calibration&&!m.anchor))throw Error('Missing hair anchors');
 const source=m.calibration||{forehead:{x:m.center,y:m.forehead},left:{x:m.anchor.left,y:m.anchor.y},right:{x:m.anchor.right,y:m.anchor.y}};
 const {g,points}=labLocalLandmarks(evidence);
 const to=Object.fromEntries(Object.entries(points).map(([id,p])=>[id,{x:(target.left+((p.x-g.minX)*g.q+3)*target.width/g.width)/W,y:(target.top+((p.y-g.minY)*g.q+3)*target.height/g.height)/H}]));
 const calibrated=await calibrateLabHairPreview(hair,hairId,reference);
 let from=calibrated?{points:calibrated.points,method:'pixel-calibrated-v6'}:labSourceLandmarks(source,null,meta.width,meta.height),matrix;
 try{matrix=hairPreviewTransform(from.points,meta.width,meta.height,to,W,H);}
 catch(error){
  if(!calibrated)throw error;
  from=labSourceLandmarks(source,null,meta.width,meta.height);
  matrix=hairPreviewTransform(from.points,meta.width,meta.height,to,W,H);
 }
 const q=Math.hypot(matrix.a,matrix.b);
 if(!(q>0)||!Number.isFinite(q))throw Error('Invalid hair transform');
 // The original rigid solver can return a small eye-axis rotation. Render
 // the exact similarity matrix in one pass; never approximate it by moving
 // the face or changing separate horizontal/vertical scale factors.
 const angle=Math.atan2(matrix.b,matrix.a);
 if(Math.abs(angle)>.20)throw Error('Hair reference angle is incompatible');
 const {g:geom,points:local}=labLocalLandmarks(evidence);
 const guidePoint=p=>({x:target.left+((p.x-geom.minX)*geom.q+3)*target.width/geom.width,y:target.top+((p.y-geom.minY)*geom.q+3)*target.height/geom.height});
 const head=labHeadAnchors(target,evidence),polygon=geom.polygon.map(guidePoint);
 const eyes=[guidePoint(local[33]),guidePoint(local[263])];
 // Check the exact alpha at the eye line and contour. For estimated references
 // only, refine the placement against the actual source opening instead of
 // trusting fabricated preview landmarks.
 let layer;
 if(from.method!=='pixel-calibrated-v6'){
  const initial={q,tx:matrix.e,ty:matrix.f};
  const fit=optimizeLabHairOpening({head,polygon,eyes,source,target,alpha:m.data,width:m.info.width,height:m.info.height,initial,bounds:m.bounds});
  layer=await placeNativeCatalogueHairAtFit(hair,fit,renderScale);
 }else{
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W*renderScale}" height="${H*renderScale}" viewBox="0 0 ${W} ${H}"><image width="${meta.width}" height="${meta.height}" transform="matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})" xlink:href="data:image/png;base64,${hair.toString('base64')}"/></svg>`);
  layer={input:await sharp(svg,{unlimited:true}).png().toBuffer(),left:0,top:0};
 }
 if(!layer)throw Error('Could not register hair PNG');
 onFit?.({method:from.method,scale:q});
 return layer;
}
// Fill only the collar opening with the existing backing; measure the
// selected garment alpha instead of applying a fixed extra neck enlargement.
async function labCollarBackingWidth(layout){
 const {data,info}=await sharp(layout.nativeForeground).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info,cx=Math.round(layout.centerX),span=layout.shoulderSpan;
 const y=Math.max(0,Math.min(h-1,Math.round(layout.collarTopY+span*.10)));
 if(cx<0||cx>=w)return 1;
 const opaque=x=>data[(y*w+x)*4+3]>96;
 if(opaque(cx))return 1;
 let l=cx,r=cx;
 while(l>0&&!opaque(l))l--;
 while(r<w-1&&!opaque(r))r++;
 if(l===0||r===w-1)return 1;
 return Math.max(.85,Math.min(1.25,(r-l+2)/(span*.24)));
}

function measureUpperCollarOpening(alpha,{centerX,shoulderSpan:span,collarTopY}){
 const center=Math.round(centerX),radius=Math.ceil(span*.30);
 const leftLimit=Math.max(0,center-radius),rightLimit=Math.min(W-1,center+radius);
 const start=Math.max(0,Math.floor(collarTopY-span*.05)),end=Math.min(H-1,Math.ceil(collarTopY+span*.08));
 const needed=Math.max(3,Math.round(span*.012));
 const centers=[];
 for(let y=start;y<=end;y++){
  const row=y*W;
  let left=center,right=center;
  while(left>leftLimit&&alpha[row+left]<=96)left--;
  while(right<rightLimit&&alpha[row+right]<=96)right++;
  const width=right-left,mid=(left+right)/2;
  if(left===leftLimit||right===rightLimit||width<span*.13||width>span*.42||Math.abs(mid-centerX)>span*.10){
   centers.length=0;
   continue;
  }
  centers.push(mid);
  if(centers.length===needed){
   // Register at the first sustained pair of upper inner collar edges.
   centers.sort((a,b)=>a-b);
   return {cx:centers[Math.floor(needed/2)],y:y-needed+1};
  }
 }
 return null;
}

// Lab backing follows the registered jaw; the original face is composited on
// top, and opaque garment pixels still cover the entire collar/chest backing.
export function labJawNeckBacking({target,evidence,collar,colour,renderScale=LAB_GUIDE_RENDER_SCALE,widthScale=1,alignUpperCollar=false,collarOpening=null}){
 const g=femaleFaceCropGeometry(evidence);
 const at=id=>{const p=g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];return {x:target.left+((p.x-g.minX)*g.q+3)*target.width/g.width,y:target.top+((p.y-g.minY)*g.q+3)*target.height/g.height};};
 const l=at(172),r=at(397),j=at(152),{cx,span}=target;
 if(![l.x,l.y,r.x,r.y,j.y,cx,span].every(Number.isFinite)||l.x>=r.x)throw Error('Invalid lab jaw anchors');
 const jw=r.x-l.x;
 const upperL=alignUpperCollar?cx-jw*.475:l.x+jw*.025,upperR=alignUpperCollar?cx+jw*.475:r.x-jw*.025;
 const upperY=Math.min(l.y,r.y)-target.height*.018;
 const topL=alignUpperCollar?upperY:l.y-target.height*.018,topR=alignUpperCollar?upperY:r.y-target.height*.018;
 const seat=Math.max(j.y+target.height*.04,collar+span*.10);
 const half=Math.max(span*.12*widthScale,jw*.38);
 const base=Math.min(H,Math.max(seat+span*.12,collar+span*.22));
 const bottom=Math.min(H,Math.max(base,collar+span*.65));
 let join='';
 if(collarOpening&&collarOpening.y>Math.max(topL,topR)){
  const {left,right,y}=collarOpening;
  const leftControl=(topL+y)/2,rightControl=(topR+y)/2;
  join=`<path d="M ${upperL} ${topL} L ${upperR} ${topR} C ${upperR} ${rightControl} ${right} ${rightControl} ${right} ${y} H ${left} C ${left} ${leftControl} ${upperL} ${leftControl} ${upperL} ${topL} Z" fill="${colour}"/>`;
 }
 const opening=collarOpening?`<path d="${collarOpening.path}" fill="${colour}" shape-rendering="crispEdges"/>`:'';
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W*renderScale}" height="${H*renderScale}" viewBox="0 0 ${W} ${H}"><path d="M ${upperL} ${topL} L ${upperR} ${topR} Q ${upperR} ${j.y} ${cx+half} ${seat} L ${cx+span*.22} ${base} L ${cx+span*.27} ${bottom} L ${cx-span*.27} ${bottom} L ${cx-span*.22} ${base} L ${cx-half} ${seat} Q ${upperL} ${j.y} ${upperL} ${topL} Z" fill="${colour}"/>${join}${opening}</svg>`);
}
export async function createFixedFemaleLabBase(outfit,face,hair=null,evidence=null,renderScale=LAB_GUIDE_RENDER_SCALE,headScale=1,hairScale=1,hairLift=.082,guideHeadMultiplier=1,hairDownOffset=0,neckRise=0,neckColourFace=face,hairFitter=fitLabHairBehindFace,{fillNeck=true,earSource=null,templatePath,uploadName,matchOutfitHead=false,preserveSourceEars=false,layerHairAtEars=false,guideProportions,labAdaptiveRegistration=false,labSkinSource=null,alignUpperCollar=false,excludeSourceHair=false,originalHairMask=null,fillCollarOpening=false}={}){
 if(![1,LAB_GUIDE_RENDER_SCALE].includes(renderScale))throw Error('Invalid guide render scale');
 const canonical=await reference();
 const adaptive=labAdaptiveRegistration||(renderScale===2&&headScale===1.045&&hairLift===.162);
 const khaki=!labAdaptiveRegistration&&await isKhakiGuideOutfit(outfit,templatePath);
 if(labAdaptiveRegistration&&!evidence)throw Error('Missing lab face registration');
 // Only female khaki stock templates; male callers set matchOutfitHead.
 const khakiGrowth=khaki&&!matchOutfitHead?FEMALE_KHAKI_GUIDE_GROWTH:1;
 const [nativeLayout,previousAnchors]=(adaptive||khaki)
  ?await Promise.all([createFemaleGarmentLayout(outfit),jobOutfitGuideReference(outfit,{templatePath,uploadName})])
  :[canonical.layout,null];
 // The lab checks the stock PNG bytes in jobOutfitGuideReference before applying its fit.
 const navyButtonUp=adaptive&&!matchOutfitHead&&previousAnchors&&
  (templatePath?templatePath===FEMALE_NAVY_BUTTON_UP_TEMPLATE:uploadName===navyButtonUpFilename);
 const headMultiplier=labAdaptiveRegistration?1:guideHeadMultiplier*(navyButtonUp?FEMALE_NAVY_BUTTON_UP_PROPORTIONS.headScale:1);
 const wideRoundNeck=labAdaptiveRegistration&&!matchOutfitHead&&usesFemaleWideRoundNeckFit(templatePath);
 const alignedLayout=previousAnchors?await alignJobGuideGarment(outfit,nativeLayout,previousAnchors,matchOutfitHead):nativeLayout;
 const layoutForGuide=matchOutfitHead||labAdaptiveRegistration?alignedLayout:nativeLayout;
 const faceSpan=matchOutfitHead&&previousAnchors?previousAnchors.shoulderSpan:layoutForGuide.shoulderSpan;
 let target=await fixedLabFacePlacement(face,layoutForGuide,{headScale,faceSpan});
 if(khaki)target=await placeKhakiGuideFace(face,layoutForGuide,target,evidence,guideHeadMultiplier,neckRise,khakiGrowth);
 else if(adaptive&&evidence){
  // Register the intact crop using its measured landmark geometry, not the crop rectangle alone.
  const g=femaleFaceCropGeometry(evidence),at=id=>g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];
  const a=at(234),b=at(454),f=at(10),j=at(152);
  const span=layoutForGuide.shoulderSpan;
  const measuredWidth=(b.x-a.x)*g.q,measuredHeight=(j.y-f.y)*g.q;
  if(measuredWidth>0&&measuredHeight>0){
   const scale=Math.min(faceSpan*.34/measuredWidth,faceSpan*.45/measuredHeight,faceSpan*.37/g.width,faceSpan*.48/g.height);
   const placed=await sharp(face).resize({width:Math.max(1,Math.round(g.width*scale)),height:Math.max(1,Math.round(g.height*scale)),fit:'inside'}).png().toBuffer();
   const {width,height}=await sharp(placed).metadata();
   const jawMidX=(at(172).x+at(397).x)/2;
   const faceAnchorX=(((alignUpperCollar?jawMidX:j.x)-g.minX)*g.q+3)*width/g.width;
   const chinY=((j.y-g.minY)*g.q+3)*height/g.height;
   const alpha=await sharp(placed).extractChannel(3).raw().toBuffer();
   const cloth=await sharp(layoutForGuide.nativeForeground).extractChannel(3).raw().toBuffer();
   const overlaps=(left,top)=>{for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const xx=x+left,yy=y+top;
    if(xx>=0&&xx<W&&yy>=0&&yy<H&&alpha[y*width+x]>160&&cloth[yy*W+xx]>96)return true;
   }return false;};
   const upperCollar=alignUpperCollar?measureUpperCollarOpening(cloth,layoutForGuide):null;
   const defaultAnchor={cx:layoutForGuide.centerX,y:layoutForGuide.collarTopY};
   let registered=false;
   for(const {cx,y} of upperCollar?[upperCollar,defaultAnchor]:[defaultAnchor]){
    const left=Math.round(cx-faceAnchorX);
    let top=Math.round(target.chin-chinY+(y-defaultAnchor.y));
    const minTop=Math.max(0,top-Math.round(span*.12));
    while(top>minTop&&overlaps(left,top))top--;
    if(left>=0&&left+width<=W&&top>=0&&top+height<=H&&!overlaps(left,top)){
     target={...target,placed,width,height,left,top,chin:top+chinY,cx:alignUpperCollar?left+faceAnchorX:cx,span,collar:y};
     registered=true;
     break;
    }
   }
   if(!registered&&labAdaptiveRegistration)throw Error('Face and collar registration did not fit');
  }else if(labAdaptiveRegistration){throw Error('Invalid face anchor geometry');}
 }
 // Scale the registered head around its chin/center anchor; hair registration follows the same resized face.
 if(!khaki&&headMultiplier!==1){
  if(!Number.isFinite(guideHeadMultiplier)||guideHeadMultiplier<=0||guideHeadMultiplier>1.08)throw Error('Invalid guide head multiplier');
  // Keep the complete face inside the fixed canvas even for unusual source framing.
  const limits=[headMultiplier];
  if(headMultiplier>1){
   const left=target.cx-target.left,right=target.left+target.width-target.cx,above=target.chin-target.top,below=target.top+target.height-target.chin;
   if(left>0)limits.push(target.cx/left);
   if(right>0)limits.push((W-target.cx)/right);
   if(above>0)limits.push(target.chin/above);
   if(below>0)limits.push((H-target.chin)/below);
  }
  target=await scaleRegisteredFace(target,Math.min(...limits),headMultiplier>1);
 }
 // The native garment remains fixed; hair registration follows the translated face.
 if(adaptive&&!khaki&&!labAdaptiveRegistration)target=raiseGuideHeadForNeck(target,neckRise);
 const isCanonical=outfit.equals(canonical.outfit);
 let layout=(adaptive||khaki)?alignedLayout:isCanonical?canonical.layout:await createFemaleGarmentLayout(outfit);
 if(adaptive&&previousAnchors&&!matchOutfitHead&&!labAdaptiveRegistration&&await coversMoreFace(layout,nativeLayout,target))layout=nativeLayout;
 const garment=(adaptive||khaki||isCanonical)?{visible:layout.nativeForeground,left:0,top:0,collar:layout.collarTopY}:await transformGarment(layout,target,await fixedLabFacePlacement(face,canonical.layout,{legacy:true}));
 // Apply the lab proportions after the garment and chin are registered.
 if(guideProportions)target=await scaleRegisteredFace(target,guideProportions.faceScale);
 // Leave a visible upright neck above the native collar. The jaw, face and
 // hair move together and the garment keeps its full shoulder width.
 if(wideRoundNeck)target=liftGuideHead(target,target.height*FEMALE_WIDE_ROUND_NECK_HEAD_RISE);
 const hairLayer=hair?await hairFitter(hair,target,evidence,renderScale,hairScale,hairLift-hairDownOffset):null;
 const {cx,span,chin}=target;
 const {data}=await sharp(neckColourFace).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let r=0,g=0,b=0,n=0;
 for(let i=0;i<data.length;i+=4)if(data[i+3]>192&&data[i]>data[i+1]&&data[i+1]>data[i+2]){r+=data[i];g+=data[i+1];b+=data[i+2];n++;}
 const colour=n?`rgb(${Math.round(r/n)},${Math.round(g/n)},${Math.round(b/n)})`:'#cba28c';
 const collar=(adaptive||khaki)?(target.collar??layoutForGuide.collarTopY):isCanonical?garment.collar:Math.max(chin,garment.collar);
 // Extend the original tapered neck backing beneath the chest; garment stays topmost.
 const neckWidth=labAdaptiveRegistration?await labCollarBackingWidth(layoutForGuide):(navyButtonUp?FEMALE_NAVY_BUTTON_UP_PROPORTIONS.neckWidth:1)*(guideProportions?.neckWidth??1);
 const garmentLayer=await renderRegisteredGarment(outfit,layout,garment,renderScale);
 const collarOpening=fillNeck&&labAdaptiveRegistration&&(fillCollarOpening||wideRoundNeck)
  ?await measureGuideCollarOpening(garmentLayer.input,{cx,span,collar,renderScale}):null;
 const neck=labAdaptiveRegistration?labJawNeckBacking({target,evidence,collar,colour,renderScale,widthScale:neckWidth,alignUpperCollar,collarOpening}):extendedGuideNeckBacking({cx,span,chin,collar,colour,renderScale,growth:khakiGrowth,widthScale:neckWidth});
 const faceImage=renderScale===1?target.placed:await sharp(face).resize({width:target.width*renderScale,height:target.height*renderScale,fit:labAdaptiveRegistration?'inside':'fill'}).png().toBuffer();
 const faceLayer={input:faceImage,left:target.left*renderScale,top:target.top*renderScale};
 const preserveEars=layerHairAtEars||preserveSourceEars||!hair&&!khaki;
 const [ears,hairParts,forehead,originalHair]=await Promise.all([
  preserveEars&&earSource&&evidence?visibleEarLayer(earSource,evidence,target,renderScale,{skinOnly:excludeSourceHair&&Boolean(hair)}):null,
  layerHairAtEars&&hairLayer?splitHairAtEarLevel(hairLayer,target,evidence,renderScale,labAdaptiveRegistration):{behind:null,front:hairLayer},
  labAdaptiveRegistration?labVisibleForeheadLayer(labSkinSource,evidence,target,renderScale):null,
  originalHairMask?originalFemaleHairLayer(labSkinSource,originalHairMask,evidence,target,renderScale):null
 ]);
 // Keep the fitted hair at exactly the same coordinates. The neck and
 // face occlude its lower lengths, and visible source ears cover both parts.
 const layers=[
  hairParts.behind,
  fillNeck?{input:neck}:null,
  layerHairAtEars?null:ears,
  forehead,
  faceLayer,
  hairParts.front,
  layerHairAtEars?ears:null,
  originalHair,
  garmentLayer
 ].filter(Boolean);
 return sharp({create:{width:W*renderScale,height:H*renderScale,channels:4,background:'#ffffff'}}).composite(layers).png().toBuffer();
}
export async function fixedFemaleLabPayload({prompt,order,files,fields}){
 if(order!=='person-outfit-hair')throw Error('Invalid reference order');
 const person=files?.person?.[0]?.buffer,outfit=files?.outfit?.[0]?.buffer,hair=files?.hair?.[0]?.buffer;
 if(!person?.length||!outfit?.length||!hair?.length)throw Error('Missing references');
 const reference=async buffer=>{const meta=await sharp(buffer,{limitInputPixels:33554432}).metadata(),mime={png:'image/png',jpeg:'image/jpeg',webp:'image/webp'}[meta.format];if(!mime)throw Error('Unsupported reference');return 'data:'+mime+';base64,'+buffer.toString('base64');};
 const face=await prepareFemaleFace(person,fields?.femalePreplacedFace),guide=await createFixedFemaleLabBase(outfit,face,hair,fields?.femalePreplacedFace);
 return seedreamProPayload(prompt,['data:image/png;base64,'+guide.toString('base64'),await reference(hair),await reference(outfit)]);
}
