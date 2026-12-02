import sharp from 'sharp';
import {femaleFaceCropGeometry,FEMALE_FACE_OUTLINE} from './female-preplaced-face-contract.js';

// Experimental only: project original matted source pixels into the existing
// face coordinate system. No change to face crop dimensions or hair anchors.
export async function visibleEarLayer(source,evidence,target,ratio){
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
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4,R=data[i],G=data[i+1],B=data[i+2];
  const band=bands.find(([a,b])=>x>=a&&x<=b);
  if(!band||y<y0||y>y1||R<35||R<G*.98||R<B*1.04||R-Math.min(G,B)<5){data[i+3]=0;continue;}
  const fade=Math.min(1,(x-band[0])/3,(band[1]-x)/3,(y-y0)/3,(y1-y)/3);
  data[i+3]=Math.round(data[i+3]*Math.max(0,fade));
 }
 return {input:await sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer(),left:0,top:0};
}
