import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {captureFemaleFaceEvidence,FEMALE_FACE_OUTLINE} from '../female-preplaced-face-contract.js';
import {maleForeheadBrowEvidence} from '../female-reference-evidence-client.js';
import {BROW_IDS} from '../male-lab-forehead-pixels.js';
import {createCurrentMaleGuide,currentMaleCompositePayload} from '../male-current-composite.js';
import {maleTrialCatalogue,maleTrialHairReference} from '../male-trial-catalogue.js';
import {prepareMaleReferenceHair} from '../male-reference-hair.js';
import {nativeGarmentRegistration} from '../female-lab-fixed-guide.js';
import {createFemaleGarmentLayout} from '../female-portrait-layout.js';

test('male production and trial share the approved styles from the original reference PNGs',async()=>{
 const shared=await readFile(new URL('../public/seedream-pro-lab-catalogue.json',import.meta.url));
 const catalogue=await maleTrialCatalogue();
 assert.deepEqual(catalogue.hairs.map(item=>item.id),[200,201,202,86,28,29,30,31,32,33,34,36,37,67,68,69,70,82,83,84,85,87].map(id=>'seedream-'+id));
 assert.deepEqual(catalogue.outfits,JSON.parse(shared).outfits);
 for(const item of catalogue.hairs){
  assert.equal(item.reference,'/assets/male-hairstyles/references/'+item.id.slice(9)+'.png');
  const bytes=await readFile(new URL('../public'+item.reference,import.meta.url));
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);
  assert.equal(item.preview,'/assets/male-hairstyles/previews/'+item.id.slice(9)+'.webp');
  const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(data[3],0,'reference canvas should be transparent outside the portrait');
  const {calibration,brow}=maleTrialHairReference(bytes);
  for(const point of Object.values(calibration)){assert(point.x>0&&point.x<info.width);assert(point.y>0&&point.y<info.height);}
  const cleaned=await prepareMaleReferenceHair(bytes,brow);
  assert.equal(cleaned.info.width,info.width);
  assert.equal(cleaned.info.height,info.height);
  let visible=0;
  for(let i=0;i<data.length;i+=4){
   if(cleaned.data[i]!==data[i]||cleaned.data[i+1]!==data[i+1]||cleaned.data[i+2]!==data[i+2])assert.fail('Source hair colours changed');
   if(cleaned.data[i+3]>160)visible++;
  }
  assert(visible>1000,item.id);
  if(brow){
   const [left,top,right,bottom]=brow;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)assert.equal(cleaned.data[(y*info.width+x)*4+3],0);
  }
 }
 assert.deepEqual(await readFile(new URL('../public/seedream-pro-lab-catalogue.json',import.meta.url)),shared);
 assert.equal(maleTrialHairReference(Buffer.from('custom upload')),null);
 const html=await readFile(new URL('../public/male-production-lab.html',import.meta.url),'utf8');
 assert(html.includes('data-catalogue-url="/api/male-production-lab/catalogue"'));
});
test('shared brow evidence is complete and rejects incomplete coordinates',()=>{
 const landmarks=[];for(const id of BROW_IDS)landmarks[id]={x:.4,y:.3};
 assert.deepEqual(maleForeheadBrowEvidence(landmarks),BROW_IDS.map(()=>({x:.4,y:.3})));
 assert.equal(maleForeheadBrowEvidence([]),null);
 landmarks[BROW_IDS[0]].x=2;assert.equal(maleForeheadBrowEvidence(landmarks),null);
});
test('production shares the current male guide bytes and provider payload',async()=>{
 const landmarks=[];for(const [i,id] of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
 for(const [id,x,y] of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
 BROW_IDS.forEach((id,i)=>{landmarks[id]={x:i<10?.37:.63,y:.35};});
 const person=await sharp({create:{width:480,height:640,channels:3,background:'#ae806a'}}).composite([{input:await sharp({create:{width:100,height:70,channels:3,background:'#282322'}}).png().toBuffer(),left:190,top:110}]).png().toBuffer();
 const outfit=await readFile(new URL('../public/assets/government-uniforms/female-operational.png',import.meta.url));
 const hair=await readFile(new URL('../public/assets/male-hairstyles/references/82.png',import.meta.url));
 const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields:{femalePreplacedFace:JSON.stringify(captureFemaleFaceEvidence(landmarks,480,640)),maleForeheadBrows:JSON.stringify(maleForeheadBrowEvidence(landmarks))}};
 const {createMaleTrialGuide}=await import('../male-trial-guide.js');
 const {createMaleFemaleStyleGuide}=await import('../male-lab-female-style-guide.js');
 assert.equal(createCurrentMaleGuide,createMaleFemaleStyleGuide);
 const guide=await createCurrentMaleGuide(options),payload=await currentMaleCompositePayload(options);
 assert.equal(payload.image.length,1);
 assert(guide.equals(Buffer.from(payload.image[0].split(',')[1],'base64')));
 assert(!(await createMaleTrialGuide(options)).equals(guide));
 const earSource=await sharp(person).ensureAlpha().png().toBuffer();
 const withEars={...options,earSource};
 const guideWithEars=await createCurrentMaleGuide(withEars);
 assert(!guideWithEars.equals(guide),'male guide includes visible original ears when a source matte is supplied');
 const payloadWithEars=await currentMaleCompositePayload(withEars);
 assert(guideWithEars.equals(Buffer.from(payloadWithEars.image[0].split(',')[1],'base64')));
});
test('production and lab share the male catalogue preview measurement',async()=>{
 const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),lab=await readFile(new URL('../public/female-production-lab-guide.js',import.meta.url),'utf8');
 assert.ok(main.includes('maleLab?measureMaleCatalogueHairReference(selected?.id||THAI_FREE_MALE_HAIR_IDS[0])'));
 assert.ok(lab.includes('(male?measureMaleCatalogueHairReference:measureCatalogueHairReference)(form.elements.hair.dataset.catalogueId)'));
 assert.ok(main.includes("fd.append('labHairReference',JSON.stringify(reference))"));
 assert.ok(lab.includes("data.set('labHairReference',JSON.stringify(ref))"));
});

test('male neck fills the collar opening through both tips and preserves opaque cloth',async()=>{
 const face=JSON.parse(await readFile(new URL('./fixtures/male-approved-guide-evidence.json',import.meta.url),'utf8')).person;
 const person=await sharp({create:{width:face.width,height:face.height,channels:3,background:'#ab806c'}}).png().toBuffer();
 const ids=['interior-01','male-police-khaki','male-white-shirt-v132','khon-kaen-male','student-male-01'];
 const outfits=(await maleTrialCatalogue()).outfits.filter(outfit=>ids.includes(outfit.id));
 assert.equal(outfits.length,ids.length);
 for(const {id,reference} of outfits){
  const outfit=await readFile(new URL('../public'+reference,import.meta.url));
  const layout=await createFemaleGarmentLayout(outfit);
  const {x,y,width,height}=await nativeGarmentRegistration(outfit,layout,2);
  const cloth=await sharp(outfit).resize({width,height,fit:'fill'}).ensureAlpha().raw().toBuffer();
  const guide=await createCurrentMaleGuide({files:{person:[{buffer:person}],outfit:[{buffer:outfit}]},fields:{femalePreplacedFace:JSON.stringify(face)}});
  const {data,info}=await sharp(guide).raw().toBuffer({resolveWithObject:true});
  const center=Math.round(layout.centerX*2),span=layout.shoulderSpan*2,collar=layout.collarTopY*2;
  const clothAt=(px,py)=>((py-y)*width+px-x)*4;
  let openingPixels=0,missingPixels=0,alteredCloth=0,openingEnded=false;
  for(let py=Math.round(collar-span*.045);py<=Math.round(collar+span*.45);py++){
   for(let px=Math.ceil(center-span*.30);px<=Math.floor(center+span*.30);px++){
    const source=clothAt(px,py),pixel=(py*info.width+px)*4;
    if(cloth[source+3]===255&&!data.subarray(pixel,pixel+4).equals(cloth.subarray(source,source+4)))alteredCloth++;
   }
   if(openingEnded)continue;
   if(cloth[clothAt(center,py)+3]>=128){openingEnded=openingPixels>0;continue;}
   let left=center,right=center;
   while(left>center-span*.25&&cloth[clothAt(left,py)+3]<128)left--;
   while(right<center+span*.25&&cloth[clothAt(right,py)+3]<128)right++;
   if(left<=center-span*.25||right>=center+span*.25)continue;
   for(let px=left+1;px<right;px++){
    if(cloth[clothAt(px,py)+3]!==0)continue;
    const pixel=(py*info.width+px)*4;
    openingPixels++;
    // The antialiased edge of the original face can change rounding by a
    // few levels where it meets the flat neck backing.
    if(Math.abs(data[pixel]-171)>12||Math.abs(data[pixel+1]-128)>12||Math.abs(data[pixel+2]-108)>12)missingPixels++;
   }
  }
  assert(openingPixels>1000,id+' has a measured collar opening');
  assert(openingEnded,id+' reaches the closed end of the collar');
  assert.equal(missingPixels,0,id+' fills every transparent pixel between the collar edges');
  assert.equal(alteredCloth,0,id+' keeps the source cloth above the neck');
 }
});

test('approved male guide uses measured preview calibration when the matching catalogue PNG is selected',async()=>{
 const {person:face,reference}=JSON.parse(await readFile(new URL('./fixtures/male-approved-guide-evidence.json',import.meta.url),'utf8'));
 const [person,outfit,hair]=await Promise.all([
  readFile(new URL('../public/assets/home-previews/government-uniforms--male-operational-example.webp',import.meta.url)),
  readFile(new URL('../public/assets/government-uniforms/interior-02.png',import.meta.url)),
  readFile(new URL('../public/assets/male-hairstyles/references/33.png',import.meta.url))
 ]);
 const files={person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]};
 const fields={femalePreplacedFace:JSON.stringify(face),labHairReference:JSON.stringify(reference)};
 let fit;
 const guide=await createCurrentMaleGuide({files,fields,onHairFit:report=>{fit=report;}});
 assert.equal(fit?.method,'male-preview-calibrated');
 const payload=await currentMaleCompositePayload({files,fields});
 assert.deepEqual(payload.image,['data:image/png;base64,'+guide.toString('base64')]);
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

test('male guide serves the approved layout even for callers with no revision selector',async t=>{
 const express=(await import('express')).default;
 const {registerFemaleProductionLab}=await import('../female-production-lab.js');
 const {MALE_FEMALE_STYLE_GUIDE_REVISION,maleLabCacheRevision}=await import('../male-lab-contract.js');
 const points=[];for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;points[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)}}
 for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])points[id]={x,y};
 BROW_IDS.forEach((id,i)=>{points[id]={x:i<10?.37:.63,y:.35}});
 const person=await sharp({create:{width:480,height:640,channels:3,background:'#ae806a'}}).composite([{input:await sharp({create:{width:100,height:70,channels:3,background:'#282322'}}).png().toBuffer(),left:190,top:110}]).png().toBuffer();
 const outfit=await readFile(new URL('../public/assets/government-uniforms/interior-02.png',import.meta.url)),hair=await readFile(new URL('../public/assets/male-hairstyles/references/86.png',import.meta.url));
 const files={person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},face=JSON.stringify(captureFemaleFaceEvidence(points,480,640));
 const earSource=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).png().toBuffer();
 const app=express();let providerCalls=0;registerFemaleProductionLab(app,{removeBackground:async()=>earSource,fetchImpl:async()=>{providerCalls++;throw Error('guide must not call provider')}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(()=>{server.closeAllConnections();server.close()});
 const restored=await fetch('http://127.0.0.1:'+server.address().port+'/api/male-production-lab/catalogue');
 assert.equal(restored.status,200);assert.equal(restored.headers.get('cache-control'),'no-store');assert.deepEqual((await restored.json()).hairs.map(h=>h.id),(await maleTrialCatalogue()).hairs.map(h=>h.id));
 const expected=await createCurrentMaleGuide({files,fields:{femalePreplacedFace:face},earSource});
 for(const [query,legacy] of [['',true],['?guideStyle=female-v6',false]]){
  const fields={femalePreplacedFace:face,...(legacy?{maleForeheadBrows:JSON.stringify(maleForeheadBrowEvidence(points))}:{})};
  const form=new FormData();for(const [name,[file]]of Object.entries(files))form.set(name,new Blob([file.buffer],{type:'image/png'}),name+'.png');for(const [name,value]of Object.entries(fields))form.set(name,value);
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/api/male-production-lab/guide'+query,{method:'POST',body:form});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('x-idprom-guide-revision'),MALE_FEMALE_STYLE_GUIDE_REVISION);
  assert.equal(response.headers.get('x-idprom-hair-fit'),'male-anchor-fallback');
  assert.equal(response.headers.get('x-idprom-hair-scale-x'),response.headers.get('x-idprom-hair-scale-y'));
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),expected);
 }
 assert(maleLabCacheRevision(true,'male').includes(MALE_FEMALE_STYLE_GUIDE_REVISION));
 assert(!maleLabCacheRevision(true,'male',{forSubmission:true}).includes(MALE_FEMALE_STYLE_GUIDE_REVISION));
 assert.equal(providerCalls,0);
});

test('every current male PNG keeps its native layer without painting gaps on narrow, regular and wide face masks',async()=>{
 const {prepareFemaleFace}=await import('../female-preplaced-face.js');
 const {fitMaleLandmarkHair}=await import('../male-trial-landmark-fit.js');
 const {inspectMaleSideContact}=await import('./helpers/male-side-contact.js');
 const {labHeadAnchors}=await import('../female-lab-fixed-guide.js');
 const points=[];for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;points[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)}}
 for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])points[id]={x,y};
 const evidence=captureFemaleFaceEvidence(points,480,640);
 const person=await sharp(Buffer.from('<svg width="480" height="640"><defs><linearGradient id="s"><stop stop-color="#b08060"/><stop offset="1" stop-color="#dfb398"/></linearGradient></defs><rect width="480" height="640" fill="url(#s)"/><path d="M0 320L480 320" stroke="#996d55" stroke-width="2"/></svg>')).png().toBuffer();
 const face=await prepareFemaleFace(person,evidence);let openGapCases=0;
 const hairScale=.95/.97;
 for(const [width,height] of [[185,264],[213,246],[235,222]]){
  const target={left:Math.round(384-width/2),top:310,width,height,placed:await sharp(face).resize(width,height,{fit:'fill'}).png().toBuffer()};
  for(const item of (await maleTrialCatalogue()).hairs){
   const id=item.id,png=await readFile(new URL('../public'+item.reference,import.meta.url)),saved=Buffer.from(png);let layer;try{layer=await fitMaleLandmarkHair(png,target,evidence,1,hairScale)}catch(error){error.message+=' [style '+id+', face width '+width+']';throw error}
   const {calibration,hasEars}=maleTrialHairReference(png);
   const head=labHeadAnchors(target,evidence);
   const span=({left,right})=>Math.hypot(right.x-left.x,right.y-left.y);
   const originalScale=span(head)/span(calibration)*hairScale;
   if(hasEars){
    assert(layer.fitReport.q>originalScale*1.02,id+' hair must extend beyond the old temple fit');
    assert(layer.fitReport.q<=originalScale*1.20+1e-12,id+' crown enlargement remains bounded');
   }else{
    assert(layer.fitReport.q<=originalScale+1e-12,id+' non-ear references retain their original scale limit');
   }
   const contact=await inspectMaleSideContact(layer,target,evidence);
   assert.equal(layer.sideFill,undefined);assert.equal(layer.fitReport.sideFillPixels,0);if(contact.gaps>0)openGapCases++;assert(contact.checked>0);assert(contact.preserved>10000);
   assert(layer.fitReport.q>0);assert.equal(layer.fitReport.method,'forehead-temples');assert(Number.isFinite(layer.fitReport.anchorError));assert(Math.abs(layer.fitReport.a**2+layer.fitReport.b**2-layer.fitReport.q**2)<1e-10);assert(layer.fitReport.foreheadGap>=1&&layer.fitReport.foreheadGap<=target.height*.03);
   assert.deepEqual(png,saved,'native hair pixels must remain unedited');
  }
 }
 assert(openGapCases>0,'existing empty gaps must remain instead of receiving opaque skin pixels');
});

test('male guide uses temple width for scale and adjusts the hairline for different forehead heights',async()=>{
 const {fitMaleHairAnchors}=await import('../male-trial-landmark-fit.js');
 const template={forehead:{x:110,y:30},left:{x:30,y:110},right:{x:190,y:110}};
 const wearer={forehead:{x:380,y:318},left:{x:300,y:388},right:{x:460,y:388}};
 const low=fitMaleHairAnchors(template,wearer,240);
 const high=fitMaleHairAnchors(template,{...wearer,forehead:{...wearer.forehead,y:290}},240);
 assert.equal(low.q,1);
 assert.equal(high.q,low.q);
 assert.equal(high.tx,low.tx);
 assert(high.ty<low.ty-10);
 const wide=fitMaleHairAnchors(template,{...wearer,left:{x:280,y:388},right:{x:480,y:388}},240);
 assert.equal(wide.q,1.25);
 assert.equal(wide.b,0);
 assert.equal(wide.a,wide.q);
});

test('three head landmarks recover one scale, rotation and translation exactly',async()=>{
 const {fitUniformLandmarks}=await import('../male-trial-landmark-fit.js');
 const source=[{x:20,y:10},{x:0,y:50},{x:40,y:50}],scale=1.7,angle=.11,a=scale*Math.cos(angle),b=scale*Math.sin(angle);
 const target=source.map(p=>({x:a*p.x-b*p.y+200,y:b*p.x+a*p.y+300}));
 const fit=fitUniformLandmarks(source,target);
 for(const [key,expected]of Object.entries({a,b,q:scale,tx:200,ty:300}))assert(Math.abs(fit[key]-expected)<1e-9,key);
 assert(fit.anchorError<1e-9);
 assert.throws(()=>fitUniformLandmarks([{x:1,y:1},{x:1,y:1}],[{x:2,y:2},{x:3,y:3}]),/Invalid head anchor span/);
});

test('eye safety finds the least extra translation and never stretches the hair',async()=>{
 const {fitUniformLandmarks,keepHairOffEyes}=await import('../male-trial-landmark-fit.js');
 const source=[{x:50,y:0},{x:10,y:50},{x:90,y:50}],fit=fitUniformLandmarks(source,source),data=Buffer.alloc(100*80*4);
 for(let y=20;y<=30;y++)for(let x=0;x<100;x++)data[(y*100+x)*4+3]=255;
 const safe=keepHairOffEyes(fit,data,100,80,[{x:50,y:25}],15,source,source,3);
 assert.equal(safe.eyeLift,6);assert.equal(safe.eyeShiftX,0);assert.equal(safe.q,1);assert.equal(safe.a,1);assert.equal(safe.b,0);
 assert.throws(()=>keepHairOffEyes(fit,data,100,80,[{x:50,y:25}],0,source,source,0),/ปิดดวงตา/);
});
