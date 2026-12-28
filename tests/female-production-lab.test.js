import {createFixedFemaleLabBase,fixedLabFacePlacement,fixedFemaleLabPayload,fitLabHairBehindFace,labHeadAnchors,labJawNeckBacking,measureLabHair,labHairRegistration,nativeCatalogueHairRegistration} from '../female-lab-fixed-guide.js';
import {createFemaleGarmentLayout} from '../female-portrait-layout.js';
import {LAB_FLASH_MODEL,finishFemaleLabWithFlash} from '../female-lab-flash-finish.js';
import {FEMALE_55_LAB_PROMPT} from '../female-55-lab-prompt.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import express from 'express';
import sharp from 'sharp';
import {registerFemaleProductionLab,productionLabPayload,productionLabPrompt,productionLabResult,FEMALE_PRODUCTION_EXPERIMENT_PROMPT} from '../female-production-lab.js';
import {FEMALE_FACE_OUTLINE,captureFemaleFaceEvidence,femaleFaceCropGeometry} from '../female-preplaced-face-contract.js';
import {prepareFemaleFace} from '../female-preplaced-face.js';
import {FEMALE_PORTRAIT_MODEL as PRO_LAB_MODEL} from '../seedream-pro-payload.js';
import {currentFemalePortraitPayload} from '../female-portrait-payload.js';
import {createFemaleLabBase} from '../female-portrait-layout.js';
import {FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {FEMALE_LAB_PROCESS_VERSION} from '../female-portrait-prompt.js';
import {requestRunwayCompositePortrait} from '../runway-composite-provider.js';
import {FEMALE_CALIBRATED_GUIDE_OPTIONS,FEMALE_WIDE_ROUND_NECK_TEMPLATES} from '../female-guide-settings.js';
import {femalePromptCacheKeyForOutfit,FEMALE_CURRENT_PROMPT_CACHE_KEY} from '../female-prompt-cache-key.js';
import {assertOpaqueGuideReference,runwayImageFixture} from './helpers/runway-image-fixture.js';
const landmarks=[];
for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
const evidence=captureFemaleFaceEvidence(landmarks,480,640);
const person=await sharp({create:{width:480,height:640,channels:4,background:'#b08f7f'}}).png().toBuffer();
const asset=path=>readFile(new URL('../public/assets/'+path,import.meta.url));
const hair=await asset('seedream-hairstyles/references/5.png');
const fields={femalePreplacedFace:JSON.stringify(evidence)};

test('wide round-neck outfits keep their full shoulders and lift the intact head above the collar',async()=>{
 const face=await prepareFemaleFace(person,evidence);
 for(const template of FEMALE_WIDE_ROUND_NECK_TEMPLATES){
  const outfit=await asset(template.slice('/assets/'.length));
  const layout=await createFemaleGarmentLayout(outfit);
  const place=async templatePath=>{
   let target;
   await createFixedFemaleLabBase(outfit,face,hair,evidence,1,1,1,0,1,0,0,face,(_hair,placement)=>{target=placement;return null;},{...FEMALE_CALIBRATED_GUIDE_OPTIONS,templatePath});
   return target;
  };
  const before=await place(undefined),after=await place(template);
  assert.deepEqual(after.placed,before.placed);
  assert.equal(after.span,layout.shoulderSpan);
  assert.equal(after.cx,before.cx);
  assert.equal(after.collar,before.collar);
  assert(Math.abs(after.cx-layout.centerX)<layout.shoulderSpan*.015,template);
  assert(Math.abs(after.collar-layout.collarTopY)<layout.shoulderSpan*.015,template);
  assert.equal(after.top,before.top-Math.round(before.height*.10),template);
  assert.equal(after.chin,before.chin-Math.round(before.height*.10),template);
  assert.notEqual(femalePromptCacheKeyForOutfit(template),FEMALE_CURRENT_PROMPT_CACHE_KEY);
 }
 for(const filename of ['female-job-black-round-collar.png','female-job-sand-beige-wide-lapel-blazer.webp','female-job-sage-blue-mandarin-collar-jacket.webp']){
  assert.equal(femalePromptCacheKeyForOutfit(`/assets/job-uniforms/${filename}`),FEMALE_CURRENT_PROMPT_CACHE_KEY);
 }
});

test('production lab can keep source hair without copying the source clothes',async t=>{
 const outfit=await asset('government-uniforms/female-operational.png');
 const hairPath='<path d="M100 225V133Q100 75 184 75H298Q380 75 380 133V305H338V204H146V225Z"/>';
 const png=markup=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640">${markup}</svg>`)).png().toBuffer();
 const source=await png(`<rect x="135" y="130" width="210" height="355" fill="#b08f7f"/><rect x="100" y="485" width="280" height="155" fill="#ff00c1"/><g fill="#160f5a">${hairPath}</g>`);
 const mask=await png(`<g fill="white">${hairPath}</g>`);
 const app=express();registerFemaleProductionLab(app,{removeBackground:async input=>input});
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
 t.after(()=>{server.closeAllConnections();server.close();});
 const url='http://127.0.0.1:'+server.address().port+'/api/female-production-lab/guide';
 async function request(parts){
  const body=new FormData();
  for(const [name,data] of [['person',source],['outfit',outfit],...parts])body.set(name,new Blob([data],{type:'image/png'}),name+'.png');
  body.set('femalePreplacedFace',fields.femalePreplacedFace);
  return fetch(url,{method:'POST',body});
 }
 const original=await request([['originalHairMask',mask]]);
 assert.equal(original.status,200);
 assert.equal(original.headers.get('X-IDPROM-Hair-Fit'),'source-original');
 const preview=await request([]);
 assert.equal(preview.status,200);
 const [kept,plain]=await Promise.all([original,preview].map(async response=>sharp(Buffer.from(await response.arrayBuffer())).removeAlpha().raw().toBuffer()));
 let restored=0;
 for(let i=0;i<kept.length;i+=3){
  assert(!(kept[i]===255&&kept[i+1]===0&&kept[i+2]===193),'source clothing must stay out of the guide');
  if(kept[i]===22&&kept[i+1]===15&&kept[i+2]===90&&(plain[i]!==22||plain[i+1]!==15||plain[i+2]!==90))restored++;
 }
 assert(restored>1000,'preserve source hair pixels outside the face crop and over the original forehead');
 const mixed=await request([['hair',hair],['originalHairMask',mask]]);
 assert.equal(mixed.status,400);
});

test('female trial sends one composite to Seedream 5.5 and finishes its result locally',async t=>{
 const outfit=await asset('government-uniforms/female-operational.png'),seedreamOutput=await sharp({create:{width:480,height:640,channels:3,background:'#c17a65'}}).png().toBuffer();
 const mask=await sharp({create:{width:460,height:610,channels:4,background:'#fff'}}).extend({left:10,right:10,top:15,bottom:15,background:'#00000000'}).png().toBuffer();
 const earSource=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).png().toBuffer();let earMattes=0;
 let mattes=0;
 const {requests,runwayGenerate}=runwayImageFixture([seedreamOutput]);
 const app=express();registerFemaleProductionLab(app,{removeBackground:async source=>{if(source.equals(person)){earMattes++;return earSource;}mattes++;assert.deepEqual(source,seedreamOutput);return mask;},runwayGenerate});
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>{server.closeAllConnections();server.close();});const base='http://127.0.0.1:'+server.address().port+'/api/female-production-lab';
 assert.equal(await (await fetch(base+'/prompt')).text(),FEMALE_PRODUCTION_EXPERIMENT_PROMPT);
 assert.equal(createHash('sha256').update(FEMALE_PRODUCTION_EXPERIMENT_PROMPT).digest('hex'),'289c37f955bae0cd273e5be5acafff4cc55648a4ae68b8e8c22868b4c3e146df');
 assert(FEMALE_PRODUCTION_EXPERIMENT_PROMPT.length<=4000);
 assert.equal((await fetch(base+'/flash-prompt')).status,404);
 const f=new FormData();for(const [name,data]of [['person',person],['outfit',outfit],['hair',hair]])f.set(name,new Blob([data],{type:'image/png'}),name+'.png');f.set('femalePreplacedFace',JSON.stringify(evidence));
 const response=await fetch(base+'/guide?hairPixels=native',{method:'POST',body:f});assert.equal(response.status,200);assert.equal(response.headers.get('x-idprom-guide-hair'),'native-png-v1');const guide=Buffer.from(await response.arrayBuffer());
 const expected=await productionLabPayload({files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields,earSource});
 assert.equal(expected.image[0],'data:image/png;base64,'+guide.toString('base64'));
 assert.equal(earMattes,1,'source ear matte is prepared once for the guide');
 const request=new FormData(),id=randomUUID();request.set('key','inert-test-key');request.set('requestId',id);request.set('prompt',FEMALE_PRODUCTION_EXPERIMENT_PROMPT);request.set('guide',new Blob([guide],{type:'image/png'}),'guide.png');
 assert.equal((await fetch(base,{method:'POST',body:request})).status,202);
 let result;for(let n=0;n<150;n++){result=await fetch(base+'/'+id);if(result.status!==202)break;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(result.status,200);assert.equal(result.headers.get('x-lab-flash-status'),null);assert.equal(requests.length,1);assert.equal(mattes,1);
 assert.equal(requests[0].promptText,FEMALE_PRODUCTION_EXPERIMENT_PROMPT);assert.equal(requests[0].model,'seedream5.5');assert.equal(requests[0].ratio,'1344:1792');
 assert.deepEqual(requests[0].referenceImages,[{uri:'data:image/png;base64,'+guide.toString('base64')}]);
 assert.deepEqual(Buffer.from(await result.arrayBuffer()),await productionLabResult(seedreamOutput,async()=>mask));assert.equal((await fetch(base,{method:'POST',body:request})).status,202);assert.equal(requests.length,1);
});

test('Flash rejects a changed canvas rather than resizing or cropping the finished V6 image',async()=>{
 const other=await sharp({create:{width:481,height:640,channels:3,background:'#abc'}}).png().toBuffer();
 const {requests,runwayGenerate}=runwayImageFixture([other]);
 const requestPortrait=args=>requestRunwayCompositePortrait(args,{generate:runwayGenerate});
 await assert.rejects(finishFemaleLabWithFlash(person,{key:'inert',requestPortrait}),/Flash canvas changed/);assert.equal(requests.length,1);
});

test('female guide aligns the jaw and neck to the topmost collar with the original face size',async()=>{
 const outfit=await asset('government-uniforms/female-khaki-senior.png');
 const layout=await createFemaleGarmentLayout(outfit);
 const asymmetric=landmarks.slice();
 for(const id of [172,397])asymmetric[id]={...landmarks[id],x:landmarks[id].x+.022,y:landmarks[id].y+(id===172?.01:0)};
 const source=captureFemaleFaceEvidence(asymmetric,480,640),face=await prepareFemaleFace(person,source);
 const initial={labAdaptiveRegistration:true};
 const render=async(alignUpperCollar)=>{
  let target;
  const png=await createFixedFemaleLabBase(outfit,face,hair,source,2,1,1,0,1,0,0,face,(_hair,placement)=>{target=placement;return null;},{...initial,alignUpperCollar});
  return {target,png};
 };
 const original=await render(false),aligned=await render(true);
 assert.deepEqual(aligned.target.placed,original.target.placed);
 assert(Math.abs(aligned.target.collar-layout.collarTopY)<layout.shoulderSpan*.025);
 const {data:alpha}=await sharp(layout.nativeForeground).extractChannel(3).raw().toBuffer({resolveWithObject:true});
 const row=Math.round(layout.collarTopY+layout.shoulderSpan*.01)*768;
 let left=Math.round(layout.centerX),right=left;
 while(left>0&&alpha[row+left]<=96)left--;
 while(right<767&&alpha[row+right]<=96)right++;
 assert(left>0&&right<767);
 assert(Math.abs(aligned.target.cx-(left+right)/2)<=1);
 const g=femaleFaceCropGeometry(source);
 const jaw=([172,397].map(id=>g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)].x).reduce((a,b)=>a+b))/2;
 const x=({left,width})=>left+((jaw-g.minX)*g.q+3)*width/g.width;
 assert(Math.abs(x(aligned.target)-aligned.target.cx)<.01);
 assert(Math.abs(x(original.target)-original.target.cx)>2);
 const neck=labJawNeckBacking({target:aligned.target,evidence:source,collar:aligned.target.collar,colour:'#b08f7f',alignUpperCollar:true});
 const y=Math.round(aligned.target.chin*2)+12;
 const neckRow=await sharp(neck).extract({left:0,top:y,width:1536,height:1}).extractChannel(3).raw().toBuffer();
 const neckLeft=neckRow.findIndex(alpha=>alpha>127),neckRight=neckRow.findLastIndex(alpha=>alpha>127);
 assert(neckLeft>=0&&neckRight>neckLeft);
 assert(Math.abs((neckLeft+neckRight+1)/2-aligned.target.cx*2)<1);
 const torso=png=>sharp(png).extract({left:0,top:1600,width:1536,height:448}).raw().toBuffer();
 assert.deepEqual(await torso(aligned.png),await torso(original.png));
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
  assert(Math.abs(f.ty+f.q*m.calibration.forehead.y-head.forehead.y+target.height*.082)<.01);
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
 assert.match(source,/const \[person,outfit,hair,useOriginalHair\]=inputs/);
 assert.match(source,/data\.set\('hair'/);
 for(const page of ['female-production-lab.html','female-guide-edit-lab.html']){
  const html=await readFile(new URL('../public/'+page,import.meta.url),'utf8');
  assert.match(html,/id="guide-download"[^>]*download="idprom-guide\.png"/);
 }
});

test('the production female Seedream and Flash prompts fit the provider limit',async()=>{
 const {PRODUCTION_LAB_FLASH_PROMPT}=await import('../female-lab-flash-prompt.js');
 assert.equal(FEMALE_55_LAB_PROMPT,FEMALE_PORTRAIT_PROMPT);
 assert(FEMALE_55_LAB_PROMPT.length<=4000);
 assert.equal(createHash('sha256').update(FEMALE_55_LAB_PROMPT).digest('hex'),'c54d1450ca5a065a6cb2ab494a3ac5c2bf33b0d0da249d2f0149ed48ebb57682');
 assert(PRODUCTION_LAB_FLASH_PROMPT.length<=4000);
});


test('current female guide scales the head and hair 3% and raises the chin 2% of head height',async()=>{
 const {createCurrentFemaleGuide}=await import('../female-current-composite.js');
 const outfit=await asset('government-uniforms/female-operational.png');
 const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields};
 const render=async (scale,rise)=>{
  let face,hairLayer;
  const png=await createCurrentFemaleGuide(options,scale,undefined,undefined,rise,async (...args)=>{
   face=args[1];
   hairLayer=await (await import('../female-trial-native-hair.js')).fitFemaleTrialNativeHair(...args);
   return hairLayer;
  });
  return {png,face,hair:await sharp(hairLayer.input).metadata(),hairTop:hairLayer.top};
 };
 const previousScale=1.00611504;
 const previous=await render(previousScale,0),scaled=await render(previousScale*1.03,0),female=await render();
 for(const key of ['width','height']){
  assert(Math.abs(female.face[key]-previous.face[key]*1.03)<=1.1,key);
  assert(Math.abs(female.hair[key]-previous.hair[key]*1.03)<=4,key);
  assert.equal(female.face[key],scaled.face[key]);
  assert.equal(female.hair[key],scaled.hair[key]);
 }
 const rise=Math.round(female.face.height*.02);
 assert.equal(female.face.chin,scaled.face.chin-rise);
 assert.equal(female.hairTop,scaled.hairTop-rise*2);
 assert.deepEqual(female.png,await createCurrentFemaleGuide(options,previousScale*1.03,undefined,undefined,.02));
 for(const {png} of [previous,female]){const {width,height}=await sharp(png).metadata();assert.equal(width,1536);assert.equal(height,2048);}
 const bottom=png=>sharp(png).extract({left:0,top:1800,width:1536,height:248}).raw().toBuffer();
 assert.deepEqual(await bottom(female.png),await bottom(previous.png));
});


test('male lab sends only 5.5 result to male Flash with separate prompt and mattes afterward',async t=>{
 const {registerMaleProductionLab,MALE_LAB_FLASH_PROMPT}=await import('../female-production-lab.js');
 const guide=await sharp({create:{width:1536,height:2048,channels:3,background:'#fff'}}).png().toBuffer();
 const edited=await sharp({create:{width:480,height:640,channels:3,background:'#c17a65'}}).png().toBuffer();
 const mask=await sharp({create:{width:460,height:610,channels:4,background:'#fff'}}).extend({left:10,right:10,top:15,bottom:15,background:'#00000000'}).png().toBuffer();
 const {requests,runwayGenerate}=runwayImageFixture([person,edited]);let mattes=0;const app=express();
 registerMaleProductionLab(app,{removeBackground:async source=>{mattes++;assert.deepEqual(source,edited);return mask;},runwayGenerate});
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+'/api/male-production-lab';
 const firstPrompt=await (await fetch(base+'/prompt')).text();assert.equal(await (await fetch(base+'/flash-prompt')).text(),MALE_LAB_FLASH_PROMPT);assert.notEqual(firstPrompt,MALE_LAB_FLASH_PROMPT);
 assert.equal(createHash('sha256').update(firstPrompt).digest('hex'),'cdecb16a72c6472a7e426647612b5d56003aff97b0d455bf0de3f4647e914696');
 assert(firstPrompt.includes('Never generate additional scalp hair behind the ears'));
 const f=new FormData(),id=randomUUID();f.set('key','inert-test-key');f.set('requestId',id);f.set('guide',new Blob([guide],{type:'image/png'}),'guide.png');
 assert.equal((await fetch(base,{method:'POST',body:f})).status,202);
 let result;for(let n=0;n<150;n++){result=await fetch(base+'/'+id);if(result.status!==202)break;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(result.status,200);assert.equal(result.headers.get('x-lab-flash-status'),'success');assert.equal(requests.length,2);assert.equal(mattes,1);
 assert.equal(requests[0].model,'seedream5.5');assert.equal(requests[0].promptText,firstPrompt);assert.equal(requests[0].ratio,'1344:1792');
 assert.deepEqual(requests[0].referenceImages,[{uri:'data:image/png;base64,'+guide.toString('base64')}]);
 assert.equal(requests[1].model,'seedream5_flash');assert.equal(requests[1].promptText,MALE_LAB_FLASH_PROMPT);assert.equal(requests[1].ratio,'1728:2304');
 assert.deepEqual(requests[1].referenceImages,[{uri:'https://fixture.cloudfront.net/fixture-1.png'}]);
 assert.deepEqual(Buffer.from(await (await fetch(base+'/'+id+'/base')).arrayBuffer()),person);
 assert.equal((await fetch(base,{method:'POST',body:f})).status,202);assert.equal(requests.length,2);
});

for(const [style,owner] of [[37,true],[37,false],[200,true],[201,true],[202,false]]){
 test(`male lab uses the guide and expected prompts for style ${style} (${owner?'owner':'BYOK'})`,async t=>{
  const {registerMaleProductionLab,MALE_LAB_FLASH_PROMPT}=await import('../female-production-lab.js');
  if(owner){
   const oldKey=process.env.RUNWAYML_API_SECRET;
   process.env.RUNWAYML_API_SECRET='inert-runway-key';
   t.after(()=>{if(oldKey===undefined)delete process.env.RUNWAYML_API_SECRET;else process.env.RUNWAYML_API_SECRET=oldKey;});
  }
  const guide=await sharp({create:{width:1536,height:2048,channels:3,background:'#fff'}}).png().toBuffer();
  const mask=await sharp({create:{width:460,height:610,channels:4,background:'#fff'}}).extend({left:10,right:10,top:15,bottom:15,background:'#00000000'}).png().toBuffer();
  const {requests,runwayGenerate}=runwayImageFixture([person,person]);
  const app=express();
  registerMaleProductionLab(app,{runwayMaleOwner:owner?()=>true:null,removeBackground:async()=>mask,runwayGenerate});
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  t.after(()=>{server.closeAllConnections();server.close();});
  const base='http://127.0.0.1:'+server.address().port+'/api/male-production-lab';
  const getPrompt=async path=>{const res=await fetch(base+path);assert.equal(res.status,200);return res.text();};
  const hairId='seedream-'+style;
  const basePrompt=await getPrompt('/prompt?hairId='+hairId),flashPrompt=await getPrompt('/flash-prompt?hairId='+hairId);
  if(style===37){
   assert.equal(createHash('sha256').update(basePrompt).digest('hex'),'805b68f6644831d8a90c4b17b568c9cbdd8bedfccd70aa8d8d47c60cfcee9c61');
   assert.equal(createHash('sha256').update(flashPrompt).digest('hex'),'f47545cffdc4110ce0877afda9d1ff8e631f2ec5bb51ed6d9fa55082b0b222d5');
   assert.match(basePrompt,/forehead or temple skin only/);
   assert.doesNotMatch(flashPrompt,/naturally flowing strands/);
  }else if(style===200){
   assert.match(basePrompt,/low top slightly longer than the tapered sides/);
   assert.match(flashPrompt,/its nearly straight hairline/);
   assert.doesNotMatch(flashPrompt,/evenly clipped low buzz cut|naturally flowing strands/);
  }else{
   assert.equal(basePrompt,await getPrompt('/prompt'));
   assert.equal(flashPrompt,MALE_LAB_FLASH_PROMPT);
  }
  assert(basePrompt.length<=4000&&flashPrompt.length<=4000);
  assert.equal(await getPrompt('/prompt?hairId=seedream-33'),await getPrompt('/prompt'));
  assert.equal(await getPrompt('/flash-prompt?hairId=seedream-33'),MALE_LAB_FLASH_PROMPT);
  const form=new FormData(),id=randomUUID();
  form.set('key','inert-byok-key');form.set('requestId',id);form.set('hairId',hairId);
  form.set('guide',new Blob([guide],{type:'image/png'}),'guide.png');
  assert.equal((await fetch(base,{method:'POST',body:form})).status,202);
  let result;
  for(let n=0;n<150;n++){result=await fetch(base+'/'+id);if(result.status!==202)break;await new Promise(resolve=>setTimeout(resolve,20));}
  assert.equal(result.status,200);
  assert.equal(result.headers.get('x-lab-flash-status'),'success');
  assert.deepEqual(requests.map(request=>[request.model,request.promptText]),[['seedream5.5',basePrompt],['seedream5_flash',flashPrompt]]);
  if(style===37)assert.deepEqual(requests[0].referenceImages,[{uri:'data:image/png;base64,'+guide.toString('base64')}]);
  else await assertOpaqueGuideReference(requests[0].referenceImages,guide);
  assert.deepEqual(requests[1].referenceImages,[{uri:'https://fixture.cloudfront.net/fixture-1.png'}]);
  assert.equal((await fetch(base,{method:'POST',body:form})).status,202);
  assert.equal(requests.length,2);
 });
}


test('current male guides retain the approved registration for all source references',async()=>{
 const {createCurrentMaleGuide}=await import('../male-current-composite.js');
 const outfit=await asset('government-uniforms/interior-02.png');
 for(const id of [28,29,30,31,32,33,34,36,37,67,68,69,70,82,83,84,85,86,87,200,201,202]){
  const hair=await asset('male-hairstyles/references/'+id+'.png');
  const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields};
  let fit;
  const male=await createCurrentMaleGuide({...options,onHairFit:report=>{fit=report;}});
  assert.equal(fit?.method,'male-anchor-fallback',id);
  assert(fit.q>0,id);
  const {width,height}=await sharp(male).metadata();assert.equal(width,1536);assert.equal(height,2048);
 }
});

test('male native hair leaves forehead clearance at different face sizes without changing its scale or horizontal placement',async()=>{
 const {MALE_GUIDE_HAIR_DOWN,MALE_GUIDE_HAIR_SCALE}=await import('../male-lab-contract.js');
 const source={forehead:{x:500,y:300},left:{x:250,y:525},right:{x:780,y:525}};
 for(const height of [180,340,600]){
  const target={cx:450,left:330,width:240,top:100,height},head=labHeadAnchors(target,null);
  const before=nativeCatalogueHairRegistration(head,source,target,MALE_GUIDE_HAIR_SCALE,.162-.187);
  const after=nativeCatalogueHairRegistration(head,source,target,MALE_GUIDE_HAIR_SCALE,.162-MALE_GUIDE_HAIR_DOWN);
  assert.equal(after.q,before.q);assert.equal(after.tx,before.tx);
  const openingY=after.ty+after.q*source.forehead.y;
  assert(Math.abs(head.forehead.y-openingY-height*.02)<1e-8);
  assert(Math.abs(before.ty-after.ty-height*.045)<1e-8);
 }
});

test('male lab and live use identical provider sequence and original Flash input',async()=>{
 const {runMaleCompositeGeneration}=await import('../male-current-composite.js');
 const {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT}=await import('../male-lab-contract.js');
 const {seedreamReviewPayload}=await import('../seedream-review-transport.js');
 const guide=await sharp({create:{width:1536,height:2048,channels:3,background:'#fff'}}).png().toBuffer();
 const payload={model:'dola-seedream-5-5-261028',prompt:MALE_LAB_PROMPT,image:['data:image/png;base64,'+guide.toString('base64')],size:'1344x1792',output_format:'png',response_format:'b64_json',watermark:false};
 const requests=[],stages=[];let intermediate;
 const result=await runMaleCompositeGeneration({preparedMalePayload:payload,key:'inert',requestPortrait:async args=>{requests.push(seedreamReviewPayload(args));return {png:person};},onStage:async stage=>stages.push(stage),onBase:async png=>{intermediate=png}});
 assert.deepEqual(requests[0],payload);assert.equal(requests[1].prompt,MALE_LAB_FLASH_PROMPT);assert.equal(requests[1].image,'data:image/png;base64,'+person.toString('base64'));assert.equal(requests[1].size,'1728x2304');assert.deepEqual(stages,['generation','flash']);assert.deepEqual(intermediate,person);assert.deepEqual(result.png,person);
});


test('historical male reference files retain measured native source anchors in the shared registration',async()=>{
 const spans=[545/1056,564/1086,577/1086,489/1086,452/1056,274/464];
 for(const id of [82,83,84,85,86,87,36]){
  const hair=await asset('seedream-hairstyles/references/'+id+'.png'),m=await measureLabHair(hair);assert(m,id);assert.equal(m.calibration.id,String(id));
  assert(Math.abs((m.calibration.right.x-m.calibration.left.x)/m.info.width-(id===36?269/464:spans[id-82]))<1e-7,id);
  const head={forehead:{x:384,y:220},left:{x:300,y:330},right:{x:468,y:330}},target={height:250};
  const fit=labHairRegistration(head,m.calibration,target,1,.142);assert(fit.q>0);assert(Number.isFinite(fit.ty));
  const layer=await fitLabHairBehindFace(hair,{...target,cx:384,left:300,top:215,width:168},null,2,1,.142);assert(layer,id);
 }
});

test('native hair placement preserves every pixel and alpha opening using one width-only resize',async()=>{
 const {placeNativeCatalogueHair,nativeCatalogueHairRegistration}=await import('../female-lab-fixed-guide.js');
 const hair=await sharp({create:{width:100,height:80,channels:4,background:'#00000000'}}).composite([
  {input:await sharp({create:{width:80,height:20,channels:4,background:'#252525'}}).png().toBuffer(),left:10,top:10},
  {input:await sharp({create:{width:10,height:50,channels:4,background:'#252525'}}).png().toBuffer(),left:10,top:20},
  {input:await sharp({create:{width:10,height:50,channels:4,background:'#252525'}}).png().toBuffer(),left:80,top:20}
 ]).png().toBuffer();
 const source={forehead:{x:50,y:30},left:{x:20,y:55},right:{x:80,y:55}},head={forehead:{x:384,y:220},left:{x:324,y:300},right:{x:444,y:300}},target={height:160};
 const fit=nativeCatalogueHairRegistration(head,source,target,1,0);assert.equal(fit.q,2);
 const layer=await placeNativeCatalogueHair(hair,source,head,target,1,1,0);
 const expected=await sharp(hair).extract({left:10,top:10,width:80,height:60}).resize({width:160}).png().toBuffer();
 assert.deepEqual(await sharp(layer.input).raw().toBuffer(),await sharp(expected).raw().toBuffer());
 assert.equal(layer.left,304);assert.equal(layer.top,180);
 const meta=await sharp(layer.input).metadata();assert.equal(meta.width,160);assert.equal(meta.height,120);
});


test('neck rise translates the intact face and its anchors without changing scale or garment',async()=>{
 const {raiseGuideHeadForNeck,labHeadAnchors}=await import('../female-lab-fixed-guide.js');
 const target={width:180,height:250,left:294,top:120,chin:370,cx:384,span:540};
 assert.equal(raiseGuideHeadForNeck(target,0),target);
 const moved=raiseGuideHeadForNeck(target,.02);
 assert.deepEqual(moved,{...target,top:115,chin:365});
 const before=labHeadAnchors(target,null),after=labHeadAnchors(moved,null);
 for(const name of ['forehead','left','right']){assert.equal(after[name].x,before[name].x);assert.equal(after[name].y,before[name].y-5);}
 assert.equal(raiseGuideHeadForNeck({...target,top:2},.02).top,0);
});


test('male paid pipeline and lab submit byte-identical catalogue guides and provider requests for the same inputs',async()=>{
 const {createCurrentMaleGuide,currentMaleCompositePayload,generateExactMalePortrait}=await import('../male-current-composite.js');
 const {MALE_LAB_PROCESS_VERSION}=await import('../male-lab-contract.js');
 const {productionHair}=await import('../hairstyle-catalog.js');
 const {seedreamReviewPayload}=await import('../seedream-review-transport.js');
 const {fileURLToPath}=await import('node:url');
 const root=fileURLToPath(new URL('..',import.meta.url));
 const outfitPath='/assets/government-uniforms/interior-02.png',outfit=await asset('government-uniforms/interior-02.png'),hair=await asset('male-hairstyles/references/33.png');
 const guide=await createCurrentMaleGuide({files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields});
 const lab=await currentMaleCompositePayload({files:{guide:[{buffer:guide}]}});
 for(const languageFields of [{thaiOutfitAiVersion:'th-full-outfit-ai-v1'},{interfaceLanguage:'en'}]){
  const requests=[];
  const result=await generateExactMalePortrait({input:{buffer:person,mimetype:'image/png'},fields:{...fields,...languageFields,portraitMode:'male',portraitComposition:'en-outfit-body-v1',maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,neckOutfitReferencePath:outfitPath},root,key:'inert',chosen:productionHair('seedream-33'),onStage:async()=>{},requestPortrait:async args=>{requests.push(seedreamReviewPayload(args));return {png:person};}});
  assert.equal(requests.length,2);assert.deepEqual(requests[0],lab);assert.equal(requests[1].image,'data:image/png;base64,'+person.toString('base64'));assert.deepEqual(result.png,person);
 }
});


test('owner female trial finishes the Seedream 5.5 result after one Runway request',async t=>{
 const old=process.env.RUNWAYML_API_SECRET;process.env.RUNWAYML_API_SECRET='inert-runway-key';t.after(()=>{if(old===undefined)delete process.env.RUNWAYML_API_SECRET;else process.env.RUNWAYML_API_SECRET=old;});
 const guide=await sharp({create:{width:1536,height:2048,channels:3,background:'#abc'}}).png().toBuffer();
 const output=await sharp({create:{width:480,height:640,channels:3,background:'#def'}}).png().toBuffer();
 const mask=await sharp({create:{width:460,height:610,channels:4,background:'#fff'}}).extend({left:10,right:10,top:15,bottom:15,background:'#00000000'}).png().toBuffer();
 const calls=[];let finished=0;
 const app=express();registerFemaleProductionLab(app,{runwayFemaleOwner:req=>req.get('Authorization')==='Bearer owner-test',runwayGenerate:async args=>{calls.push(args);return output;},removeBackground:async png=>{finished++;assert.deepEqual(png,output);return mask;}});
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+'/api/female-production-lab',headers={Authorization:'Bearer owner-test'},id=randomUUID();
 const request=new FormData();request.set('requestId',id);request.set('guide',new Blob([guide],{type:'image/png'}),'guide.png');
 assert.equal((await fetch(base,{method:'POST',body:request})).status,403);assert.equal(calls.length,0);
 assert.equal((await fetch(base,{method:'POST',headers,body:request})).status,202);
 let result;for(let n=0;n<150;n++){result=await fetch(base+'/'+id,{headers});if(result.status!==202)break;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(result.status,200);assert.equal(result.headers.get('x-lab-flash-status'),null);assert.equal(calls.length,1);assert.equal(finished,1);
 assert.equal(calls[0].stage,'base');assert.equal(calls[0].prompt,FEMALE_PRODUCTION_EXPERIMENT_PROMPT);assert.deepEqual(calls[0].png,guide);
 assert.equal((await fetch(base+'/'+id)).status,403);assert.deepEqual(Buffer.from(await result.arrayBuffer()),await productionLabResult(output,async()=>mask));
 assert.equal((await fetch(base+'/flash-prompt',{headers})).status,404);
});


test('extended neck backing fills a deep open collar without painting over opaque clothing',async()=>{
 const {extendedGuideNeckBacking}=await import('../female-lab-fixed-guide.js');
 for(const renderScale of [1,2]){
  const w=768*renderScale,h=1024*renderScale;
  const skin='#ab806c';
  const neck=extendedGuideNeckBacking({cx:384,span:560,chin:440,collar:480,colour:skin,renderScale});
  const garment=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 768 1024"><path fill="#26374b" d="M 95 1024 V 510 L 250 480 H 309 L 384 775 L 459 480 H 518 L 673 510 V 1024 Z"/></svg>`);
  const raw=await sharp({create:{width:w,height:h,channels:4,background:'#fff'}}).composite([{input:neck},{input:garment}]).raw().toBuffer();
  const pixel=(x,y)=>Array.from(raw.subarray((y*renderScale*w+x*renderScale)*4,(y*renderScale*w+x*renderScale)*4+4));
  for(let y=490;y<773;y+=4)assert.deepEqual(pixel(384,y),[171,128,108,255],`neck gap at ${y}`);
  assert.deepEqual(pixel(280,700),[38,55,75,255],'clothing stays on top');
  assert.deepEqual(pixel(384,800),[38,55,75,255],'backing is hidden beneath the closed chest');
  assert.deepEqual(pixel(50,700),[255,255,255,255],'outside garment remains white');
 }
});


test('all four khaki templates balance intact face scale against the visible garment for narrow, regular and wide crops',async()=>{
 const {createCurrentFemaleGuide}=await import('../female-current-composite.js');
 const {isKhakiGuideOutfit,khakiGuideFaceScale,FEMALE_KHAKI_GUIDE_GROWTH}=await import('../female-lab-fixed-guide.js');
 const {femaleFaceCropGeometry}=await import('../female-preplaced-face-contract.js');
 const {measureUniformAnchors}=await import('../src/portrait-uniform-fit.js');
 const variants=['operational','academic','senior','employee'];
 for(const type of variants){
  const filename='female-khaki-'+type+'.png',outfit=await asset('government-uniforms/'+filename),path='/assets/government-uniforms/'+filename;
  assert(await isKhakiGuideOutfit(outfit,path));assert(await isKhakiGuideOutfit(outfit));
  const layout=await createFemaleGarmentLayout(outfit);
  const garment=await sharp(layout.nativeForeground).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const span=Math.min(layout.shoulderSpan,measureUniformAnchors(garment.data,garment.info.width,garment.info.height).shoulderWidth);
  let priorBottom=null;
  for(const [halfX,halfY] of [[.18,.30],[.22,.275],[.27,.24]]){
   const points=[];
   for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;points[id]={x:.5+halfX*Math.sin(a),y:.475-halfY*Math.cos(a)};}
   for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.475+halfY],[234,.5-halfX,.5],[454,.5+halfX,.5]])points[id]={x,y};
   const e=captureFemaleFaceEvidence(points,480,640),g=femaleFaceCropGeometry(e);
   const point=id=>g.polygon[FEMALE_FACE_OUTLINE.indexOf(id)];
   const w=(point(454).x-point(234).x)*g.q,h=(point(152).y-point(10).y)*g.q;
   const fields={femalePreplacedFace:JSON.stringify(e),neckOutfitReferencePath:path};
   const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields};
   let target;const png=await createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,async(...args)=>{target=args[1];return (await import('../female-trial-native-hair.js')).fitFemaleTrialNativeHair(...args)});
   const scaleX=target.width/g.width,scaleY=target.height/g.height;
   assert(Math.abs(scaleX-scaleY)<=Math.max(1/g.width,1/g.height)+.006,'intact crop must use a single scale');
   const params={span,measuredWidth:w,measuredHeight:h,cropWidth:g.width,cropHeight:g.height};
   const expected=khakiGuideFaceScale(params);
   assert(Math.abs(FEMALE_KHAKI_GUIDE_GROWTH-1.04*1.10)<1e-10);
   assert(Math.abs(expected/khakiGuideFaceScale({...params,growth:1.04})-1.10)<1e-10,'female khaki guide increases by ten percent relative to previous guide');
   assert(scaleX<=expected+1/g.width+.006,filename+' head must fit actual shoulder-based scale');
   assert(w*scaleX/span<=.35*FEMALE_KHAKI_GUIDE_GROWTH&&h*scaleY/span<=.47*FEMALE_KHAKI_GUIDE_GROWTH,filename+' head exceeds revised shoulder envelope');
   assert(scaleX>=expected*.90,filename+' must not shrink unrelated to shoulder fit');
   assert(target.top>=0&&target.left>=0&&target.left+target.width<=768,filename+' head stays in frame');
   const bottom=await sharp(png).extract({left:0,top:1650,width:1536,height:398}).raw().toBuffer();
   if(priorBottom)assert.deepEqual(bottom,priorBottom,'shirt framing remains fixed across uploads');
   priorBottom=bottom;
   if(halfX===.22){
    const lab=await createCurrentFemaleGuide({...options,fields:{femalePreplacedFace:fields.femalePreplacedFace}});
    assert.deepEqual(png,lab,'stock upload and production catalogue have identical guide pixels');
    const darkSource=await sharp({create:{width:480,height:640,channels:4,background:'#1d1918'}}).png().toBuffer();
    const withSourceHair=await createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,undefined,{earSource:darkSource});
    assert.deepEqual(withSourceHair,png,'khaki must keep dark original hair out of the ear layer');
   }
  }
 }
 const other=await asset('government-uniforms/female-operational.png');
 assert.equal(await isKhakiGuideOutfit(other),false);
 assert.equal(await isKhakiGuideOutfit(other,'/assets/government-uniforms/female-operational.png'),false);
 assert(khakiGuideFaceScale({span:600,measuredWidth:150,measuredHeight:210,cropWidth:160,cropHeight:220})>1);
});


test('female guide layers upper hair over the face and lower hair behind the jaw and neck, with original ears on top',async()=>{
 const {createCurrentFemaleGuide}=await import('../female-current-composite.js');
 const outfit=await asset('government-uniforms/female-operational.png');
 const hairColor=[31,28,26],earColor=[185,111,78];
 const rgba=([r,g,b])=>({r,g,b,alpha:1});
 const earPatch=await sharp({create:{width:29,height:45,channels:4,background:rgba(earColor)}}).png().toBuffer();
 const darkPatch=await sharp({create:{width:29,height:45,channels:4,background:rgba(hairColor)}}).png().toBuffer();
 const earSource=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}})
  .composite([{input:earPatch,left:107,top:296},{input:darkPatch,left:352,top:296}]).png().toBuffer();
 const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields};
 let target,anchors;
 const guide=await createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,async(_hair,faceTarget)=>{
  target=faceTarget;
  anchors=labHeadAnchors(target,evidence);
  const block=await sharp({create:{width:1536,height:2048,channels:4,background:rgba(hairColor)}}).png().toBuffer();
  return {input:block,left:0,top:0};
 },{earSource});
 const noHair=await createCurrentFemaleGuide({...options,files:{...options.files,hair:null}});
 const [pixels,base]=await Promise.all([guide,noHair].map(png=>sharp(png).ensureAlpha().raw().toBuffer()));
 const pixel=(data,x,y)=>Array.from(data.subarray((Math.round(y)*1536+Math.round(x))*4,(Math.round(y)*1536+Math.round(x))*4+3));
 const x=target.cx*2,split=anchors.left.y+anchors.right.y;
 assert.deepEqual(pixel(pixels,x,split-22),hairColor,'upper hair keeps its original foreground placement');
 assert.deepEqual(pixel(pixels,x,split+22),pixel(base,x,split+22),'jaw and face cover the lower hair');
 assert.deepEqual(pixel(pixels,x,(target.chin+12)*2),pixel(base,x,(target.chin+12)*2),'neck covers the lower hair');
 assert.deepEqual(pixel(pixels,50,split+22),hairColor,'lower hair remains outside the face');
 assert.deepEqual(pixel(pixels,anchors.left.x*2-20,split-14),earColor,'visible original ear stays above the upper hair');
 assert.deepEqual(pixel(pixels,anchors.right.x*2+20,split-14),hairColor,'dark source hair is excluded from the ear layer');
 assert.deepEqual(pixel(pixels,x,1900),pixel(base,x,1900),'garment stays on top of both hair layers');
});

test('source ear preparation preserves the original display orientation for EXIF photos',async()=>{
 const {prepareFemaleGuideEarSource}=await import('../female-current-composite.js');
 const rotated=await sharp({create:{width:30,height:60,channels:3,background:'#c99880'}}).withMetadata({orientation:6}).jpeg().toBuffer();
 const oriented=await prepareFemaleGuideEarSource(rotated,async source=>source);
 const metadata=await sharp(oriented).metadata();
 assert.deepEqual([metadata.width,metadata.height,metadata.orientation],[60,30,undefined]);
 assert.equal(await prepareFemaleGuideEarSource(person,async source=>source),person);
});

test('female ear mask keeps connected ear skin and removes original brown hair and detached strands',async()=>{
 const {visibleEarLayer}=await import('../lab-visible-ear-layer.js');
 const g=femaleFaceCropGeometry(evidence),target={left:280,top:280,width:g.width,height:g.height};
 const sample=(pixels,x,y)=>{
  const px=Math.round(target.left+3+(x-g.mid.x-g.minX)*g.q);
  const py=Math.round(target.top+3+(y-g.mid.y-g.minY)*g.q);
  return [...pixels.subarray((py*768+px)*4,(py*768+px)*4+4)];
 };
 for(const [skin,brown] of [['#bd8664','#593b2b'],['#784d36','#3b251b']]){
  const pieces=[
   {width:212,height:320,left:134,top:140,colour:skin},
   {width:22,height:43,left:113,top:295,colour:skin},
   {width:15,height:29,left:98,top:304,colour:brown},
   {width:2,height:36,left:90,top:308,colour:skin}
  ];
  const layers=await Promise.all(pieces.map(async({width,height,left,top,colour})=>({input:await sharp({create:{width,height,channels:4,background:colour}}).png().toBuffer(),left,top})));
  const matte=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();
  const [prior,filtered]=await Promise.all([visibleEarLayer(matte,evidence,target,1),visibleEarLayer(matte,evidence,target,1,{skinOnly:true})]);
  const pixels=await Promise.all([prior,filtered].map(layer=>sharp(layer.input).raw().toBuffer()));
  assert.equal(sample(pixels[0],106,317)[3],255,'the old mask admitted brown source hair');
  assert.equal(sample(pixels[1],106,317)[3],0);
  assert.equal(sample(pixels[0],90,319)[3],255,'the old mask admitted a detached strand');
  assert.equal(sample(pixels[1],90,319)[3],0);
  assert.deepEqual(sample(pixels[1],122,317),sample(pixels[0],122,317));
  assert.equal(sample(pixels[1],122,317)[3],255);
 }
});

 test('female native PNG path retains source pixels and is the shared production and trial fitter',async()=>{
 const {fitFemaleTrialNativeHair}=await import('../female-trial-native-hair.js');
 const {placeNativeCatalogueHairAtFit}=await import('../female-lab-fixed-guide.js');
 const target={left:250,top:200,width:220,height:300,cx:360};
 for(const id of [15,43,80]){
  const original=await asset('seedream-hairstyles/references/'+id+'.png');
  const m=await measureLabHair(original);assert(m);
  const source=m.calibration||{forehead:{x:m.center,y:m.forehead},left:{x:m.anchor.left,y:m.anchor.y},right:{x:m.anchor.right,y:m.anchor.y}};
  const fit=labHairRegistration(labHeadAnchors(target,null),source,target,1,.162);
  const expected=await placeNativeCatalogueHairAtFit(original,fit,2);
  const actual=await fitFemaleTrialNativeHair(original,target,null,2,1,.162);
  assert.deepEqual(actual,expected);
 }
 const page=await readFile(new URL('../public/female-production-lab.html',import.meta.url),'utf8');assert.match(page,/data-native-hair="on"/);
 for(const name of ['male-production-lab.html','female-guide-edit-lab.html'])assert.doesNotMatch(await readFile(new URL('../public/'+name,import.meta.url),'utf8'),/data-native-hair="on"/);
});

test('live female guide defaults to the same native PNG fitter as trial without a query flag',async()=>{
 const {createCurrentFemaleGuide}=await import('../female-current-composite.js');
 const {fitFemaleTrialNativeHair}=await import('../female-trial-native-hair.js');
 const outfit=await asset('government-uniforms/female-operational.png');
 for(const id of [15,43]){
  const selected=await asset('seedream-hairstyles/references/'+id+'.png');
  const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:selected}]},fields};
  const live=await createCurrentFemaleGuide(options);
  const trial=await createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,fitFemaleTrialNativeHair);
  assert.deepEqual(live,trial);
 }
});

test('female owner lab and live catalogue share four exact native PNG hairstyles',async()=>{
 const html=await readFile(new URL('../public/female-production-lab.html',import.meta.url),'utf8');
 const male=await readFile(new URL('../public/male-production-lab.html',import.meta.url),'utf8');
 assert.match(html,/data-flash-finish="off"/);
 assert.match(html,/<span>1 คำขอ AI<\/span>/);
 assert.doesNotMatch(html,/Flash 5\.0/);
 assert.match(male,/data-flash-finish="on"/);
 const catalogue=JSON.parse(await readFile(new URL('../public/female-trial-hair-catalogue.json',import.meta.url),'utf8'));
 assert(html.includes('data-trial-hair-catalogue="/female-trial-hair-catalogue.json"'));
 assert(!html.includes('trial-hair-open'));assert(!male.includes('data-trial-hair-catalogue'));
 assert.deepEqual(catalogue.hairs.map(x=>x.id),['female-trial-100','female-trial-101','female-trial-102','female-trial-103']);
 for(const item of catalogue.hairs){
  assert.equal(item.gender,'female');assert(item.reference.endsWith('.png'));assert(item.preview.endsWith('.webp'));
  assert(item.reference.startsWith('/assets/seedream-hairstyles/references/'));assert(item.preview.startsWith('/assets/seedream-hairstyles/previews/'));
  const bytes=await readFile(new URL('../public'+item.reference,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);
  const meta=await sharp(bytes).metadata();assert.equal(meta.format,'png');assert(meta.width>0&&meta.height>0);assert(meta.hasAlpha);
  const preview=await sharp(await readFile(new URL('../public'+item.preview,import.meta.url))).metadata();assert.equal(preview.format,'webp');assert.equal(preview.width,480);assert.equal(preview.height,480);
 }
 const {PRODUCTION_HAIR_CATALOG}=await import('../hairstyle-catalog.js');
 const {productionHair,THAI_FREE_FEMALE_HAIR_IDS,isTrialHairAllowed,downloadHairAllowed}=await import('../hairstyle-catalog.js');
 const {loadCatalogueHairGuide}=await import('../catalogue-hair-guide.js');
 for(const item of catalogue.hairs){const id=item.id.replace('female-trial-','seedream-'),live=productionHair(id);assert(live?.nativeFemaleGuide);assert.equal(live.src,item.preview);assert.equal(live.referenceSha256,item.sha256);assert(!THAI_FREE_FEMALE_HAIR_IDS.includes(id));assert(isTrialHairAllowed(id));assert(downloadHairAllowed(id));assert.equal(createHash('sha256').update(await loadCatalogueHairGuide(id,new URL('..',import.meta.url).pathname)).digest('hex'),item.sha256);}
});
