import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';
import express from 'express';
import {captureFemaleFaceEvidence,FEMALE_FACE_OUTLINE} from '../female-preplaced-face-contract.js';
import {createCurrentFemaleGuide} from '../female-current-composite.js';
import {createCurrentMaleGuide} from '../male-current-composite.js';
import {FEMALE_NAVY_BUTTON_UP_TEMPLATE} from '../female-guide-settings.js';
import {registerFemaleProductionLab,productionLabPayload} from '../female-production-lab.js';
import {registerFemaleGuideEditLab} from '../female-guide-edit-lab.js';

const outfits=[
 ['female-job-white-button-up-shirt.png','female-white-shirt.png'],
 ['female-job-navy-blazer-white-button-up.png','female-job-navy-notch-white-shirt.png'],
 ['female-job-black-blazer-white-open-collar.png','female-job-navy-white-collar.png'],
 ['male-job-black-blazer-white-shirt.png','male-job-dark-suit-open-collar.png'],
];
const asset=file=>readFile(new URL('../public/assets/'+file,import.meta.url));
const face=[];
for(const [i,id] of FEMALE_FACE_OUTLINE.entries()){
 const angle=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;
 face[id]={x:.5+.22*Math.sin(angle),y:.475-.275*Math.cos(angle)};
}
for(const [id,x,y] of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])face[id]={x,y};
const femalePreplacedFace=JSON.stringify(captureFemaleFaceEvidence(face,480,640));
const person=await sharp({create:{width:480,height:640,channels:3,background:'#ab806c'}}).png().toBuffer();

for(const [added,existing] of outfits){
 const male=added.startsWith('male-');
 const navyButtonUp=FEMALE_NAVY_BUTTON_UP_TEMPLATE.endsWith('/'+added);
 test(added+' uses its approved head and neck proportions while aligning the garment',async()=>{
  const [outfit,reference]=await Promise.all([asset('job-uniforms/'+added),asset('job-uniforms/'+existing)]);
  const render=male?createCurrentMaleGuide:createCurrentFemaleGuide;
  const guide=(garment,hair,template='',originalname='')=>render({
   files:{person:[{buffer:person}],outfit:[{buffer:garment,originalname}],hair:[{buffer:hair}]},
   fields:{femalePreplacedFace,...(template?{neckOutfitReferencePath:'/assets/job-uniforms/'+template}:{})}
  });
  const section=(buffer,area)=>sharp(buffer).extract({left:0,width:1536,...area}).raw().toBuffer();
  const head={top:0,height:1040},neck={left:738,top:1040,width:60,height:140},torso={top:1450,height:450};
  for(const [i,file] of (male?['male-hairstyles/references/82.png','male-hairstyles/references/33.png']:['seedream-hairstyles/references/5.png','seedream-hairstyles/references/80.png']).entries()){
   const hair=await asset(file);
   const [stock,referenceGuide,native]=await Promise.all([
    guide(outfit,hair,added),guide(reference,hair,existing),male?null:guide(outfit,hair)
   ]);
   const approvedHead=male?referenceGuide:native;
   assert.equal((await section(stock,head)).equals(await section(approvedHead,head)),!navyButtonUp,'only the navy button-up changes the female head and hair fit');
   assert(!(await section(stock,torso)).equals(await section(referenceGuide,torso)),'the selected new garment remains in the guide');
   if(!male){
    if(!navyButtonUp)assert((await section(stock,neck)).equals(await section(native,neck)),'the exposed neck stays in place');
    assert(!(await section(stock,torso)).equals(await section(native,torso)),'the garment still aligns to the previous shoulder span');
   }
   if(i===0){
    assert((await guide(outfit,hair,'',added)).equals(stock),'stock lab and production guide pixels match');
    assert((await guide(reference,hair,'',added)).equals(referenceGuide),'an unrelated upload with a stock filename keeps its own placement');
   }
  }
 });
}

test('navy button-up enlarges the intact head and widens the exposed neck while keeping the chin centered',async()=>{
 const outfit=await asset(FEMALE_NAVY_BUTTON_UP_TEMPLATE.slice('/assets/'.length));
 const render=async templatePath=>{
  let fit;
  const guide=await createCurrentFemaleGuide({
   files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:Buffer.from([1])}]},
   fields:{femalePreplacedFace,neckOutfitReferencePath:templatePath}
  },undefined,undefined,undefined,undefined,(_hair,target)=>{fit=target;return null;});
  return {fit,guide};
 };
 const [stock,native]=await Promise.all([render(FEMALE_NAVY_BUTTON_UP_TEMPLATE),render()]);
 assert(stock.fit.width>=native.fit.width*1.05);
 assert(stock.fit.height>=native.fit.height*1.05);
 assert.equal(stock.fit.cx,native.fit.cx);
 assert.equal(stock.fit.chin,native.fit.chin);
 assert(stock.fit.top<native.fit.top);
 const neckWidth=async ({fit,guide})=>{
  const {data,info}=await sharp(guide).extract({left:0,top:Math.round((fit.chin+4)*2),width:1536,height:1}).raw().toBuffer({resolveWithObject:true});
  let width=0;
  for(let x=0;x<info.width;x++){
   const i=x*info.channels;
   if(data[i]===171&&data[i+1]===128&&data[i+2]===108)width++;
  }
  return width;
 };
 assert(await neckWidth(stock)>await neckWidth(native)*1.07);
});

test('all outfit groups use the new fit only in the Production Lab preview and upload payload',async t=>{
 const app=express();
 const earSource=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).png().toBuffer();
 const removeBackground=async()=>earSource;
 registerFemaleProductionLab(app,{removeBackground});
 registerFemaleGuideEditLab(app,{removeBackground});
 const server=app.listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 t.after(()=>{server.closeAllConnections();server.close();});
 const origin='http://127.0.0.1:'+server.address().port+'/api/';
 const preview=async (route,outfit,filename,hair)=>{
  const form=new FormData();
  for(const [name,buffer,file] of [['person',person,'person.png'],['outfit',outfit,filename],['hair',hair,'80.png']])form.set(name,new Blob([buffer],{type:'image/png'}),file);
  form.set('femalePreplacedFace',femalePreplacedFace);
  form.set('hairId','seedream-80');
  const response=await fetch(origin+route+'/guide',{method:'POST',body:form});
  assert.equal(response.status,200);
  return Buffer.from(await response.arrayBuffer());
 };
 const hair=await asset('seedream-hairstyles/references/80.png');
 const torso=image=>sharp(image).extract({left:0,top:1400,width:1536,height:648}).raw().toBuffer();
 for(const path of [
  'job-uniforms/female-job-navy-blazer-white-button-up.png',
  'job-uniforms/female-job-navy-notch-white-shirt.png',
  'government-uniforms/female-khaki-operational.png',
  'student-uniforms/female-01.png',
  'gown-uniforms/kmitl-female.png'
 ]){
  const outfit=await asset(path),name=path.split('/').at(-1);
  const files={person:[{buffer:person}],outfit:[{buffer:outfit,originalname:name}],hair:[{buffer:hair}]};
  const options={files,fields:{femalePreplacedFace,hairId:'seedream-80'},earSource};
  const [lab,guideEdit,live,payload]=await Promise.all([
   preview('female-production-lab',outfit,name,hair),preview('female-guide-edit-lab',outfit,name,hair),
   createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,undefined,{earSource}),productionLabPayload(options)
  ]);
  assert(guideEdit.equals(live),path);
  assert(lab.equals(Buffer.from(payload.image[0].split(',')[1],'base64')),path);
  assert(!lab.equals(live),path);
  assert((await torso(lab)).equals(await torso(live)),path);
 }
});
