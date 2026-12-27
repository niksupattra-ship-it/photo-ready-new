// Render-time lighting only: native pixels, masks, hit boxes and placement stay unchanged.
const styles={
 collar:{opacity:.23,blur:1.15,offset:.75},
 chest:{opacity:.23,blur:1.35,offset:.85},
 ribbon:{opacity:.19,blur:.85,offset:.55}
};
export function insigniaContactLight(kind,scale=1){
 const style=Object.prototype.hasOwnProperty.call(styles,kind)?styles[kind]:null;
 if(!style)return null;
 const q=Number.isFinite(scale)&&scale>0?scale:1;
 return {color:'rgba(43,35,48,'+style.opacity+')',blur:style.blur*q,offsetY:style.offset*q,offsetX:0};
}
export function drawInsigniaWithContactLight(ctx,kind,source,x,y,w,h,visible=null){
 if(!Object.prototype.hasOwnProperty.call(styles,kind)){ctx.drawImage(source,x,y,w,h);return}
 let args=[x,y,w,h];
 if(visible){
  // Leave room for interpolation at the alpha edge. Keeping the transparent
  // workspace out of the draw greatly reduces the Canvas filter's work.
  const pad=3;
  const left=Math.max(0,Math.floor(visible.x*source.width)-pad);
  const top=Math.max(0,Math.floor(visible.y*source.height)-pad);
  const width=Math.min(source.width,Math.ceil((visible.x+visible.w)*source.width)+pad)-left;
  const height=Math.min(source.height,Math.ceil((visible.y+visible.h)*source.height)+pad)-top;
  if(width<=0||height<=0)return;
  const sx=w/source.width,sy=h/source.height;
  args=[left,top,width,height,x+left*sx,y+top*sy,width*sx,height*sy];
 }
 // Canvas shadow offsets/blur are device pixels, not transformed coordinates.
 // Scale with the actual render matrix so preview and export have the same look.
 const m=ctx.getTransform?.();
 const scale=m?Math.sqrt(Math.hypot(m.a,m.b)*Math.hypot(m.c,m.d)):1;
 const light=insigniaContactLight(kind,scale);
 ctx.save();
 try{
  ctx.shadowColor=light.color;ctx.shadowBlur=light.blur;
  ctx.shadowOffsetX=light.offsetX;ctx.shadowOffsetY=light.offsetY;
  // Preserve original highlights and patterns; gently soften digital contrast
  // where Canvas filters are supported. No new artwork or opacity changes.
  if(typeof ctx.filter==='string')ctx.filter='brightness(0.995) contrast(0.985)';
  ctx.drawImage(source,...args);
 }finally{ctx.restore()}
}
