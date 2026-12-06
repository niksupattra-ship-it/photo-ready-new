// Canvas for the full source at the portrait's 3:4 aspect ratio.
export function portraitCanvasSize(width,height){
 if(![width,height].every(n=>Number.isInteger(n)&&n>0))throw Error('Invalid portrait dimensions');
 const units=Math.ceil(Math.max(width/3,height/4));
 return {width:units*3,height:units*4};
}

// Placement metadata only: one uniform transform of the entire native image.
// Keep the full source; the viewport hides overflow like the Studio canvas.
export function planGuideEditLabFrame(pixels,width,height,{W=width,H=height,headroom=.07}={}){
 if(![width,height,W,H].every(n=>Number.isInteger(n)&&n>0)||!Number.isFinite(headroom)||headroom<0||headroom>.3||pixels?.length!==width*height*4)return null;
 const rows=[],support=Math.max(3,Math.ceil(width*.003));let crown=-1,bottom=-1,run=0;
 for(let y=0;y<height;y++){
  let left=width,right=0,solidLeft=width,solidRight=0,count=0,central=0;
  for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>=160){left=Math.min(left,x);right=x+1;count++;if(x>=width*.25&&x<width*.75)central++;if(pixels[(y*width+x)*4+3]>=250){solidLeft=Math.min(solidLeft,x);solidRight=x+1;}}
  if(solidRight-solidLeft>=width*.12){left=solidLeft;right=solidRight;}
  rows.push({left,right,count,central});run=count>=support?run+1:0;
  if(crown<0&&run>=3)crown=y-2;
  if(central>=width*.12)bottom=y+1;
 }
 if(crown<0||bottom<height*.5||bottom-crown<height*.3)return null;
 const lower=rows.slice(Math.max(crown,Math.floor(bottom-height*.10)),bottom).filter(r=>r.central>=width*.12&&r.right-r.left>=width*.25);
 if(!lower.length)return null;
 const centres=lower.map(r=>(r.left+r.right)/2).sort((a,b)=>a-b),centre=centres[Math.floor(centres.length/2)];
 const topSpace=H*headroom,baseScale=W/width;
 if(Math.abs(width/height-W/H)<1e-10&&Math.abs(crown*baseScale-topSpace)<=.5&&bottom===height&&Math.abs(centre-width/2)<=.5&&rows.slice(-3).every(r=>r.left===0&&r.right===width))return {scale:baseScale,x:0,y:0,crown,bottom,cutY:bottom,fullWidth:true};
 // Two output pixels of lower overscan avoid a translucent interpolation seam.
 const usable=H-topSpace+2;
 // Find the least zoom that covers both sides at the actual visible bottom.
 // Search finite rows instead of repeatedly guessing a scale. Extra torso may
 // fall below the frame; the face/neck/garment ratios never change.
 const minimum=Math.ceil(crown+(bottom-crown)*.5);
 for(let y=bottom-1;y>=Math.max(minimum,2);y--){
  const band=rows.slice(y-2,y+1);if(band.some(r=>r.central<width*.12))continue;
  const leftEdge=Math.max(...band.map(r=>r.left)),rightEdge=Math.min(...band.map(r=>r.right));
  const left=leftEdge+(leftEdge>0?1:0),right=rightEdge-(rightEdge<width?1:0);
  const scale=usable/(y+1-crown),halfSpan=Math.min(centre-left,right-centre);
  if(halfSpan>0&&halfSpan*2*scale>=W)return {scale,x:W/2-centre*scale,y:topSpace-crown*scale,crown,bottom,cutY:y+1,fullWidth:true};
 }
 // A very narrow/incomplete cutout keeps the whole head and a safe bottom fit.
 const scale=usable/(bottom-crown);
 return {scale,x:W/2-centre*scale,y:topSpace-crown*scale,crown,bottom,cutY:bottom,fullWidth:false};
}
