import {createHash} from 'node:crypto';
import {productionHair} from './hairstyle-catalog.js';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {maleTrialHairForId,maleTrialHairReference} from './male-trial-catalogue.js';
import {prepareMaleReferenceHair} from './male-reference-hair.js';

export {HAIR_REFERENCE_VERSION} from './catalogue-hair-policy.js';
export async function loadCatalogueHairGuide(id,root){
 const male=maleTrialHairForId(id);
 if(!male&&!/^seedream-(?:\d{2}|10[0-3])$/.test(id))throw Error('Invalid catalogue hair reference');
 try{
  const selected=productionHair(id);
  if(selected?.nativeFemaleGuide){
   const bytes=await readFile(path.join(root,'public/assets/seedream-hairstyles/references',selected.file));
   if(createHash('sha256').update(bytes).digest('hex')!==selected.referenceSha256)throw Error('Native female hairstyle changed: '+id);
   return bytes;
  }
  if(male){
   const source=await readFile(path.join(root,'public',male.item.reference.slice(1)));
   if(maleTrialHairReference(source)!==male)throw Error('Male hairstyle reference changed: '+id);
   return (await prepareMaleReferenceHair(source,male.brow)).input;
  }
  return await readFile(path.join(root,'public/assets/catalogue-hair-guides/v1',id+'.png'));
 }
 catch{throw Object.assign(Error('โหลดภาพทรงผมที่เลือกไม่สำเร็จ กรุณารีเฟรชแล้วเลือกใหม่'),{code:'hairstyle_reference_unavailable'})}
}
