import {isKhakiUniform} from './khaki-insignia.js';

export const KHAKI_NAMEPLATE_TEXT_LIMIT=100;
export const cleanNameplateText=value=>typeof value==='string'
 ?value.replace(/\s+/g,' ').trim().slice(0,KHAKI_NAMEPLATE_TEXT_LIMIT):'';

export const nameplateTemplate=layer=>String(layer?.templatePath||layer?.generatedOutfitTemplate||'').split('?')[0];
export function nameplateForLayer(layer){
 const value=layer?.khakiNameplate,template=nameplateTemplate(layer);
 return isKhakiUniform(template)&&value?.template===template&&typeof value.name==='string'&&value.name?value:null;
}

function median(values){
 return values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
}

// Find a dark rectangular plate surrounded by khaki fabric on the left chest.
// Work in image coordinates so the same bounds follow the garment when moved.
export function findKhakiNameplate({data,width,height},nativeSuit=false){
 const left=Math.round(width*.06),right=Math.round(width*.49);
 const top=Math.round(height*(nativeSuit ? .57 : .44)),bottom=Math.round(height*(nativeSuit ? .75 : .97));
 const minWidth=width*.075,maxWidth=width*.285;
 const gap=Math.max(1,Math.round(width*.007));
 const dark=(x,y)=>{
  const k=(y*width+x)*4;
  return data[k+3]>190&&Math.max(data[k],data[k+1],data[k+2])<88;
 };
 const fabric=(x,y)=>{
  const k=(y*width+x)*4,r=data[k],g=data[k+1],b=data[k+2];
  return data[k+3]>190&&r>100&&r-g>=5&&r-g<=46&&g-b>=3&&g-b<=39;
 };
 let rows=[],best=null;
 const finish=()=>{
  if(rows.length<4){rows=[];return}
  const x=median(rows.map(row=>row.left)),end=median(rows.map(row=>row.right))+1;
  const y=rows[0].y,w=end-x,h=rows.at(-1).y-y+1;
  rows=[];
  if(h<w*.13||h>w*.43)return;
  const margin=Math.max(2,Math.round(h*.16));
  const onFabric=py=>[.12,.31,.5,.69,.88].filter(f=>fabric(Math.round(x+w*f),py)).length>=3;
  if(!onFabric(y-margin)||!onFabric(y+h+margin))return;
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

export function measureKhakiNameplate(source,nativeSuit){
 const scale=Math.min(1,600/source.width,800/source.height);
 const sample=document.createElement('canvas');
 sample.width=Math.max(1,Math.round(source.width*scale));
 sample.height=Math.max(1,Math.round(source.height*scale));
 try{
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  if(!ctx)return null;
  ctx.drawImage(source,0,0,sample.width,sample.height);
  const box=findKhakiNameplate(ctx.getImageData(0,0,sample.width,sample.height),nativeSuit);
  return box&&{x:box.x/sample.width,y:box.y/sample.height,w:box.w/sample.width,h:box.h/sample.height};
 }finally{sample.width=sample.height=1}
}

export function drawKhakiNameplate(ctx,box,value){
 const name=cleanNameplateText(value.name),position=cleanNameplateText(value.position);
 if(!name)return;
 const {x,y,w,h}=box,maxWidth=w*.87;
 ctx.save();
 ctx.textAlign='left';
 ctx.textBaseline='alphabetic';
 ctx.fillStyle='#fff1ca';
 const measure=(text,weight,maxHeight)=>{
  const font=weight+' 100px Arial, "Noto Sans Thai", sans-serif';
  ctx.font=font;
  const metrics=ctx.measureText(text);
  const left=metrics.actualBoundingBoxLeft,right=metrics.actualBoundingBoxRight;
  const up=metrics.actualBoundingBoxAscent,down=metrics.actualBoundingBoxDescent;
  return {text,font,left,right,up,down,scale:Math.min(maxWidth/Math.max(1,left+right),maxHeight/Math.max(1,up+down),h*.009)};
 };
 const lines=[measure(name,700,h*(position ? .39 : .67))];
 if(position){
  const title=measure(position,400,h*.29);
  title.scale=Math.min(title.scale,lines[0].scale*.76);
  lines.push(title);
 }else{
  lines[0].scale*=.8;
 }
 const spacing=position?h*.12:0;
 const height=lines.reduce((total,line)=>total+(line.up+line.down)*line.scale,spacing);
 let top=y+(h-height)/2;
 for(const line of lines){
  const {scale,left,right,up,down,font,text}=line;
  ctx.save();
  ctx.translate(x+w/2,top+up*scale);
  ctx.scale(scale,scale);
  ctx.font=font;
  ctx.fillText(text,(left-right)/2,0);
  ctx.restore();
  top+=(up+down)*scale+spacing;
 }
 ctx.restore();
}
