import sharp from 'sharp';
import {prepareFemaleLabForeground,compositeFemaleLabBackground} from './female-lab-output.js';

// Final photo only: derive a 3:4 crop from the foreground mask and fill the bottom edge.
export async function frameProductionLabFinal(foreground){
 const {data,info}=await sharp(foreground).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;
 let top=h,bottom=-1;
 for(let y=0;y<h;y++){
  let n=0;for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>160)n++;
  if(n>=Math.max(4,w*.015)){top=Math.min(top,y);bottom=y;}
 }
 if(bottom<=top)return foreground;
 const rowY=Math.max(top,Math.min(bottom,Math.round(bottom-(bottom-top)*.025)));
 let l=w,r=-1;
 for(let y=Math.max(top,rowY-Math.round(h*.015));y<=rowY;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>160){l=Math.min(l,x);r=Math.max(r,x);}
 if(r<=l)return foreground;
 const maxH=Math.floor(Math.min(h,w*4/3)/4)*4;
 const wantedH=Math.floor((r-l+1)*4/3/4)*4;
 const protectH=Math.ceil((bottom-top+1+h*.035)/4)*4;
 const ch=Math.min(maxH,Math.max(4,wantedH,protectH)),cw=ch*3/4;
 const y=Math.max(0,Math.min(h-ch,bottom-ch+1));
 const x=Math.max(0,Math.min(w-cw,Math.round((l+r)/2-cw/2)));
 if(x===0&&y===0&&cw===w&&ch===h)return foreground;
 return sharp(foreground).extract({left:x,top:y,width:cw,height:ch}).resize(w,h,{fit:'fill',kernel:'lanczos3'}).png().toBuffer();
}

export async function prepareCurrentFemaleForeground(png,removeBackground){return frameProductionLabFinal(await prepareFemaleLabForeground(png,removeBackground));}
export async function completeCurrentFemaleResult(png,removeBackground){return compositeFemaleLabBackground(await prepareCurrentFemaleForeground(png,removeBackground));}
