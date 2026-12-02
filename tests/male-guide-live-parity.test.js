import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {captureFemaleFaceEvidence,FEMALE_FACE_OUTLINE} from '../female-preplaced-face-contract.js';
import {maleForeheadBrowEvidence} from '../female-reference-evidence-client.js';
import {BROW_IDS} from '../male-lab-forehead-pixels.js';
import {createExperimentalMaleGuide} from '../male-lab-forehead-guide.js';
import {createCurrentMaleGuide,currentMaleCompositePayload} from '../male-current-composite.js';
test('shared brow evidence is complete and rejects incomplete coordinates',()=>{
 const landmarks=[];for(const id of BROW_IDS)landmarks[id]={x:.4,y:.3};
 assert.deepEqual(maleForeheadBrowEvidence(landmarks),BROW_IDS.map(()=>({x:.4,y:.3})));
 assert.equal(maleForeheadBrowEvidence([]),null);
 landmarks[BROW_IDS[0]].x=2;assert.equal(maleForeheadBrowEvidence(landmarks),null);
});
test('production retains the approved male guide bytes and provider payload',async()=>{
 const landmarks=[];for(const [i,id] of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
 for(const [id,x,y] of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
 BROW_IDS.forEach((id,i)=>{landmarks[id]={x:i<10?.37:.63,y:.35};});
 const person=await sharp({create:{width:480,height:640,channels:3,background:'#ae806a'}}).composite([{input:await sharp({create:{width:100,height:70,channels:3,background:'#282322'}}).png().toBuffer(),left:190,top:110}]).png().toBuffer();
 const outfit=await readFile(new URL('../public/assets/government-uniforms/female-operational.png',import.meta.url));
 const hair=await readFile(new URL('../public/assets/seedream-hairstyles/references/82.png',import.meta.url));
 const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields:{femalePreplacedFace:JSON.stringify(captureFemaleFaceEvidence(landmarks,480,640)),maleForeheadBrows:JSON.stringify(maleForeheadBrowEvidence(landmarks))}};
 assert.equal(createCurrentMaleGuide,createExperimentalMaleGuide);
 const guide=await createCurrentMaleGuide(options),payload=await currentMaleCompositePayload(options);
 assert.deepEqual(payload.image,['data:image/png;base64,'+guide.toString('base64')]);
 assert.deepEqual(await createExperimentalMaleGuide(options),guide);
});
test('production and lab send the shared eyebrow field from original landmark analysis',async()=>{
 const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),lab=await readFile(new URL('../public/male-experimental-lab-guide.js',import.meta.url),'utf8');
 assert.ok(main.includes('includeMaleForehead:maleLab'));
 assert.ok(main.includes("if(maleLab&&measured.maleForeheadBrows)fd.append('maleForeheadBrows'"));
 assert.ok(lab.includes('maleForeheadBrowEvidence(measured.landmarks)'));
});

test('trial hair scales X and Y equally and remains a single native PNG layer',async()=>{
 const {nativeCatalogueHairRegistration,placeNativeCatalogueHair}=await import('../female-lab-fixed-guide.js');
 const hair=await sharp({create:{width:64,height:128,channels:4,background:'#203040'}}).composite([{input:await sharp({create:{width:16,height:16,channels:4,background:'#c08020'}}).png().toBuffer(),left:0,top:0}]).png().toBuffer();
 const source={left:{x:0,y:64},right:{x:64,y:64},forehead:{x:32,y:16}};
 for(const scale of [.5,1.5]){
  const head={left:{x:160,y:300},right:{x:160+64*scale,y:300},forehead:{x:160+32*scale,y:200}};
  const target={height:200};const fit=nativeCatalogueHairRegistration(head,source,target,1,0);assert.equal(fit.q,scale);
  const placed=await placeNativeCatalogueHair(hair,source,head,target,1,1,0),size=await sharp(placed.input).metadata();
  assert.equal(size.width,64*scale);assert.equal(size.height,128*scale);assert.equal(size.width/64,size.height/128);
  assert.equal(placed.left,160);assert.equal(placed.top+16*scale,200);
 }
});

test('only male BYOK guide preserves unfilled gaps; production, face, garment and cleanup stay at their approved settings',async t=>{
 const express=(await import('express')).default;
 const {registerFemaleProductionLab}=await import('../female-production-lab.js');
 const {createMaleTrialGuide,MALE_TRIAL_GUIDE_REVISION}=await import('../male-trial-guide.js');
 const {createCurrentFemaleGuide}=await import('../female-current-composite.js');
 const {fitMaleTrialHair}=await import('../male-trial-hair-fit.js');
 const {MALE_LAB_GUIDE_SCALE,MALE_GUIDE_HAIR_DOWN,MALE_GUIDE_HAIR_SCALE,MALE_GUIDE_NECK_RISE}=await import('../male-lab-contract.js');
 const points=[];for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;points[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)}}
 for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])points[id]={x,y};
 BROW_IDS.forEach((id,i)=>{points[id]={x:i<10?.37:.63,y:.35}});
 const person=await sharp({create:{width:480,height:640,channels:3,background:'#ae806a'}}).composite([{input:await sharp({create:{width:100,height:70,channels:3,background:'#282322'}}).png().toBuffer(),left:190,top:110}]).png().toBuffer();
 const outfit=await readFile(new URL('../public/assets/government-uniforms/interior-02.png',import.meta.url)),hair=await readFile(new URL('../public/assets/seedream-hairstyles/references/86.png',import.meta.url));
 const files={person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},face=JSON.stringify(captureFemaleFaceEvidence(points,480,640));
 const app=express();let providerCalls=0;registerFemaleProductionLab(app,{fetchImpl:async()=>{providerCalls++;throw Error('guide must not call provider')}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(()=>{server.closeAllConnections();server.close()});
 for(const cleanup of [false,true]){
  const fields={femalePreplacedFace:face,...(cleanup?{maleForeheadBrows:JSON.stringify(maleForeheadBrowEvidence(points))}:{})},options={files,fields};
  let report;const trial=await createMaleTrialGuide({...options,onForeheadCleanup:r=>{report=r}});
  assert.equal(cleanup?report.changed>0:report.changed===0,true,'both edited and fallback branches must be exercised');
  const form=new FormData();for(const [name,[file]]of Object.entries(files))form.set(name,new Blob([file.buffer],{type:'image/png'}),name+'.png');for(const [name,value]of Object.entries(fields))form.set(name,value);
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/api/male-production-lab/guide',{method:'POST',body:form});
  assert.equal(response.status,200);assert.equal(response.headers.get('x-idprom-hair-scale'),'uniform');assert.equal(response.headers.get('x-idprom-guide-revision'),MALE_TRIAL_GUIDE_REVISION);assert.equal(response.headers.get('x-idprom-hair-scale-x'),response.headers.get('x-idprom-hair-scale-y'));assert.deepEqual(Buffer.from(await response.arrayBuffer()),trial);
  const live=await createCurrentMaleGuide(options);assert.notDeepEqual(live,trial,'trial must not silently use the production 12% enlargement');
  if(!cleanup){assert.deepEqual(live,await createCurrentFemaleGuide(options,MALE_LAB_GUIDE_SCALE,MALE_GUIDE_HAIR_DOWN,MALE_GUIDE_HAIR_SCALE,MALE_GUIDE_NECK_RISE));assert.deepEqual(trial,await createCurrentFemaleGuide(options,MALE_LAB_GUIDE_SCALE,.142,1,MALE_GUIDE_NECK_RISE,fitMaleTrialHair,{fillNeck:false}))}
  const painted=await createExperimentalMaleGuide(options,{hairScale:1,hairDownOffset:.142,hairFitter:fitMaleTrialHair,fillNeck:true});
  const paintedPixels=await sharp(painted).ensureAlpha().raw().toBuffer(),barePixels=await sharp(trial).ensureAlpha().raw().toBuffer();let restoredWhite=0;
  for(let i=0;i<barePixels.length;i+=4)if(barePixels[i]===255&&barePixels[i+1]===255&&barePixels[i+2]===255&&Math.min(paintedPixels[i],paintedPixels[i+1],paintedPixels[i+2])<245)restoredWhite++;
  assert(restoredWhite>100,'the synthetic neck patch must be absent from the actual trial guide');
  const before=await sharp(live).raw().toBuffer({resolveWithObject:true}),after=await sharp(trial).raw().toBuffer();assert.equal(before.info.width,1536);assert.equal(before.info.height,2048);
  const start=Math.floor(before.info.height*.65)*before.info.width*before.info.channels;assert.deepEqual(before.data.subarray(start),after.subarray(start),'lower garment pixels must stay identical');
 }
 assert.equal(providerCalls,0);
});

test('every current male PNG keeps its native layer without painting gaps on narrow, regular and wide face masks',async()=>{
 const {prepareFemaleFace}=await import('../female-preplaced-face.js');
 const {fitMaleTrialHair}=await import('../male-trial-hair-fit.js');
 const {inspectMaleSideContact}=await import('./helpers/male-side-contact.js');
 const points=[];for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;points[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)}}
 for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])points[id]={x,y};
 const evidence=captureFemaleFaceEvidence(points,480,640);
 const person=await sharp(Buffer.from('<svg width="480" height="640"><defs><linearGradient id="s"><stop stop-color="#b08060"/><stop offset="1" stop-color="#dfb398"/></linearGradient></defs><rect width="480" height="640" fill="url(#s)"/><path d="M0 320L480 320" stroke="#996d55" stroke-width="2"/></svg>')).png().toBuffer();
 const face=await prepareFemaleFace(person,evidence);let openGapCases=0;
 for(const width of [185,213,235]){
  const target={left:Math.round(384-width/2),top:310,width,height:246,placed:await sharp(face).resize(width,246,{fit:'fill'}).png().toBuffer()};
  for(const id of [36,82,83,84,85,86,87]){
   const png=await readFile(new URL('../public/assets/seedream-hairstyles/references/'+id+'.png',import.meta.url)),saved=Buffer.from(png),layer=await fitMaleTrialHair(png,target,evidence,1);
   const contact=await inspectMaleSideContact(layer,target,evidence);
   assert.equal(layer.sideFill,undefined);assert.equal(layer.fitReport.sideFillPixels,0);if(contact.gaps>0)openGapCases++;assert(contact.checked>0);assert(contact.preserved>10000);
   assert(layer.fitReport.q>0);assert(Math.abs(layer.fitReport.hairCenter-layer.fitReport.faceCenter)<=.5,'rendered hair and face axes must coincide');assert.equal(layer.fitReport.eyeCovered,false);assert(layer.fitReport.foreheadGap>=1&&layer.fitReport.foreheadGap<=target.height*.03);
   assert.deepEqual(png,saved,'native hair pixels must remain unedited');
  }
 }
 assert(openGapCases>0,'existing empty gaps must remain instead of receiving opaque skin pixels');
});

test('hair axis ignores transparent padding and uses the visible silhouette midpoint',async()=>{
 const {visibleHorizontalBounds}=await import('../male-trial-hair-fit.js');
 const width=120,data=Buffer.alloc(width*40*4,255);for(let i=3;i<data.length;i+=4)data[i]=0;
 for(let y=5;y<30;y++)for(let x=17;x<=61;x++){const i=(y*width+x)*4;data[i]=20;data[i+1]=25;data[i+2]=30;data[i+3]=255}
 // Faint isolated remnants must not shift the hairstyle's measured axis.
 data[(7*width+115)*4+3]=12;
 assert.deepEqual(visibleHorizontalBounds(data,width),{left:17,right:61,center:39});
 const padded=await sharp(data,{raw:{width,height:40,channels:4}}).extend({left:23,right:41,top:0,bottom:0,background:'#00000000'}).raw().toBuffer();
 assert.deepEqual(visibleHorizontalBounds(padded,width+64),{left:40,right:84,center:62});
});
