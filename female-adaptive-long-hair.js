import sharp from 'sharp';
import {FEMALE_ADAPTIVE_HAIR_FIT} from './female-guide-settings.js';
import {measureLabHair,labHeadAnchors,labHairRegistration,placeNativeCatalogueHairAtFit} from './female-lab-fixed-guide.js';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';
import {fitFemaleTrialNativeHair} from './female-trial-native-hair.js';

// Uniform similarity transform only; no pixel edits, alpha thresholding or warp.
export function searchUniformHairFit({head,source,target,polygon,alpha,width,height,initial,fringe=false,crownY=source.forehead.y}){
 const span=head.right.x-head.left.x,fh=target.height;
 if(!Number.isFinite(span)||span<=0||!Number.isFinite(fh)||fh<=0||!Number.isFinite(initial.q)||initial.q<=0)return {...initial,score:0,baselineScore:0};
 const samples=[];
 for(const level of [.30,.40,.50,.60,.70,.80,.88]){
  const y=target.top+fh*level,xs=[];
  for(let i=0;i<polygon.length;i++){
   const a=polygon[i],b=polygon[(i+1)%polygon.length];
   if((a.y<=y&&b.y>y)||(b.y<=y&&a.y>y))xs.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
  }
  if(xs.length<2)continue;
  const l=Math.min(...xs),r=Math.max(...xs),w=r-l;
  // Preserve the source fringe; do not try to erase it by shifting the whole PNG.
  if(!(fringe&&level<=.40)){
   for(const x of [.15,.30,.50,.70,.85])samples.push({x:l+w*x,y,w:8,desired:0});
   for(const x of [.025,.975])samples.push({x:l+w*x,y,w:2,desired:0});
  }
  for(const x of [-.045,1.045])samples.push({x:l+w*x,y,w:level>.70?.55:1.3,desired:1});
 }
 const sample=(x,y,q,tx,ty)=>{
  const u=Math.round((x-tx)/q),v=Math.round((y-ty)/q);
  return u>=0&&u<width&&v>=0&&v<height?alpha[(v*width+u)*4+3]/255:0;
 };
 const baselineCrown=initial.ty+initial.q*crownY;
 const baselineCenter=initial.tx+initial.q*(source.left.x+source.right.x)/2;
 const score=({q,tx,ty})=>{
  let cost=0;
  for(const s of samples){const a=sample(s.x,s.y,q,tx,ty);cost+=s.w*(s.desired?1-a:a);}
  // White forehead gaps are reconstructed as skin later, not closed by moving hair.
  const crown=ty+q*crownY,center=tx+q*(source.left.x+source.right.x)/2;
  cost+=12*Math.abs(Math.log(q/initial.q))+5*Math.abs(center-baselineCenter)/span+30*Math.abs(crown-baselineCrown)/fh;
  return cost;
 };
 let best={...initial},bestScore=score(best);
 const baselineScore=bestScore;
 // Per-source alpha and face contour determine the fit. Keep the original
 // crown anchor nearly fixed; use a single uniform scale, not an affine warp.
 for(let k=-3;k<=3;k++){
  const q=initial.q*(1+k*.02);
  for(let dx=-2;dx<=2;dx++)for(let dy=-3;dy<=1;dy++){
   const tx=baselineCenter-q*(source.left.x+source.right.x)/2+dx*span*.01;
   const ty=baselineCrown-q*crownY+dy*fh*.005;
   const candidate={q,tx,ty};
   const c=score(candidate);
   if(c<bestScore){best=candidate;bestScore=c;}
  }
 }
 // Avoid changing styles whose original placement is already satisfactory.
 if(baselineScore-bestScore<Math.max(.75,baselineScore*.08)){best={...initial};bestScore=baselineScore;}
 return {...best,score:bestScore,baselineScore};
}

export function makeAdaptiveLongHairFitter({fringe=false,onFit=()=>{}}={}){
 return async function(hair,target,evidence,renderScale=1,hairScale=1,hairLift=.082){
  const meta=await sharp(hair,{limitInputPixels:33554432}).metadata();
  if(meta.format!=='png'||!meta.hasAlpha)throw Error('กรุณาใช้ PNG ทรงผมที่มีพื้นหลังโปร่งใส');
  const m=await measureLabHair(hair);
  if(!m||!evidence)return fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);
  const source=m.calibration||{forehead:{x:m.center,y:m.forehead},left:{x:m.anchor.left,y:m.anchor.y},right:{x:m.anchor.right,y:m.anchor.y}};
  const head=labHeadAnchors(target,evidence),initial=labHairRegistration(head,source,target,hairScale,hairLift);
  if(!initial)return fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);
  const g=femaleFaceCropGeometry(evidence);
  const polygon=g.polygon.map(p=>({x:target.left+((p.x-g.minX)*g.q+3)*target.width/g.width,y:target.top+((p.y-g.minY)*g.q+3)*target.height/g.height}));
  const fit=searchUniformHairFit({head,source,target,polygon,alpha:m.data,width:m.info.width,height:m.info.height,initial,fringe,crownY:m.bounds.top});
  const layer=await placeNativeCatalogueHairAtFit(hair,fit,renderScale);
  if(!layer){onFit({method:'fallback'});const original=await fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);return {...original,clearJaw:true};}
  onFit({method:FEMALE_ADAPTIVE_HAIR_FIT,scale:fit.q,baselineScore:fit.baselineScore,score:fit.score});
  return {...layer,clearJaw:true};
 };
}
