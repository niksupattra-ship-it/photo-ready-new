// Full-resolution layer sources; placement is workspace metadata, not baked pixels.
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
import {decodedStudioImage as load} from './studio-image-cache.js';
import {collarRenderCenterY} from './male-collar-pin-size.js';
import {chestPinRenderScale} from './chest-pin-size.js';
import {rememberCollarPartRegion} from './collar-pin-controls.js';
import {boundedPhotoCanvas} from './photo-input.js';
import {POLICE_CHEST_SELECTIONS,policeChestPinFrames} from './police-insignia.js';
import thumbnailMap from './studio-thumbnail-map.json' with {type:'json'};
const singleBadgeKinds=['chest','ribbon','rank'];
export function nativeSource(im){const c=boundedPhotoCanvas(im);try{const source=c.toDataURL('image/png');if(!source.startsWith('data:image/'))throw Error('เตรียมภาพไม่สำเร็จ กรุณาลองเลือกภาพใหม่');return source}finally{c.width=1;c.height=1}}
async function cropSource(src){const im=await load(src),c=make(im.naturalWidth,im.naturalHeight),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let px=0;px<c.width;px++)if(d[(y*c.width+px)*4+3]>8){l=Math.min(l,px);r=Math.max(r,px);t=Math.min(t,y);b=Math.max(b,y)}if(r<l)throw Error('ภาพเครื่องหมายไม่มีส่วนที่แสดง');const out=make(r-l+1,b-t+1);out.getContext('2d').drawImage(c,l,t,out.width,out.height,0,0,out.width,out.height);return out}
// Cropping immutable source pixels is independent of placement and edit masks.
const croppedSources=new Map(),MAX_CROPPED_BYTES=16*1024*1024;
async function cropped(src){
 let entry=croppedSources.get(src);
 if(entry){croppedSources.delete(src);croppedSources.set(src,entry);return entry.promise}
 entry={bytes:0,promise:null};
 entry.promise=cropSource(src).then(result=>{
  entry.bytes=result.width*result.height*4;
  let bytes=0;for(const value of croppedSources.values())bytes+=value.bytes;
  for(const [key,value]of croppedSources){if(bytes<=MAX_CROPPED_BYTES&&croppedSources.size<=24)break;if(!value.bytes)continue;croppedSources.delete(key);bytes-=value.bytes}
  return result;
 }).catch(error=>{if(croppedSources.get(src)===entry)croppedSources.delete(src);throw error});
 croppedSources.set(src,entry);return entry.promise;
}
async function buildPoliceChestAsset(option,frame,placement,maxDensity){
 const pins=await Promise.all([option.src,option.commemorativeSrc].filter(Boolean).map(cropped));
 const [lower,upper]=policeChestPinFrames(frame,placement,option,...pins.map(pin=>pin.height/pin.width));
 if(!upper)return {source:pins[0],sourceFrame:lower,collarParts:null};

 const x=Math.min(lower.x,upper.x),y=upper.y;
 const w=Math.max(lower.x+lower.w,upper.x+upper.w)-x,h=lower.y+lower.h-y;
 const density=Math.min(maxDensity,Math.max(pins[0].width/lower.w,pins[1].width/upper.w));
 const source=make(Math.ceil(w*density),Math.ceil(h*density));
 const ctx=source.getContext('2d'),sx=source.width/w,sy=source.height/h;
 ctx.imageSmoothingQuality='high';
 for(const [i,rect] of [lower,upper].entries())ctx.drawImage(pins[i],(rect.x-x)*sx,(rect.y-y)*sy,rect.w*sx,rect.h*sy);
 return {source,sourceFrame:{x,y,w,h},collarParts:null};
}
async function buildNativeAsset(kind,option,frame,preset,maxDensity=2,originalOption=option){
 if(kind==='suit'||kind==='background'){const im=await load(kind==='suit'?option.template:option.src);const source=make(im.naturalWidth||im.width,im.naturalHeight||im.height);source.getContext('2d').drawImage(im,0,0);return {source,sourceFrame:kind==='suit'?frame:{x:0,y:0,w:900,h:1200},collarParts:null}}
 if(kind==='chest'&&POLICE_CHEST_SELECTIONS.some(pin=>pin.id===option.id))return buildPoliceChestAsset(option,frame,preset.chest,maxDensity);
 if((kind==='collar'||singleBadgeKinds.includes(kind))&&!Number.isFinite(preset[kind]?.height)&&Number.isFinite(option.sizeScale)&&option.sizeScale>0)preset={...preset,[kind]:{...preset[kind],width:preset[kind].width*option.sizeScale}};
 if(singleBadgeKinds.includes(kind)){
  const c=await cropped(option.src),v=preset[kind];
  let w=frame.w*v.width,h=w*c.height/c.width;
  if(Number.isFinite(v.height)){h=frame.w*v.height;w=h*c.width/c.height}
  const badgeScale=chestPinRenderScale(kind,originalOption);w*=badgeScale;h*=badgeScale;
  const centered=kind==='chest'||Number.isFinite(v.centerY),y=kind==='chest'?v.y:(v.centerY??v.top);
  return {source:c,sourceFrame:{x:frame.x+frame.w*v.x-w/2,y:frame.y+frame.h*y-(centered?h/2:0),w,h},collarParts:null};
 }
 const pins=await Promise.all([option.left,option.right].map(src=>src?cropped(src):null)),v=preset.collar;
 let commonWidth=frame.w*v.width;
 const ratio=Math.max(...pins.filter(Boolean).map(pin=>pin.height/pin.width));
 const bands=v.bands||((Number.isFinite(v.bandTop)&&Number.isFinite(v.bandBottom))?{left:{top:v.bandTop,bottom:v.bandBottom},right:{top:v.bandTop,bottom:v.bandBottom}}:null);
 // Equal-sized pins use the shallower band, while each center follows its
 // own collar seam. A shared intersection wrongly pushed the left pin down.
 if(bands){
  const available=Math.min(...Object.values(bands).map(band=>band.bottom-band.top))*frame.h;
  if(available>0)commonWidth=Math.min(commonWidth,available*(v.bandFill??.82)/ratio);
 }
 if(Number.isFinite(v.renderScale)&&v.renderScale>0)commonWidth*=v.renderScale;
 const frames=pins.map((c,i)=>{
  if(!c)return null;
  const w=i&&Number.isFinite(v.rightWidth)?frame.w*v.rightWidth:commonWidth;
  const band=bands?.[i?'right':'left'],h=w*c.height/c.width;
  let cy=frame.y+frame.h*(i?(v.rightY??v.y):v.y);
  if(band){const top=frame.y+frame.h*band.top,bottom=frame.y+frame.h*band.bottom;cy=(top+bottom)/2}
  cy=collarRenderCenterY(cy,frame.y,v);
  return {x:frame.x+frame.w*(i?v.right:v.left)-w/2,y:cy-h/2,w,h};
 });
 // Preserve native insignia detail and room for the existing independent +/-300px controls.
 const f={x:-128,y:-128,w:0,h:0};f.w=1156;f.h=1456;
 const density=Math.min(maxDensity,Math.max(...pins.map((pin,i)=>pin?pin.width/frames[i].w:0)));
 const bw=Math.ceil(f.w*density),bh=Math.ceil(f.h*density);if(bw>16384||bh>8192)throw Error('ภาพเข็มมีขนาดใหญ่เกินขีดจำกัดเลเยอร์');
 const parts=pins.map((pin,i)=>{
  const out=make(bw,bh),q=frames[i];
  const region=pin?{x:(q.x-f.x)*bw/f.w,y:(q.y-f.y)*bh/f.h,w:q.w*bw/f.w,h:q.h*bh/f.h}:null;
  if(region)out.getContext('2d').drawImage(pin,region.x,region.y,region.w,region.h);
  rememberCollarPartRegion(out,region);
  return out;
 });
 const combined=make(bw,bh);for(const part of parts)combined.getContext('2d').drawImage(part,0,0);
 return {source:combined,sourceFrame:f,collarParts:{left:parts[0],right:parts[1]}};
}

// Cache prepared full-resolution sources; edit masks/buffers remain per-layer.
const preparedAssets=new Map(),MAX_PREPARED_BYTES=32*1024*1024;
function trimPreparedAssets(){let bytes=0;for(const entry of preparedAssets.values())bytes+=entry.bytes;while(preparedAssets.size>6||bytes>MAX_PREPARED_BYTES){const key=preparedAssets.keys().next().value,entry=preparedAssets.get(key);bytes-=entry.bytes;preparedAssets.delete(key)}}
export async function nativeAsset(kind,option,frame,preset){
 // Suit pixels do not depend on placement or accessory presets.
 const key=JSON.stringify(kind==='suit'?[kind,option.template]:[kind,option.template,option.src,option.commemorativeSrc,option.left,option.right,option.sizeScale||1,frame,preset]);
 let entry=preparedAssets.get(key);
 if(entry){preparedAssets.delete(key);preparedAssets.set(key,entry)}else{
  entry={bytes:0,promise:null};entry.promise=buildNativeAsset(kind,option,frame,preset).then(result=>{const bytes=source=>source instanceof HTMLCanvasElement?source.width*source.height*4:2*(source?.length||0);entry.bytes=bytes(result.source)+bytes(result.collarParts?.left)+bytes(result.collarParts?.right);trimPreparedAssets();return result}).catch(error=>{if(preparedAssets.get(key)===entry)preparedAssets.delete(key);throw error});preparedAssets.set(key,entry);trimPreparedAssets();
 }
 const result=await entry.promise;return {...result,sourceFrame:kind==='suit'?{...frame}:result.sourceFrame?{...result.sourceFrame}:null,collarParts:result.collarParts?{...result.collarParts}:null};
}


// Lightweight display sources only. Full-resolution nativeAsset remains the
// sole source committed to editor state, history and exported files.
function thumbnailOption(kind,option){
 const fields=kind==='collar'?['left','right'].filter(side=>option?.[side]):singleBadgeKinds.includes(kind)?['src',...(option?.commemorativeSrc?['commemorativeSrc']:[])]:[];
 if(!fields.length||fields.some(key=>!thumbnailMap[option?.[key]]))return null;
 return {...option,...Object.fromEntries(fields.map(key=>[key,thumbnailMap[option[key]]]))};
}
export function warmAssetPreview(kind,option){
 const small=thumbnailOption(kind,option);if(!small)return Promise.resolve(null);
 return Promise.all((kind==='collar'?[small.left,small.right]:[small.src,small.commemorativeSrc]).filter(Boolean).map(load));
}
export function nativeAssetPreview(kind,option,frame,preset){
 const small=thumbnailOption(kind,option);if(!small)return Promise.resolve(null);
 return buildNativeAsset(kind,small,frame,preset,.5,option).then(result=>{
  if(kind==='collar')return result;
  const source=make(result.source.width,result.source.height);source.getContext('2d').drawImage(result.source,0,0);
  return {...result,source};
 });
}
