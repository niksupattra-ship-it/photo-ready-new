import sharp from 'sharp';
import {measureLabHair,labHeadAnchors,fitLabHairBehindFace} from './female-lab-fixed-guide.js';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';
import {maleTrialHairReference} from './male-trial-catalogue.js';
import {prepareMaleReferenceHair} from './male-reference-hair.js';

// A least-squares similarity transform: one scale, one rotation, one translation.
// Every point contributes; no independent X/Y stretch or blanket enlargement.
export function fitUniformLandmarks(source,target){
 if(source.length!==target.length||source.length<2||[...source,...target].some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('Invalid head anchors');
 const mean=points=>({x:points.reduce((s,p)=>s+p.x,0)/points.length,y:points.reduce((s,p)=>s+p.y,0)/points.length});
 const s=mean(source),t=mean(target);let denominator=0,dot=0,cross=0;
 source.forEach((p,i)=>{const x=p.x-s.x,y=p.y-s.y,u=target[i].x-t.x,v=target[i].y-t.y;denominator+=x*x+y*y;dot+=x*u+y*v;cross+=x*v-y*u});
 if(denominator<1e-6)throw Error('Invalid head anchor span');
 const a=dot/denominator,b=cross/denominator,q=Math.hypot(a,b);
 if(!Number.isFinite(q)||q<=0)throw Error('Invalid head scale');
 const tx=t.x-a*s.x+b*s.y,ty=t.y-b*s.x-a*s.y;
 const errors=source.map((p,i)=>Math.hypot(a*p.x-b*p.y+tx-target[i].x,b*p.x+a*p.y+ty-target[i].y));
 return {a,b,q,tx,ty,anchorError:Math.sqrt(errors.reduce((sum,e)=>sum+e*e,0)/errors.length)};
}
const limit=(value,maximum)=>Math.max(-maximum,Math.min(maximum,value));
const transform=(point,fit)=>({x:fit.a*point.x-fit.b*point.y+fit.tx,y:fit.b*point.x+fit.a*point.y+fit.ty});
const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});

// Hair width follows the face's temple span. A high or low forehead changes
// where the reference sits, while the selected cut retains its native shape.
export function fitMaleHairAnchors(reference,head,faceHeight,hairScale=1){
 const template=[reference.left,reference.right],face=[head.left,head.right];
 const base=fitUniformLandmarks(template,face);
 const width=Math.hypot(head.right.x-head.left.x,head.right.y-head.left.y);
 const from=midpoint(...template),to=midpoint(...face);
 const a=base.a*hairScale,b=base.b*hairScale,q=base.q*hairScale;
 const fit={a,b,q,tx:to.x-a*from.x+b*from.y,ty:to.y-b*from.x-a*from.y};
 const front=transform(reference.forehead,fit);
 fit.tx+=limit((head.forehead.x-front.x)*.4,width*.035);
 fit.ty+=limit((head.forehead.y-front.y)*.86,faceHeight*.12);
 return fit;
}

// Confirm the central hairline against the PNG's alpha. Use a narrow window
// around the measured anchor so an asymmetric fringe keeps its shape.
function measuredForehead({data,info:{width,height}},calibration){
 const {x,y}=calibration.forehead,span=calibration.right.x-calibration.left.x;
 const top=Math.max(1,Math.round(y-span*.25)),bottom=Math.min(height-5,Math.round(y+span*.10));
 const alpha=(px,py)=>data[(py*width+px)*4+3];
 const rows=[];
 for(const side of [-.075,-.05,-.025,0,.025,.05,.075]){
  const col=Math.round(x+side*span);
  if(col<0||col>=width)continue;
  let edge;
  for(let row=top;row<=bottom;row++){
   if(alpha(col,row-1)>=128&&alpha(col,row)>=128&&alpha(col,row+1)<128&&alpha(col,row+4)<96)edge=row;
  }
  if(edge!==undefined)rows.push(edge);
 }
 if(rows.length<3)return calibration.forehead;
 rows.sort((a,b)=>a-b);
 const edge=rows[Math.floor(rows.length/2)];
 const correction=Math.max(-span*.20,Math.min(span*.06,(edge-y)*.90));
 return {x,y:y+correction};
}
// Measure the solid hair around the forehead, above the donor ears.
// Use a broad row rather than the extreme edges of individual loose strands.
function visibleCrownWidth({data,info:{width,height}},calibration){
 const span=calibration.right.x-calibration.left.x,y=calibration.forehead.y;
 const top=Math.max(0,Math.round(y-span*.20)),bottom=Math.min(height-1,Math.round(y+span*.18));
 const rows=[];
 for(let row=top;row<=bottom;row++){
  let left=width,right=-1;
  for(let x=0;x<width;x++){
   if(data[(row*width+x)*4+3]<128)continue;
   left=Math.min(left,x);right=x;
  }
  if(right>left)rows.push(right-left+1);
 }
 rows.sort((a,b)=>a-b);
 return rows[Math.floor((rows.length-1)*.70)]||null;
}

// Enlarge narrow cuts around the fitted hairline. The same uniform transform
// scales the whole PNG and leaves the guide face, outfit and original ears alone.
function fitCrownOverEars(fit,measured,calibration,head,forehead){
 const crownWidth=visibleCrownWidth(measured,calibration);
 if(!crownWidth)return fit;
 const templeWidth=Math.hypot(head.right.x-head.left.x,head.right.y-head.left.y);
 const factor=Math.max(1,Math.min(1.20,templeWidth*1.40/(crownWidth*fit.q)));
 if(factor===1)return fit;
 const pivot={x:midpoint(head.left,head.right).x,y:transform(forehead,fit).y};
 return {...fit,a:fit.a*factor,b:fit.b*factor,q:fit.q*factor,
  tx:pivot.x+(fit.tx-pivot.x)*factor,ty:pivot.y+(fit.ty-pivot.y)*factor};
}
export function trialEyeSamples(target,evidence){
 const g=femaleFaceCropGeometry(evidence),raw=typeof evidence==='string'?JSON.parse(evidence):evidence;
 const at=id=>{const p=raw.points[id],x=p.x*g.sourceWidth-g.mid.x,y=p.y*g.sourceHeight-g.mid.y;return {x:target.left+((Math.cos(-g.angle)*x-Math.sin(-g.angle)*y-g.minX)*g.q+3)*target.width/g.width,y:target.top+((Math.sin(-g.angle)*x+Math.cos(-g.angle)*y-g.minY)*g.q+3)*target.height/g.height}};
 const l=at(33),r=at(263),span=r.x-l.x,points=[];
 for(const cx of [l.x+span*.15,r.x-span*.15])for(let y=(l.y+r.y)/2-target.height*.012;y<=(l.y+r.y)/2+target.height*.025;y+=1)for(let x=cx-span*.12;x<=cx+span*.12;x+=1)points.push({x,y});
 return points;
}
export function keepHairOffEyes(fit,data,width,height,eyeSamples,maxLift,source,target,maxShift=0,lockScale=false,scaleFactors=null){
 const covered=candidate=>eyeSamples.some(p=>{
  const q2=candidate.q**2,x=p.x-candidate.tx,y=p.y-candidate.ty,sx=(candidate.a*x+candidate.b*y)/q2,sy=(-candidate.b*x+candidate.a*y)/q2;
  const xx=Math.floor(sx),yy=Math.floor(sy);
  for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++)if(xx+dx>=0&&xx+dx<width&&yy+dy>=0&&yy+dy<height&&data[((yy+dy)*width+xx+dx)*4+3]>=96)return true;
  return false;
 });
 if(!covered(fit))return {...fit,eyeLift:0,eyeShiftX:0};
 const mean=points=>({x:points.reduce((v,p)=>v+p.x,0)/points.length,y:points.reduce((v,p)=>v+p.y,0)/points.length}),s=mean(source),t=mean(target),ratios=[];
 for(let i=0;i<source.length;i++)for(let j=i+1;j<source.length;j++)ratios.push(Math.hypot(target[i].x-target[j].x,target[i].y-target[j].y)/Math.hypot(source[i].x-source[j].x,source[i].y-source[j].y));
 const low=Math.min(...ratios,fit.q),high=Math.max(...ratios,fit.q),scales=scaleFactors?scaleFactors.map(scale=>fit.q*scale):lockScale?[fit.q]:[fit.q,...Array.from({length:11},(_,i)=>low+(high-low)*i/10)];
 const pivot=scaleFactors?transform(s,fit):t;
 const shifts=[];for(let y=0;y<=maxLift;y++)for(let x=-maxShift;x<=maxShift;x++)shifts.push({x,y,cost:x*x+y*y});shifts.sort((a,b)=>a.cost-b.cost);
 let best=null;
 for(const q of scales){
  const a=fit.a*q/fit.q,b=fit.b*q/fit.q,tx=pivot.x-a*s.x+b*s.y,ty=pivot.y-b*s.x-a*s.y;
  const moved=source.map(p=>transform(p,{a,b,tx,ty}));
  const residual=points=>points.reduce((v,p,i)=>v+Math.hypot(p.x-target[i].x,p.y-target[i].y)**2,0)/source.length;
  const baseError=scaleFactors?source.reduce((v,p,i)=>{
   const current=transform(p,fit);
   return v+Math.hypot(moved[i].x-current.x,moved[i].y-current.y)**2;
  },0)/source.length:residual(moved);
  for(const shift of shifts){
   const cost=baseError+shift.cost;if(best&&cost>=best.cost)break;
   const candidate={...fit,a,b,q,tx:tx+shift.x,ty:ty-shift.y,eyeLift:shift.y,eyeShiftX:shift.x,cost};
   if(!covered(candidate)){
    best={...candidate,anchorError:Math.sqrt(residual(moved.map(p=>({x:p.x+shift.x,y:p.y-shift.y}))))};
    break;
   }
  }
 }
 if(best)return best;
 throw Error('ทรงผมปิดดวงตา กรุณาตรวจรูปทรงผมก่อนสร้าง');
}

export async function fitMaleLandmarkHair(hair,target,evidence,renderScale=1,hairScale=1){
 const reference=maleTrialHairReference(hair);
 const measured=reference?await prepareMaleReferenceHair(hair,reference.brow):await measureLabHair(hair);
 if(!measured)throw Error('ไม่พบขอบทรงผมใน PNG');
 const calibration=reference?.calibration||measured.calibration;
 const sourceHair=reference?measured.input:hair;
 const head=labHeadAnchors(target,evidence),foreheadGap=Math.max(1,Math.round(target.height*.015));
 if(!calibration){
  // Keep the proven extraction for custom uploads that lack template anchors.
  const layer=await fitLabHairBehindFace(hair,target,evidence,renderScale,hairScale,.015);
  if(!layer)throw Error('วางทรงผมไม่สำเร็จ');
  const size=await sharp(layer.input).metadata();
  return {...layer,fitReport:{q:size.width/(measured.bounds.right-measured.bounds.left+1)/renderScale,foreheadGap,method:'custom-reference',sideFillPixels:0}};
 }
 const forehead=reference?measuredForehead(measured,calibration):calibration.forehead;
 const source=[forehead,calibration.left,calibration.right];
 const destination=[{x:head.forehead.x,y:head.forehead.y-foreheadGap},head.left,head.right];
 let initialFit;
 if(reference){
  initialFit=fitMaleHairAnchors({...calibration,forehead},{...head,forehead:destination[0]},target.height,hairScale);
  if(reference.hasEars)initialFit=fitCrownOverEars(initialFit,measured,calibration,head,forehead);
  initialFit.anchorError=Math.sqrt(source.reduce((sum,p,i)=>{
   const actual=transform(p,initialFit),expected=destination[i];
   return sum+Math.hypot(actual.x-expected.x,actual.y-expected.y)**2;
  },0)/source.length);
 }else{
  const baseFit=fitUniformLandmarks(source,destination),pivot=destination[0];
  initialFit={...baseFit,a:baseFit.a*hairScale,b:baseFit.b*hairScale,q:baseFit.q*hairScale,
   tx:pivot.x+(baseFit.tx-pivot.x)*hairScale,ty:pivot.y+(baseFit.ty-pivot.y)*hairScale};
 }
 const eyeSamples=trialEyeSamples(target,evidence);
 const widthShift=Math.ceil(target.width*(reference ? .035 : .08));
 const scaleFactors=reference?.hasEars?[1,.985,.97]:reference?[1,.98,.96,.94]:null;
 const keepClear=lift=>keepHairOffEyes(initialFit,measured.data,measured.info.width,measured.info.height,eyeSamples,
  Math.ceil(target.height*lift),source,destination,widthShift,hairScale!==1,scaleFactors);
 let fit;
 try{fit=keepClear(.12);}
 catch(error){if(!String(error.message).includes('ทรงผมปิดดวงตา'))throw error;fit=keepClear(.35);}
 const angle=Math.atan2(fit.b,fit.a)*180/Math.PI;
 if(Math.abs(angle)>15||fit.q*measured.info.width>768*3)throw Error('รูปหน้าไม่ตรงพอสำหรับจัดไกด์ กรุณาใช้รูปหน้าตรง');
 const {a,b,tx,ty}=fit;
 // Keep the selected PNG's hair in its calibrated source coordinates. Empty regions
 // remain transparent; the compositor's existing white background shows through.
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${768*renderScale}" height="${1024*renderScale}" viewBox="0 0 768 1024"><image width="${measured.info.width}" height="${measured.info.height}" transform="matrix(${a} ${b} ${-b} ${a} ${tx} ${ty})" xlink:href="data:image/png;base64,${sourceHair.toString('base64')}"/></svg>`);
 const input=await sharp(svg,{unlimited:true}).png().toBuffer();
 return {input,left:0,top:0,fitReport:{...fit,angle,foreheadGap,method:'forehead-temples',sideFillPixels:0}};
}
