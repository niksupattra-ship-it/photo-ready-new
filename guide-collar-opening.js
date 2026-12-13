import sharp from 'sharp';

// Follow the actual collar edges at the guide's output resolution. An open
// run must have fabric on both sides and continue from the preceding row.
export async function measureGuideCollarOpening(garment,{cx,span,collar,renderScale}){
 const {data,info:{width,height}}=await sharp(garment).ensureAlpha().extractChannel(3).raw().toBuffer({resolveWithObject:true});
 const center=Math.round(cx*renderScale),shoulders=span*renderScale,top=collar*renderScale;
 const leftEdge=Math.max(0,Math.floor(center-shoulders*.34));
 const rightEdge=Math.min(width,Math.ceil(center+shoulders*.34));
 const firstRow=Math.max(0,Math.floor(top-shoulders*.05));
 const lastStart=Math.ceil(top+shoulders*.10);
 const lastRow=Math.min(height-1,Math.ceil(top+shoulders*.60));
 const spans=[];
 let previous=[{left:center,right:center+1}];
 for(let y=firstRow;y<=lastRow;y++){
  if(!spans.length&&y>lastStart)break;
  const next=[];
  const offset=y*width;
  for(let x=leftEdge;x<rightEdge;){
   if(data[offset+x]>=128){x++;continue;}
   const left=x;
   while(x<rightEdge&&data[offset+x]<128)x++;
   const right=x;
   if(left===leftEdge||right===rightEdge||right-left>shoulders*.46)continue;
   if(previous.some(p=>left<p.right&&right>p.left))next.push({left,right});
  }
  if(!next.length){
   if(spans.length)break;
   continue;
  }
  spans.push(...next.map(({left,right})=>({y,left:left-1,right:right+1})));
  previous=next;
 }
 if(!spans.length)return null;
 const {y,left,right}=spans[0];
 const path=spans.map(row=>`M ${row.left/renderScale} ${row.y/renderScale} H ${row.right/renderScale} v ${1/renderScale} H ${row.left/renderScale} Z`).join(' ');
 return {y:y/renderScale,left:left/renderScale,right:right/renderScale,path};
}
