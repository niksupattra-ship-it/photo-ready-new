import sharp from 'sharp';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {createFemaleGarmentLayout} from './female-portrait-layout.js';
import {planFemaleBodyGuide} from './female-body-guide-fit.js';

// Restrict restoration to catalogue government uniforms and their opaque fabric.
// Register the source to the existing output's lower-body alpha, not vice versa.
export async function restoreSelectedUniformRegions(png,template,root){
 if(!/^\/assets\/government-uniforms\/[\w-]+\.(png|webp)$/.test(template||''))return png;
 try{
  const layout=await createFemaleGarmentLayout(await readFile(path.join(root,'public',template.slice(1))));
  const {width:w,height:h}=await sharp(png).metadata();
  const [src,ref]=await Promise.all([png,layout.nativeForeground].map(i=>sharp(i).resize(900,1200,{fit:'fill'}).ensureAlpha().raw().toBuffer()));
  const plan=planFemaleBodyGuide(src,ref,900,1200);
  if(plan.scale<.85||plan.scale>1.15||Math.abs(plan.x)>90||Math.abs(plan.y)>120)return png;
  const {data}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const cloth=await sharp(layout.nativeForeground).resize(w,h,{fit:'fill'}).ensureAlpha().raw().toBuffer();
  const collar=layout.collarTopY/1024*h,span=layout.shoulderSpan/768*w,cx=layout.centerX/768*w;
  const fade=Math.max(2,Math.round(w*.008));
  for(let y=Math.floor(h*.40);y<h;y++)for(let x=0;x<w;x++){
   const gx=Math.round(x*plan.scale+plan.x*w/900),gy=Math.round(y*plan.scale+plan.y*h/1200);
   if(gx<fade||gx>=w-fade||gy<fade||gy>=h-fade)continue;
   const dy=gy-collar,dx=Math.abs(gx-cx);
   const weight=Math.min(1,dy/fade,(span*.48-dy)/fade,(span*.39-dx)/fade);
   if(weight<=0)continue;
   const j=(gy*w+gx)*4,i=(y*w+x)*4;
   if(data[i+3]<240||cloth[j+3]<250)continue;
   // Erode template alpha so no neckline or silhouette edge is painted over.
   if([j-fade*4,j+fade*4,j-fade*w*4,j+fade*w*4].some(k=>cloth[k+3]<250))continue;
   // Protect exposed skin and dark hair where the generated neckline differs.
   const r=data[i],g=data[i+1],b=data[i+2];
   if(r>g*1.15&&g>b*1.12&&r-g>22&&r>110&&cloth[j]-cloth[j+1]<r-g-12)continue;
   if(Math.max(r,g,b)<75&&Math.max(cloth[j],cloth[j+1],cloth[j+2])>120)continue;
   for(let c=0;c<3;c++)data[i+c]=Math.round(data[i+c]*(1-weight)+cloth[j+c]*weight);
  }
  return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 }catch(error){console.warn('Uniform region restoration skipped:',error.message);return png;}
}
