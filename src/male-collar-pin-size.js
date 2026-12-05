// Scale the native pair once, after anatomy/template fitting and before rendering.
// Keep male horizontal centres, chest pins and ribbons unchanged.
export const MALE_COLLAR_PIN_SCALE=.839325;
export const MALE_COLLAR_PIN_Y_SCALE=.9215;
// Apply after seam fitting, relative to the garment frame, not canvas origin.
export function collarRenderCenterY(cy,frameY,preset){
 const scale=preset.renderYScale;
 return Number.isFinite(scale)?frameY+(cy-frameY)*scale:cy;
}
export function collarPinSizePreset(kind,preset,gender){
 if(kind!=='collar'||!preset?.collar||preset.collar.fixedCenters)return preset;
 // Female image-left pin moves 5% of its remaining distance toward the neck center.
 if(gender==='female'){
  const left=preset.collar.left;
  if(!Number.isFinite(left)||left>=.5)return preset;
  return {...preset,collar:{...preset.collar,left:left+(.5-left)*.05}};
 }
 if(gender!=='male')return preset;
 return {...preset,collar:{...preset.collar,renderScale:MALE_COLLAR_PIN_SCALE,renderYScale:MALE_COLLAR_PIN_Y_SCALE}};
}
