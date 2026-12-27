import sharp from 'sharp';
import {detectPortraitRetouchFace} from './female-retouch-face-detection.js';

const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const smooth=value=>{const x=clamp(value,0,1);return x*x*(3-2*x)};
const luma=(r,g,b)=>.2126*r+.7152*g+.0722*b;

function faceGeometry(face,width,height){
 if(!face||!face.box||face.points?.length!==5)return null;
 const {box,points}=face;
 if(![box.x,box.y,box.w,box.h,...points.flatMap(({x,y})=>[x,y])].every(Number.isFinite))return null;
 const [left,right]=points.slice(0,2).sort((a,b)=>a.x-b.x);
 const [nose,mouthLeft,mouthRight]=points.slice(2);
 const span=Math.hypot(right.x-left.x,right.y-left.y);
 if(span<36||span<box.w*.29||span>box.w*.62||Math.abs(right.y-left.y)/span>.22)return null;
 const cx=(left.x+right.x)/2,cy=(left.y+right.y)/2;
 const cos=(right.x-left.x)/span,sin=(right.y-left.y)/span;
 const u=(x,y)=>((x-cx)*cos+(y-cy)*sin)/span;
 const v=(x,y)=>((y-cy)*cos-(x-cx)*sin)/span;
 const mouthX=(mouthLeft.x+mouthRight.x)/2,mouthY=(mouthLeft.y+mouthRight.y)/2;
 const mouth=v(mouthX,mouthY),noseY=v(nose.x,nose.y),chin=v(box.x+box.w/2,box.y+box.h);
 if(Math.abs(u(nose.x,nose.y))>.24||Math.abs(u(mouthX,mouthY))>.24||
    noseY<.34||noseY>.94||mouth<noseY+.24||mouth>1.55||chin<mouth+.42||chin>2.35)return null;
 // Landmarks place conservative work areas with clearance around eyes, lips,
 // brows, nostrils and the jaw. A separate chroma guard handles hair and cloth.
 const cheeksY=mouth*.59,cheekHeight=Math.min(.37,cheeksY-.22,mouth-.12-cheeksY);
 const chinHeight=chin-mouth;
 const zones=[
  {x:-.61,y:cheeksY,rx:.35,ry:cheekHeight,gain:1},
  {x:.61,y:cheeksY,rx:.35,ry:cheekHeight,gain:1},
  {x:0,y:-.75,rx:.75,ry:.37,gain:1},
  {x:0,y:mouth+chinHeight*.59,rx:.48,ry:chinHeight*.21,gain:.8},
  {x:0,y:chin+.39,rx:.35,ry:.32,gain:.56}
 ];
 const edges=[[-1.02,-1.16],[1.02,-1.16],[-1.02,chin+.76],[1.02,chin+.76]];
 const xs=edges.map(([a,b])=>cx+span*(a*cos-b*sin)),ys=edges.map(([a,b])=>cy+span*(a*sin+b*cos));
 const x=clamp(Math.floor(Math.min(...xs)),0,width),y=clamp(Math.floor(Math.min(...ys)),0,height);
 const w=clamp(Math.ceil(Math.max(...xs)),0,width)-x,h=clamp(Math.ceil(Math.max(...ys)),0,height)-y;
 if(w<24||h<24||zones[0].ry<=0)return null;
 return {cx,cy,cos,sin,span,u,v,x,y,w,h,zones};
}

function sampleSkin(source,width,height,g){
 const samples=[[],[]];
 for(const [i,zone] of g.zones.slice(0,2).entries()){
  for(let dy=-.09;dy<=.091;dy+=.03)for(let dx=-.09;dx<=.091;dx+=.03){
   const u=zone.x+dx,v=zone.y+dy;
   const x=Math.round(g.cx+g.span*(u*g.cos-v*g.sin)),y=Math.round(g.cy+g.span*(u*g.sin+v*g.cos));
   if(x<0||y<0||x>=width||y>=height)continue;
   const p=(y*width+x)*4,r=source[p],green=source[p+1],b=source[p+2],light=luma(r,green,b);
   if(source[p+3]>=245&&r-b>3&&r-green>-3&&light>15&&light<248)samples[i].push({rg:r-green,gb:green-b,light});
  }
 }
 const median=(rows,key)=>rows.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor(rows.length/2)];
 if(samples.some(rows=>rows.length<16))return null;
 return samples.map(rows=>({rg:median(rows,'rg'),gb:median(rows,'gb'),light:median(rows,'light')}));
}

function skinWeight(u,v,r,g,b,light,geometry,samples){
 let region=0;
 for(const {x,y,rx,ry,gain} of geometry.zones){
  const distance=((u-x)/rx)**2+((v-y)/ry)**2;
  if(distance<1)region=Math.max(region,gain*smooth((1-distance)*2));
 }
 if(!region||r-b<4||r-g<0)return 0;
 let color=0;
 for(const skin of samples){
  const rg=Math.abs(r-g-skin.rg)/Math.max(13,skin.rg*.70+6);
  const gb=Math.abs(g-b-skin.gb)/Math.max(12,Math.abs(skin.gb)*.75+6);
  const shade=smooth((light-skin.light*.56)/Math.max(9,skin.light*.19))*smooth((250-light)/12);
  color=Math.max(color,smooth(1-Math.max(rg,gb))*shade);
 }
 return region*color;
}

function skinToneMap(gray,detailBase,red,weight,w,h,block){
 const cols=Math.ceil(w/block),rows=Math.ceil(h/block),length=cols*rows;
 const amounts=new Float32Array(length),light=new Float32Array(length);
 const tint=new Float32Array(length),texture=new Float32Array(length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=y*w+x,amount=weight[p]/255;
  if(!amount)continue;
  const i=Math.floor(y/block)*cols+Math.floor(x/block);
  amounts[i]+=amount;light[i]+=gray[p]*amount;tint[i]+=red[p]*amount;
  texture[i]+=Math.min(14,Math.abs(gray[p]-detailBase[p]))*amount;
 }
 const dodgeBurn=new Float32Array(length),color=new Float32Array(length),detail=new Float32Array(length);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let localWeight=0,nearLight=0,nearTint=0,nearTexture=0,total=0,wideLight=0,wideTint=0;
  for(let row=Math.max(0,y-3);row<=Math.min(rows-1,y+3);row++)for(let col=Math.max(0,x-3);col<=Math.min(cols-1,x+3);col++){
   const i=row*cols+col;
   total+=amounts[i];wideLight+=light[i];wideTint+=tint[i];
   if(Math.abs(x-col)<=1&&Math.abs(y-row)<=1){
    localWeight+=amounts[i];nearLight+=light[i];nearTint+=tint[i];nearTexture+=texture[i];
   }
  }
  if(localWeight<4||total<12)continue;
  const i=y*cols+x;
  dodgeBurn[i]=clamp((wideLight/total-nearLight/localWeight)*.62,-7,7);
  color[i]=clamp((wideTint/total-nearTint/localWeight)*.38,-2,2);
  detail[i]=.22+.28*smooth((3.7-nearTexture/localWeight)/2.7);
 }
 const interpolate=(grid,x,y)=>{
  const sx=clamp((x+.5)/block-.5,0,cols-1),sy=clamp((y+.5)/block-.5,0,rows-1);
  const left=Math.floor(sx),top=Math.floor(sy),right=Math.min(cols-1,left+1),bottom=Math.min(rows-1,top+1);
  const dx=sx-left,dy=sy-top,a=top*cols,b=bottom*cols;
  return (grid[a+left]*(1-dx)+grid[a+right]*dx)*(1-dy)+(grid[b+left]*(1-dx)+grid[b+right]*dx)*dy;
 };
 return {dodgeBurn,color,detail,interpolate};
}

export async function retouchFemaleSkinPixels(source,width,height,face){
 const geometry=faceGeometry(face,width,height);
 if(!geometry)return source;
 const samples=sampleSkin(source,width,height,geometry);
 if(!samples)return source;
 const {x:left,y:top,w,h,span}=geometry;
 const gray=new Uint8Array(w*h),red=new Uint8Array(w*h),weight=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const xx=left+x,yy=top+y,p=y*w+x,s=(yy*width+xx)*4;
  const r=source[s],g=source[s+1],b=source[s+2],light=luma(r,g,b);
  gray[p]=Math.round(light);
  if(source[s+3]<245)continue;
  red[p]=clamp(r-g,0,255);
  weight[p]=Math.round(255*skinWeight(geometry.u(xx,yy),geometry.v(xx,yy),r,g,b,light,geometry,samples));
 }
 const luminanceBlur=sigma=>sharp(gray,{raw:{width:w,height:h,channels:1}}).greyscale().blur(sigma).raw().toBuffer();
 const [detailBase,surfaceBase,localBase]=await Promise.all([
  luminanceBlur(clamp(span*.0055,.7,1.35)),
  luminanceBlur(clamp(span*.012,1.8,3.3)),
  luminanceBlur(clamp(span*.026,3.6,6.4))
 ]);
 const maps=skinToneMap(gray,detailBase,red,weight,w,h,Math.max(4,Math.round(span*.057)));
 let result=source;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=y*w+x,amount=weight[p]/255;
  if(!amount)continue;
  const s=((top+y)*width+left+x)*4,d=gray[p]-detailBase[p],strength=Math.abs(d);
  // Keep fine structure, reduce coarse pore shadows and surface shine.
  // The gates preserve strong edges and stop shiny grain being sharpened.
  const grain=smooth((strength-3.5)/5.5)*smooth((17-strength)/6);
  const local=surfaceBase[p]-localBase[p],localStrength=Math.abs(local);
  const fine=d*(maps.interpolate(maps.detail,x,y)*smooth((strength-.5)/1.5)*smooth((10-strength)/6)-.26*grain);
  const soften=local*(.22+.35*smooth((localStrength-.6)/5.5))*smooth((23-localStrength)/8);
  const surface=clamp(fine-soften,-6,6);
  const light=amount*clamp(maps.interpolate(maps.dodgeBurn,x,y)+surface,-10,10);
  const tint=amount*maps.interpolate(maps.color,x,y);
  const r=clamp(Math.round(source[s]+light+.7874*tint),0,255);
  const g=clamp(Math.round(source[s+1]+light-.2126*tint),0,255);
  const b=clamp(Math.round(source[s+2]+light-.2126*tint),0,255);
  if(r===source[s]&&g===source[s+1]&&b===source[s+2])continue;
  if(result===source)result=Buffer.from(source);
  result[s]=r;result[s+1]=g;result[s+2]=b;
 }
 return result;
}

export async function retouchFemaleNativeSkin(source,{width,height}){
 try{
  const face=await detectPortraitRetouchFace(source,width,height);
  return face?await retouchFemaleSkinPixels(source,width,height,face):source;
 }catch(error){
  // A local enhancement failure must leave the successfully generated portrait usable.
  console.warn('Thai female local skin finish unavailable:',error?.message||'unknown error');
  return source;
 }
}
