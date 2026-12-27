import {layerToScene,sceneToLayer} from './studio-transform.js';

export const collarPinKeys=side=>Object.fromEntries(['X','Y','Scale','Rotation'].map(name=>[name.toLowerCase(),'collar'+(side==='left'?'Left':'Right')+name]));
const round=value=>Number(value.toFixed(4));
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function collarControlValues(layer,side){
 if(side==='both')return {x:layer.x,y:layer.y,scale:layer.scale*100,rotation:layer.rotation};
 const keys=collarPinKeys(side),origin=layerToScene(layer,{x:450,y:600});
 const moved=layerToScene(layer,{x:450+(layer[keys.x]||0),y:600+(layer[keys.y]||0)});
 return {x:round(moved.x-origin.x),y:round(moved.y-origin.y),scale:(layer[keys.scale]??1)*100,rotation:layer[keys.rotation]||0};
}
function pinPositionPatch(layer,side,x,y){
 const origin=layerToScene(layer,{x:450,y:600}),point=sceneToLayer(layer,{x:origin.x+x,y:origin.y+y}),keys=collarPinKeys(side);
 return {[keys.x]:round(point.x-450),[keys.y]:round(point.y-600)};
}
export function collarControlPatch(layer,side,field,value){
 if(!Number.isFinite(value))return {};
 const limits={x:[-900,900],y:[-1200,1200],scale:[10,300],rotation:[-180,180]};
 value=clamp(value,...limits[field]);
 if(side==='both')return {[field]:field==='scale'?round(value/100):round(value)};
 if(field==='x'||field==='y'){
  const current=collarControlValues(layer,side);
  return pinPositionPatch(layer,side,field==='x'?value:current.x,field==='y'?value:current.y);
 }
 return {[collarPinKeys(side)[field]]:field==='scale'?round(value/100):round(value)};
}
export function collarNudgePatch(layer,side,dx,dy){
 const current=collarControlValues(layer,side),x=clamp(current.x+dx,-900,900),y=clamp(current.y+dy,-1200,1200);
 return side==='both'?{x:round(x),y:round(y)}:pinPositionPatch(layer,side,x,y);
}
export function collarSpacingValue(layer){return round(collarControlValues(layer,'right').x-collarControlValues(layer,'left').x)}
export function collarSpacingPatch(layer,value){
 if(!Number.isFinite(value))return {};
 const left=collarControlValues(layer,'left'),right=collarControlValues(layer,'right'),delta=(clamp(value,-900,900)-collarSpacingValue(layer))/2;
 return {...pinPositionPatch(layer,'left',left.x-delta,left.y),...pinPositionPatch(layer,'right',right.x+delta,right.y)};
}
export function collarResetPatch(side){
 if(side==='both')return {x:0,y:0,scale:1,squeezeX:1,squeezeY:1,rotation:0,...collarResetPatch('left'),...collarResetPatch('right')};
 const keys=collarPinKeys(side);return {[keys.x]:0,[keys.y]:0,[keys.scale]:1,[keys.rotation]:0};
}
export function collarPinCenter(bounds,layer,side){
 const keys=collarPinKeys(side);return {x:bounds.x+bounds.w/2+(layer[keys.x]||0),y:bounds.y+bounds.h/2+(layer[keys.y]||0)};
}
export function collarPinBounds(bounds,layer,side){
 if(!bounds)return null;
 const keys=collarPinKeys(side),center=collarPinCenter(bounds,layer,side),scale=layer[keys.scale]??1,r=(layer[keys.rotation]||0)*Math.PI/180;
 const w=(Math.abs(Math.cos(r))*bounds.w+Math.abs(Math.sin(r))*bounds.h)*scale,h=(Math.abs(Math.sin(r))*bounds.w+Math.abs(Math.cos(r))*bounds.h)*scale;
 return {x:center.x-w/2,y:center.y-h/2,w,h};
}
export function unionPinBounds(boxes){
 const valid=boxes.filter(Boolean);if(!valid.length)return null;
 const x=Math.min(...valid.map(b=>b.x)),y=Math.min(...valid.map(b=>b.y));
 return {x,y,w:Math.max(...valid.map(b=>b.x+b.w))-x,h:Math.max(...valid.map(b=>b.y+b.h))-y};
}

// Part images stay immutable. Cache their native alpha bounds once and render
// every edit from those originals, so repeated rotation never degrades pixels.
const nativeBounds=new WeakMap();
const partRegions=new WeakMap();
// New parts are painted into a small rectangle on a padded canvas. Saved
// parts without this hint are measured from their original full image.
export function rememberCollarPartRegion(source,region){partRegions.set(source,region)}
function imageBounds(source){
 if(nativeBounds.has(source))return nativeBounds.get(source);
 const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
 const region=partRegions.has(source)?partRegions.get(source):{x:0,y:0,w:width,h:height};
 const result={hit:null,visible:null};
 if(!region){nativeBounds.set(source,result);return result}
 const x=Math.max(0,Math.floor(region.x)-2),y=Math.max(0,Math.floor(region.y)-2);
 const w=Math.min(width,Math.ceil(region.x+region.w)+2)-x,h=Math.min(height,Math.ceil(region.y+region.h)+2)-y;
 if(w<=0||h<=0){nativeBounds.set(source,result);return result}
 const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
 try{
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,x,y,w,h,0,0,w,h);
  const data=ctx.getImageData(0,0,w,h).data;
  const hit={left:w,top:h,right:-1,bottom:-1},visible={...hit};
  const include=(box,px,py)=>{box.left=Math.min(box.left,px);box.top=Math.min(box.top,py);box.right=Math.max(box.right,px);box.bottom=Math.max(box.bottom,py)};
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){
   const alpha=data[(py*w+px)*4+3];
   if(alpha>0)include(visible,px,py);
   if(alpha>16)include(hit,px,py);
  }
  const bounds=box=>box.right<box.left?null:{x:x+box.left,y:y+box.top,w:box.right-box.left+1,h:box.bottom-box.top+1};
  result.hit=bounds(hit);result.visible=bounds(visible);
  nativeBounds.set(source,result);return result;
 }finally{canvas.width=1;canvas.height=1}
}
export function collarBaseBounds(asset,frame={x:0,y:0,w:900,h:1200},boundsType='hit'){
 return Object.fromEntries(['left','right'].map(side=>{const source=asset.parts[side],b=imageBounds(source)[boundsType],w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;return [side,b?{x:frame.x+b.x/w*frame.w,y:frame.y+b.y/h*frame.h,w:b.w/w*frame.w,h:b.h/h*frame.h}:null]}));
}
export function composeCollarPins(asset,layer){
 if(!asset.parts||asset.warped)return;
 const frame=layer.sourceFrame||{x:0,y:0,w:900,h:1200};
 const key=JSON.stringify([frame,...['left','right'].flatMap(side=>{const k=collarPinKeys(side);return [layer[k.x]||0,layer[k.y]||0,layer[k.scale]??1,layer[k.rotation]||0]})]);
 if(asset.pinCompositionKey===key&&asset.pinParts===asset.parts)return;
 const source=asset.parts.left,width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
 const canvas=asset.pinComposition||Object.assign(document.createElement('canvas'),{width,height});
 if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
 const ctx=canvas.getContext('2d'),visible=collarBaseBounds(asset,frame,'visible'),painted=[];
 let base;ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 for(const side of ['left','right']){
  const keys=collarPinKeys(side),scale=layer[keys.scale]??1,rotation=(layer[keys.rotation]||0)*Math.PI/180;
  const area=visible[side];if(!area)continue;
  if(scale===1&&!rotation){
   const x=layer[keys.x]||0,y=layer[keys.y]||0;
   ctx.drawImage(asset.parts[side],x*width/frame.w,y*height/frame.h);
   painted.push({...area,x:area.x+x,y:area.y+y});continue;
  }
  base ||= collarBaseBounds(asset,frame);if(!base[side])continue;
  const b=base[side],center=collarPinCenter(b,layer,side);
  ctx.save();ctx.scale(width/frame.w,height/frame.h);ctx.translate(center.x-frame.x,center.y-frame.y);ctx.rotate(rotation);ctx.scale(scale,scale);
  ctx.drawImage(asset.parts[side],frame.x-b.x-b.w/2,frame.y-b.y-b.h/2,frame.w,frame.h);ctx.restore();
  const cos=Math.cos(rotation),sin=Math.sin(rotation);
  const dx=area.x+area.w/2-b.x-b.w/2,dy=area.y+area.h/2-b.y-b.h/2;
  const w=(Math.abs(cos)*area.w+Math.abs(sin)*area.h)*scale,h=(Math.abs(sin)*area.w+Math.abs(cos)*area.h)*scale;
  painted.push({x:center.x+scale*(dx*cos-dy*sin)-w/2,y:center.y+scale*(dx*sin+dy*cos)-h/2,w,h});
 }
 asset.original=canvas;asset.pinComposition=canvas;asset.pinCompositionKey=key;asset.pinParts=asset.parts;asset.pinLayer=layer;
 asset.pinPaintBounds=unionPinBounds(painted);
 asset.dirty=true;asset.dirtyRect=null;asset.bounds=null;
}
