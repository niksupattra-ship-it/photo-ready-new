// Scale the native pair once, after anatomy/template fitting and before rendering.
// Centres, chest pins, ribbons and female insignia retain their current values.
export const MALE_COLLAR_PIN_SCALE=.839325;
export function collarPinSizePreset(kind,preset,gender){
 if(kind!=='collar'||gender!=='male'||!preset?.collar)return preset;
 return {...preset,collar:{...preset.collar,renderScale:MALE_COLLAR_PIN_SCALE}};
}
