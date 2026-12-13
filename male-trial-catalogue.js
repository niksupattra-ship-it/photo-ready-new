import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ENGLISH_MALE_HAIR_CATALOG,orderMaleHairPicker} from './english-male-hair-catalog.js';

// Forehead and both temple anchors in pixels of each uploaded PNG.
// Pin the calibration to the exact reference so a replacement cannot reuse it.
const references={
 28:{sha256:'92095cab445fc013c9690bbd1512978d52ce81dd360cca31ffe58e2c716c8821',points:[[223,275],[82,409],[357,411]]},
 29:{sha256:'51f6543263989e264dbdbf2de5e447054334b403aabeeaab10096634411bfab1',points:[[228,255],[93,394],[364,392]],brow:[254,298,305,337]},
 30:{sha256:'307ce81b61a859848ccf875b7f0d5bde80fdf4cc03165c7fd4e4a1842be2726a',points:[[234,273],[85,417],[376,418]]},
 31:{sha256:'fdc57acba07d0ec6df16bdd9f7465fa7b18fd5617e37cfd1de0057d982bb48aa',points:[[239,255],[83,398],[385,400]],brow:[149,306,212,335]},
 32:{sha256:'2c33317a35662fce040e3ee6f88eb02460df5effee28425ad290d041a1d777a9',points:[[236,277],[94,419],[373,420]]},
 33:{sha256:'4f1e527393ff45cb52cceced330d9b7c2052218b7551483c698fad418ec83a6e',points:[[232,272],[88,408],[369,410]]},
 34:{sha256:'df141685df1fa5d53a43f143d8e0b8e2713dcecfadd851a1bee17726e0e81154',points:[[227,297],[85,440],[361,441]]},
 37:{sha256:'04973a031219d7cdd4778548fb850bbc44ad1c9a3948e760ec74dc4a0c17720f',points:[[232,254],[80,382],[380,383]]},
 36:{sha256:'66a6bcba5a435fc07dda8e9a9c96326b182eac0243c71649b2dbec0f34dba623',points:[[232,234],[110,340],[379,340]]},
 67:{sha256:'84cdd791c4f9de9fdf8870061f45afc88bd71b4ce3172d243d6d2844961474f5',points:[[548,317],[281,532],[824,534]]},
 68:{sha256:'d248660cf08a43c24194b6138c6f8c3751a67cc72b40efabfa74c5130f28450b',points:[[552,320],[270,540],[846,540]]},
 69:{sha256:'0e19b0a1e3ce1ccb4e4c23b02ff564d35b7e17a9d9660d98a132da3221c2d642',points:[[546,330],[252,541],[858,541]]},
 70:{sha256:'d125d373d6aa73ca8942b04f8c69c3d73e66e2863e5c555118502a8fc5c0fb0e',points:[[546,376],[267,541],[831,541]]},
 82:{sha256:'9a51768127ed90350d8937c85a776aa0b2526a3570e0b1545a75f0441847ec41',points:[[531,318],[242,526],[804,526]]},
 83:{sha256:'2a83f7a66cbdb20b232d917dbd541499a5d6354bd5038123b8212efdc6faa929',points:[[535,391],[267,541],[831,541]]},
 84:{sha256:'e4725a66bfd7cb2c5c193e965f4f270c8a9d61382d8f836e8ecd6e090ea96ae4',points:[[554,319],[270,540],[847,540]]},
 85:{sha256:'af89df4bd5d83f2ffc9c21fe398892e7f4aaaba404201096f7833b63d6b93e74',points:[[550,273],[327,452],[791,452]]},
 86:{sha256:'8cd320680c20a5124ecd0f29121ff86be70822f3f61ccb12b5d97a051124c6fe',points:[[530,295],[296,483],[765,483]]},
 87:{sha256:'f2c29fcde7df1477c6f317d8e68a5ef1e7d698a1a35edae344898f1b78b2b834',points:[[232,177],[93,290],[367,290]]},
 200:{sha256:'aa0f859f7d4243bdd5a2991537ad0c529daabbf3fb1e7488e35eac6b17357d47',points:[[232,229],[82,382],[382,383]]},
 201:{sha256:'c9d6d988ec05e3d08eb48ea8bee8318d8bf05b57b82527b9cdf661939f40f79d',points:[[232,177],[88,382],[382,382]]},
 202:{sha256:'e3fa081ee0ace83439e84992ac25f06f67b7da30cfb310d85401c5e54f1a533d',points:[[232,242],[83,379],[374,379]]},
};
export const MALE_TRIAL_HAIR_IDS=Object.keys(references).map(Number);
const root=new URL('./public/',import.meta.url);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export const maleHairReferencePath=file=>`/assets/male-hairstyles/references/${file}`;
// These source PNGs show both donor ears below the hair. Their temple
// anchors span more than the visible hair does in some cuts.
const referencesWithEars=new Set([67,68,69,70,82,83,84,85,86,87]);
const entries=ENGLISH_MALE_HAIR_CATALOG.map(hair=>{
 const id=Number(hair.id.slice(9));
 const {sha256,points,brow}=references[id];
 const reference=maleHairReferencePath(hair.file);
 const calibration=Object.fromEntries(['forehead','left','right'].map((name,i)=>[name,{x:points[i][0],y:points[i][1]}]));
 return {item:{id:'seedream-'+id,name:'ทรงผม '+id,gender:'male',group:'hair',groupName:'ทรงผม',preview:hair.src,reference,sha256},calibration,brow,hasEars:referencesWithEars.has(id)};
});
let verified;
export async function maleTrialCatalogue(){
 verified??=Promise.all(entries.map(async ({item})=>{
  const bytes=await readFile(new URL('.'+item.reference,root));
  if(digest(bytes)!==item.sha256)throw Error('Male trial hairstyle checksum mismatch: '+item.id);
 })).catch(error=>{verified=null;throw error});
 const [shared]=await Promise.all([readFile(new URL('seedream-pro-lab-catalogue.json',root),'utf8'),verified]);
 return {outfits:JSON.parse(shared).outfits,hairs:orderMaleHairPicker(entries.map(entry=>entry.item))};
}
export const maleTrialHairForId=id=>entries.find(entry=>entry.item.id===id)||null;
export function maleTrialHairReference(bytes){
 const sha256=digest(bytes);
 return entries.find(entry=>entry.item.sha256===sha256)||null;
}
