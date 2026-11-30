// Scale only the Bangkok Metropolitan Administration chest badge, after fitting.
export function chestPinRenderScale(kind,option){
 return kind==='chest'&&option?.src==='/assets/government-insignia/chest-bma.png' ? .85:1;
}
