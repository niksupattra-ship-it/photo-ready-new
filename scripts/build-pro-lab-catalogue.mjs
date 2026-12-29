import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {PRODUCTION_HAIR_CATALOG,THAI_FREE_FEMALE_HAIR_IDS,THAI_FREE_MALE_HAIR_IDS} from '../hairstyle-catalog.js';
import {orderMaleHairPicker} from '../english-male-hair-catalog.js';
import {maleHairReferencePath} from '../male-trial-catalogue.js';
import {orderThaiFemaleSuits} from '../thai-female-suit-policy.js';

// Read the same trusted catalogue declarations as build-uniform-quick-previews.
// Do not maintain a second list or substitute thumbnails for AI reference files.
export async function buildProLabCatalogue(){
 const root=new URL('..',import.meta.url),source=await readFile(new URL('src/main.jsx',root),'utf8');
 const array=name=>{const block=source.match(new RegExp('const '+name+'=\\[[\\s\\S]*?\\n\\];'))?.[0];if(!block)throw Error('Missing catalogue '+name);return Function(block+';return '+name)();};
 const groups=[['JOB_UNIFORMS','job','สมัครงาน'],['FEMALE_GOVERNMENT_UNIFORMS','government','ข้าราชการ'],['INTERIOR_UNIFORMS','government','ข้าราชการ'],['GOWN_UNIFORMS','gown','ชุดครุย'],['STUDENT_UNIFORMS','student','นักศึกษา']];
 const outfits=[];
 for(const [name,group,groupName]of groups){let items=array(name).filter(item=>!item.retired);if(group==='job')items=orderThaiFemaleSuits(items);for(const item of items)outfits.push({id:item.id,name:item.title||item.name,gender:item.gender||(name==='FEMALE_GOVERNMENT_UNIFORMS'?'female':name==='INTERIOR_UNIFORMS'?'male':'all'),group,groupName,preview:item.preview||item.img,reference:item.template||item.img});}
 const start=source.indexOf('const BASIC_MALE_HAIR_IDS='),end=source.indexOf('const JOB_UNIFORMS=',start);
 if(start<0||end<start)throw Error('Missing visible hair selection');
 const hairOptions=Function('PRODUCTION_HAIR_CATALOG','THAI_FREE_FEMALE_HAIR_IDS','THAI_FREE_MALE_HAIR_IDS','orderMaleHairPicker',source.slice(start,end)+';return [...STUDIO_FEMALE_HAIR_OPTIONS,...MALE_HAIR_OPTIONS]')(PRODUCTION_HAIR_CATALOG,THAI_FREE_FEMALE_HAIR_IDS,THAI_FREE_MALE_HAIR_IDS,orderMaleHairPicker);
 const hairs=hairOptions.filter(item=>item.file&&!item.promptOnly).map(item=>({id:item.id,name:item.name,gender:item.gender,group:'hair',groupName:'ทรงผม',preview:item.src,...(item.sharedMale?{premium:!THAI_FREE_MALE_HAIR_IDS.includes(item.id)}:{}),reference:item.sharedMale?maleHairReferencePath(item.file):'/assets/'+(item.referenceDirectory==='hair'?'hair/':'seedream-hairstyles/references/')+item.file}));
 for(const item of [...outfits,...hairs]){if(!item.reference.startsWith('/assets/')||item.reference.includes('..'))throw Error('Invalid catalogue path');const bytes=await readFile(new URL('public'+item.reference,root));item.sha256=createHash('sha256').update(bytes).digest('hex');}
 return {outfits,hairs};
}
// Re-hash the exact current native trial files on each build; never resize or
// modify them. The live catalogue now uses those same native PNG files.
export async function refreshFemaleTrialHairCatalogue(){
 const url=new URL('../public/female-trial-hair-catalogue.json',import.meta.url);
 const catalogue=JSON.parse(await readFile(url,'utf8'));
 if(!Array.isArray(catalogue.hairs)||catalogue.hairs.length!==4)throw Error('Invalid female trial catalogue');
 const seen=new Set();
 for(const item of catalogue.hairs){
  const id=/^female-trial-(10[0-3])$/.exec(item.id)?.[1];
  if(!id||seen.has(id)||item.gender!=='female'||item.reference!=='/assets/seedream-hairstyles/references/'+id+'.png'||item.preview!=='/assets/seedream-hairstyles/previews/'+id+'.webp')throw Error('Invalid female trial hair mapping');
  seen.add(id);
  const bytes=await readFile(new URL('../public'+item.reference,import.meta.url));
  await readFile(new URL('../public'+item.preview,import.meta.url));
  item.sha256=createHash('sha256').update(bytes).digest('hex');
 }
 await writeFile(url,JSON.stringify(catalogue,null,2)+'\n');
 return catalogue;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const catalogue=await buildProLabCatalogue();await refreshFemaleTrialHairCatalogue();await writeFile(new URL('../public/seedream-pro-lab-catalogue.json',import.meta.url),JSON.stringify(catalogue,null,2)+'\n');console.log(`Pro Lab catalogue: ${catalogue.outfits.length} outfits, ${catalogue.hairs.length} original hairstyle references`);}
