import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {parseFemaleFaceEvidence} from './female-preplaced-face-contract.js';

// Register actual opaque hair to the corresponding preview in normalized
// raster coordinates. Match crown/temple silhouette before using landmarks.
// This avoids treating a transparent hole or crop padding as a forehead point.
export function matchLabHairMasks(source,preview,{eyeY,faceWidth}){
 const bounds=(m,limit=m.h)=>{
  let l=m.w,r=-1,t=m.h,b=-1;
  for(let y=0;y<Math.min(m.h,limit);y++)for(let x=0;x<m.w;x++)if(m.a[y*m.w+x]>.5){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
  return r>l&&b>t?{l,r,t,b}:null;
 };
 const s=bounds(source),p=bounds(preview,eyeY);
 if(!s||!p||!(faceWidth>4))return null;
 const mid=(b)=>(b.l+b.r)/2;
 // Initialize from the upper crown dimensions, not the long-hair ends.
 const sUpper=bounds(source,s.t+(s.r-s.l)*.75)||s;
 const q0=(p.r-p.l)/(sUpper.r-sUpper.l);
 if(!(q0>0&&Number.isFinite(q0)))return null;
 const region={l:Math.max(0,p.l-Math.round(faceWidth*.20)),r:Math.min(preview.w-1,p.r+Math.round(faceWidth*.20)),t:Math.max(0,p.t-Math.round(faceWidth*.12)),b:Math.min(preview.h-1,Math.round(eyeY))};
 const points=[];
 for(let y=region.t;y<=region.b;y+=2)for(let x=region.l;x<=region.r;x+=2){
  const v=preview.a[y*preview.w+x];if(v<0)continue;
  points.push([x,y,v]);
 }
 const sample=(m,x,y)=>{
  const u=Math.round(x),v=Math.round(y);
  return u>=0&&u<m.w&&v>=0&&v<m.h?m.a[v*m.w+u]:0;
 };
 const cost=({q,tx,ty})=>{
  let intersection=0,union=0,fp=0,fn=0;
  for(const [x,y,v] of points){
   const a=sample(source,(x-tx)/q,(y-ty)/q);
   intersection+=Math.min(v,a);union+=Math.max(v,a);fp+=Math.max(0,a-v);fn+=Math.max(0,v-a);
  }
  if(union<1)return Infinity;
  const crown=ty+q*s.t;
  return (fp+fn)/union+.20*Math.abs(crown-p.t)/faceWidth+.04*Math.abs(Math.log(q/q0));
 };
 let best=null,score=Infinity;
 const evaluate=(q,tx,ty)=>{if(!(q>0))return;const f={q,tx,ty},v=cost(f);if(v<score){best=f;score=v}};
 for(let k=-12;k<=12;k++){
  const q=q0*(1+k*.025),tx=mid(p)-q*mid(sUpper),ty=p.t-q*s.t;
  for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)evaluate(q,tx+x*faceWidth*.022,ty+y*faceWidth*.022);
 }
 if(!best)return null;
 for(const step of [.012,.004]){
  const center={...best};
  for(let k=-2;k<=2;k++)for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)evaluate(center.q*(1+k*step),center.tx+x*faceWidth*step,center.ty+y*faceWidth*step);
 }
 return {...best,score};
}
const cache=new Map();
const hash=b=>createHash('sha256').update(b).digest('hex');
async function raster(buffer){
 const {data,info}=await sharp(buffer,{limitInputPixels:33554432}).ensureAlpha().resize({width:160,height:160,fit:'inside'}).raw().toBuffer({resolveWithObject:true});
 return {data,w:info.width,h:info.height};
}
export async function calibrateLabHairPreview(hair,id,reference,{directory='seedream-hairstyles',maskHair=hair}={}){
 if(!['seedream-hairstyles','male-hairstyles'].includes(directory))return null;
 const number=/^(?:seedream-0*|female-trial-)([1-9][0-9]{0,2})$/.exec(String(id||''))?.[1];
 if(!number||!reference)return null;
 let ev;try{ev=parseFemaleFaceEvidence(reference)}catch{return null}
 const digest=hash(hair);
 const key=directory+':'+digest+':'+hash(maskHair)+':'+number+':'+JSON.stringify(ev);
 if(cache.has(key))return cache.get(key);
 const task=(async()=>{
  const native=await readFile(new URL('./public/assets/'+directory+'/references/'+number+'.png',import.meta.url));
  if(hash(native)!==digest)return null; // never use calibration from a different file
  const previewBytes=await readFile(new URL('./public/assets/'+directory+'/previews/'+number+'.webp',import.meta.url));
  const pm=await sharp(previewBytes).metadata(),sm=await sharp(hair).metadata();
  if(pm.width!==ev.width||pm.height!==ev.height)return null;
  const [s,p]=await Promise.all([raster(maskHair),raster(previewBytes)]);
  const source={w:s.w,h:s.h,a:Float32Array.from({length:s.w*s.h},(_,i)=>s.data[i*4+3]/255)};
  const eyeY=(ev.points[33].y+ev.points[263].y)*p.h/2;
  const faceWidth=(ev.points[454].x-ev.points[234].x)*p.w;
  // Preview skin/background are not hair. Restrict mask matching to the
  // upper head, with a low-luminance mask and an explicit eye exclusion.
  const a=new Float32Array(p.w*p.h);
  const center=(ev.points[33].x+ev.points[263].x)*p.w/2;
  const forehead=ev.points[10].y*p.h;
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
   const i=y*p.w+x,j=i*4,r=p.data[j],g=p.data[j+1],b=p.data[j+2],l=.2126*r+.7152*g+.0722*b;
   if(Math.abs(x-center)>faceWidth*1.10||y>eyeY||y<forehead-faceWidth*.95){a[i]=0;continue;}
   if(y>eyeY-faceWidth*.17&&Math.abs(x-center)<faceWidth*.40){a[i]=-1;continue;}
   a[i]=p.data[j+3]/255*Math.max(0,Math.min(1,(115-l)/45));
  }
  const fit=matchLabHairMasks(source,{w:p.w,h:p.h,a},{eyeY,faceWidth});
  if(!fit||fit.score>.40)return null;
  // Map preview landmarks through the actual matched transform, returning
  // coordinates in the native PNG. Uniform scales only; original PNG untouched.
  const points=Object.fromEntries(Object.entries(ev.points).map(([id,v])=>[id,{x:(v.x*p.w-fit.tx)/fit.q/s.w,y:(v.y*p.h-fit.ty)/fit.q/s.h}]));
  return {points,score:fit.score,width:sm.width,height:sm.height};
 })().catch(()=>null);
 cache.set(key,task);
 if(cache.size>64)cache.delete(cache.keys().next().value);
 return task;
}
