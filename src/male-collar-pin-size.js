// Scale the native pair once, after anatomy/template fitting and before rendering.
// Keep horizontal centres, chest pins, ribbons and female insignia unchanged.
export const MALE_COLLAR_PIN_SCALE=.839325;
export const MALE_COLLAR_PIN_Y_SCALE=.9215;
// Apply after seam fitting, relative to the garment frame, not canvas origin.
export function collarRenderCenterY(cy,frameY,preset){
 const scale=preset.renderYScale;
 return Number.isFinite(scale)?frameY+(cy-frameY)*scale:cy;
}
export function collarPinSizePreset(kind,preset,gender){
 if(kind!=='collar'||gender!=='male'||!preset?.collar)return preset;
 return {...preset,collar:{...preset.collar,renderScale:MALE_COLLAR_PIN_SCALE,renderYScale:MALE_COLLAR_PIN_Y_SCALE}};
}
