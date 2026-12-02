import sharp from 'sharp';
import {measureLabHair,labHeadAnchors,placeNativeCatalogueHairAtFit,fitLabHairBehindFace} from './female-lab-fixed-guide.js';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';

// Ignore transparent padding and faint alpha remnants when finding the axis.
export function visibleHorizontalBounds(data,width,threshold=96){
 let left=width,right=-1;
 for(let i=3;i<data.length;i+=4)if(data[i]>=threshold){const x=(i-3)/4%width;left=Math.min(left,x);right=Math.max(right,x)}
 if(right<left)throw Error('ไม่พบขอบภาพที่มองเห็น');
 return {left,right,center:(left+right)/2};
}
function openingRows(data,width,height,center){
 const left=new Int32Array(height).fill(-1),right=new Int32Array(height).fill(-1);
 for(let y=0;y<height;y++){
  for(let x=Math.floor(center);x>=0;x--)if(data[(y*width+x)*4+3]>=96){left[y]=x;break}
  for(let x=Math.ceil(center);x<width;x++)if(data[(y*width+x)*4+3]>=96){right[y]=x;break}
 }
 return {left,right};
}
function faceRows(data,width,height){
 const rows=[];
 for(let y=0;y<height;y++){
  let left=0,right=width-1;
  while(left<width&&data[(y*width+left)*4+3]<160)left++;
  while(right>=left&&data[(y*width+right)*4+3]<160)right--;
  if(right>=left)rows.push({y,left,right});
 }
 return rows;
}
export function scoreMaleHairSides(fit,rows,opening,target){
 let maxGap=0,totalGap=0,overlap=0,missing=0;
 for(const row of rows){
  const y=Math.round((target.top+row.y-fit.ty)/fit.q),l=opening.left[y],r=opening.right[y];
  if(!(l>=0&&r>=0)){missing++;continue}
  const a=fit.tx+fit.q*l-(target.left+row.left),b=target.left+row.right-(fit.tx+fit.q*r);
  const gap=Math.max(0,-a,-b);maxGap=Math.max(maxGap,gap);totalGap+=Math.max(0,-a)+Math.max(0,-b);
  overlap+=Math.max(0,a-2)+Math.max(0,b-2);
 }
 return {maxGap,totalGap,overlap,missing};
}
export async function planMaleTrialHair(hair,target,evidence){
 const measured=await measureLabHair(hair);if(!measured)throw Error('ไม่พบขอบทรงผมใน PNG');
 const {data,info,calibration,bounds}=measured;
 const source=calibration||{forehead:{x:measured.center,y:measured.forehead},left:{x:measured.anchor.left,y:measured.anchor.y},right:{x:measured.anchor.right,y:measured.anchor.y}};
 const head=labHeadAnchors(target,evidence);
 const opening=openingRows(data,info.width,info.height,source.forehead.x);
 const sideY=Math.round((source.left.y+source.right.y)/2);
 const sourceCenter=visibleHorizontalBounds(data,info.width).center;
 const sourceSpan=source.right.x-source.left.x;
 let sourceTop=source.forehead.y;
 for(let y=bounds.top;y<sideY-5;y++){
  let sustained=true;
  for(let k=0;k<5;k++)if(!(opening.left[y+k]>=0&&opening.right[y+k]-opening.left[y+k]>(bounds.right-bounds.left)*.15)){sustained=false;break}
  if(sustained){sourceTop=y;break}
 }
 const face=await sharp(target.placed).ensureAlpha().raw().toBuffer();
 const geometry=femaleFaceCropGeometry(evidence),eyeY=target.top+(-geometry.minY*geometry.q+3)*target.height/geometry.height;
 const end=Math.min(head.left.y,head.right.y,head.forehead.y+(eyeY-head.forehead.y)*.75),start=head.forehead.y+target.height*.12;
 const contour=faceRows(face,target.width,target.height);
 const rows=contour.filter(row=>target.top+row.y>=start&&target.top+row.y<=end);
 if(rows.length<8)throw Error('วัดขอบใบหน้าเพื่อวางทรงผมไม่สำเร็จ');
 const base=(head.right.x-head.left.x)/sourceSpan,center=target.left+(Math.min(...contour.map(row=>row.left))+Math.max(...contour.map(row=>row.right)))/2;
 const foreheadGap=Math.max(1,Math.round(target.height*.015));
 const measuredFace=typeof evidence==='string'?JSON.parse(evidence):evidence;
 const eyeXs=[33,263].map(id=>{const p=measuredFace.points[id],x=p.x*geometry.sourceWidth-geometry.mid.x,y=p.y*geometry.sourceHeight-geometry.mid.y;return target.left+((Math.cos(-geometry.angle)*x-Math.sin(-geometry.angle)*y-geometry.minX)*geometry.q+3)*target.width/geometry.width});
 const eyeLeft=Math.min(...eyeXs)-2,eyeRight=Math.max(...eyeXs)+2;
 let best=null;
 for(let step=-20;step<=20;step++){
  const q=base*(1+step/100),ty=head.forehead.y-foreheadGap-q*sourceTop;
  if(q*(bounds.right-bounds.left+1)>(head.right.x-head.left.x)*1.6)continue;
  const tx=center-q*sourceCenter,fit={q,tx,ty};
  const score=scoreMaleHairSides(fit,rows,opening,target);
  const eyeRow=Math.round((eyeY-ty)/q),l=opening.left[eyeRow],r=opening.right[eyeRow];
  const eyeCovered=l>=0&&tx+q*l>eyeLeft||r>=0&&tx+q*r<eyeRight;
  const cost=score.missing*100000+Math.max(0,score.maxGap-target.width*.08)**2*1000+score.totalGap*.05+score.overlap*.025+step*step*1.5+(eyeCovered?1000000:0);
  if(!best||cost<best.cost)best={...fit,...score,cost,base,scaleRatio:q/base,foreheadGap,eyeCovered,sourceTop,sourceCenter,faceCenter:center};
 }
 if(!best||best.missing||best.eyeCovered||best.maxGap>target.width*.30)throw Object.assign(Error('จัดทรงผมให้พอดีกับใบหน้าไม่ได้ กรุณาใช้รูปหน้าตรง'),{fit:best});
 return best;
}
export async function fitMaleTrialHair(hair,target,evidence,renderScale=1){
 const measured=await measureLabHair(hair);if(!measured)throw Error('ไม่พบขอบทรงผมใน PNG');
 // Unknown uploads retain the existing donor-skin/background extraction.
 const catalogue=measured.calibration&&(measured.calibration.id==='36'||Number(measured.calibration.id)>=82&&Number(measured.calibration.id)<=87);
 const fit=catalogue?await planMaleTrialHair(hair,target,evidence):null;
 let layer=fit?await placeNativeCatalogueHairAtFit(hair,fit,renderScale):await fitLabHairBehindFace(hair,target,evidence,renderScale,1,.015);
 if(!layer)throw Error('วางทรงผมไม่สำเร็จ');
 const raster=await sharp(layer.input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const face=await sharp(target.placed).ensureAlpha().raw().toBuffer();
 const faceAxis=target.left+visibleHorizontalBounds(face,target.width,160).center;
 const hairAxis=visibleHorizontalBounds(raster.data,raster.info.width).center;
 // Align the final visible raster too; the entire PNG translates together.
 layer={...layer,left:layer.left+Math.round(faceAxis*renderScale-layer.left-hairAxis)};
 const alignment={faceCenter:faceAxis,hairCenter:(layer.left+hairAxis)/renderScale};
 const report=fit||{q:(await sharp(layer.input).metadata()).width/(measured.bounds.right-measured.bounds.left+1)/renderScale,foreheadGap:Math.max(1,Math.round(target.height*.015)),customReference:true};
 const sideFill=await sideContactUnderlay(layer,target,evidence,renderScale);
 return {...layer,sideFill:sideFill.layer,fitReport:{...report,...alignment,sideFillPixels:sideFill.filled}};
}

// Close only the transparent corridor between the rendered hair and face.
// Read the final raster so antialiasing/resize rounding cannot reopen a seam.
async function sideContactUnderlay(layer,target,evidence,renderScale){
 const {data:hair,info}=await sharp(layer.input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const fw=target.width*renderScale,fh=target.height*renderScale;
 const face=await sharp(target.placed).resize({width:fw}).ensureAlpha().raw().toBuffer();
 const head=labHeadAnchors(target,evidence),faceLeft=target.left*renderScale,faceTop=target.top*renderScale;
 const pad=Math.ceil(fw*.35)+3,width=fw+pad*2,raw=Buffer.alloc(width*fh*4),center=Math.round((head.left.x+head.right.x)/2*renderScale);
 let filled=0;
 for(const row of faceRows(face,fw,fh)){
  const gy=faceTop+row.y;if(gy<(head.forehead.y+1)*renderScale)continue;
  const hy=gy-layer.top;if(hy<0||hy>=info.height)continue;
  let l=Math.min(info.width-1,center-layer.left),r=Math.max(0,center-layer.left);
  while(l>=0&&hair[(hy*info.width+l)*4+3]<128)l--;
  while(r<info.width&&hair[(hy*info.width+r)*4+3]<128)r++;
  const hairLeft=layer.left+l-faceLeft,hairRight=layer.left+r-faceLeft,intervals=[];
  if(l>=0&&hairLeft<row.left)intervals.push({from:hairLeft-2*renderScale,to:row.left+renderScale,left:true});
  if(r<info.width&&hairRight>row.right)intervals.push({from:row.right-renderScale,to:hairRight+2*renderScale,left:false});
  for(const interval of intervals){
   if(interval.from<-pad||interval.to>=fw+pad)throw Error('ช่องข้างใบหน้ากว้างเกินไป กรุณาใช้รูปหน้าตรง');
   for(let x=interval.from;x<=interval.to;x++){
    const distance=Math.min(12*renderScale,Math.abs(x-(interval.left?row.left:row.right)));
    let sx=interval.left?row.left+3*renderScale+distance:row.right-3*renderScale-distance;
    sx=Math.max(row.left,Math.min(row.right,sx));
    const sourceIndex=(row.y*fw+sx)*4,dest=(row.y*width+x+pad)*4;
    raw[dest]=face[sourceIndex];raw[dest+1]=face[sourceIndex+1];raw[dest+2]=face[sourceIndex+2];raw[dest+3]=255;filled++;
   }
  }
 }
 if(!filled)return {layer:null,filled};
 const input=await sharp(raw,{raw:{width,height:fh,channels:4}}).png().toBuffer();
 return {layer:{input,left:faceLeft-pad,top:faceTop},filled};
}
