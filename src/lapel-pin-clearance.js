// Read-only fabric evidence. Test the complete native badge footprint plus
// clearance, not a few white centre pixels which can miss a pale seam.
export function clearLapelPins(image,frame,collar,{extraMargin=0,balanced=false,inwardShift=0}={}){
 const {data,width,height}=image,span=frame.w,bw=span*collar.width;
 if(!data||data.length!==width*height*4||bw<3)return {collar,clear:false};
 const step=Math.max(1,Math.round(span/500));
 const delta=Math.max(1,Math.round(span*.004));
 const light=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<2||y<2||x>=width-2||y>=height-2)return null;const i=(y*width+x)*4;return data[i+3]>=190?[data[i],data[i+1],data[i+2]]:null};
 const safe=(x,y,side)=>{
  const margin=bw*extraMargin,sx=bw*((side===0||balanced)?0.9:0.72)+margin,sy=bw*((side===0||balanced)?1.1:.9)+margin,contrast=(side===0||balanced)?6:11;
  for(let dy=-sy;dy<=sy;dy+=step)for(let dx=-sx;dx<=sx;dx+=step){
   const p=light(x+dx,y+dy);if(!p||Math.min(...p)<170||Math.max(...p)-Math.min(...p)>55)return false;
   const lum=p.reduce((a,b)=>a+b,0)/3;
   for(const [a,b]of [[delta,0],[-delta,0],[0,delta],[0,-delta]]){const q=light(x+dx+a,y+dy+b);if(!q||Math.abs(lum-q.reduce((a,b)=>a+b,0)/3)>contrast)return false}
  }
  return true;
 };
 const ox=[collar.left,collar.right].map(x=>frame.x+span*x),oy=frame.y+frame.h*collar.y;
 // After finding a clear level, nudge each female lapel pin toward the shirt
 // collar independently. Keep its current position if the inner seam blocks it.
 const inward=(value)=>{
  if(!(inwardShift>0))return value;
  const next={...value},y=frame.y+frame.h*value.y;
  for(const [side,key,direction] of [[0,'left',1],[1,'right',-1]]){
   for(const fraction of [1,.5]){
    const x=value[key]+direction*value.width*inwardShift*fraction;
    if((side===0?x>.44:x<.56)||!safe(frame.x+x*span,y,side))continue;
    next[key]=x;break;
   }
  }
  return next;
 };
 if(ox.every((x,side)=>safe(x,oy,side)))return {collar:inward(collar),clear:true};
 // Keep one level for the pair, while each side finds its nearest clear
 // fabric patch. Search locally so a collar cannot migrate to a shoulder.
 const reach=span*.065,grid=Math.max(2,span*.006);let best=null;
 const offsets=[0];for(let d=grid;d<=reach;d+=grid)offsets.push(-d,d);
 for(const dy of offsets){
  const pair=ox.map((x,side)=>{
   let found=null;
   for(const dx of offsets){
    const px=x+dx;if(side===0?px>frame.x+span*.44:px<frame.x+span*.56)continue;
    if(!safe(px,oy+dy,side))continue;
    const score=dx*dx;if(!found||score<found.score)found={x:px,score};
   }
   return found;
  });
  if(pair.some(p=>!p))continue;
  const score=pair[0].score+pair[1].score+2*dy*dy;
  if(!best||score<best.score)best={pair,y:oy+dy,score};
 }
 if(!best)return {collar,clear:false};
 return {collar:inward({...collar,left:(best.pair[0].x-frame.x)/span,right:(best.pair[1].x-frame.x)/span,y:(best.y-frame.y)/frame.h}),clear:true};
}

// Final finished-photo placement: slightly smaller pins, lifted away from the
// lower lapel edge, then validate both complete footprints against pale seams.
export function refineLapelCollarFit(image,fit,{inwardShift=0}={}){
 if(fit?.collarType!=='lapel'||!fit.preset?.collar||!fit.frame)return fit;
 const original=fit.preset.collar,frame=fit.frame;
 const collar={...original,width:original.width*.98,y:original.y-original.width*frame.w/frame.h*.12};
 const result=clearLapelPins(image,frame,collar,{extraMargin:.12,balanced:true,inwardShift});
 return {...fit,preset:{...fit.preset,collar:result.collar},needsReview:Boolean(fit.needsReview||!result.clear)};
}
