import sharp from 'sharp';

const clamp=value=>Math.max(0,Math.min(1,value));

// The reference PNG can include a faint donor brow or skin. Keep the connected
// hair and its soft edge in the original frame, retaining the source RGB.
export async function prepareMaleReferenceHair(hair,brow){
 const {data,info}=await sharp(hair,{limitInputPixels:33554432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width,height}=info,pixels=width*height;
 const labels=new Int32Array(pixels),queue=new Int32Array(pixels);
 for(let p=0;p<pixels;p++){
  const i=p*4,x=p%width,y=Math.floor(p/width);
  const browEdge=brow?clamp(Math.max(brow[0]-x,brow[1]-y,x-brow[2],y-brow[3])/4):1;
  const peak=Math.max(data[i],data[i+1],data[i+2]),low=Math.min(data[i],data[i+1],data[i+2]);
  data[i+3]=Math.round(data[i+3]*clamp((157-peak)/27)*clamp((74-peak+low)/41)*browEdge);
 }
 let label=0,bestLabel=0,bestSize=0;
 for(let p=0;p<pixels;p++){
  if(labels[p]||data[p*4+3]<30)continue;
  let read=0,count=1;
  queue[0]=p;labels[p]=++label;
  while(read<count){
   const at=queue[read++],x=at%width,y=Math.floor(at/width);
   for(let ny=Math.max(0,y-1);ny<=Math.min(height-1,y+1);ny++){
    for(let nx=Math.max(0,x-1);nx<=Math.min(width-1,x+1);nx++){
     const next=ny*width+nx;
     if(labels[next]||data[next*4+3]<30)continue;
     labels[next]=label;queue[count++]=next;
    }
   }
  }
  if(count>bestSize){bestLabel=label;bestSize=count;}
 }
 if(!bestLabel)throw Error('ไม่พบขอบทรงผมใน PNG');
 const touchesHair=(x,y)=>{
  for(let ny=Math.max(0,y-2);ny<=Math.min(height-1,y+2);ny++){
   for(let nx=Math.max(0,x-2);nx<=Math.min(width-1,x+2);nx++){
    if(labels[ny*width+nx]===bestLabel)return true;
   }
  }
  return false;
 };
 for(let p=0;p<pixels;p++){
  if(labels[p]!==bestLabel&&data[p*4+3]>0&&!touchesHair(p%width,Math.floor(p/width)))data[p*4+3]=0;
 }
 const input=await sharp(data,{raw:{width,height,channels:4}}).png().toBuffer();
 return {input,data,info};
}
