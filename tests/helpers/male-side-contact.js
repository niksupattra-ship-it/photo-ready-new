import sharp from 'sharp';
import {labHeadAnchors} from '../../female-lab-fixed-guide.js';

// Inspect rendered alpha, independently of the fitter's measurements.
export async function inspectMaleSideContact(layer,target,evidence){
 const W=768,H=1024,face=await sharp(target.placed).ensureAlpha().raw().toBuffer();
 const hair=await sharp({create:{width:W,height:H,channels:4,background:'#00000000'}}).composite([{input:layer.input,left:layer.left,top:layer.top}]).raw().toBuffer();
 const joined=await sharp({create:{width:W,height:H,channels:4,background:'#00000000'}}).composite([...(layer.sideFill?[layer.sideFill]:[]),{input:target.placed,left:target.left,top:target.top},{input:layer.input,left:layer.left,top:layer.top}]).raw().toBuffer();
 const head=labHeadAnchors(target,evidence),center=Math.round((head.left.x+head.right.x)/2);let gaps=0,checked=0,preserved=0;const gapLocations=[];
 for(let y=0;y<target.height;y++){
  const gy=y+target.top;if(gy<head.forehead.y+2)continue;
  let l=0,r=target.width-1;while(l<target.width&&face[(y*target.width+l)*4+3]<160)l++;while(r>=l&&face[(y*target.width+r)*4+3]<160)r--;if(r<l)continue;
  let hl=center,hr=center;while(hl>=0&&hair[(gy*W+hl)*4+3]<128)hl--;while(hr<W&&hair[(gy*W+hr)*4+3]<128)hr++;
  for(const [from,to]of [[hl>=0?hl:target.left+l,target.left+l],[target.left+r,hr<W?hr:target.left+r]])for(let x=from;x<=to;x++){checked++;if(joined[(gy*W+x)*4+3]<128){gaps++;if(gapLocations.length<12)gapLocations.push({x,y:gy,alpha:joined[(gy*W+x)*4+3],faceLeft:target.left+l,faceRight:target.left+r,hairLeft:hl,hairRight:hr})}}
  for(let x=l;x<=r;x++){const a=(y*target.width+x)*4,b=(gy*W+target.left+x)*4;if(face[a+3]===255&&hair[b+3]===0){preserved++;for(let c=0;c<3;c++)if(face[a+c]!==joined[b+c])throw Error('Original face pixels changed')}}
 }
 return {gaps,checked,preserved,gapLocations};
}
