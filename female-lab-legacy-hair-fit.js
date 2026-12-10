// Original rigid hair placement from commit 520d426; kept isolated for the female lab.
// Local fitting changes hair coordinates only; it never changes face pixels.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function anchors(face,w,h){
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||[33,263,234,454,10,152].some(i=>!face?.[i]||![face[i].x,face[i].y].every(Number.isFinite)))throw Error('ไม่พบจุดใบหน้าครบสำหรับวางผม');
 const p=i=>({x:face[i].x*w,y:face[i].y*h}),left=p(33),right=p(263),l=p(234),r=p(454);
 const angle=Math.atan2(right.y-left.y,right.x-left.x),eye=Math.hypot(right.x-left.x,right.y-left.y);
 const width=Math.abs((r.x-l.x)*Math.cos(angle)+(r.y-l.y)*Math.sin(angle)),forehead=p(10),chin=p(152);
 const height=-(chin.x-forehead.x)*Math.sin(angle)+(chin.y-forehead.y)*Math.cos(angle);
 if(![angle,eye,width,height].every(Number.isFinite)||eye<5||width<eye||height<eye)throw Error('ตำแหน่งใบหน้าไม่ชัดพอสำหรับวางผม');
 return {x:(left.x+right.x)/2,y:(left.y+right.y)/2,angle,eye,width,height};
}
export function hairPreviewTransform(from,fw,fh,to,tw,th){
 const f=anchors(from,fw,fh),t=anchors(to,tw,th);
 // Fit the upper face as one rigid similarity transform. The forehead and
 // both temples participate; a narrow face must never squeeze the PNG.
 // Keep rotation on the eye axis so asymmetric cheeks cannot tilt the rear.
 const local=(face,w,h,frame,id)=>{
  const p=face[id];if(!p||![p.x,p.y].every(Number.isFinite))throw Error('ไม่พบจุดขมับสำหรับวางผม');
  const dx=p.x*w-frame.x,dy=p.y*h-frame.y,c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  return {x:dx*c+dy*s,y:-dx*s+dy*c};
 };
 const points=[[33,1.5],[263,1.5],[10,4],[127,1],[356,1],[234,.25],[454,.25]].map(([id,weight])=>({id,weight,f:local(from,fw,fh,f,id),t:local(to,tw,th,t,id)}));
 for(const p of points.filter(p=>p.id===127||p.id===356)){
  if([['f',f],['t',t]].some(([key,frame])=>Math.abs(p[key].x)>frame.eye*1.5||Math.abs(p[key].y)>frame.eye))throw Error('ตำแหน่งขมับไม่ชัดพอ · เก็บภาพเดิมไว้');
 }
 const weight=points.reduce((sum,p)=>sum+p.weight,0);
 const center=key=>({x:points.reduce((sum,p)=>sum+p[key].x*p.weight,0)/weight,y:points.reduce((sum,p)=>sum+p[key].y*p.weight,0)/weight});
 const fc=center('f'),tc=center('t');let covariance=0,variance=0;
 for(const p of points){const fx=p.f.x-fc.x,fy=p.f.y-fc.y;covariance+=p.weight*(fx*(p.t.x-tc.x)+fy*(p.t.y-tc.y));variance+=p.weight*(fx*fx+fy*fy)}
 const eyeScale=t.eye/f.eye,scale=clamp(covariance/variance,eyeScale*.9,eyeScale*1.12);
 const angle=t.angle-f.angle,a=scale*Math.cos(angle),b=scale*Math.sin(angle),c=-b,d=a;
 const dx=tc.x-scale*fc.x,dy=tc.y-scale*fc.y,ct=Math.cos(t.angle),st=Math.sin(t.angle);
 return {a,b,c,d,e:t.x+dx*ct-dy*st-a*f.x-c*f.y,f:t.y+dx*st+dy*ct-b*f.x-d*f.y};
}
