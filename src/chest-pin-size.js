// Scale only the Bangkok Metropolitan Administration chest badge, after fitting.
export function chestPinRenderScale(kind,option){
 return kind==='chest'&&option?.src==='/assets/government-insignia/chest-bma.png' ? .85:1;
}

// Female chest badges only: scale fitted dimensions, keeping center and aspect.
export function femaleChestPinSizePreset(kind,preset,gender){
 if(kind!=='chest'||gender!=='female'||!preset?.chest)return preset;
 const chest={...preset.chest};
 for(const key of ['width','height'])if(Number.isFinite(chest[key]))chest[key]*=.95;
 return {...preset,chest};
}
