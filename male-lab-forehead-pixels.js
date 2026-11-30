// Shared male guide: modifies the original face crop, never the selected PNG.
export const BROW_IDS=[46,53,52,65,55,70,63,105,66,107,276,283,282,295,285,300,293,334,296,336];
const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
export function cleanForeheadPixels(data,w,h,brows){
 if(!Array.isArray(brows)||brows.length!==BROW_IDS.length||!brows.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<w&&p.y>=0&&p.y<h))return {data,changed:0};
 const guard=Math.floor(Math.min(...brows.map(p=>p.y))-Math.max(4,h*.035));
 if(guard<h*.12||guard>h*.5)return {data,changed:0};
 const minX=Math.max(1,Math.floor(Math.min(...brows.map(p=>p.x))-w*.075)),maxX=Math.min(w-2,Math.ceil(Math.max(...brows.map(p=>p.x))+w*.075));
 if(maxX-minX<w*.35)return {data,changed:0};
 const samples=[],step=Math.max(2,Math.round(w/150));
 for(let y=Math.floor(guard*.70);y<guard;y+=step)for(let x=minX;x<=maxX;x+=step){
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
  if(data[i+3]>=245&&r>=g-3&&r>=b+5&&r-b<100)samples.push([r,g,b,lum(r,g,b),x]);
 }
 if(samples.length<Math.max(20,(maxX-minX)*guard*.05/(step*step)))return {data,changed:0};
 samples.sort((a,b)=>a[3]-b[3]);
 const median=samples[Math.floor(samples.length*.60)],ref=samples.filter(p=>Math.abs(p[3]-median[3])<=Math.max(15,median[3]*.13));
 if(ref.length<15||median[3]<35)return {data,changed:0};
 const out=new Uint8Array(data),eligible=new Uint8Array(w*guard),seen=new Uint8Array(w*guard),queue=[],top=new Int32Array(w).fill(-1);
 // Build a robust local skin reference for each column. The lower forehead
 // provides colour; upper-row neighbors provide evidence of thin dark strands.
 const colours=new Map(),referenceAt=x=>{
  if(!colours.has(x)){
   let rr=0,gg=0,bb=0,weight=0;
   for(const p of ref){const a=1/(1+Math.pow((p[4]-x)/Math.max(5,w*.085),2));rr+=p[0]*a;gg+=p[1]*a;bb+=p[2]*a;weight+=a}
   colours.set(x,[rr/weight,gg/weight,bb/weight]);
  }
  return colours.get(x);
 };
 for(let x=minX;x<=maxX;x++)for(let y=0;y<guard;y++){if(data[(y*w+x)*4+3]>=180){top[x]=y;break}}
 const radius=Math.max(3,Math.round(w*.045)),near=Math.max(2,Math.round(w*.012));
 for(let y=0;y<guard;y++)for(let x=minX;x<=maxX;x++){
  const j=y*w+x,i=j*4,L=lum(data[i],data[i+1],data[i+2]);
  if(data[i+3]<180||top[x]<0)continue;
  const span=guard-top[x];if(span<4)continue;
  const depth=(y-top[x])/span;
  const c=referenceAt(x),skinL=lum(...c),deficit=skinL-L;
  const dark=deficit>Math.max(18,skinL*.20);
  // A wispy strand can be brown, antialiased, or disconnected after face
  // cropping. Look for contrast to intact skin on the same row as well as
  // the lower reference. Restrict these new candidates to the upper forehead.
  let lighter=0,left=0,right=0;
  if(depth<.82&&deficit>Math.max(7,skinL*.055)){
   for(let dx=-radius;dx<=radius;dx+=near){
    const xx=x+dx;if(Math.abs(dx)<near||xx<minX||xx>maxX)continue;
    const k=(y*w+xx)*4;if(data[k+3]<235)continue;
    const n=lum(data[k],data[k+1],data[k+2]);
    if(n-L>Math.max(7,skinL*.055)){lighter++;if(dx<0)left++;else right++;}
   }
  }
  const strand=lighter>=2&&(left>0&&right>0||lighter>=3)&&depth<.82;
  if(!dark&&!strand)continue;
  eligible[j]=1;
  // Allow detached strands immediately below the cropped hairline. Deep
  // isolated dark marks are not seeds and cannot be painted independently.
  if(y-top[x]<=Math.max(3,h*.012)||(depth<.48&&strand)){
   seen[j]=1;queue.push(j);
  }
 }
 for(let k=0;k<queue.length;k++){
  const j=queue[k],x=j%w,y=Math.floor(j/w);
  for(const [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1],[x-1,y-1],[x+1,y-1],[x-1,y+1],[x+1,y+1]]){
   if(xx<minX||xx>maxX||yy<0||yy>=guard)continue;
   const n=yy*w+xx;if(eligible[n]&&!seen[n]){seen[n]=1;queue.push(n)}
  }
 }
 if(!queue.length||queue.length>(maxX-minX+1)*guard*.60)return {data,changed:0};
 for(const j of queue){
  const x=j%w,y=Math.floor(j/w),i=j*4,c=referenceAt(x);
  const strength=Math.min(1,(guard-y)/Math.max(3,h*.018),(x-minX+1)/3,(maxX-x+1)/3);
  for(let k=0;k<3;k++)out[i+k]=Math.round(data[i+k]+(c[k]-data[i+k])*strength);
 }
 return {data:out,changed:queue.length};
}
