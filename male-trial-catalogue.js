import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Forehead and both temple anchors in pixels of the original 464 × 548 PNGs.
// Pin the calibration to the exact reference so a replacement cannot reuse it.
const references={
 28:{sha256:'9f35df1405c9464789c91a476ccf70368f2e657ed1790844e37acc5789ea9add',points:[[223,275],[82,409],[357,411]]},
 29:{sha256:'7e66a6ee0baad53cd929ed418196ce429179a26d3a28494594f807dd1349c4fc',points:[[228,255],[93,394],[364,392]],brow:[254,298,305,337]},
 30:{sha256:'e565d10b04b8d8a80b9207373f64def9017a16d9475b201546561aaf5a6fbd7c',points:[[234,273],[85,417],[376,418]]},
 31:{sha256:'8eba1b0c1589fd0593ba7a2a2e9540f9abeb7008639d0ea69ab8674cc371559a',points:[[239,255],[83,398],[385,400]],brow:[149,306,212,335]},
 32:{sha256:'d90f97df9ab4f0227694ebd72dca4e8cebf4c4c123b115950d9d974b7537c5f8',points:[[236,277],[94,419],[373,420]]},
 33:{sha256:'c3e481ac0415d58eda2ee9bf55e1e68b9b5c5bed3674a74caf8e4b23264b1213',points:[[232,272],[88,408],[369,410]]},
 34:{sha256:'df141685df1fa5d53a43f143d8e0b8e2713dcecfadd851a1bee17726e0e81154',points:[[227,297],[85,440],[361,441]]},
 37:{sha256:'04973a031219d7cdd4778548fb850bbc44ad1c9a3948e760ec74dc4a0c17720f',points:[[232,254],[80,382],[380,383]]}
};
export const MALE_TRIAL_HAIR_IDS=Object.keys(references).map(Number);
const root=new URL('./public/',import.meta.url);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const entries=MALE_TRIAL_HAIR_IDS.map(id=>{
 const {sha256,points,brow}=references[id];
 const reference=`/assets/seedream-hairstyles/references/${id}.png`;
 const calibration=Object.fromEntries(['forehead','left','right'].map((name,i)=>[name,{x:points[i][0],y:points[i][1]}]));
 return {item:{id:'seedream-'+id,name:'ทรงผม '+id,gender:'male',group:'hair',groupName:'ทรงผม',preview:`/assets/seedream-hairstyles/previews/${id}.webp`,reference,sha256},calibration,brow};
});
let verified;
export async function maleTrialCatalogue(){
 verified??=Promise.all(entries.map(async ({item})=>{
  const bytes=await readFile(new URL('.'+item.reference,root));
  if(digest(bytes)!==item.sha256)throw Error('Male trial hairstyle checksum mismatch: '+item.id);
 })).catch(error=>{verified=null;throw error});
 const [shared]=await Promise.all([readFile(new URL('seedream-pro-lab-catalogue.json',root),'utf8'),verified]);
 return {outfits:JSON.parse(shared).outfits,hairs:entries.map(entry=>entry.item)};
}
export const maleTrialHairForId=id=>entries.find(entry=>entry.item.id===id)||null;
export function maleTrialHairReference(bytes){
 const sha256=digest(bytes);
 return entries.find(entry=>entry.item.sha256===sha256)||null;
}
