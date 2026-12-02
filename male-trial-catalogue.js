import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Current approved male styles shared by production and the BYOK lab.
// Free/premium entitlement remains in the website catalogue policies.
export const MALE_TRIAL_HAIR_IDS=[28,29,30,31,32,33,34,37];
const root=new URL('./public/',import.meta.url);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
let entriesPromise;
async function entries(){
 entriesPromise??=(async()=>{
  const manifest=JSON.parse(await readFile(new URL('assets/catalogue-hair-guides/v1/manifest.json',root),'utf8')).entries;
  return Promise.all(MALE_TRIAL_HAIR_IDS.map(async id=>{
   const entry=manifest['seedream-'+id];
   // Older raw references include donor skin/background. Use their existing
   // segmented photographic guide, with measured landmarks from that preview.
   const reference=`/assets/catalogue-hair-guides/v1/seedream-${id}.png`;
   const bytes=await readFile(new URL('.'+reference,root)),sha256=digest(bytes);
   if(sha256!==entry.guideSha256)throw Error('Male trial hairstyle checksum mismatch: '+id);
   const calibration=Object.fromEntries([['forehead',10],['left',234],['right',454]].map(([name,point])=>[name,{x:entry.face[point].x*entry.width,y:entry.face[point].y*entry.height}]));
   return {item:{id:'seedream-'+id,name:'ทรงผม '+id,gender:'male',group:'hair',groupName:'ทรงผม',preview:entry.preview,reference,sha256},calibration};
  }));
 })().catch(error=>{entriesPromise=null;throw error});
 return entriesPromise;
}
export async function maleTrialCatalogue(){
 const shared=JSON.parse(await readFile(new URL('seedream-pro-lab-catalogue.json',root),'utf8'));
 return {outfits:shared.outfits,hairs:(await entries()).map(entry=>entry.item)};
}
export async function maleTrialHairCalibration(bytes){
 const sha256=digest(bytes);
 return (await entries()).find(entry=>entry.item.sha256===sha256)?.calibration||null;
}
