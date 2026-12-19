import {isKhakiUniform,khakiCollarPlacement} from './khaki-insignia.js';
import {easyGovernmentPhotoFallback,fitKhakiPhotoInsignia} from './government-insignia-fit.js';
import {isPoliceKhaki,policeKhakiPhotoFit} from './police-insignia.js';
import {decodedStudioImage} from './studio-image-cache.js';

export const KHAKI_NAMEPLATE_TEXT_LIMIT=100;
export const cleanNameplateText=value=>typeof value==='string'
 ?value.replace(/\s+/g,' ').trim().slice(0,KHAKI_NAMEPLATE_TEXT_LIMIT):'';

export const nameplateTemplate=layer=>String(layer?.templatePath||layer?.generatedOutfitTemplate||'').split('?')[0];
export const supportsKhakiNameplate=template=>isKhakiUniform(template)||isPoliceKhaki(template);
export function nameplateForLayer(layer){
 const value=layer?.khakiNameplate,template=nameplateTemplate(layer);
 return supportsKhakiNameplate(template)&&value?.template===template&&typeof value.name==='string'&&value.name?value:null;
}

function khakiFabric(data,k){
 const r=data[k],g=data[k+1],b=data[k+2];
 return data[k+3]>190&&r>100&&r-g>=5&&r-g<=46&&g-b>=3&&g-b<=39;
}

function median(values){
 return values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
}

// Find a dark rectangular plate surrounded by khaki fabric on the left chest.
// Work in image coordinates so the same bounds follow the garment when moved.
export function findKhakiNameplate({data,width,height},nativeSuit=false,template=''){
 const left=Math.round(width*.06),right=Math.round(width*.49);
 const top=Math.round(height*(nativeSuit ? .57 : .44)),bottom=Math.round(height*(nativeSuit ? .75 : .97));
 const minWidth=width*.075,maxWidth=width*.285;
 const gap=Math.max(1,Math.round(width*.007));
 const dark=(x,y)=>{
  const k=(y*width+x)*4;
  return data[k+3]>190&&Math.max(data[k],data[k+1],data[k+2])<88;
 };
 const fabric=(x,y)=>khakiFabric(data,(y*width+x)*4);
 const tiltedPlate=isPoliceKhaki(template);
 let rows=[],best=null;
 const finish=()=>{
  if(rows.length<4){rows=[];return}
  const x=median(rows.map(row=>row.left)),end=median(rows.map(row=>row.right))+1;
  const y=rows[0].y,w=end-x,h=rows.at(-1).y-y+1;
  rows=[];
  if(h<w*.13||h>w*.43)return;
  const margin=Math.max(2,Math.round(h*.16));
  const onFabric=py=>[.12,.31,.5,.69,.88].filter(f=>fabric(Math.round(x+w*f),py)).length>=3;
  const fabricAbove=onFabric(y-margin)||(tiltedPlate&&onFabric(y-2*margin));
  const fabricBelow=onFabric(y+h+margin)||(tiltedPlate&&onFabric(y+h+2*margin));
  if(!fabricAbove||!fabricBelow)return;
  if(!best||w*h>best.w*best.h)best={x,y,w,h};
 };
 for(let y=top;y<bottom;y++){
  let run=null,start=-1,last=-1,count=0;
  for(let x=left;x<=right+gap;x++){
   if(x<right&&dark(x,y)){
    if(start<0)start=x;
    last=x;count++;
   }else if(start>=0&&x-last>gap){
    const w=last-start+1;
    if(start>left&&last<right-1&&w>=minWidth&&w<=maxWidth&&count>=w*.8&&(!run||w>run.right-run.left+1)){
     run={left:start,right:last,y};
    }
    start=-1;last=-1;count=0;
   }
  }
  const prior=rows.at(-1);
  if(!run||prior&&Math.max(Math.abs(run.left-prior.left),Math.abs(run.right-prior.right))>width*.025)finish();
  if(run)rows.push(run);
 }
 finish();
 return best;
}

function sampleKhakiNameplate(source){
 const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
 const scale=Math.min(1,600/width,800/height);
 const sample=document.createElement('canvas');
 sample.width=Math.max(1,Math.round(width*scale));
 sample.height=Math.max(1,Math.round(height*scale));
 try{
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  if(!ctx)return null;
  ctx.drawImage(source,0,0,sample.width,sample.height);
  return ctx.getImageData(0,0,sample.width,sample.height);
 }finally{sample.width=sample.height=1}
}
export function measureKhakiNameplate(source,nativeSuit,template){
 const sample=sampleKhakiNameplate(source),box=sample&&findKhakiNameplate(sample,nativeSuit,template);
 return box&&{x:box.x/sample.width,y:box.y/sample.height,w:box.w/sample.width,h:box.h/sample.height};
}

function nameplateFrame(pixels,template,stock){
 const {width,height}=pixels;
 if(isPoliceKhaki(template))return policeKhakiPhotoFit(width,height,null).frame;
 const {preset:{collar:{left,right,y}}}=fitKhakiPhotoInsignia(pixels,easyGovernmentPhotoFallback(width,height,'female',template),width);
 const native=khakiCollarPlacement(template);
 const scale=(right-left)*width/((native.right-native.left)*stock.width);
 return {x:left*width-native.left*stock.width*scale,y:y*height-native.y*stock.height*scale,w:stock.width*scale,h:stock.height*scale};
}

// Restore the stock plate only when its position is still exposed khaki fabric.
export function missingKhakiNameplateBox(pixels,template,stock){
 const {data,width,height}=pixels;
 if(!supportsKhakiNameplate(template)||findKhakiNameplate(pixels,false,template))return null;
 const frame=nameplateFrame(pixels,template,stock),scale=frame.w/stock.width;
 const box={
  x:frame.x+stock.x*scale,
  y:frame.y+stock.y*scale,
  w:stock.w*scale,h:stock.h*scale
 };
 if(!Number.isFinite(scale)||scale<=0||box.x<1||box.y<1||box.x+box.w>=width*.50||box.y+box.h>=height-1)return null;
 let hits=0;
 for(const fy of [.15,.38,.62,.85])for(const fx of [.08,.25,.5,.75,.92]){
  const x=Math.round(box.x+box.w*fx),y=Math.round(box.y+box.h*fy);
  if(khakiFabric(data,(y*width+x)*4))hits++;
 }
 return hits>=18?box:null;
}

const stockPlates=new Map();
function stockKhakiNameplate(template){
 let pending=stockPlates.get(template);
 if(!pending){
  pending=decodedStudioImage(template).then(image=>{
   const plate=measureKhakiNameplate(image,true,template);
   if(!plate)return null;
   const width=image.naturalWidth,height=image.naturalHeight;
   const x=Math.round(plate.x*width),y=Math.round(plate.y*height),w=Math.round(plate.w*width),h=Math.round(plate.h*height);
   // Include the metal rim on the employee plate. Feather only the thin
   // ring of surrounding fabric so it blends over the generated shirt.
   const pad=Math.max(2,Math.round(w*.03)),feather=Math.max(1,Math.floor(pad*.4));
   const crop=Object.assign(document.createElement('canvas'),{width:w+2*pad,height:h+2*pad});
   const ctx=crop.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(image,x-pad,y-pad,crop.width,crop.height,0,0,crop.width,crop.height);
   const pixels=ctx.getImageData(0,0,crop.width,crop.height);
   for(let row=0;row<crop.height;row++)for(let col=0;col<crop.width;col++){
    const edge=Math.min(col,row,crop.width-1-col,crop.height-1-row);
    if(edge<feather)pixels.data[(row*crop.width+col)*4+3]*=edge/feather;
   }
   ctx.putImageData(pixels,0,0);
   return {width,height,x,y,w,h,pad,crop};
  }).catch(error=>{stockPlates.delete(template);throw error;});
  stockPlates.set(template,pending);
 }
 return pending;
}

export async function prepareKhakiNameplatePatch(layer,source){
 if(layer.kind!=='head'||!supportsKhakiNameplate(layer.generatedOutfitTemplate))return null;
 const sample=sampleKhakiNameplate(source);
 const template=nameplateTemplate(layer);
 if(!sample||findKhakiNameplate(sample,false,template))return null;
 const stock=await stockKhakiNameplate(template);
 if(!stock)return null;
 const box=missingKhakiNameplateBox(sample,template,stock);
 if(!box)return null;
 const pad=stock.pad*box.w/stock.w;
 return {source:stock.crop,x:(box.x-pad)/sample.width,y:(box.y-pad)/sample.height,
  w:(box.w+2*pad)/sample.width,h:(box.h+2*pad)/sample.height};
}

export function drawKhakiNameplate(ctx,box,value){
 const name=cleanNameplateText(value.name),position=cleanNameplateText(value.position);
 if(!name)return;
 const {x,y,w,h}=box;
 ctx.save();
 ctx.textAlign='left';
 ctx.textBaseline='alphabetic';
 ctx.fillStyle=isPoliceKhaki(value.template)?'#fff':'#fff1ca';
 const measure=(text,weight,widthFraction,heightFraction)=>{
  const font=weight+' 100px "Noto Looped Thai", Tahoma, Thonburi, "Noto Sans Thai", sans-serif';
  ctx.font=font;
  const metrics=ctx.measureText(text);
  const left=metrics.actualBoundingBoxLeft,right=metrics.actualBoundingBoxRight;
  const up=metrics.actualBoundingBoxAscent,down=metrics.actualBoundingBoxDescent;
  const scale=Math.min(w*widthFraction/Math.max(1,left+right),h*heightFraction/Math.max(1,up+down));
  return {text,font,scale,center:(left-right)/2,ascent:up*scale,height:(up+down)*scale};
 };
 // Fit the visible ink of each row separately, including Thai accents.
 const lines=position
  ?[measure(name,600,.86,.31),measure(position,400,.92,.24)]
  :[measure(name,500,.86,.34)];
 const spacing=position?h*.12:0;
 const height=lines.reduce((total,line)=>total+line.height,spacing);
 let top=y+(h-height)/2;
 for(const line of lines){
  const {scale,center,ascent,font,text}=line;
  ctx.save();
  ctx.translate(x+w/2,top+ascent);
  ctx.scale(scale,scale);
  ctx.font=font;
  ctx.fillText(text,center,0);
  ctx.restore();
  top+=line.height+spacing;
 }
 ctx.restore();
}
