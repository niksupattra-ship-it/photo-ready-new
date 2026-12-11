import sharp from 'sharp';
import {femaleFaceCropGeometry,FEMALE_FACE_OUTLINE} from './female-preplaced-face-contract.js';

const luminance=(r,g,b)=>.2126*r+.7152*g+.0722*b;

function sampleCheekTone(pixels,width,height,x,y,rx,ry){
 const samples=[];
 for(let py=Math.max(0,Math.ceil(y-ry));py<=Math.min(height-1,Math.floor(y+ry));py+=3){
  for(let px=Math.max(0,Math.ceil(x-rx));px<=Math.min(width-1,Math.floor(x+rx));px+=3){
   const i=(py*width+px)*4,[r,g,b,a]=pixels.subarray(i,i+4);
   if(a>=200)samples.push({light:luminance(r,g,b),rg:r-g,gb:g-b});
  }
 }
 samples.sort((a,b)=>a.light-b.light);
 return samples[Math.floor(samples.length/2)];
}

// Keep skin that joins the cheek. The full-person matte alone can include
// brown strands and isolated hair fragments in the ear-side rectangle.
function retainConnectedEarSkin(pixels,output,width,height,[left,right],top,bottom,side,tone){
 if(!tone||tone.light<8)return;
 const x0=Math.max(0,Math.ceil(left)),x1=Math.min(width-1,Math.floor(right));
 const y0=Math.max(0,Math.ceil(top)),y1=Math.min(height-1,Math.floor(bottom));
 const w=x1-x0+1,h=y1-y0+1;
 if(w<=0||h<=0)return;
 const candidates=new Uint8Array(w*h),queue=new Int32Array(w*h);
 const rootWidth=Math.max(1,Math.ceil(w*.27));
 let count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=((y+y0)*width+x+x0)*4,[r,g,b,a]=pixels.subarray(i,i+4);
  const light=luminance(r,g,b),scale=light/tone.light;
  if(a<96||scale<.62||light>tone.light*1.60+12||Math.abs(r-g-tone.rg*scale)>Math.max(9,tone.light*.12)||Math.abs(g-b-tone.gb*scale)>Math.max(9,tone.light*.12))continue;
  const j=y*w+x;
  candidates[j]=1;
  if(a>=160&&(side===0?x>=w-rootWidth:x<rootWidth)){
   candidates[j]=2;
   queue[count++]=j;
  }
 }
 for(let read=0;read<count;read++){
  const j=queue[read],x=j%w,y=Math.floor(j/w);
  const pixel=(y+y0)*width+x+x0;
  const fade=Math.min(1,(x+x0-left)/3,(right-x-x0)/3,(y+y0-top)/3,(bottom-y-y0)/3);
  output[pixel]=Math.round(pixels[pixel*4+3]*Math.max(0,fade));
  const neighbours=[x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1];
  for(const near of neighbours){
   if(candidates[near]!==1)continue;
   candidates[near]=2;
   queue[count++]=near;
  }
 }
}

// Project original matted source pixels into the existing
// face coordinate system. No change to face crop dimensions or hair anchors.
export async function visibleEarLayer(source,evidence,target,ratio,{skinOnly=false}={}){
 const g=femaleFaceCropGeometry(evidence);
 const png=await sharp(source).rotate().resize(g.sourceWidth,g.sourceHeight,{fit:'fill'}).ensureAlpha().png().toBuffer();
 const sx=target.width/g.width,sy=target.height/g.height;
 const at=id=>g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];
 const l=at(234),r=at(454),forehead=at(10),chin=at(152);
 const span=r.x-l.x,height=chin.y-forehead.y;
 // Limit candidates to ear-side bands, not neck or crown. Source alpha
 // excludes the background; conservative skin chroma excludes dark hair.
 const W=768*ratio,H=1024*ratio;
 const ox=target.left+(3-g.minX*g.q)*sx,oy=target.top+(3-g.minY*g.q)*sy;
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 768 1024"><image x="${-g.mid.x}" y="${-g.mid.y}" width="${g.sourceWidth}" height="${g.sourceHeight}" transform="translate(${ox} ${oy}) scale(${g.q*sx} ${g.q*sy}) rotate(${-g.angle*180/Math.PI})" xlink:href="data:image/png;base64,${png.toString('base64')}"/></svg>`);
 const {data}=await sharp(svg,{unlimited:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const cx=x=>(ox+x*g.q*sx)*ratio,cy=y=>(oy+y*g.q*sy)*ratio;
 const y0=cy(forehead.y+height*.34),y1=cy(forehead.y+height*.81);
 const bands=[[cx(l.x-span*.23),cx(l.x+span*.055)],[cx(r.x-span*.055),cx(r.x+span*.23)]];
 if(skinOnly){
  const keep=new Uint8Array(W*H);
  const cheekY=cy(forehead.y+height*.61);
  const sampleWidth=span*g.q*sx*ratio*.055,sampleHeight=height*g.q*sy*ratio*.065;
  for(const [side,cheekX] of [cx(l.x+span*.16),cx(r.x-span*.16)].entries()){
   const tone=sampleCheekTone(data,W,H,cheekX,cheekY,sampleWidth,sampleHeight);
   retainConnectedEarSkin(data,keep,W,H,bands[side],y0,y1,side,tone);
  }
  for(let i=0;i<keep.length;i++)data[i*4+3]=keep[i];
  return {input:await sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer(),left:0,top:0};
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4,R=data[i],G=data[i+1],B=data[i+2];
  const band=bands.find(([a,b])=>x>=a&&x<=b);
  if(!band||y<y0||y>y1||R<35||R<G*.98||R<B*1.04||R-Math.min(G,B)<5){data[i+3]=0;continue;}
  const fade=Math.min(1,(x-band[0])/3,(band[1]-x)/3,(y-y0)/3,(y1-y)/3);
  data[i+3]=Math.round(data[i+3]*Math.max(0,fade));
 }
 return {input:await sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer(),left:0,top:0};
}
