// Scale only the Bangkok Metropolitan Administration chest badge, after fitting.
export function chestPinRenderScale(kind,option){
 return kind==='chest'&&option?.src==='/assets/government-insignia/chest-bma.png' ? .85:1;
}

export const MALE_CHEST_RIBBON_SCALE=.93;

// Scale fitted dimensions while retaining the uniform's placement anchors.
export function chestRibbonSizePreset(kind,preset,gender){
 if((kind!=='chest'&&kind!=='ribbon')||!preset?.[kind])return preset;
 const scale=gender==='male'?MALE_CHEST_RIBBON_SCALE:gender==='female'&&kind==='chest'?.95:1;
 if(scale===1)return preset;
 const badge={...preset[kind]};
 for(const key of ['width','height','otherWidth'])if(Number.isFinite(badge[key]))badge[key]*=scale;
 return {...preset,[kind]:badge};
}
