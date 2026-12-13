import {isKhakiUniform,khakiChestCenter,khakiRibbonCenter,KHAKI_COLLAR_PLACEMENT,KHAKI_COLLAR_SIZE_SCALE,KHAKI_CHEST_SIZE_SCALE} from './khaki-insignia.js';
import {isPoliceKhaki,POLICE_KHAKI_TEMPLATE,POLICE_KHAKI_ANCHORS} from './police-insignia.js';
import {clearLapelPins} from './lapel-pin-clearance.js';
import {measureMalePockets} from './male-uniform-seams.js';
import {measureMaleStandingCollar,measureMaleChestLine} from './male-standing-collar.js';
// The government insignia placement guide only runs on completed Thai photos.
// Unlike the old gender-only preset, it measures the white jacket in the
// actual rendered result. A low-confidence scan must not invent coordinates.
export function isGovernmentUniform(template='',category=''){
 return category==='government'||/\/government-uniforms\//i.test(String(template));
}
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function detectWhiteGovernmentJacket(image,{allowLowerEdgeWhite=false,allowNarrowJacket=false}={}){
 const width=image?.width,height=image?.height,data=image?.data;
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<160||height<200||!data||data.length<width*height*4)return null;
 const white=(x,y)=>{
  const k=(Math.floor(y)*width+Math.floor(x))*4;
  const r=data[k],g=data[k+1],b=data[k+2],a=data[k+3];
  return a>=170&&r>173&&g>173&&b>173&&Math.max(r,g,b)-Math.min(r,g,b)<41;
 };
 // A flat white backdrop cannot be distinguished from white fabric using
 // RGB alone; reject it instead of silently placing official insignia badly.
 let borderHits=0,borderTotal=0;
 for(let y=Math.floor(height*.55);y<height*.9;y+=Math.max(8,Math.floor(height/48))){
  for(const x of [Math.floor(width*.025),Math.floor(width*.975)]){
   borderTotal++;if(white(x,y))borderHits++;
  }
 }
 if(borderHits>borderTotal*.27){
  // Full-size government jackets legitimately reach the bottom corners of
  // the example photo. Only Easy Mode tolerates those lower white edges.
  // Still reject a flat white background with no separable jacket.
  if(!allowLowerEdgeWhite)return null;
  let upperWhite=0,upperTotal=0;
  for(let y=Math.floor(height*.16);y<height*.36;y+=Math.max(6,Math.floor(height/30))){
   for(const x of [Math.floor(width*.03),Math.floor(width*.10),Math.floor(width*.90),Math.floor(width*.97)]){
    upperTotal++;if(white(x,y))upperWhite++;
   }
  }
  if(upperWhite>upperTotal*.25)return null;
 }
 const rowY=[.65,.69,.73,.77,.81,.85].map(v=>Math.floor(height*v));
 const candidates=[];
 for(let x=Math.floor(width*.08);x<width*.92;x+=3){
  const hits=rowY.reduce((n,y)=>n+(white(x,y)?1:0),0);
  if(hits>=3)candidates.push(x);
 }
 if(candidates.length<width*.21/3)return null;
 const left=candidates[Math.floor(candidates.length*.055)],right=candidates[Math.floor(candidates.length*.945)];
 const span=right-left;
 if(span<width*(allowNarrowJacket?.31:.43)||span>width*.94||left<width*.025||right>width*.975)return null;
 // Find where the actual jacket starts at two shoulder-region columns.
 const findTop=(cx)=>{
  for(let y=Math.floor(height*.36);y<Math.floor(height*.70);y+=3){
   let hits=0;
   for(let dx=-9;dx<=9;dx+=6)for(let dy=0;dy<=6;dy+=3){
    const x=clamp(cx+dx,0,width-1),py=clamp(y+dy,0,height-1);
    if(white(x,py))hits++;
   }
   if(hits>=7)return y;
  }
  return null;
 };
 const topLeft=findTop(left+span*.22),topRight=findTop(right-span*.22);
 if(topLeft===null||topRight===null||Math.abs(topLeft-topRight)>height*.15)return null;
 const top=(topLeft+topRight)/2;
 const frame={
  x:clamp(left-width*.012,0,width*.4),
  y:clamp(top-height*.012,height*.29,height*.72),
  w:clamp(span+width*.024,width*(allowNarrowJacket?.31:.43),width*.95),
  h:height-clamp(top-height*.012,height*.29,height*.72)
 };
 if(frame.x+frame.w>width)frame.w=width-frame.x;
 const density=candidates.length*3/span;
 if(density<.38)return null;
 return {frame,confidence:'measured-white-jacket'};
}
export function governmentInsigniaPreset(frame,gender='female'){
 if(!frame||!Number.isFinite(frame.w)||frame.w<=0)throw Error('missing_government_frame');
 const female=gender==='female';
 return {
  collar:{left:female?.318:.418,right:female?.682:.582,y:.285,width:female?.077:.071},
  chest:{x:female?.26:.27,y:.52,width:.083},
  ribbon:{x:female?.77:.76,top:.51,width:.235}
 };
}

// Result-photo Easy Mode only. Keep the old Studio preset untouched.
// Based on the two supplied government-uniform portraits. The MALE standing
// collar badges sit near the button placket; FEMALE lapel badges sit on the
// outer lapels. Positions are fractions of the measured jacket frame, not
// arbitrary fixed 900x1200 canvas coordinates.
export function easyGovernmentCollarType(templatePath='',gender='female'){
 // Match the actual shirt / standing collar / lapel garment selected in the catalogue.
 const path=String(templatePath||'').toLowerCase();
 if(/(?:formal-tie-suit|navy-suit|open-collar-suit)/.test(path))return 'lapel';
 if(isKhakiUniform(path)||isPoliceKhaki(path)||/(?:white-shirt)/.test(path))return 'shirt';
 return gender==='female'?'lapel':'stand';
}
export function easyGovernmentReferencePreset(frame,gender='female',templatePath=''){
 if(!frame||!Number.isFinite(frame.w)||frame.w<=0)throw Error('missing_government_frame');
 const type=easyGovernmentCollarType(templatePath,gender);
 const male=gender==='male';
 // Calibrated against the approved reference portrait, using the detected
 // jacket frame. Example female lapel: left (.265,.053), right (.742,.053),
 // chest (.149,.369) and ribbon centre (.845,.327). The ribbon is deliberately
 // NOT capped to the obsolete 19%-of-frame width.
 const collar=type==='stand'?{left:.435,right:.568,y:.052,width:.070}
  :type==='shirt'?{left:.367,right:.633,y:.073,width:.061}
  :{left:male?.307:.265,right:male?.693:.742,y:.053,width:male?.068:.073};
 return {
  collar,
  chest:male?{x:.226,y:.349,width:.083}:{x:.149,y:.369,width:.078},
  ribbon:male?{x:.781,top:.304,width:.260}:{x:.845,top:.327,width:.260}
 };
}
// If white-on-white clothing prevents garment segmentation, start from
// the exact reference's normalized photographed layout. Drag adjustment
// remains available. No new AI work or permanent outfit alterations.
export function easyGovernmentPhotoFallback(width=900,height=1200,gender='female',templatePath=''){
 const frame={x:0,y:0,w:width,h:height};
 const preset=gender==='male'
  ?{collar:{left:.448,right:.551,y:.551,width:.060},
    chest:{x:.286,y:.695,width:.070},
    ribbon:{x:.716,top:.672,width:.210}}
  :{collar:{left:.315,right:.687,y:.554,width:.055},
    chest:{x:.230,y:.701,width:.070},
    ribbon:{x:.765,top:.684,width:.205}};
 const type=easyGovernmentCollarType(templatePath,gender);
 if(type==='lapel'&&gender==='male')preset.collar={left:.325,right:.675,y:.554,width:.055};
 if(type==='shirt')preset.collar={left:.370,right:.630,y:.554,width:.052};
 if(isKhakiUniform(templatePath)){
  // The catalogue shirts use a 1504 × 1285 canvas registered at the portrait base.
  preset.collar={...KHAKI_COLLAR_PLACEMENT,y:1-(1-KHAKI_COLLAR_PLACEMENT.y)*(width*1285/1504)/height};
 }
 // With no measured jacket, preserve the approval reference's natural
 // proportions rather than shrinking the ribbon to 12% and the pins to 3.8%.
 // These are still editable and always flagged for review.
 preset.collar.width=Math.min(preset.collar.width,.059);
 preset.chest.width=Math.min(preset.chest.width,.073);
 preset.ribbon.width=Math.min(preset.ribbon.width,.205);
 return {frame,preset,confidence:'photo-reference-fallback',needsReview:true};
}


// Easy Mode only: fit each emblem to the visible UPPER TORSO half-panel,
// not the broader lower-jacket bounding box. Studio presets remain unchanged.
// The genuine PNG is scaled uniformly by nativeAsset, never warped.
export function easyGovernmentFitBadgeSizes(image,frame,preset,gender='female',templatePath=''){
 const type=easyGovernmentCollarType(templatePath,gender);
 const fw=frame.w;
 const output={collar:{...preset.collar},chest:{...preset.chest},ribbon:{...preset.ribbon}};
 // Uniform artwork must remain proportionate to shoulder/chest anatomy.
 // Restrict overlapping male standing-collar pins by gap, NOT to a fraction
 // that makes both pins tiny; female lapel pins use the approved badge width.
 output.collar.width=Math.min(output.collar.width,
  type==='lapel'?.073:type==='shirt'?.061:.069,
  Math.max(.035,(output.collar.right-output.collar.left)*.48));
 const w=image?.width,h=image?.height,data=image?.data;
 const valid=Number.isFinite(w)&&Number.isFinite(h)&&w>=160&&h>=200&&data&&data.length>=w*h*4;
 const light=(x,y)=>{
  x=Math.round(x);y=Math.round(y);
  if(x<0||y<0||x>=w||y>=h)return false;
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
  return a>=170&&r>173&&g>173&&b>173&&Math.max(r,g,b)-Math.min(r,g,b)<41;
 };
 const lane=(side,yRatio)=>{
  // These are measured upper-front torso panels. The approved two-row
  // ribbon reaches near the outside edge of the right breast, not the centre.
  const geometric=side==='left'?{min:.075,max:.465}:{min:.525,max:.985};
  if(!valid)return {...geometric,measured:false};
  const lo=side==='left'?.025:.515,hi=side==='left'?.485:.995;
  const x0=Math.max(0,Math.round(frame.x+fw*lo));
  const x1=Math.min(w-1,Math.round(frame.x+fw*hi));
  const y=Math.round(frame.y+frame.h*yRatio),dy=Math.max(2,Math.round(h*.004));
  let best=null,run=null;
  const flush=()=>{
   if(!run)return;
   const length=run.end-run.start;
   if(length>=fw*.11&&(!best||length>best.end-best.start))best={...run};
   run=null;
  };
  for(let x=x0;x<=x1;x+=2){
   let hits=0;for(const py of [y-dy,y,y+dy])if(light(x,py))hits++;
   if(hits>=2){if(!run)run={start:x,end:x};else run.end=x}
   else flush();
  }
  flush();
  if(!best)return {...geometric,measured:false};
  const padding=Math.max(3,fw*.025);
  const min=(best.start+padding-frame.x)/fw,max=(best.end-padding-frame.x)/fw;
  if(max-min<.14)return {...geometric,measured:false};
  return {min:Math.max(geometric.min,min),max:Math.min(geometric.max,max),measured:true};
 };
 const left=lane('left',output.chest.y),right=lane('right',output.ribbon.top+.028);
 const bound=(item,slot,maximum,usable)=>{
  const available=Math.max(.09,slot.max-slot.min);
  const width=Math.max(.024,Math.min(item.width,maximum,available*usable));
  const min=slot.min+width/2,max=slot.max-width/2;
  // Keep the horizontal centre calibrated to the visible garment.
  // Change it only if a badge would actually cross an upper-chest boundary.
  return {...item,width,x:max>=min?clamp(item.x,min,max):(slot.min+slot.max)/2};
 };
 output.chest=bound(output.chest,left,.086,.32);
 output.ribbon=bound(output.ribbon,right,.276,.76);
 return {preset:output,needsReview:!left.measured||!right.measured,lanes:{left,right}};
}

// Result-photo Easy Mode only. Keep the old Studio preset untouched.
// Each candidate position is gently snapped to actual light jacket FABRIC in
// the finished canvas. Do not move the official artwork or stretch its pixels.
export function easyGovernmentInsigniaFit(image,gender='female',templatePath=''){
 const detected=detectWhiteGovernmentJacket(image,{allowLowerEdgeWhite:true,allowNarrowJacket:true});
 if(!detected)return null;
 const frame=detected.frame;
 const preset=easyGovernmentReferencePreset(frame,gender,templatePath);
 const {width,height,data}=image;
 const white=(x,y)=>{
  x=Math.round(x);y=Math.round(y);
  if(x<0||y<0||x>=width||y>=height)return false;
  const k=(y*width+x)*4,r=data[k],g=data[k+1],b=data[k+2],a=data[k+3];
  return a>=170&&r>173&&g>173&&b>173&&Math.max(r,g,b)-Math.min(r,g,b)<41;
 };
 const sampleRadius=Math.max(2,Math.min(5,Math.round(width*.004)));
 const support=(x,y)=>{
  let hits=0;
  for(const dx of [-sampleRadius,0,sampleRadius])for(const dy of [-sampleRadius,0,sampleRadius])
   if(white(x+dx,y+dy))hits++;
  return hits/9;
 };
 const choose=(ax,ay,side)=>{
  const ox=frame.x+frame.w*ax,oy=frame.y+frame.h*ay;
  // An existing correctly positioned badge stays exactly in place.
  if(support(ox,oy)>=.65)return {x:ax,y:ay};
  const rx=Math.min(width*.065,frame.w*.12),ry=Math.min(height*.05,frame.h*.12);
  const step=Math.max(2,Math.round(width/270));
  let best=null;
  for(let dy=-ry;dy<=ry;dy+=step)for(let dx=-rx;dx<=rx;dx+=step){
   if((dx/rx)**2+(dy/ry)**2>1)continue;
   const x=ox+dx,y=oy+dy;
   if(side==='left'&&x>frame.x+frame.w*.47)continue;
   if(side==='right'&&x<frame.x+frame.w*.53)continue;
   const ratio=support(x,y);
   if(ratio<.77)continue;
   const score=(dx/rx)**2+(dy/ry)**2+(1-ratio)*.12;
   if(!best||score<best.score)best={x,y,score};
  }
  if(!best)return {x:ax,y:ay};
  return {x:clamp((best.x-frame.x)/frame.w,.05,.95),
   y:clamp((best.y-frame.y)/frame.h,.05,.90)};
 };
 // Check the FULL collar-pin footprint, not only a bright centre pixel.
 // A pale lapel seam can pass under the pin while centre-only colour testing
 // still reports white. Prefer a nearby flat-fabric patch in that case.
 const clearCollar=(place,side)=>{
  if(easyGovernmentCollarType(templatePath,gender)==='stand')return place;
  const emblemWidth=frame.w*(gender==='female'?.069:.066);
  const sample=(px,py)=>{
   let ok=0,edges=0,total=0;
   const quarter=Math.max(3,emblemWidth*.29);
   for(const u of [-1,-.5,0,.5,1])for(const v of [-1,-.5,0,.5,1]){
    const x=Math.round(px+u*quarter),y=Math.round(py+v*quarter);
    if(x<5||y<5||x>=width-5||y>=height-5)continue;
    total++;
    if(white(x,y))ok++;
    const k=(y*width+x)*4,a=data[k]+data[k+1]+data[k+2];
    const h=(y*width+x+3)*4,b=data[h]+data[h+1]+data[h+2];
    const j=((y+3)*width+x)*4,c=data[j]+data[j+1]+data[j+2];
    if(Math.abs(a-b)>48||Math.abs(a-c)>48)edges++;
   }
   return total?{clean:ok/total,edge:edges/total}:{clean:0,edge:1};
  };
  const ox=frame.x+frame.w*place.x,oy=frame.y+frame.h*place.y;
  const initial=sample(ox,oy);
  if(initial.clean>=.91&&initial.edge<=.10)return place;
  const maxDx=frame.w*.055,maxDy=frame.h*.057;
  let best={x:place.x,y:place.y,score:(1-initial.clean)*4+initial.edge*3};
  for(let dx=-maxDx;dx<=maxDx;dx+=Math.max(3,frame.w*.009)){
   for(let dy=-maxDy;dy<=maxDy;dy+=Math.max(3,frame.h*.009)){
    const x=ox+dx,y=oy+dy;
    if(side==='left'&&(x-frame.x)/frame.w>.43)continue;
    if(side==='right'&&(x-frame.x)/frame.w<.57)continue;
    const quality=sample(x,y);
    if(quality.clean<.75)continue;
    const distance=(dx/maxDx)**2+(dy/maxDy)**2;
    const score=(1-quality.clean)*4+quality.edge*3+distance*.30;
    if(score<best.score-.015)best={x:(x-frame.x)/frame.w,y:(y-frame.y)/frame.h,score};
   }
  }
  return {x:clamp(best.x,.05,.95),y:clamp(best.y,.025,.24)};
 };
 const left=clearCollar(choose(preset.collar.left,preset.collar.y,'left'),'left');
 const right=clearCollar(choose(preset.collar.right,preset.collar.y,'right'),'right');
 const chest=choose(preset.chest.x,preset.chest.y,'left');
 // Ribbon placement is TOP-aligned in nativeAsset; sample near its top edge,
 // then compensate for the probe offset without altering original ribbon size.
 const ribbonProbe=.025;
 const ribbon=choose(preset.ribbon.x,preset.ribbon.top+ribbonProbe,'right');
 const refined={
  collar:{...preset.collar,left:left.x,right:right.x,y:clamp((left.y+right.y)/2,.05,.9)},
  chest:{...preset.chest,x:chest.x,y:chest.y},
  ribbon:{...preset.ribbon,x:ribbon.x,top:clamp(ribbon.y-ribbonProbe,.05,.90)}
 };
 const sized=easyGovernmentFitBadgeSizes(image,frame,refined,gender,templatePath);
 const bounded=sized.preset;
 const px=(x,y)=>support(frame.x+frame.w*x,frame.y+frame.h*y);
 // If at least one of the inferred garment anchors has no visible fabric,
 // do not describe the placement as certain.
 const needsReview=sized.needsReview||[px(bounded.collar.left,bounded.collar.y),
  px(bounded.collar.right,bounded.collar.y),
  px(bounded.chest.x,bounded.chest.y),
  px(bounded.ribbon.x,bounded.ribbon.top+ribbonProbe)].some(score=>score<.45);
 return {frame,preset:bounded,confidence:needsReview?'manual-review':detected.confidence,
  needsReview,collarType:easyGovernmentCollarType(templatePath,gender)};
}

// A composited PNG uniform has its own stable geometry. Never infer its
// anchors by scanning the AI face/portrait, whose jacket may be differently
// cropped or may include an unrelated background. The native insignia layer
// shares the suit's scene transform (x/y/scale/rotation).
// These initial per-collar profiles are intentionally flagged for review until
// each source template is approved against an actual reference image.
// Each garment is registered once in the original template coordinates.
// Unlike the photographed-jacket fallback, this uses the native PNG layout,
// including the collar and torso offsets present in the asset itself.
// Normalized widths are of visible, alpha-cropped accessory art.
export const GOVERNMENT_TEMPLATE_ANCHORS=Object.freeze({
 [POLICE_KHAKI_TEMPLATE]:POLICE_KHAKI_ANCHORS,
 '/assets/government-uniforms/female-operational.png':{
  collar:{left:.299,right:.697,y:.293,width:.047},
  chest:{x:.197,y:.546,width:.112},ribbon:{x:.809,top:.518,width:.290}},
 '/assets/government-uniforms/female-senior.png':{
  collar:{left:.299,right:.697,y:.293,width:.047},
  chest:{x:.197,y:.546,width:.112},ribbon:{x:.809,top:.518,width:.290}},
 '/assets/government-uniforms/female-academic.png':{
  collar:{left:.299,right:.697,y:.293,width:.047},
  chest:{x:.197,y:.546,width:.112},ribbon:{x:.809,top:.518,width:.290}},
 '/assets/government-uniforms/female-government-employee.png':{
  collar:{left:.299,right:.697,y:.293,width:.047},
  chest:{x:.197,y:.546,width:.112},ribbon:{x:.809,top:.518,width:.290}},
 '/assets/government-uniforms/male-government-employee.png':{
  collar:{left:.436,right:.552,y:.290,width:.048},
  chest:{x:.240,y:.535,width:.112},ribbon:{x:.737,top:.518,width:.290}},
 '/assets/government-uniforms/interior-01.png':{
  collar:{left:.436,right:.552,y:.290,width:.048},
  chest:{x:.240,y:.535,width:.112},ribbon:{x:.737,top:.518,width:.290}},
 '/assets/government-uniforms/interior-02.png':{
  collar:{left:.436,right:.552,y:.290,width:.048},
  chest:{x:.240,y:.535,width:.112},ribbon:{x:.737,top:.518,width:.290}},
 '/assets/government-uniforms/interior-03.png':{
  collar:{left:.436,right:.552,y:.290,width:.048},
  chest:{x:.240,y:.535,width:.112},ribbon:{x:.737,top:.518,width:.290}}
});
export function governmentPngTemplatePlacement(suit,gender='female'){
 const path=String(suit?.templatePath||'').split('?')[0];
 const anchors=GOVERNMENT_TEMPLATE_ANCHORS[path];
 if(!anchors||!suit?.visible||suit?.warpSource||suit?.suitPreviewOnly)return null;
 const frame=suit.collarFrame||suit.sourceFrame;
 if(!frame||![frame.x,frame.y,frame.w,frame.h].every(Number.isFinite)||frame.w<=0||frame.h<=0)return null;
 const preset=Object.fromEntries(Object.entries(anchors).map(([kind,placement])=>[kind,{...placement}]));
 // Preserve the artwork proportions and prevent outer-edge overrun.
 preset.ribbon.x=clamp(preset.ribbon.x,.52+preset.ribbon.width/2,.99-preset.ribbon.width/2);
 preset.chest.x=clamp(preset.chest.x,.01+preset.chest.width/2,.48-preset.chest.width/2);
 return {frame:{...frame},preset,confidence:'png-template-anchor',
  calibratedTemplate:path,needsReview:true,
  collarType:easyGovernmentCollarType(path,gender),templatePath:path};
}

// Correct the opposite-sized accessories in finished Thai government results.
// The source PNGs retain their own artwork; this affects ONLY separately
// selected insignia overlays, never bakes/stretchs the underlying uniform.
export function balanceEasyGovernmentBadgeSizes(fit){
 if(!fit?.frame||!fit?.preset)return fit;
 // Registered garment positions already use independently sized native PNG art.
 if(fit.calibratedTemplate)return fit;
 const p=fit.preset;
 const collar=p.collar.fixedCenters?p.collar:{...p.collar,width:clamp(p.collar.width*.67,.031,.050)};
 const chest={...p.chest,width:clamp(p.chest.width*1.45,.092,.116)};
 const ribbon={...p.ribbon,width:clamp(p.ribbon.width*1.47,.285,.335)};
 // Keep each FULL badge footprint on its own half of the chest. Width
 // remains uniform; no nonuniform scaling of the official source PNG.
 chest.x=clamp(chest.x,.07+chest.width/2,.46-chest.width/2);
 ribbon.x=clamp(ribbon.x,.53+ribbon.width/2,.985-ribbon.width/2);
 return {...fit,preset:{...p,collar,chest,ribbon},needsReview:true};
}


// Reference portrait is used only for dimensionless landmark ratios.
// In its 1056px-wide reference, the shoulder span is about 930px.
// Each new finished photograph supplies its OWN visible shoulder geometry.
export const GOVERNMENT_REFERENCE_GEOMETRY=Object.freeze({
 collar:{left:.2954,right:.6948,down:.0953,width:.0589},
 chest:{x:.2005,down:.3179,width:.07365},
 ribbon:{x:.7881,down:.2868,width:.2242}
});
const whiteShoulderFabric=(r,g,b)=>r>166&&g>166&&b>166&&Math.max(r,g,b)-Math.min(r,g,b)<55;
const khakiShoulderFabric=(r,g,b)=>r>=119&&r-g>=7&&r-g<=34&&g-b>=4&&g-b<=25;

export function measureGovernmentShoulderGeometry(image,fabric=whiteShoulderFabric){
 const {width:w,height:h,data}=image||{};
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<160||h<200||
    !data||data.length<w*h*4)return null;
 const pale=(x,y)=>{
  x=Math.round(x);y=Math.round(y);
  if(x<0||x>=w||y<0||y>=h)return false;
  const k=(y*w+x)*4,r=data[k],g=data[k+1],b=data[k+2];
  return data[k+3]>190&&fabric(r,g,b);
 };
 // White fabric cannot be separated from a flat white background by colour.
 // Transparent template exteriors do not pass this check; opaque white-wall
 // portraits use the existing editable template/photo fallback instead.
 let upperWhite=0,upperTotal=0;
 for(let y=Math.round(h*.16);y<h*.36;y+=Math.max(6,Math.floor(h/30))){
  for(const x of [w*.03,w*.10,w*.90,w*.97]){
   upperTotal++;if(pale(x,y))upperWhite++;
  }
 }
 if(upperWhite>upperTotal*.25)return null;
 // First collect the visible torso extents. A narrow collar is often the
 // first stable white region, but is NOT the shoulder span: using it makes
 // every accessory half-sized and pulls the pins onto the tie/neck.
 const rows=[];
 const step=Math.max(2,Math.floor(h/320));
 for(let y=Math.round(h*.38);y<Math.round(h*.78);y+=step){
  const bands=[];
  let start=-1;
  for(let x=Math.round(w*.03);x<=Math.round(w*.97);x+=2){
   const yes=[-3,0,3].filter(d=>pale(x,y+d)).length>=2;
   if(yes&&start<0)start=x;
   if((!yes||x>=w*.97)&&start>=0){
    if(x-start>w*.035)bands.push([start,x]);
    start=-1;
   }
  }
  if(!bands.length)continue;
  const left=Math.min(...bands.map(a=>a[0]));
  const right=Math.max(...bands.map(a=>a[1]));
  const span=right-left;
  const mid=(left+right)/2;
  if(span<w*.30||span>w*.95||Math.abs(mid-w/2)>w*.12)continue;
  const coverage=bands.reduce((sum,[a,b])=>sum+b-a,0);
  if(coverage<span*.32)continue;
  rows.push({y,left,right,span});
 }
 if(rows.length<5)return null;
 const widths=rows.map(r=>r.span).sort((a,b)=>a-b);
 const broad=widths[Math.floor((widths.length-1)*.90)];
 const base=rows.find((r,i)=>r.span>=broad*.90&&i+2<rows.length&&
  rows.slice(i,i+3).every(q=>q.y-r.y<=step*3&&q.span>=broad*.88&&q.span<=r.span*1.15));
 if(!base)return null;
 // Use the beginning of the broad torso band rather than the bottom where
 // sleeves swell to the frame edges. This also works for a narrower crop.
 const near=rows.filter(r=>r.y>=base.y&&r.y<=base.y+h*.035&&r.span>=broad*.88);
 if(!near.length)return null;
 const ordered=near.map(r=>r.span).sort((a,b)=>a-b);
 const span=ordered[Math.floor(ordered.length/2)];
 const center=near.map(r=>(r.left+r.right)/2).sort((a,b)=>a-b);
 const cx=center[Math.floor(center.length/2)];
 const left=cx-span/2,right=cx+span/2;
 if(left<0||right>w)return null;
 // Gold epaulettes obscure the outer white shoulder edge. Locate the
 // shoulder origin independently on the two inner fabric panels, then use
 // the full measured shoulder span for all reference distances and sizes.
 const panelTop=fraction=>{
  const samples=[];
  for(const offset of [-.01,0,.01]){
   const px=left+span*(fraction+offset);
   for(let y=Math.max(Math.round(h*.35),base.y-Math.round(h*.14));y<=base.y;y+=step){
    let hits=0;
    for(const dx of [-4,0,4])for(const dy of [0,3,6])if(pale(px+dx,y+dy))hits++;
    if(hits>=6){samples.push(y);break}
   }
  }
  if(samples.length<2)return null;
  samples.sort((a,b)=>a-b);return samples[Math.floor(samples.length/2)];
 };
 const topLeft=panelTop(.30),topRight=panelTop(.70);
 if(topLeft===null||topRight===null||Math.abs(topLeft-topRight)>h*.10)return null;
 const top=(topLeft+topRight)/2;
 const widthSpread=(Math.max(...near.map(r=>r.span))-Math.min(...near.map(r=>r.span)))/span;
 return {left,right,top,width:span,confidence:'shoulder-pixels',
  stable:widthSpread<=.13&&Math.abs(topLeft-topRight)<=span*.035};
}
function khakiCollarPhotoPlacement(image,frame,shoulder,templatePath){
 if(!shoulder?.stable)return null;
 // Register the reference pin centers and visible widths to the shoulder
 // landmarks, measured across the khaki templates at two portrait scales.
 // The current senior garment has a lower detected shoulder origin, so its
 // lapel pins sit closer to that origin than on the other khaki templates.
 const senior=String(templatePath).split('?')[0]==='/assets/government-uniforms/female-khaki-senior.png';
 const collarDown=senior ? .116 : .135;
 const left=shoulder.left+shoulder.width*.295,right=shoulder.left+shoulder.width*.715;
 const y=shoulder.top+shoulder.width*collarDown,width=shoulder.width*.052*KHAKI_COLLAR_SIZE_SCALE;
 const onFabric=(cx)=>{
  let hits=0;
  for(const dx of [-.4,0,.4])for(const dy of [-.6,0,.6]){
   const x=Math.round(cx+width*dx),py=Math.round(y+width*dy);
   if(x<0||x>=image.width||py<0||py>=image.height)continue;
   const k=(py*image.width+x)*4,d=image.data;
   if(d[k+3]>190&&khakiShoulderFabric(d[k],d[k+1],d[k+2]))hits++;
  }
  return hits>=6;
 };
 if(!onFabric(left)||!onFabric(right))return null;
 return {left:(left-frame.x)/frame.w,right:(right-frame.x)/frame.w,
  y:(y-frame.y)/frame.h,width:width/frame.w,fixedCenters:true};
}
function khakiNameplateCenterY(image,frame,collar,chest,ribbon){
 if(!image)return ribbon.centerY;
 const gap=(collar.right-collar.left)*frame.w;
 const cx=frame.x+chest.x*frame.w,cy=frame.y+ribbon.centerY*frame.h;
 const left=Math.max(0,Math.ceil(cx-gap*.15)),right=Math.min(image.width-1,Math.floor(cx+gap*.15));
 const start=Math.max(0,Math.ceil(cy-gap*.18)),end=Math.min(image.height-1,Math.floor(cy+gap*.18));
 if(right-left<6)return ribbon.centerY;
 const rows=[];
 for(let y=start;y<=end;y++){
  let dark=0;
  for(let x=left;x<=right;x++){
   const k=(y*image.width+x)*4,d=image.data;
   if(d[k+3]>190&&Math.max(d[k],d[k+1],d[k+2])<80)dark++;
  }
  if(dark>=(right-left+1)*.84)rows.push(y);
 }
 const top=rows[0],bottom=rows.at(-1),height=bottom-top+1;
 if(rows.length<gap*.07||height>gap*.19||rows.length<height*.88)return ribbon.centerY;
 return ((top+bottom)/2-frame.y)/frame.h;
}
export function fitKhakiPhotoInsignia(image,fit,portraitWidth,templatePath){
 const {frame,preset}=fit;
 const shoulder=measureGovernmentShoulderGeometry(image,khakiShoulderFabric);
 const collar=khakiCollarPhotoPlacement(image,frame,shoulder,templatePath)||(preset.collar.fixedCenters
  ?preset.collar:{...preset.collar,width:preset.collar.width*KHAKI_COLLAR_SIZE_SCALE});
 const chest=khakiChestCenter(collar,frame),ribbon=khakiRibbonCenter(collar,frame);
 const centerY=khakiNameplateCenterY(image,frame,collar,chest,ribbon);
 // Scale the accessory art against the established white-uniform widths.
 // A white-pixel fit can still anchor placement, but can miss the khaki shoulders.
 const reference=shoulder?.stable?GOVERNMENT_REFERENCE_GEOMETRY:EASY_FEMALE_REFERENCE_INSIGNIA;
 const width=(shoulder?.stable?shoulder.width:portraitWidth)/frame.w;
 return {...fit,preset:{collar,
  chest:{...preset.chest,...chest,width:reference.chest.width*width*KHAKI_CHEST_SIZE_SCALE},
  ribbon:{...ribbon,centerY,width:reference.ribbon.width*width}}};
}
export function governmentReferenceLandmarkFit(image,gender='female',templatePath=''){
 const g=measureGovernmentShoulderGeometry(image);
 if(!g)return null;
 const h=image.height,w=image.width;
 const type=easyGovernmentCollarType(templatePath,gender);
 // A standing collar sits around the centre placket, not on the outer
 // female lapels. Reference offsets are measured from the same shoulder
 // origin and remain dimensionless across every resulting photo size.
 const male=gender==='male';
 const ref=type==='stand'?{
  collar:{left:.4425,right:.5575,down:.028,width:male?.078:.0664},
  chest:{x:.265,down:.245,width:.074},
  ribbon:{x:.737,down:.230,width:.230}
 }:type==='shirt'?{
  collar:{left:.370,right:.630,down:.055,width:.052},
  chest:{x:male?.265:.198,down:male?.245:.315,width:.074},
  ribbon:{x:male?.737:.806,down:male?.230:.288,width:.230}
 }:male?{
  collar:{left:.325,right:.675,down:.084,width:.055},
  chest:{x:.265,down:.245,width:.074},
  ribbon:{x:.737,down:.230,width:.230}
 }:GOVERNMENT_REFERENCE_GEOMETRY;
 const frame={x:g.left,y:g.top,w:g.width,h:h-g.top};
 const posX=value=>(g.width*value)/frame.w;
 const posY=value=>(g.width*value)/frame.h;
 let collar={
  left:posX(ref.collar.left),right:posX(ref.collar.right),
  y:posY(ref.collar.down),width:ref.collar.width
 };
 const lapelClearance=!male&&type==='lapel'?clearLapelPins(image,frame,collar):null;
 if(lapelClearance)collar=lapelClearance.collar;
 const standing=male&&type==='stand'?measureMaleStandingCollar(image,g):null;
 if(standing){
  collar.left=(standing.left.x-frame.x)/frame.w;
  collar.right=(standing.right.x-frame.x)/frame.w;
  collar.y=(standing.y-frame.y)/frame.h;
  collar.bandTop=(Math.max(standing.top.left,standing.top.right)-frame.y)/frame.h;
  collar.bandBottom=(standing.bottom-frame.y)/frame.h;
  collar.bandFill=.85;
  collar.width*=1.02;
  // Use the common safe collar band so both pins have identical height and level.
  if(standing.seams){
   const top=Math.max(standing.seams.left.top,standing.seams.right.top),bottom=Math.min(standing.seams.left.bottom,standing.seams.right.bottom);
   if(bottom>top){collar.bandTop=(top-frame.y)/frame.h;collar.bandBottom=(bottom-frame.y)/frame.h;}
  }
  const center=((standing.collarCenterX??standing.button.x)-frame.x)/frame.w;
  const gap=(collar.right-collar.left)/2;
  collar.left=center-gap;collar.right=center+gap;
  collar.y=(collar.bandTop+collar.bandBottom)/2;
 }
 const chest={x:posX(ref.chest.x),y:posY(ref.chest.down),width:ref.chest.width*(male?1.09:1)};
 const ribbon={x:posX(ref.ribbon.x),top:posY(ref.ribbon.down),width:ref.ribbon.width};
 const breast=standing?measureMaleChestLine(image,standing,g):null;
 if(breast){
  chest.y=(breast.y-frame.y)/frame.h;
  chest.height=.100;
  ribbon.centerY=chest.y;
  // The top remains available to inspection/support and legacy callers.
  ribbon.top=chest.y-(g.width*ribbon.width*.28/2)/frame.h;
 }


 const pockets=breast?measureMalePockets(image,standing,breast,g):null;
 if(pockets){
  const pocketWidth=(pockets.left.width+pockets.right.width)/2;
  chest.x=(pockets.left.x-frame.x)/frame.w;
  chest.height=pockets.left.width*.38/frame.w;
  ribbon.x=(pockets.right.x-frame.x)/frame.w;
  ribbon.width=pockets.right.width*.84/frame.w;
  const badgeHeight=Math.max(frame.w*chest.height,frame.w*ribbon.width*.28);
  const level=Math.min(pockets.left.top,pockets.right.top)-pocketWidth*.10-badgeHeight/2;
  chest.y=(level-frame.y)/frame.h;ribbon.centerY=chest.y;
  ribbon.top=chest.y-frame.w*ribbon.width*.28/2/frame.h;
 }

 // Use shoulder width, not total photo width, for ALL accessory sizes.
 // The same reference ratios work for close-up and wide-cropped portraits.
 const bounds=(x,size,left,right)=>clamp(x,left+size/2,right-size/2);
 chest.x=bounds(chest.x,chest.width,.035,.47);
 ribbon.x=bounds(ribbon.x,ribbon.width,.535,.985);
 if([collar.y,chest.y,ribbon.top].some(v=>v<0||v>.92))return null;
 const pixel=(x,y)=>({x:frame.x+frame.w*x,y:frame.y+frame.h*y});
 const points=[pixel(collar.left,collar.y),pixel(collar.right,collar.y),
  pixel(chest.x,chest.y),pixel(ribbon.x,ribbon.top)];
 // If the predicted locations miss the garment, do not pretend accuracy.
 const valid=points.every(p=>p.x>0&&p.x<w&&p.y>0&&p.y<h);
 if(!valid)return null;
 // A registered uniform plus measured landmarks can be ready immediately
 // only when the complete badge footprints are supported by light fabric.
 // Gold badges already baked into an example, ambiguous folds and cropped
 // positions remain editable/reviewable instead of claiming confidence.
 const fabricSupport=(point,widthRatio,heightRatio,topAligned=false)=>{
  const bw=g.width*widthRatio,bh=bw*heightRatio;
  const cy=point.y+(topAligned?bh/2:0);
  let hits=0,total=0;
  for(const dx of [-.45,-.22,0,.22,.45])for(const dy of [-.45,-.22,0,.22,.45]){
   const x=Math.round(point.x+dx*bw),y=Math.round(cy+dy*bh);total++;
   if(x<0||x>=w||y<0||y>=h)continue;
   const k=(y*w+x)*4,r=image.data[k],gg=image.data[k+1],b=image.data[k+2];
   if(image.data[k+3]>190&&r>166&&gg>166&&b>166&&Math.max(r,gg,b)-Math.min(r,gg,b)<55)hits++;
  }
  return hits/total;
 };
 const support=[fabricSupport(points[0],collar.width,1.25),
  fabricSupport(points[1],collar.width,1.25),
  fabricSupport(points[2],chest.width,1.15),
  fabricSupport(points[3],ribbon.width,.36,true)];
 const known=Boolean(GOVERNMENT_TEMPLATE_ANCHORS[String(templatePath).split('?')[0]]);
 const needsReview=lapelClearance?.clear===false||!known||!g.stable||support.some(value=>value<.84)||(male&&type==='stand'&&(!standing?.seams||!pockets));
 return {frame,preset:{collar,chest,ribbon},confidence:'reference-shoulder-landmarks',
  needsReview,collarType:type,
  measuredShoulder:g,...(pockets?{measuredPockets:pockets}:{}),...(breast?{measuredChestLine:breast}:{}),...(standing?{measuredStandingCollar:standing}:{}),referenceGeometryVersion:'reference-shoulder-v1'};
}

// Easy finished-photo picker: the supplied white female jacket and reference
// share this exact native garment. Register visible artwork bounds in that
// garment's coordinates, rather than estimating a new size from fabric rows.
export const EASY_FEMALE_REFERENCE_INSIGNIA=Object.freeze({
 collar:Object.freeze({left:.316,right:.680,y:.285,width:.054}),
 chest:Object.freeze({x:.230,y:.525,width:.067}),
 ribbon:Object.freeze({x:.764,top:.491,width:.204})
});
export function easyGovernmentNativeReferenceFit(suit,gender='female',W=900,H=1200){
 const path=String(suit?.templatePath||'').split('?')[0];
 const khaki=isKhakiUniform(path),police=isPoliceKhaki(path);
 const femaleReference=gender==='female'&&(khaki||/^\/assets\/government-uniforms\/female-(operational|senior|academic|government-employee)\.png$/.test(path));
 if((!police&&!femaleReference)||
  !suit?.visible||suit.warpSource||(!khaki&&suit.suitPreviewOnly)||suit.rotation||suit.neckWidth||suit.neckHeight||
  (suit.squeezeX??1)!==1||(suit.squeezeY??1)!==1)return null;
 const source=suit.collarFrame||suit.sourceFrame,scale=suit.scale??1;
 if(!source||![source.x,source.y,source.w,source.h,scale,suit.x??0,suit.y??0].every(Number.isFinite)||source.w<=0||source.h<=0||scale<=0)return null;
 const frame={x:W/2+(suit.x||0)+(source.x-W/2)*scale,y:H/2+(suit.y||0)+(source.y-H/2)*scale,w:source.w*scale,h:source.h*scale};
 if(police)return {frame,preset:POLICE_KHAKI_ANCHORS,needsReview:false,confidence:'native-reference-registered',calibratedTemplate:path,collarType:'shirt'};
 const preset=Object.fromEntries(Object.entries(EASY_FEMALE_REFERENCE_INSIGNIA).map(([k,v])=>[k,{...v}]));
 if(khaki){
  preset.collar={...KHAKI_COLLAR_PLACEMENT};
  preset.chest={...khakiChestCenter(preset.collar,frame),width:preset.chest.width*KHAKI_CHEST_SIZE_SCALE};
  preset.ribbon={...khakiRibbonCenter(preset.collar,frame),width:preset.ribbon.width};
 }
 return {frame,preset,needsReview:false,confidence:'native-reference-registered',referenceGeometryVersion:'native-female-reference-v2',calibratedTemplate:path,collarType:khaki?'shirt':'lapel'};
}
