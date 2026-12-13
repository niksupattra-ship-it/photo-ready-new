import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {PRODUCTION_HAIR_CATALOG,productionHair} from '../hairstyle-catalog.js';
import {buildProLabCatalogue} from '../scripts/build-pro-lab-catalogue.mjs';
const root=new URL('..',import.meta.url);
test('every selectable Thai/English hairstyle has a preview and its native/verified-guide dependency',async()=>{
 for(const hair of PRODUCTION_HAIR_CATALOG.filter(hair=>!hair.hidden)){
  assert(!hair.hidden);await access(new URL('public'+hair.src,root));
  if(hair.file){
   try{await access(new URL((hair.sharedMale?'public/assets/male-hairstyles/references/':'public/assets/seedream-hairstyles/references/')+hair.file,root))}
   catch(error){if(error.code!=='ENOENT')throw error;await access(new URL('public/assets/catalogue-hair-guides/v1/'+hair.id+'.png',root))}
  }
 }
 const catalogue=await buildProLabCatalogue();assert(catalogue.outfits.length>0&&catalogue.hairs.length>0);
 const hidden=new Set(PRODUCTION_HAIR_CATALOG.filter(hair=>hair.hidden).map(hair=>hair.id));assert(catalogue.hairs.every(hair=>!hidden.has(hair.id)));
});
test('removed menu styles are rejected before trying to load their deleted references',()=>{
 for(const id of ['seedream-41','seedream-25','seedream-26','seedream-27','seedream-19','seedream-01','seedream-35','seedream-38','female-default-reference'])assert.equal(productionHair(id),null);
});
test('display lookup maps never point at a missing preview or native source',async()=>{
 for(const name of ['studio-thumbnail-map','hair-picker-thumbnails']){
  const map=JSON.parse(await readFile(new URL('src/'+name+'.json',root),'utf8'));
  for(const [source,preview]of Object.entries(map)){await access(new URL('public'+source,root));await access(new URL('public'+preview,root))}
 }
});

test('current Thai free hair choices preserve the uploaded references and other premium styles',async()=>{
 const {THAI_FREE_FEMALE_HAIR_IDS,firstGenerationHairFor,selectedHairDesign}=await import('../hairstyle-catalog.js');
 const {basicThaiHairRequestAllowed}=await import('../thai-basic-ai-policy.js');
 const {createHash}=await import('node:crypto');
 assert.deepEqual(THAI_FREE_FEMALE_HAIR_IDS,['seedream-80','seedream-81','seedream-79','seedream-14']);
 assert.equal(firstGenerationHairFor('female'),'seedream-80');
 const hashes={
  80:'30d6e6c7afce7fb151c40fdc3356ec4a321ef2ca6779ed0a3c5aa9653557f81d',
  81:'6ce45686690e403c2b282058d45808abb779aaff1095e91b9939796d1d1e06be',
  14:'a48107bc084e3836a552dc80b0ca72c37fae8153a29e789db36e08a38928bd86',
  42:'962870b00b3269735a0918623840b733d7c5db047dfbf7e68d35b10f46ad28cb'
 };
 for(const number of [80,81,14,42]){
  const hair=productionHair('seedream-'+number);assert(hair);
  const bytes=await readFile(new URL('public/assets/seedream-hairstyles/references/'+hair.file,root));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[number]);
  assert.equal(basicThaiHairRequestAllowed({hairId:hair.id,neckOutfitReferencePath:'/same.png'},'hairstyle',['/same.png']),THAI_FREE_FEMALE_HAIR_IDS.includes(hair.id));
 }
 assert.equal(selectedHairDesign(productionHair('seedream-80')).kind,'long');
 assert.equal(selectedHairDesign(productionHair('seedream-81')).kind,'gathered');
 const lab=await buildProLabCatalogue();const visible=lab.hairs.filter(h=>h.gender==='female').map(h=>h.id);const freeVisible=THAI_FREE_FEMALE_HAIR_IDS.filter(id=>!['seedream-81','seedream-14'].includes(id));assert.deepEqual(visible.slice(0,freeVisible.length),freeVisible);assert(!visible.includes('seedream-81'));assert(!visible.includes('seedream-14'));
});

test('featured male hairs lead Thai and English menus without changing access',async()=>{
 const {THAI_FREE_MALE_HAIR_IDS,firstGenerationHairFor}=await import('../hairstyle-catalog.js');
 const {ENGLISH_MALE_HAIR_CATALOG}=await import('../english-male-hair-catalog.js');
 const {orderEnglishStudioHair}=await import('../src/english-studio-hair-policy.js');
 const {basicThaiHairRequestAllowed}=await import('../thai-basic-ai-policy.js');
 assert.deepEqual(THAI_FREE_MALE_HAIR_IDS,['seedream-33','seedream-34']);assert.equal(firstGenerationHairFor('male',true),'seedream-33');
 const lab=await buildProLabCatalogue(),male=lab.hairs.filter(h=>h.gender==='male');
 const ids=[200,201,202,86,33,34,28,29,30,31,32,36,37,67,68,69,70,82,83,84,85,87].map(n=>'seedream-'+n);
 assert.deepEqual(male.map(h=>h.id),ids);
 assert.deepEqual(male.map(h=>h.premium),[true,true,true,true,false,false,...Array(16).fill(true)]);
 assert.deepEqual(orderEnglishStudioHair(ENGLISH_MALE_HAIR_CATALOG,'male').filter(h=>!h.hidden).map(h=>h.id),ids);
 for(const id of ['seedream-33','seedream-34'])assert(basicThaiHairRequestAllowed({hairId:id,neckOutfitReferencePath:'/same.png'},'hairstyle',['/same.png']));
 for(const id of [...ids.slice(0,4),'seedream-82']){
  assert.equal(basicThaiHairRequestAllowed({hairId:id,neckOutfitReferencePath:'/same.png'},'hairstyle',['/same.png']),false);
 }
});

test('Thai women picker places the selected two existing hairstyles third and fourth without changing access',async()=>{
 const lab=await buildProLabCatalogue();
 const visible=lab.hairs.filter(h=>h.gender==='female').map(h=>h.id);
 assert.deepEqual(visible.slice(0,4),['seedream-80','seedream-79','seedream-15','seedream-43']);
 assert.equal(new Set(visible).size,visible.length);
 for(const id of ['seedream-15','seedream-43'])assert.equal(productionHair(id).gender,'female');
});
