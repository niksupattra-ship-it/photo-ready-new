import sharp from 'sharp';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';
export async function prepareFemaleFace(input,evidence){
 const g=femaleFaceCropGeometry(evidence);
 const {data:source,info}=await sharp(input,{limitInputPixels:33554432}).rotate().png().toBuffer({resolveWithObject:true});
 if(info.width!==g.sourceWidth||info.height!==g.sourceHeight)throw Error('จุดใบหน้าไม่ตรงกับรูปต้นฉบับ กรุณาอัปโหลดใหม่');
 const points=g.polygon.map(p=>`${(p.x-g.minX)*g.q+3},${(p.y-g.minY)*g.q+3}`).join(' ');
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${g.width}" height="${g.height}"><defs><filter id="feather"><feGaussianBlur stdDeviation="0.7"/></filter><mask id="face"><polygon points="${points}" fill="white" filter="url(#feather)"/></mask></defs><g mask="url(#face)"><image x="${-g.mid.x}" y="${-g.mid.y}" width="${info.width}" height="${info.height}" transform="translate(${3-g.minX*g.q} ${3-g.minY*g.q}) scale(${g.q}) rotate(${-g.angle*180/Math.PI})" xlink:href="data:image/png;base64,${source.toString('base64')}"/></g></svg>`);
 // Only this internally generated SVG may exceed libxml's 10 MB attribute limit.
 // The uploaded raster remains pixel-limited above; preserve its exact pixels and geometry.
 return sharp(svg,{unlimited:true}).png().toBuffer();
}

async function registeredSourceRaster(source,g,target,ratio,mask=null){
 const sx=target.width/g.width,sy=target.height/g.height;
 const w=768*ratio,h=1024*ratio;
 const ox=target.left+(3-g.minX*g.q)*sx,oy=target.top+(3-g.minY*g.q)*sy;
 const png=await sharp(source,{limitInputPixels:33554432}).rotate().resize(g.sourceWidth,g.sourceHeight,{fit:'fill'}).ensureAlpha().png().toBuffer();
 const image=bytes=>`<image x="${-g.mid.x}" y="${-g.mid.y}" width="${g.sourceWidth}" height="${g.sourceHeight}" preserveAspectRatio="none" transform="translate(${ox} ${oy}) scale(${g.q*sx} ${g.q*sy}) rotate(${-g.angle*180/Math.PI})" xlink:href="data:image/png;base64,${bytes.toString('base64')}"/>`;
 const layers=mask?`<mask id="source-hair" maskUnits="userSpaceOnUse" x="0" y="0" width="768" height="1024">${image(mask)}</mask><g mask="url(#source-hair)">${image(png)}</g>`:image(png);
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 768 1024">${layers}</svg>`);
 return {svg,w,h,ox,oy,sx,sy};
}

export async function originalFemaleHairLayer(source,mask,evidence,target,ratio){
 const input=sharp(mask,{limitInputPixels:1048576});
 const metadata=await input.metadata();
 if(metadata.format!=='png'||!metadata.hasAlpha)throw Error('Invalid original hair mask');
 const g=femaleFaceCropGeometry(evidence);
 const {svg}=await registeredSourceRaster(source,g,target,ratio,await input.png().toBuffer());
 return {input:await sharp(svg,{unlimited:true}).png().toBuffer(),left:0,top:0};
}

export async function labVisibleForeheadLayer(source,evidence,target,ratio){
 if(!source||!evidence)return null;
 const g=femaleFaceCropGeometry(evidence);
 const {svg,w,h,ox,oy,sx,sy}=await registeredSourceRaster(source,g,target,ratio);
 const {data}=await sharp(svg,{unlimited:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const poly=g.polygon.map(p=>({x:(ox+p.x*g.q*sx)*ratio,y:(oy+p.y*g.q*sy)*ratio}));
 const out=Buffer.alloc(data.length);
 const top=target.top*ratio,fh=target.height*ratio,fw=target.width*ratio;
 const luminance=(r,g,b)=>.2126*r+.7152*g+.0722*b;
 for(let x=Math.max(0,Math.ceil(target.left*ratio+fw*.12));x<Math.min(w,Math.floor((target.left+target.width)*ratio-fw*.12));x++){
  const intersections=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   if((a.x<=x&&b.x>x)||(b.x<=x&&a.x>x))intersections.push(a.y+(x-a.x)*(b.y-a.y)/(b.x-a.x));
  }
  if(!intersections.length)continue;
  const edge=Math.min(...intersections);
  if(edge>top+fh*.28)continue;
  // Estimate the person's own skin colour a little inside the existing mask.
  const samples=[];
  for(let dy=Math.max(2,Math.round(fh*.045));dy<=Math.round(fh*.10);dy+=Math.max(1,Math.round(fh*.012))){
   const y=Math.round(edge+dy);
   if(y<0||y>=h)continue;
   const i=(y*w+x)*4;
   if(data[i+3]>200)samples.push([data[i],data[i+1],data[i+2]]);
  }
  if(samples.length<2)continue;
  samples.sort((a,b)=>luminance(...a)-luminance(...b));
  const [sr,sg,sb]=samples[Math.floor(samples.length/2)],sl=luminance(sr,sg,sb);
  if(sl<8)continue;
  // Keep source pixels only, never paint or brighten the forehead.
  for(let y=Math.min(h-1,Math.floor(edge+2*ratio));y>=Math.max(0,Math.floor(edge-fh*.13));y--){
   const i=(y*w+x)*4,r=data[i],g0=data[i+1],b=data[i+2],l=luminance(r,g0,b);
   if(data[i+3]<180||l<sl*.72||l>sl*1.35+10||Math.abs((r-g0)-(sr-sg))>Math.max(12,sl*.12)||Math.abs((g0-b)-(sg-sb))>Math.max(12,sl*.12))break;
   out[i]=r;out[i+1]=g0;out[i+2]=b;out[i+3]=data[i+3];
  }
 }
 return {input:await sharp(out,{raw:{width:w,height:h,channels:4}}).png().toBuffer(),left:0,top:0};
}
