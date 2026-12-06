// Fill only the central, garment-bounded neckline opening. The garment is
// always composited above this backing; no face, hair or garment is moved.
export function necklineOpeningRows(alpha,{width,height,left=0,top=0,cx,collar,span}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||alpha.length!==width*height||![cx,collar,span,left,top].every(Number.isFinite)||span<=0)return [];
 const center=Math.round(cx-left);
 if(center<1||center>=width-1)return [];
 const first=Math.max(0,Math.floor(collar-top)),last=Math.min(height-1,Math.ceil(collar-top+span*.65));
 const limit=Math.max(2,Math.ceil(span*.32)),rows=[];
 const solid=(x,y)=>alpha[y*width+x]>=160;
 // Require a genuine lower closure, rather than filling open background
 // between two disconnected pieces of clothing or outside the shoulders.
 for(let y=first;y<=last;y++){
  if(solid(center,y)){
   if(rows.length)return rows;
   // A closed neckline must never expose a lower buttonhole or seam.
   return [];
  }
  let l=center-1,r=center+1;
  while(l>=0&&center-l<=limit&&!solid(l,y))l--;
  while(r<width&&r-center<=limit&&!solid(r,y))r++;
  if(l<0||r>=width||center-l>limit||r-center>limit){
   if(rows.length)return [];
   continue;
  }
  // Pad slightly under partially transparent cloth edges, never on top.
  rows.push({y:y+top,left:Math.max(0,l-1)+left,right:Math.min(width-1,r+1)+left});
 }
 return [];
}
