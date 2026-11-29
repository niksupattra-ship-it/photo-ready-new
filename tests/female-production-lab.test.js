import {createFixedFemaleLabBase,fixedLabFacePlacement,fixedFemaleLabPayload,fitLabHairBehindFace,labHeadAnchors,measureLabHair,labHairRegistration} from '../female-lab-fixed-guide.js';
import {createFemaleGarmentLayout} from '../female-portrait-layout.js';
import {LAB_FLASH_MODEL,LAB_FLASH_PROMPT,finishFemaleLabWithFlash} from '../female-lab-flash-finish.js';
import {FEMALE_55_LAB_PROMPT} from '../female-55-lab-prompt.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import express from 'express';
import sharp from 'sharp';
import {registerFemaleProductionLab,productionLabPayload,productionLabPrompt} from '../female-production-lab.js';
import {FEMALE_FACE_OUTLINE,captureFemaleFaceEvidence} from '../female-preplaced-face-contract.js';
import {prepareFemaleFace} from '../female-preplaced-face.js';
import {FEMALE_PORTRAIT_MODEL as PRO_LAB_MODEL} from '../seedream-pro-payload.js';
import {currentFemalePortraitPayload} from '../female-portrait-payload.js';
import {createFemaleLabBase} from '../female-portrait-layout.js';
import {FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {FEMALE_LAB_PROCESS_VERSION} from '../female-portrait-prompt.js';
const landmarks=[];
for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
const evidence=captureFemaleFaceEvidence(landmarks,480,640);
const person=await sharp({create:{width:480,height:640,channels:4,background:'#b08f7f'}}).png().toBuffer();
const asset=path=>readFile(new URL('../public/assets/'+path,import.meta.url));
const hair=await asset('seedream-hairstyles/references/5.png');
const fields={femalePreplacedFace:JSON.stringify(evidence)};

test('active Pro lab shares production prompt and three-reference guide-only payload for every outfit category',async()=>{
 assert.equal(productionLabPrompt(),FEMALE_PORTRAIT_PROMPT);
 const face=await prepareFemaleFace(person,evidence);
 for(const path of ['government-uniforms/female-operational.png','job-uniforms/female-job-navy-notch-white-shirt.png','gown-uniforms/kmitl-female.png','student-uniforms/female-01.png']){
  const files={person:[{buffer:person}],outfit:[{buffer:await asset(path)}],hair:[{buffer:hair}]};
  const expected=await currentFemalePortraitPayload({prompt:productionLabPrompt(),order:'person-outfit-hair',identityFaceOnly:true,fields,files:{...files,face:[{buffer:face}]},appendGuideInstruction:false});
  assert.deepEqual(await productionLabPayload({prompt:productionLabPrompt(),order:'person-outfit-hair',files,fields}),{...expected,model:PRO_LAB_MODEL});
  assert.equal(expected.model,PRO_LAB_MODEL);
 }
});
test('lab guide, immutable prompt, async submission, matting and framed PNG use no production wallet',async t=>{
 const outfit=await asset('government-uniforms/female-operational.png');
 let calls=0,mattes=0,captured;
 const mask=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).composite([{input:await sharp({create:{width:360,height:600,channels:4,background:'#ffffff'}}).png().toBuffer(),left:60,top:40}]).png().toBuffer();
 const app=express();registerFemaleProductionLab(app,{removeBackground:async()=>{mattes++;return mask;},fetchImpl:async(_url,options)=>{calls++;const p=JSON.parse(options.body);captured=p;assert.equal(p.model,'dola-seedream-5-5-261028');assert.notEqual(p.model,PRO_LAB_MODEL);assert.equal(p.image.length,1);assert.equal(p.size,'1.5K');assert.equal(p.prompt,FEMALE_55_LAB_PROMPT);assert.notEqual(p.prompt,FEMALE_PORTRAIT_PROMPT);return {ok:true,json:async()=>({data:[{b64_json:person.toString('base64')}]})};}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(()=>{server.closeAllConnections();server.close();});const base='http://127.0.0.1:'+server.address().port+'/api/female-production-lab';
 assert.equal(await(await fetch(base+'/prompt')).text(),FEMALE_55_LAB_PROMPT);
 assert((await(await fetch(base+'/face-contract.js')).text()).includes('captureFemaleFaceEvidence'));
 const form=()=>{const f=new FormData();for(const [name,data]of [['person',person],['outfit',outfit],['hair',hair]])f.set(name,new Blob([data],{type:'image/png'}),name+'.png');f.set('femalePreplacedFace',JSON.stringify(evidence));return f;};
 const guide=form();guide.delete('hair');let r=await fetch(base+'/guide',{method:'POST',body:guide});assert.equal(r.status,200);
 const downloadedGuide=Buffer.from(await r.arrayBuffer()),guideSize=await sharp(downloadedGuide).metadata();assert.equal(guideSize.width,1536);assert.equal(guideSize.height,2048);
 assert.deepEqual(downloadedGuide,await createFixedFemaleLabBase(outfit,await prepareFemaleFace(person,evidence)));assert.equal(calls,0);
 const invalid=form();invalid.set('key','inert-key');invalid.set('requestId',randomUUID());invalid.set('order','person-outfit-hair');invalid.set('prompt','changed prompt');assert.equal((await fetch(base,{method:'POST',body:invalid})).status,400);assert.equal(calls,0);
 const fullGuide=await fetch(base+'/guide',{method:'POST',body:form()});assert.equal(fullGuide.status,200);
 const guideBytes=Buffer.from(await fullGuide.arrayBuffer());
 const f=new FormData(),id=randomUUID();f.set('key','inert-key');f.set('requestId',id);f.set('guide',new Blob([guideBytes],{type:'image/png'}),'guide.png');
 const mixed=form();mixed.set('key','inert-key');mixed.set('requestId',randomUUID());mixed.set('guide',new Blob([guideBytes],{type:'image/png'}),'guide.png');
 assert.equal((await fetch(base,{method:'POST',body:mixed})).status,400);assert.equal(calls,0);
 assert.equal((await fetch(base,{method:'POST',body:f})).status,202);
 let result;for(let n=0;n<100;n++){r=await fetch(base+'/'+id);if(r.status!==202){result=r;break;}await new Promise(r=>setTimeout(r,20));}
 assert.equal(result?.status,200);assert.equal(result.headers.get('x-lab-flash-status'),null);const output=Buffer.from(await result.arrayBuffer());const meta=await sharp(output).metadata();const originalMeta=await sharp(person).metadata();assert.equal(meta.width,originalMeta.width);assert.equal(meta.height,originalMeta.height);assert.equal(calls,1);assert.equal(mattes,1);assert.deepEqual(captured.image,['data:image/png;base64,'+guideBytes.toString('base64')]);
 assert.equal((await fetch(base,{method:'POST',body:f})).status,202);assert.equal(calls,1);

});

test('detailed 2K PNG larger than the SVG XML text limit is framed without embedding image bytes as XML',async()=>{
 const {randomBytes}=await import('node:crypto');
 const {productionLabResult}=await import('../female-production-lab.js');
 const width=1536,height=2048;
 const png=await sharp(randomBytes(width*height*3),{raw:{width,height,channels:3}}).png().toBuffer();
 assert(png.length>8_000_000);
 const mask=await sharp({create:{width:width-2,height:height-2,channels:4,background:'#fff'}}).extend({top:1,bottom:1,left:1,right:1,background:'#00000000'}).png().toBuffer();
 let calls=0;const result=await productionLabResult(png,async original=>{assert.equal(original,png);calls++;return mask;});
 const m=await sharp(result).metadata();assert.equal(m.width,width);assert.equal(m.height,height);assert.equal(calls,1);
 const {data}=await sharp(result).removeAlpha().raw().toBuffer({resolveWithObject:true});
 assert(data.some(v=>v!==data[0]),'The actual image must be composited, not replaced by a blank output');
});

test('5.5 composite prompt protects original face, gaze, hair and garment',()=>{
 assert.match(FEMALE_55_LAB_PROMPT,/PHOTOGRAPHIC COMPOSITE REFINEMENT, NOT PERSON GENERATION/);
 assert.match(FEMALE_55_LAB_PROMPT,/EYE IDENTITY AND GAZE PRESERVATION — HIGHEST PRIORITY/);
 assert.match(FEMALE_55_LAB_PROMPT,/Original iris colour, texture and diameter/);
 assert.match(FEMALE_55_LAB_PROMPT,/Original pupil size and position/);
 assert.match(FEMALE_55_LAB_PROMPT,/Original gaze direction and focus/);
 assert.match(FEMALE_55_LAB_PROMPT,/protected photographic content/);
 assert.match(FEMALE_55_LAB_PROMPT,/All hair must remain within the existing hairstyle silhouette/);
 assert.match(FEMALE_55_LAB_PROMPT,/Vertical 3:4 aspect ratio/);
 assert.match(FEMALE_55_LAB_PROMPT,/5–7% headroom/);
 assert.match(FEMALE_55_LAB_PROMPT,/Preserve the original facial aspect ratio/);
 assert.match(FEMALE_55_LAB_PROMPT,/1\.5K output resolution/);
 assert.notEqual(FEMALE_55_LAB_PROMPT,FEMALE_PORTRAIT_PROMPT);
});

test('Flash rejects a changed canvas rather than resizing or cropping the finished V6 image',async()=>{
 const other=await sharp({create:{width:481,height:640,channels:3,background:'#abc'}}).png().toBuffer();let calls=0;
 await assert.rejects(finishFemaleLabWithFlash(person,{key:'inert',fetchImpl:async()=>{calls++;return Response.json({data:[{b64_json:other.toString('base64')}]});}}),/Flash canvas changed/);assert.equal(calls,1);
});

test('experimental guide preserves garment coordinates and uniformly registers original face layer',async()=>{
 const canonical=await asset('government-uniforms/female-operational.png');
 const face=await prepareFemaleFace(person,evidence);
 const target=await fixedLabFacePlacement(face,await createFemaleGarmentLayout(canonical));
 const layout=await createFemaleGarmentLayout(canonical),previous=await fixedLabFacePlacement(face,layout,{legacy:true});
 assert.equal(target.chin,previous.chin);assert.equal(target.cx,previous.cx);
 assert(target.width<previous.width&&target.height<previous.height);
 const expected=await sharp(face).resize({width:Math.round(layout.shoulderSpan*.32),height:Math.round(layout.shoulderSpan*.43),fit:'inside'}).png().toBuffer();
 assert.deepEqual(target.placed,expected);
 const before=await sharp(await createFemaleLabBase(canonical,face)).ensureAlpha().raw().toBuffer();
 const after=await sharp(await createFixedFemaleLabBase(canonical,face,null,null,1)).ensureAlpha().raw().toBuffer();
 const garmentAlpha=await sharp(layout.nativeForeground).ensureAlpha().extractChannel(3).raw().toBuffer();
 for(let i=0;i<garmentAlpha.length;i++)if(garmentAlpha[i]===255)for(let k=0;k<3;k++)assert.equal(before[i*4+k],after[i*4+k]);
 const original=await sharp(target.placed).ensureAlpha().raw().toBuffer();
 for(const path of ['job-uniforms/female-job-navy-notch-white-shirt.png','gown-uniforms/kmitl-female.png','student-uniforms/female-01.png']){
  const outfit=await asset(path),guide=await createFixedFemaleLabBase(outfit,face,null,null,1);
  const {data,info}=await sharp(guide).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width,768);assert.equal(info.height,1024);let checked=0;
  for(let y=0;y<target.height;y++)for(let x=0;x<target.width;x++){
   const src=(y*target.width+x)*4;if(original[src+3]!==255)continue;
   const dest=((target.top+y)*768+target.left+x)*4;
   for(let k=0;k<3;k++)assert.equal(data[dest+k],original[src+k],path);
   checked++;
  }
  assert(checked>1000);
  const payload=await fixedFemaleLabPayload({prompt:productionLabPrompt(),order:'person-outfit-hair',fields,files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]}});
  assert.deepEqual(payload.image.map(s=>Buffer.from(s.split(',')[1],'base64')),[await createFixedFemaleLabBase(outfit,face,hair,evidence),hair,outfit]);
 }
});

test('calibrated source hairline is not mistaken for the bright center parting',async()=>{
 const face=await prepareFemaleFace(person,evidence);
 const canonical=await asset('government-uniforms/female-operational.png'),target=await fixedLabFacePlacement(face,await createFemaleGarmentLayout(canonical));
 const head=labHeadAnchors(target,evidence);
 for(const id of ['79','80','81','14','5']){
  const hair=await asset('seedream-hairstyles/references/'+id+'.png'),m=await measureLabHair(hair);
  assert.equal(m.calibration.id,id);
  const f=labHairRegistration(head,m.calibration,target);
  const q=(head.right.x-head.left.x)/(m.calibration.right.x-m.calibration.left.x);
  assert(f.q>=q*.94&&f.q<=q*1.08);
  assert(Math.abs(f.ty+f.q*m.calibration.forehead.y-head.forehead.y+target.height*.032)<.01);
  const layer=await fitLabHairBehindFace(hair,target,evidence);assert(layer,id);
  assert(layer.top<head.forehead.y,id);
 }
});
test('selected hair overlays the original face while garment remains above hair across all lab categories',async()=>{
 const face=await prepareFemaleFace(person,evidence);
 const long=await asset('seedream-hairstyles/references/80.png'),short=await asset('seedream-hairstyles/references/79.png');
 const canonical=await asset('government-uniforms/female-operational.png'),target=await fixedLabFacePlacement(face,await createFemaleGarmentLayout(canonical));
 const anchors=labHeadAnchors(target,evidence);assert(anchors.left.x<anchors.forehead.x&&anchors.forehead.x<anchors.right.x);assert(anchors.forehead.y<anchors.left.y&&anchors.forehead.y<anchors.right.y);assert(await fitLabHairBehindFace(long,target,evidence));assert(await fitLabHairBehindFace(short,target,evidence));
 for(const path of ['job-uniforms/female-job-navy-white-collar.png','job-uniforms/female-job-dusty-rose-tweed-pearl-buttons.png','job-uniforms/female-job-ivory-bow-blouse.png','government-uniforms/female-operational.png','government-uniforms/female-academic.png','gown-uniforms/kmitl-female.png','student-uniforms/female-01.png']){
  const outfit=await asset(path),base=await createFixedFemaleLabBase(outfit,face,null,null,1);
  const rawBase=await sharp(base).ensureAlpha().raw().toBuffer();
  for(const selectedHair of [long,short]){
   const guide=await createFixedFemaleLabBase(outfit,face,selectedHair,evidence,1);
   assert.notDeepEqual(guide,base,path);
   const rawGuide=await sharp(guide).ensureAlpha().raw().toBuffer();
   const original=await sharp(target.placed).ensureAlpha().raw().toBuffer();
   const layer=await fitLabHairBehindFace(selectedHair,target,evidence);assert(layer);
   const mask=await sharp({create:{width:768,height:1024,channels:4,background:'#00000000'}}).composite([layer]).raw().toBuffer();
   for(let y=0;y<target.height;y++)for(let x=0;x<target.width;x++){
    if(original[(y*target.width+x)*4+3]!==255)continue;
    const dest=((target.top+y)*768+target.left+x)*4;
    if(mask[dest+3]===0)for(let k=0;k<3;k++)assert.equal(rawGuide[dest+k],rawBase[dest+k],path);
   }
   const payload=await fixedFemaleLabPayload({prompt:productionLabPrompt(),order:'person-outfit-hair',fields,files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:selectedHair}]}});
   const refs=payload.image.map(s=>Buffer.from(s.split(',')[1],'base64'));
   assert.deepEqual(refs.slice(1),[selectedHair,outfit],path);
   const size=await sharp(refs[0]).metadata();assert.equal(size.width,1536);assert.equal(size.height,2048);
  }
 }
});
test('2K guide resamples the source face directly and maintains the registered face coordinates',async()=>{
 const outfit=await asset('job-uniforms/female-job-navy-notch-white-shirt.png');
 const face=await prepareFemaleFace(person,evidence),canonical=await asset('government-uniforms/female-operational.png');
 const target=await fixedLabFacePlacement(face,await createFemaleGarmentLayout(canonical));
 const guide=await createFixedFemaleLabBase(outfit,face,hair,evidence);
 const layer=await fitLabHairBehindFace(hair,target,evidence,2);assert(layer);
 const mask=await sharp({create:{width:1536,height:2048,channels:4,background:'#00000000'}}).composite([layer]).raw().toBuffer();
 const expected=await sharp(face).resize({width:target.width*2,height:target.height*2,fit:'fill'}).ensureAlpha().raw().toBuffer();
 const actual=await sharp(guide).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(actual.info.width,1536);assert.equal(actual.info.height,2048);
 let checked=0;
 for(let y=0;y<target.height*2;y++)for(let x=0;x<target.width*2;x++){
  const src=(y*target.width*2+x)*4;if(expected[src+3]!==255)continue;
  const dst=((target.top*2+y)*1536+target.left*2+x)*4;
  if(mask[dst+3]!==0)continue;
  for(let k=0;k<3;k++)assert.equal(actual.data[dst+k],expected[src+k]);checked++;
 }
 assert(checked>4000);
});
test('canonical guide uses exact hair-over-face and garment-over-hair composition',async()=>{
 const outfit=await asset('government-uniforms/female-operational.png'),face=await prepareFemaleFace(person,evidence);
 const layout=await createFemaleGarmentLayout(outfit),target=await fixedLabFacePlacement(face,layout);
 const selectedHair=await asset('seedream-hairstyles/references/80.png');
 const layer=await fitLabHairBehindFace(selectedHair,target,evidence);assert(layer);
 const base=await createFixedFemaleLabBase(outfit,face,null,null,1);
 const expected=await sharp(base).composite([layer,{input:layout.nativeForeground,left:0,top:0}]).png().toBuffer();
 const actual=await createFixedFemaleLabBase(outfit,face,selectedHair,evidence,1);
 const pixels=await Promise.all([expected,actual].map(p=>sharp(p).ensureAlpha().raw().toBuffer()));
 const alpha=await sharp(layout.nativeForeground).ensureAlpha().extractChannel(3).raw().toBuffer();
 // The garment is applied once in the actual composite; exclude its
 // translucent edges in the comparison against the flattened base.
 for(let i=0;i<alpha.length;i++)if(alpha[i]===0||alpha[i]===255)
  for(let k=0;k<4;k++){
   if(alpha[i]===255)assert.equal(pixels[0][i*4+k],pixels[1][i*4+k]);
   else assert(Math.abs(pixels[0][i*4+k]-pixels[1][i*4+k])<=2,'Intermediate flattening can round partially transparent hair by one or two channel levels');
  }
});
test('both experiment pages download the displayed hair-aligned guide PNG without another generation',async()=>{
 const source=await readFile(new URL('../public/female-production-lab-guide.js',import.meta.url),'utf8');
 assert.match(source,/download\.href=url/);
 assert.match(source,/download\.hidden=false/);
 assert.match(source,/\['person','outfit','hair'\]/);
 assert.match(source,/data\.set\('hair'/);
 for(const page of ['female-production-lab.html','female-guide-edit-lab.html']){
  const html=await readFile(new URL('../public/'+page,import.meta.url),'utf8');
  assert.match(html,/id="guide-download"[^>]*download="idprom-guide\.png"/);
 }
});

test('both lab stages forbid inventing or duplicating garment details',()=>{
 assert.match(FEMALE_55_LAB_PROMPT,/Preserve the exact garment from the supplied reference image/);
 assert.match(FEMALE_55_LAB_PROMPT,/Do not add, remove, duplicate or relocate any garment details/);
 assert.match(FEMALE_55_LAB_PROMPT,/Do not redesign, replace, simplify, stretch or distort the garment/);
 assert.match(LAB_FLASH_PROMPT,/GARMENT IS READ-ONLY/);
 assert.match(LAB_FLASH_PROMPT,/Do not add, remove, duplicate, mirror, relocate or invent any emblem, crest, badge, logo/);
 assert.match(LAB_FLASH_PROMPT,/Plain fabric stays plain/);
});
