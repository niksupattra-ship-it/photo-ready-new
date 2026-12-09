import {measureLabHair,labHeadAnchors,labHairRegistration,placeNativeCatalogueHairAtFit} from './female-lab-fixed-guide.js';
import {femaleFaceCropGeometry} from './female-preplaced-face-contract.js';
import {fitFemaleTrialNativeHair} from './female-trial-native-hair.js';

// Isolated lab experiment. No production imports point to this module.
// Uniform similarity transform only; no pixel edits, alpha thresholding or warp.
export function searchUniformHairFit({head,source,target,polygon,alpha,width,height,initial,fringe=false}){
 const span=head.right.x-head.left.x,fh=target.height,center=head.forehead.x;
 const samples=[];
 for(const level of [.30,.40,.50,.60,.70,.80,.88]){
  const y=target.top+fh*level, xs=[];
  for(let i=0;i<polygon.length;i++){
   const a=polygon[i],b=polygon[(i+1)%polygon.length];
   if((a.y<=y&&b.y>y)||(b.y<=y&&a.y>y))xs.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
  }
  if(xs.length<2)continue;
  const l=Math.min(...xs),r=Math.max(...xs),w=r-l;
  for(const x of [.15,.30,.50,.70,.85])samples.push({x:l+w*x,y,w:8,desired:0});
  for(const x of [.025,.975])samples.push({x:l+w*x,y,w:2,desired:0});
  // Hair should meet the lateral face boundary, not cover its interior.
  for(const x of [-.045,1.045])samples.push({x:l+w*x,y,w:level>.70?0.55:1.3,desired:1});
 }
 const sample=(x,y,q,tx,ty)=>{
  const u=Math.round((x-tx)/q),v=Math.round((y-ty)/q);
  return u>=0&&u<width&&v>=0&&v<height?alpha[(v*width+u)*4+3]/255:0;
 };
 const score=({q,tx,ty})=>{
  let cost=0;
  for(const s of samples){const a=sample(s.x,s.y,q,tx,ty);cost+=s.w*(s.desired?1-a:a);}
  // Avoid a large forehead gap without expanding or repainting hair.
  if(!fringe){
   for(const off of [-.18,0,.18]){
    cost+=2*(1-sample(center+off*span,head.forehead.y-fh*.025,q,tx,ty));
    cost+=5*sample(center+off*span,head.forehead.y+fh*.10,q,tx,ty);
   }
  }
  cost+=3*Math.abs(Math.log(q/initial.q));
  cost+=.5*Math.abs(tx-initial.tx)/span+.35*Math.abs(ty-initial.ty)/fh;
  return cost;
 };
 let best={...initial},bestScore=score(best);
 for(let k=-8;k<=10;k++){
  const q=initial.q*(1+k*.02);
  for(let dx=-4;dx<=4;dx++)for(let dy=-6;dy<=12;dy++){
   const tx=(head.left.x+head.right.x)/2-q*(source.left.x+source.right.x)/2+dx*span*.0125;
   const ty=head.forehead.y-q*source.forehead.y+dy*fh*.015;
   const candidate={q,tx,ty};
   const c=score(candidate);
   if(c<bestScore){best=candidate;bestScore=c;}
  }
 }
 return {...best,score:bestScore,baselineScore:score(initial)};
}

export function makeAdaptiveLongHairFitter({fringe=false,onFit=()=>{}}={}){
 return async function(hair,target,evidence,renderScale=1,hairScale=1,hairLift=.082){
  const m=await measureLabHair(hair);
  if(!m||!evidence)return fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);
  const source=m.calibration||{forehead:{x:m.center,y:m.forehead},left:{x:m.anchor.left,y:m.anchor.y},right:{x:m.anchor.right,y:m.anchor.y}};
  const head=labHeadAnchors(target,evidence),initial=labHairRegistration(head,source,target,hairScale,hairLift);
  if(!initial)return fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);
  const g=femaleFaceCropGeometry(evidence);
  const polygon=g.polygon.map(p=>({x:target.left+((p.x-g.minX)*g.q+3)*target.width/g.width,y:target.top+((p.y-g.minY)*g.q+3)*target.height/g.height}));
  const fit=searchUniformHairFit({head,source,target,polygon,alpha:m.data,width:m.info.width,height:m.info.height,initial,fringe});
  const layer=await placeNativeCatalogueHairAtFit(hair,fit,renderScale);
  if(!layer){onFit({method:'fallback'});return fitFemaleTrialNativeHair(hair,target,evidence,renderScale,hairScale,hairLift);}
  onFit({method:'adaptive-long-v1',scale:fit.q,baselineScore:fit.baselineScore,score:fit.score});
  return layer;
 };
}
