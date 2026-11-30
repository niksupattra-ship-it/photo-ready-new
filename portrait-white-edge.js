// Recover foreground colour from a white-matted boundary at native resolution.
// No erosion, blur, resize or changes to fully opaque pixels. Ambiguous edges,
// detached strands, white cloth and already-straight-alpha pixels stay intact.
export const BACKGROUND_EDGE_VERSION='native-white-defringe-v1';
const DIRECTIONS=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function cleanWhiteMatteEdgesRgba(src,width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>33554432||!(src instanceof Uint8Array||src instanceof Uint8ClampedArray)||src.length!==width*height*4)throw Error('Invalid portrait edge pixels');
 const radius=clamp(Math.ceil(Math.max(width,height)/512*3),8,20),radii=[1,2,3,4,6,8,12,16,20].filter(r=>r<=radius);
 if(radii.at(-1)!==radius)radii.push(radius);
 let out=null,changedPixels=0;
 const reference=items=>{
  if(items.length<2)return null;
  items.sort((a,b)=>a.distance-b.distance);
  const nearest=items[0],same=items.filter(p=>p.distance<=nearest.distance*2+2&&p.rgb.every((v,c)=>Math.abs(v-nearest.rgb[c])<=20));
  if(same.length<2)return null;
  const sums=[0,0,0];let total=0;
  for(const p of same){const weight=1/p.distance;total+=weight;for(let c=0;c<3;c++)sums[c]+=p.rgb[c]*weight}
  return sums.map(n=>n/total);
 };
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,a=src[i+3];if(a<=8||a===255)continue;
  // Reject soft interior pixels in O(8); sigmoid mattes often contain 254
  // across the entire person. Only a nearby clear background can be unmixed.
  let exterior=false;
  for(const [dx,dy]of DIRECTIONS){const xx=clamp(x+dx*radius,0,width-1),yy=clamp(y+dy*radius,0,height-1);if(src[(yy*width+xx)*4+3]<=8){exterior=true;break}}
  if(!exterior)continue;
  const foreground=[],background=[];
  for(const [dx,dy]of DIRECTIONS){
   let foundF=false,foundB=false;
   for(const r of radii){
    const xx=x+dx*r,yy=y+dy*r;if(xx<0||xx>=width||yy<0||yy>=height)break;
    const j=(yy*width+xx)*4,alpha=src[j+3],sample=()=>({distance:r*Math.hypot(dx,dy),rgb:[src[j],src[j+1],src[j+2]]});
    if(!foundF&&alpha>=250){foreground.push(sample());foundF=true}
    if(!foundB&&alpha<=8){background.push(sample());foundB=true}
    if(foundF&&foundB)break;
   }
  }
  const f=reference(foreground),b=reference(background);if(!f||!b||Math.min(...b)<210||Math.max(...b)-Math.min(...b)>24)continue;
  const d=f.map((v,c)=>v-b[c]),norm=d.reduce((s,v)=>s+v*v,0);if(norm<3600)continue;
  const fit=clamp(d.reduce((s,v,c)=>s+(src[i+c]-b[c])*v,0)/norm,0,1);
  // Straight-alpha hair already contains its true foreground colour. Never
  // harden it, or infer colours from an edge inconsistent with the local matte.
  if(fit>=.97||fit>a/255+.12)continue;
  const residual=Math.sqrt(d.reduce((s,v,c)=>s+(src[i+c]-(b[c]+fit*v))**2,0)/3);if(residual>6)continue;
  const alpha=Math.min(a,Math.round(fit*255));
  const rgb=fit<=.01?[src[i],src[i+1],src[i+2]]:f.map((v,c)=>Math.round(clamp((src[i+c]-(1-fit)*b[c])/fit,Math.max(0,v-16),Math.min(255,v+16))));
  if(alpha===a&&rgb.every((v,c)=>v===src[i+c]))continue;
  if(!out)out=new Uint8Array(src);
  for(let c=0;c<3;c++)out[i+c]=rgb[c];out[i+3]=alpha;changedPixels++;
 }
 return {pixels:out||src,changedPixels};
}
