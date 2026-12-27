import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {frameProductionLabFinal} from '../female-current-output.js';
import {preserveExactFemalePixels} from '../female-exact-matting.js';
import {FEMALE_LAB_PROCESS_VERSION as VERSION,FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {processProductionPortrait,validateProductionPortrait} from '../production-portrait-pipeline.js';
import {createMakeupRequestAudit} from '../makeup-generation-audit.js';
import {seedreamReviewPayload} from '../seedream-review-transport.js';
import {requestRunwayCompositePortrait} from '../runway-composite-provider.js';
import {FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_PROCESS_VERSION,FEMALE_NANO_RUNWAY_SETTINGS} from '../female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION,FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_FLASH_PROMPT,FEMALE_MUSE_IMAGE_SETTINGS,FEMALE_MUSE_FLASH_SETTINGS} from '../female-muse-flash-portrait.js';
import {femaleMuseFacePoseMismatch} from '../female-muse-face-pose.js';
import {portraitJobError} from '../src/portrait-job-error.js';
import {retouchFemaleSkinPixels} from '../female-natural-skin-retouch.js';
import {detectPortraitRetouchFace} from '../female-retouch-face-detection.js';
import {assertOpaqueGuideReference,runwayImageFixture} from './helpers/runway-image-fixture.js';
import {proLabPayload} from '../seedream-pro-lab.js';
import {THAI_OUTFIT_AI_VERSION,THAI_OUTFIT_APPEARANCE_VERSION} from '../thai-outfit-ai-policy.js';
import {THAI_BODY_GEOMETRY_VERSION} from '../thai-body-geometry-policy.js';
import {THAI_COLLARLESS_VERSION} from '../thai-collarless-version.js';
import {THAI_REAL_FACE_VERSION} from '../thai-real-face-policy.js';
import {THAI_PORTRAIT_POLISH_VERSION} from '../thai-portrait-polish.js';
import {THAI_COLLAR_CONTEXT_VERSION} from '../thai-collar-context.js';
import {THAI_FEMALE_HEAD_SIZE_VERSION} from '../thai-female-head-size.js';
import {ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION,englishTemplateBodyFinishForGender} from '../english-template-body-policy.js';
import {ENGLISH_OUTFIT_FIDELITY_VERSION} from '../english-outfit-fidelity-version.js';
import {ORIGINAL_PORTRAIT_AI_VERSION} from '../original-portrait-ai.js';
import {FEMALE_SINGLE_FINISH_VERSION} from '../female-single-finish-policy.js';
import {SOURCE_ORIGINAL_HAIR_ID} from '../source-original-hair.js';
import {MALE_LAB_PROCESS_VERSION,MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from '../male-lab-contract.js';
import {currentMaleCompositePayload} from '../male-current-composite.js';
const root=new URL('..',import.meta.url).pathname;
const base={faceIdentityBox:JSON.stringify([.2,.1,.8,.7]),thaiAdaptiveFaceGeometry:JSON.stringify({version:1,faceAspect:1.48,jawRatio:.75,eyeRatio:.53}),portraitMode:'female',femaleEyeStyle:'makeup',thaiWholeHeadGuideVersion:VERSION,thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,thaiOutfitAppearanceVersion:THAI_OUTFIT_APPEARANCE_VERSION,thaiBodyGeometryVersion:THAI_BODY_GEOMETRY_VERSION,thaiCollarlessVersion:THAI_COLLARLESS_VERSION,thaiRealFaceVersion:THAI_REAL_FACE_VERSION,thaiPortraitPolishVersion:THAI_PORTRAIT_POLISH_VERSION,thaiCollarContextVersion:THAI_COLLAR_CONTEXT_VERSION,thaiFemaleHeadSizeVersion:THAI_FEMALE_HEAD_SIZE_VERSION,englishStudioFinishVersion:ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION,englishOutfitFidelityVersion:ENGLISH_OUTFIT_FIDELITY_VERSION,portraitComposition:'en-outfit-body-v1',studioSkinVersion:ORIGINAL_PORTRAIT_AI_VERSION,femaleFinishSingleVersion:FEMALE_SINGLE_FINISH_VERSION,singlePassPortraitVersion:'single-pass-portrait-v1',hairReferenceVersion:'picker-hair-v1'};

import {captureFemaleFaceEvidence,FEMALE_FACE_OUTLINE,parseFemaleFaceEvidence,femaleFaceCropGeometry,preserveFemaleSourceRoll} from '../female-preplaced-face-contract.js';
import {productionLabPayload,productionLabPrompt} from '../female-production-lab.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from '../female-lab-flash-prompt.js';
import {prepareFemaleFace} from '../female-preplaced-face.js';
const landmarks=[];
for(const [i,id]of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
for(const [id,x,y]of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
const evidence=captureFemaleFaceEvidence(landmarks,480,640);
const png=await sharp({create:{width:480,height:640,channels:4,background:{r:176,g:143,b:127,alpha:.8}}}).png().toBuffer();
const input={buffer:png,mimetype:'image/png'};
const fields={...base,femalePreplacedFace:JSON.stringify(evidence),hairId:'seedream-14',neckOutfitReferencePath:'/assets/government-uniforms/female-operational.png'};

test('legacy Nano Banana 3 jobs still send one guide and frame native alpha without a second matte',async()=>{
 const width=1752,height=2336;
 const result=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <ellipse cx="876" cy="930" rx="323" ry="440" fill="#b08070"/>
  <path d="M290 1394 683 1170H1069L1462 1394 1638 2336H114Z" fill="#eceaf5"/>
 </svg>`)).png().toBuffer();
 const {requests,runwayGenerate}=runwayImageFixture([result]);
 const audit=createMakeupRequestAudit(args=>requestRunwayCompositePortrait(args,{generate:runwayGenerate}),{requirePolicy:true});
 const stages=[],mattes=[];
 const delivered=await processProductionPortrait({
  input,root,key:'inert',fields:{...fields,thaiWholeHeadGuideVersion:FEMALE_NANO_PROCESS_VERSION,femaleFrameVersion:'seedream-lab-preframed-v1'},
  requestPortrait:audit.requestPortrait,onStage:async stage=>stages.push(stage),
  removeBackground:async source=>{mattes.push(source);assert.deepEqual(source,input.buffer);return png;}
 });
 assert.equal(requests.length,1);
 const {referenceImages,promptText,...settings}=requests[0];
 assert.deepEqual(settings,FEMALE_NANO_RUNWAY_SETTINGS);
 assert.equal(promptText,FEMALE_NANO_PORTRAIT_PROMPT);
 assert.match(promptText,/cool translucent rosy-pink undertone, approximately 1\.5 shades brighter/);
 assert.match(promptText,/barely visible natural skin texture/);
 assert.match(promptText,/Retain the original degree of eyelid openness, including naturally relaxed or partially covered eyes/);
 assert.match(promptText,/Do not draw new eyelashes, eyeliner, eyelid creases or eyebrow contours/);
 assert.doesNotMatch(promptText,/\bimage\s*2\b/i);
 assert.equal(referenceImages.length,1);
 const reference=referenceImages[0].uri;
 assert.match(reference,/^data:image\/png;base64,/);
 const guide=Buffer.from(reference.split(',')[1],'base64');
 assert.notDeepEqual(guide,input.buffer);
 assert.equal((await sharp(guide).metadata()).format,'png');
 assert.deepEqual(stages,['preparing','generation','edges']);
 assert.equal(mattes.length,1);
 const {data,info}=await sharp(delivered).raw().toBuffer({resolveWithObject:true});
 assert.deepEqual([info.width,info.height,info.channels],[width,height,4]);
 const alpha=(x,y)=>data[(y*width+x)*4+3];
 const crown=Array.from({length:height},(_,y)=>y).find(y=>alpha(width/2,y)>=160);
 assert.ok(Math.abs(crown-height*.09)<4,`unexpected crown at row ${crown}`);
 assert.equal(alpha(0,0),0);
 assert.equal(alpha(0,height-1),255);
 assert.equal(alpha(width-1,height-1),255);
 assert.deepEqual(audit.snapshot(),{providerCalls:1,makeupPolicyVersion:FEMALE_NANO_PROCESS_VERSION});
});

test('current female jobs send one guide to Muse, finish the Muse result with Flash, and only matte and frame the finished pixels',async()=>{
 const width=1728,height=2304;
 const museResult=await sharp({create:{width:1344,height:1792,channels:3,background:'#928176'}}).png().toBuffer();
 const flashForeground=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <ellipse cx="864" cy="930" rx="323" ry="440" fill="#cda387"/>
  <path d="M290 1394 683 1170H1069L1462 1394 1638 2304H114Z" fill="#eceaf5"/>
 </svg>`)).png().toBuffer();
 const flashResult=await sharp(flashForeground).flatten({background:'#ffffff'}).png().toBuffer();
 const {requests,runwayGenerate}=runwayImageFixture([museResult,flashResult]);
 const audit=createMakeupRequestAudit(args=>requestRunwayCompositePortrait(args,{generate:runwayGenerate}),{requirePolicy:true});
 const stages=[],mattes=[];
 const delivered=await processProductionPortrait({
  input,root,key:'inert',fields:{...fields,thaiWholeHeadGuideVersion:FEMALE_MUSE_FLASH_PROCESS_VERSION,femaleFrameVersion:'seedream-lab-preframed-v1'},
  requestPortrait:audit.requestPortrait,onStage:async stage=>stages.push(stage),
  removeBackground:async source=>{mattes.push(source);return mattes.length===1?png:flashForeground;}
 });
 assert.equal(requests.length,2);
 const {referenceImages,...museRequest}=requests[0];
 assert.deepEqual(museRequest,{...FEMALE_MUSE_IMAGE_SETTINGS,promptText:FEMALE_MUSE_IMAGE_PROMPT});
 assert.equal(museRequest.promptText.length,6124);
 assert.match(museRequest.promptText,/Keep the original head angle and tilt\. Never mirror it\.$/);
 assert.equal(referenceImages.length,1);
 assert.match(referenceImages[0].uri,/^data:image\/png;base64,/);
 const guide=Buffer.from(referenceImages[0].uri.split(',')[1],'base64');
 assert.notDeepEqual(guide,input.buffer);
 const guideSize=await sharp(guide).metadata();
 assert.equal(guideSize.width*4,guideSize.height*3);
 assert.deepEqual(requests[1],{...FEMALE_MUSE_FLASH_SETTINGS,promptText:FEMALE_MUSE_FLASH_PROMPT,
  referenceImages:[{uri:'https://fixture.cloudfront.net/fixture-1.png'}]});
 assert.equal(requests[1].promptText.length,3995);
 assert.match(requests[1].promptText,/Keep the original head angle and tilt\. Never mirror it\.$/);
 assert.deepEqual(stages,['preparing','generation','flash','matting','edges']);
 assert.deepEqual(mattes,[input.buffer,flashResult]);
 const {png:unframed}=await preserveExactFemalePixels(flashResult,flashForeground);
 const expected=await frameProductionLabFinal(unframed,{headroom:.09,keepUnmeasurable:true});
 assert.deepEqual(delivered,expected);
 assert.deepEqual(audit.snapshot(),{providerCalls:2,makeupPolicyVersion:FEMALE_MUSE_FLASH_PROCESS_VERSION});
});

test('Muse guide keeps the signed source roll and asymmetric outline instead of leveling the eyes',()=>{
 const tilted=structuredClone(evidence);
 tilted.points[33].y=.37;
 tilted.points[263].y=.43;
 tilted.points[234].y=.46;
 tilted.points[454].y=.54;
 const legacy=femaleFaceCropGeometry(tilted);
 const source=femaleFaceCropGeometry(preserveFemaleSourceRoll(tilted));
 const a=source.polygon[FEMALE_FACE_OUTLINE.indexOf(234)];
 const b=source.polygon[FEMALE_FACE_OUTLINE.indexOf(454)];
 assert(legacy.angle>0);
 assert.equal(source.angle,0);
 assert(Math.abs((b.y-a.y)-(.54-.46)*tilted.height)<1e-10);
 assert(a.x<b.x);
});

test('pose checks allow small landmark variation and flag a clear change of turn or face proportions',()=>{
 const source={roll:1,turn:.104,lowerFace:1,width:2.2};
 assert.equal(femaleMuseFacePoseMismatch(source,{roll:2,turn:.07,lowerFace:1.07,width:2.1}),null);
 assert.equal(femaleMuseFacePoseMismatch(source,{...source,turn:-.09}),'turn');
 assert.equal(femaleMuseFacePoseMismatch(source,{...source,lowerFace:.62,width:1.9}),'proportions');
 assert.equal(femaleMuseFacePoseMismatch(source,null),null);
});

test('a reversed pose from Muse stops before Flash and a reversed pose from Flash stops before final matting',async()=>{
 const asset=new URL('../public/assets/government-uniforms/female-operational-example.jpg',import.meta.url);
 const source=await sharp(await readFile(asset)).rotate(16,{background:'#ecebeb'}).png().toBuffer();
 const flipped=await sharp(source).flop().png().toBuffer();
 const {width,height}=await sharp(source).metadata();
 const radians=16*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
 const points=Object.fromEntries(Object.entries(evidence.points).map(([id,p])=>{
  const x=(p.x-.5)*evidence.width,y=(p.y-.4)*evidence.height;
  return [id,{x:.5+(x*cos-y*sin)/width,y:.4+(x*sin+y*cos)/height}];
 }));
 const measured={...evidence,width,height,points};
 for(const stage of ['muse','flash']){
  const {requests,runwayGenerate}=runwayImageFixture(stage==='muse'?[flipped]:[source,flipped]);
  const matteSources=[];
  await assert.rejects(processProductionPortrait({
   input:{buffer:source,mimetype:'image/png'},root,key:'inert',
   fields:{...fields,femalePreplacedFace:JSON.stringify(measured),thaiWholeHeadGuideVersion:FEMALE_MUSE_FLASH_PROCESS_VERSION},
   requestPortrait:args=>requestRunwayCompositePortrait(args,{generate:runwayGenerate}),
   removeBackground:async input=>{matteSources.push(input);return input;}
  }),error=>{
   const decoded=portraitJobError(error.message);
   return error.status===422&&decoded.code==='FEMALE_FACE_POSE_MISMATCH'&&decoded.runwayStage===stage;
  });
  assert.equal(requests.length,stage==='muse'?1:2);
  assert.deepEqual(matteSources,[source]);
 }
});

test('local skin finish evens rough cheek texture and keeps fine detail and protected pixels',async()=>{
 const width=500,height=640;
 const face={box:{x:150,y:126,w:200,h:260},points:[
  {x:205,y:227},{x:295,y:227},{x:250,y:278},{x:218,y:322},{x:282,y:322}
 ]};
 for(const complexion of [[223,186,169],[102,74,58]]){
  const source=Buffer.alloc(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   if(y<115||x<132||x>367)continue;
   const p=(y*width+x)*4;
   const shadow=-17*Math.exp(-((x-195)**2+(y-285)**2)/65);
   const detail=x%4===0||x%4===1?3:-3;
   const roughness=x>265?16*Math.sin((x-306)*2*Math.PI/18):0;
   const color=y<450?complexion.map(c=>Math.round(c+shadow+detail+roughness)):[225,225,240];
   source.set([...color,255],p);
  }
  const result=await retouchFemaleSkinPixels(source,width,height,face);
  assert.notStrictEqual(result,source);
  const red=(buffer,x,y)=>buffer[(y*width+x)*4];
  assert(red(result,195,285)>red(source,195,285),'the small cheek shadow is lifted');
  const texture=buffer=>{
   let total=0;
   for(let y=272;y<306;y++)for(let x=189;x<207;x+=4)total+=red(buffer,x,y)-red(buffer,x+1,y);
   return total;
  };
  const beforeTexture=texture(source),afterTexture=texture(result);
  assert(afterTexture>beforeTexture*.93&&afterTexture<beforeTexture*1.2,'fine texture retains its contrast');
  const coarseTexture=buffer=>{
   let total=0;
   for(let y=267;y<305;y++)for(let x=294;x<330;x++)total+=red(buffer,x,y)*Math.sin((x-306)*2*Math.PI/18);
   return total;
  };
  assert(coarseTexture(result)<coarseTexture(source)*.88,'coarse contrast is visibly reduced');
  for(let i=0;i<source.length;i+=4){
   assert.equal(result[i+3],source[i+3]);
   for(let channel=0;channel<3;channel++)assert.ok(Math.abs(result[i+channel]-source[i+channel])<=12);
  }
  for(const [x,y,w,h] of [[145,199,210,45],[232,257,35,49],[205,315,90,25],[0,450,width,190]]){
   for(let row=y;row<y+h;row++){
    const start=(row*width+x)*4,end=start+w*4;
    assert.deepEqual(result.subarray(start,end),source.subarray(start,end));
   }
  }
  const uncertain={...face,points:[face.points[0],{x:295,y:270},...face.points.slice(2)]};
  assert.strictEqual(await retouchFemaleSkinPixels(source,width,height,uncertain),source);
 }
});

test('bundled local detector leaves portraits without clear face landmarks unretouched',async()=>{
 const width=480,height=640,pixels=Buffer.alloc(width*height*4,128);
 assert.equal(await detectPortraitRetouchFace(pixels,width,height),null);
});

test('an opaque Nano Banana output fails instead of delivering or submitting another job',async()=>{
 const opaque=await sharp({create:{width:480,height:640,channels:4,background:'#f2d5ca'}}).png().toBuffer();
 const {requests,runwayGenerate}=runwayImageFixture([opaque]);
 await assert.rejects(requestRunwayCompositePortrait({
  key:'inert',prompt:FEMALE_NANO_PORTRAIT_PROMPT,femaleNanoGuide:png,singleAttempt:true
 },{generate:runwayGenerate}),/RUNWAY_ALPHA_INVALID \[nano\]/);
 assert.equal(requests.length,1);
});

test('explicit original hair uses the source mask in both production guides while legacy original stays a default',async()=>{
 const mask=await sharp({create:{width:480,height:640,channels:4,background:'transparent'}})
  .composite([{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640"><ellipse cx="240" cy="190" rx="150" ry="125" fill="white"/></svg>')}]).png().toBuffer();
 const {hairReferenceVersion,...female}=fields;
 const male={portraitMode:'male',femaleEyeStyle:'natural',thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,portraitComposition:'en-outfit-body-v1',
  englishStudioFinishVersion:englishTemplateBodyFinishForGender('male'),
  maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,femalePreplacedFace:fields.femalePreplacedFace,neckOutfitReferencePath:'/assets/government-uniforms/interior-02.png'};
 for(const [request,payload] of [[female,productionLabPayload],[male,currentMaleCompositePayload]]){
  const selected={...request,hairId:SOURCE_ORIGINAL_HAIR_ID,sourceHairMask:mask.toString('base64')};
  const outfit=await readFile(root+'public'+request.neckOutfitReferencePath);
  const expected=await payload({originalHairMask:mask,earSource:png,files:{person:[input],outfit:[{buffer:outfit}]},fields:selected});
  assert.throws(()=>validateProductionPortrait(input,{...selected,sourceHairMask:undefined}),/ทรงผมเดิม/);
  assert.doesNotThrow(()=>validateProductionPortrait(input,{...request,hairId:'original'}));
  let calls=0;
  await processProductionPortrait({input,fields:selected,root,key:'inert',removeBackground:async()=>png,requestPortrait:async args=>{
   if(++calls===1)assert.deepEqual((args.preparedFemalePayload||args.preparedMalePayload).image,expected.image);
   else assert.deepEqual(args.portrait,png);
   return {png};
  }});
  assert.equal(calls,2);
 }
});

test('current composite uses valid measured landmarks even when the legacy body ratios are absent or out of range',()=>{
 const noLegacyRatios={...fields};
 delete noLegacyRatios.thaiAdaptiveFaceGeometry;
 assert.equal(validateProductionPortrait(input,noLegacyRatios).id,'seedream-14');
 const oldBodyRatios=JSON.stringify({version:1,faceAspect:.91,jawRatio:.75,eyeRatio:.53});
 assert.equal(validateProductionPortrait(input,{...noLegacyRatios,thaiAdaptiveFaceGeometry:oldBodyRatios}).id,'seedream-14');
 const {thaiWholeHeadGuideVersion,...legacy}=fields;
 assert.throws(()=>validateProductionPortrait(input,{...legacy,thaiAdaptiveFaceGeometry:oldBodyRatios}),/วัดสัดส่วน/);
});

test('missing or invalid face evidence fails before provider, never falls back to old prompts',async()=>{
 let calls=0;const requestPortrait=async()=>{calls++;throw Error('UNEXPECTED_CALL');};
 for(const raw of [undefined,'{}',JSON.stringify({...evidence,width:12}),JSON.stringify({...evidence,width:600})]){
  await assert.rejects(processProductionPortrait({input,fields:{...fields,femalePreplacedFace:raw},root,key:'inert',requestPortrait,removeBackground:async()=>png}));
 }
 assert.equal(calls,0);
});

test('live creation and hair changes use the calibrated Lab guide and 5.5-to-Flash request sequence',async()=>{
 const mask=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).png().toBuffer();
 const finishedMatte=await sharp({create:{width:478,height:638,channels:4,background:'#fff'}}).extend({left:1,right:1,top:1,bottom:1,background:'#00000000'}).png().toBuffer();
 for(const [path,id,file]of [['job-uniforms/female-job-navy-notch-white-shirt.png','seedream-80','80.png'],['government-uniforms/female-operational.png','seedream-81','81.png'],['gown-uniforms/kmitl-female.png','seedream-79','79.png'],['student-uniforms/female-01.png','seedream-24','24.png']]){
  const outfit=await readFile(root+'public/assets/'+path),hair=await readFile(root+'public/assets/seedream-hairstyles/references/'+file);
  const options={prompt:productionLabPrompt(),files:{person:[input],outfit:[{buffer:outfit,originalname:path.split('/').at(-1)}],hair:[{buffer:hair}]},fields:{...fields,hairId:id},earSource:mask};
  const expected={...await productionLabPayload(options),prompt:FEMALE_PORTRAIT_PROMPT};
  assert.equal(expected.model,'dola-seedream-5-5-261028');assert.equal(expected.size,'1728x2304');assert.equal(expected.image.length,1);
  let calls=0,mattes=0;const audit=createMakeupRequestAudit(async args=>{
   calls++;assert.equal(args.singleAttempt,true);
   if(calls===1)assert.deepEqual(seedreamReviewPayload(args),expected);
   else {assert.equal(calls,2);assert.equal(args.prompt,PRODUCTION_LAB_FLASH_PROMPT);assert.deepEqual(args.portrait,png);assert.equal(args.outputSize,'1728x2304');assert.equal(args.femaleFinishingVersion,VERSION);assert.equal(seedreamReviewPayload(args).model,'dola-seedream-5-0-flash-260915');}
   return {png};
  },{requirePolicy:true});
  const version=id==='seedream-24'?'thai-female-exact-composite55-flash-v16-lab-v19':id==='seedream-81'?'thai-female-exact-composite55-flash-v17-pixel-calibration':VERSION;
  await processProductionPortrait({input,fields:{...fields,thaiWholeHeadGuideVersion:version,hairId:id,sourceJobId:'previous-completed-job',creditKind:'hairstyle',neckOutfitReferencePath:'/assets/'+path},root,key:'inert',removeBackground:async()=>++mattes===1?mask:finishedMatte,requestPortrait:audit.requestPortrait});
  assert.equal(calls,2);assert.equal(audit.snapshot().providerCalls,2);assert.equal(audit.snapshot().makeupPolicyVersion,VERSION);
 }
});

test('production preserves the full matted result after separate source-ear and final-result matting',async()=>{
 const {productionLabResult}=await import('../female-production-lab.js');
 const {compositeFemaleLabBackground}=await import('../female-lab-output.js');
 const mask=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).composite([{input:await sharp({create:{width:360,height:570,channels:4,background:'#fff'}}).png().toBuffer(),left:60,top:50}]).png().toBuffer();
 let calls=0,mattes=0;const audit=createMakeupRequestAudit(async()=>{calls++;return {png};},{requirePolicy:true});
 const main=await processProductionPortrait({input,fields,root,key:'inert',removeBackground:async()=>{mattes++;return mask;},requestPortrait:audit.requestPortrait});
 assert.equal(calls,2);assert.equal(mattes,2);assert.deepEqual(main,(await preserveExactFemalePixels(png,mask)).png,'The production master must retain every original matted pixel');assert.deepEqual(await compositeFemaleLabBackground(await frameProductionLabFinal(main)),await productionLabResult(png,async()=>mask));
});

test('Flash failure stops before final-result matting, fallback or extra generation',async()=>{
 let calls=0,mattes=0;const audit=createMakeupRequestAudit(async()=>{if(++calls===2)throw Error('inert_flash_failure');return {png};},{requirePolicy:true});
 await assert.rejects(processProductionPortrait({input,fields,root,key:'inert',removeBackground:async()=>{mattes++;return png;},requestPortrait:audit.requestPortrait}),/inert_flash_failure/);
 assert.equal(calls,2);assert.equal(mattes,1);
});

test('valid high-detail source over SVG attribute limit still prepares exact face guide',async()=>{
 const width=1800,height=1800;
 const source=await sharp(randomBytes(width*height*3),{raw:{width,height,channels:3}}).png().toBuffer();
 assert(source.length*4/3>10000000);
 const face=await prepareFemaleFace(source,captureFemaleFaceEvidence(landmarks,width,height));
 const metadata=await sharp(face).metadata();assert.equal(metadata.format,'png');assert(metadata.width>0&&metadata.height>0);
 const {data,info}=await sharp(face).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(data[3],0);assert(data.some((value,index)=>index%info.channels===3&&value>200));
});

test('previous generated portrait cannot replace selected hair PNG in exact Thai requests',async()=>{
 let calls=0;
 for(const extra of [{keepCurrentHair:'1'},{preserveHairJobId:'previous-job'}])await assert.rejects(processProductionPortrait({input,fields:{...fields,...extra},root,key:'inert',currentHair:png,removeBackground:async()=>png,requestPortrait:async()=>{calls++;return {png};}}));
 assert.equal(calls,0);
});

test('repeated hairstyle edits use the original upload and exact selected PNG in a reproducible composite',async()=>{
 const outfit=await readFile(root+'public/assets/government-uniforms/female-operational.png'),guides=new Map();let calls=0;
 const hash=value=>createHash('sha256').update(value).digest('hex');
 for(const n of [80,79,80,79]){
  const id='seedream-'+n,hair=await readFile(root+'public/assets/seedream-hairstyles/references/'+n+'.png');
  const selectedFields={...fields,hairId:id};
  const mask=await sharp({create:{width:478,height:638,channels:4,background:'#fff'}}).extend({left:1,right:1,top:1,bottom:1,background:'#00000000'}).png().toBuffer();
  const expected={...await productionLabPayload({prompt:productionLabPrompt(),files:{person:[input],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields:selectedFields,earSource:mask}),prompt:FEMALE_PORTRAIT_PROMPT};
  const digest=hash(expected.image[0]);if(guides.has(n))assert.equal(digest,guides.get(n));else guides.set(n,digest);
  let stage=0;const audit=createMakeupRequestAudit(async request=>{calls++;stage++;if(stage===1)assert.equal(hash(JSON.stringify(seedreamReviewPayload(request))),hash(JSON.stringify(expected)));else {assert.equal(stage,2);assert.equal(request.prompt,PRODUCTION_LAB_FLASH_PROMPT);assert.deepEqual(request.portrait,png);}return {png};},{requirePolicy:true});
  await processProductionPortrait({input,fields:{...selectedFields,sourceJobId:'previous-completed-job',creditKind:'hairstyle'},root,key:'inert',currentHair:Buffer.from('must not become reference'),removeBackground:async()=>mask,requestPortrait:audit.requestPortrait});
 }
 assert.notEqual(guides.get(79),guides.get(80));assert.equal(calls,8);
});

test('the live renderer and female trial share guide bytes with their own prompts and stage counts',async t=>{
 const {default:express}=await import('express');
 const {registerFemaleProductionLab,productionLabResult}=await import('../female-production-lab.js');
 const {randomUUID}=await import('node:crypto');
 const outfit=await readFile(root+'public'+fields.neckOutfitReferencePath),hair=await readFile(root+'public/assets/seedream-hairstyles/references/100.png');
 const labHairReference=await readFile(new URL('./fixtures/female-hair-preview-100.json',import.meta.url),'utf8');
 const selected={...fields,hairId:'seedream-100',labHairReference};
 const seedreamOutput=await sharp({create:{width:480,height:640,channels:3,background:'#b2806b'}}).png().toBuffer();
 const final=await sharp({create:{width:480,height:640,channels:3,background:'#c17a65'}}).png().toBuffer();
 const mask=await sharp({create:{width:450,height:600,channels:4,background:'#fff'}}).extend({left:15,right:15,top:20,bottom:20,background:'#00000000'}).png().toBuffer();
 const main=runwayImageFixture([seedreamOutput,final]),lab=runwayImageFixture([seedreamOutput]);
 const audit=createMakeupRequestAudit(args=>requestRunwayCompositePortrait(args,{generate:main.runwayGenerate}),{requirePolicy:true});
 const emptyEarSource=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).png().toBuffer();
 await processProductionPortrait({input,fields:selected,root,key:'inert-key',removeBackground:async source=>{if(source.equals(png))return emptyEarSource;assert.deepEqual(source,final);return mask;},requestPortrait:audit.requestPortrait});
 const app=express();registerFemaleProductionLab(app,{runwayGenerate:lab.runwayGenerate,removeBackground:async source=>{if(source.equals(png))return emptyEarSource;assert.deepEqual(source,seedreamOutput);return mask;}});
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+'/api/female-production-lab',form=new FormData();
 for(const [name,buffer]of [['person',png],['outfit',outfit],['hair',hair]])form.set(name,new Blob([buffer],{type:'image/png'}),name+'.png');form.set('femalePreplacedFace',JSON.stringify(evidence));form.set('hairId','female-trial-100');form.set('labHairReference',labHairReference);
 const response=await fetch(base+'/guide',{method:'POST',body:form});assert.equal(response.status,200);assert.equal(response.headers.get('x-idprom-hair-fit'),'pixel-calibrated-v6');const guide=Buffer.from(await response.arrayBuffer());
 const id=randomUUID(),submit=new FormData();submit.set('key','inert-key');submit.set('requestId',id);submit.set('guide',new Blob([guide],{type:'image/png'}),'guide.png');
 assert.equal((await fetch(base,{method:'POST',body:submit})).status,202);
 let delivered;for(let n=0;n<200;n++){delivered=await fetch(base+'/'+id);if(delivered.status!==202)break;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(delivered.status,200);
 const [{referenceImages:mainReferences,...mainBase},mainFlash]=main.requests;
 const [{referenceImages:labReferences,...labBase}]=lab.requests;
 assert.equal(mainBase.promptText,FEMALE_PORTRAIT_PROMPT);
 assert.equal(mainFlash.promptText,PRODUCTION_LAB_FLASH_PROMPT);
 assert.equal(labBase.promptText,productionLabPrompt());
 assert.deepEqual(mainBase,{...labBase,promptText:FEMALE_PORTRAIT_PROMPT});
 assert.equal(mainReferences.length,1);
 assert.deepEqual(labReferences,[{uri:'data:image/png;base64,'+guide.toString('base64')}]);
 assert.deepEqual(mainReferences,labReferences);
 assert.equal(main.requests.length,2);assert.equal(lab.requests.length,1);assert.equal(audit.snapshot().providerCalls,2);assert.equal(audit.snapshot().makeupPolicyVersion,VERSION);
 assert.deepEqual(await productionLabResult(seedreamOutput,async()=>mask),Buffer.from(await delivered.arrayBuffer()));
});

test('finishing audit rejects a wrong source image or duplicate Flash before contacting the provider',async()=>{
 let calls=0;
 const audit=createMakeupRequestAudit(async()=>{calls++;return {png};},{requirePolicy:true});
 await audit.requestPortrait({prompt:FEMALE_PORTRAIT_PROMPT,preparedFemalePayload:{prompt:FEMALE_PORTRAIT_PROMPT},femalePreplacedVersion:VERSION});
 const finish={prompt:PRODUCTION_LAB_FLASH_PROMPT,portrait:png,femaleFinishingVersion:VERSION,outputSize:'1728x2304',singleAttempt:true};
 assert.throws(()=>seedreamReviewPayload({...finish,prompt:'previous Flash prompt'}),/Invalid current female Flash payload/);
 assert.throws(()=>seedreamReviewPayload({...finish,hair:png}),/Invalid current female Flash payload/);
 await assert.rejects(audit.requestPortrait({...finish,portrait:Buffer.from('wrong-image')}),/Invalid composite finishing sequence/);assert.equal(calls,1);
 await audit.requestPortrait(finish);await assert.rejects(audit.requestPortrait(finish),/Invalid composite finishing sequence/);assert.equal(calls,2);
});


test('current male live outfit matches the lab guide, both model requests and final framing',async()=>{
 const {MALE_LAB_PROCESS_VERSION,MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT}=await import('../male-lab-contract.js');
 const {createCurrentMaleGuide,currentMaleCompositePayload}=await import('../male-current-composite.js');
 const {englishTemplateBodyFinishForGender}=await import('../english-template-body-policy.js');
 const {productionLabResult}=await import('../female-production-lab.js');
 const {compositeFemaleLabBackground}=await import('../female-lab-output.js');
 const outfitPath='/assets/job-uniforms/male-job-navy-three-piece-burgundy-tie.png',hair=await readFile(root+'public/assets/male-hairstyles/references/33.png'),outfit=await readFile(root+'public'+outfitPath);
 const f={portraitMode:'male',femaleEyeStyle:'natural',interfaceLanguage:'en',portraitComposition:'en-outfit-body-v1',englishStudioFinishVersion:englishTemplateBodyFinishForGender('male'),neckOutfitReferencePath:outfitPath,maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,hairId:'seedream-33',hairReferenceVersion:'picker-hair-v1',femalePreplacedFace:JSON.stringify(evidence)};
 const mask=await sharp({create:{width:480,height:640,channels:4,background:'#00000000'}}).composite([{input:await sharp({create:{width:360,height:570,channels:4,background:'#fff'}}).png().toBuffer(),left:60,top:50}]).png().toBuffer();
 const earSource=await sharp(png).ensureAlpha().png().toBuffer();
 const options={files:{person:[input],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields:f};
 const guide=await createCurrentMaleGuide({...options,earSource});
 const withoutEars=await createCurrentMaleGuide(options);
 assert(!guide.equals(withoutEars),'Male guide with a selected hairstyle must retain visible original ear skin');
 const expected=await currentMaleCompositePayload({files:{guide:[{buffer:guide}]}});
 let calls=0,mattes=0;const stages=[];
 const result=await processProductionPortrait({input,fields:{...f,femaleFrameVersion:'seedream-lab-preframed-v1'},root,key:'inert',onStage:async s=>stages.push(s),requestPortrait:async args=>{calls++;assert.equal(args.singleAttempt,true);if(calls===1){assert.equal(args.prompt,MALE_LAB_PROMPT);assert.deepEqual(seedreamReviewPayload(args),expected);}else{assert.equal(calls,2);assert.equal(args.prompt,MALE_LAB_FLASH_PROMPT);assert.deepEqual(args.portrait,png);assert.equal(args.outputSize,'1728x2304');assert.equal(seedreamReviewPayload(args).model,'dola-seedream-5-0-flash-260915');}return {png};},removeBackground:async()=>{mattes++;return mattes===1?earSource:mask;}});
 assert.equal(calls,2);assert.equal(mattes,2);assert.deepEqual(stages,['preparing','generation','flash','matting','edges']);assert.deepEqual(await compositeFemaleLabBackground(result),await productionLabResult(png,async()=>mask));
});


test('male composite accepts every current uploaded hairstyle and rejects retired or mismatched references',async()=>{
 const {resolveMaleCompositeHair}=await import('../male-current-composite.js');
 const {productionHair}=await import('../hairstyle-catalog.js');
 for(const i of [28,29,30,31,32,33,34,36,37,67,68,69,70,82,83,84,85,86,87,200,201,202]){const selected=productionHair('seedream-'+i);assert.equal(resolveMaleCompositeHair(selected).file,i+'.png');}
 assert.equal(resolveMaleCompositeHair(null).id,'seedream-33');
 assert.equal(resolveMaleCompositeHair(null,{interfaceLanguage:'en'}).id,'seedream-33');
 assert.equal(resolveMaleCompositeHair(null,{interfaceLanguage:'en',thaiOutfitAiVersion:'th-full-outfit-ai-v1'}).id,'seedream-33');
 for(const id of [66,71,72,73,74,75,76,77,78])assert.throws(()=>resolveMaleCompositeHair(productionHair('seedream-'+id)));
 assert.throws(()=>resolveMaleCompositeHair({...productionHair('seedream-33'),file:'99.png'}));
});

test('new male hairstyles keep their references and use the regular production prompts',async()=>{
 const {COMPACT_MALE_HAIR_CATALOG}=await import('../english-male-hair-catalog.js');
 const outfitPath='/assets/job-uniforms/male-job-navy-three-piece-burgundy-tie.png';
 const outfit=await readFile(root+'public'+outfitPath);
 const mask=await sharp({create:{width:360,height:570,channels:4,background:'#fff'}}).extend({left:60,right:60,top:50,bottom:20,background:'#00000000'}).png().toBuffer();
 const baseFields={portraitMode:'male',femaleEyeStyle:'natural',thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,
  portraitComposition:'en-outfit-body-v1',englishStudioFinishVersion:englishTemplateBodyFinishForGender('male'),
  neckOutfitReferencePath:outfitPath,maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,hairReferenceVersion:'picker-hair-v1',femalePreplacedFace:JSON.stringify(evidence)};
 for(const [index,hair] of COMPACT_MALE_HAIR_CATALOG.entries()){
  const requestFields={...baseFields,hairId:hair.id,...(index?{creditKind:'hairstyle'}:{})};
  assert.equal(validateProductionPortrait(input,requestFields).id,hair.id);
  assert.equal(validateProductionPortrait(input,{...requestFields,maleLabProcessVersion:undefined}).id,hair.id);
  const {requests,runwayGenerate}=runwayImageFixture([png,png]);
  const requestPortrait=args=>requestRunwayCompositePortrait(args,{generate:runwayGenerate});
  const stages=[];
  await processProductionPortrait({input,fields:requestFields,root,key:'inert',removeBackground:async()=>mask,requestPortrait,onStage:async stage=>{stages.push(stage);}});
  const hairPng=await readFile(root+'public/assets/male-hairstyles/references/'+hair.file);
  const guide=await currentMaleCompositePayload({files:{person:[input],outfit:[{buffer:outfit}],hair:[{buffer:hairPng}]},fields:requestFields,earSource:mask});
  assert.deepEqual(stages,['preparing','generation','flash','matting','edges']);
  assert.deepEqual(requests.map(({model,promptText})=>[model,promptText]),[
   ['seedream5.5',MALE_LAB_PROMPT],['seedream5_flash',MALE_LAB_FLASH_PROMPT]
  ]);
  for(const {promptText} of requests)assert(promptText.length<=4000);
  await assertOpaqueGuideReference(requests[0].referenceImages,Buffer.from(guide.image[0].split(',')[1],'base64'));
  assert.deepEqual(requests[1].referenceImages,[{uri:'https://fixture.cloudfront.net/fixture-1.png'}]);
 }
});

test('the replacement khaki outfits send a plain RGB guide with the standard portrait requests',async()=>{
 const outfitRoot='/assets/government-uniforms/';
 const femaleKhaki=['operational','academic','senior','employee'].map(level=>({...fields,neckOutfitReferencePath:outfitRoot+'female-khaki-'+level+'.png'}));
 const police={portraitMode:'male',femaleEyeStyle:'natural',thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,
  portraitComposition:'en-outfit-body-v1',englishStudioFinishVersion:englishTemplateBodyFinishForGender('male'),
  neckOutfitReferencePath:outfitRoot+'male-police-khaki.png',maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,
  hairId:'seedream-33',hairReferenceVersion:'picker-hair-v1',femalePreplacedFace:JSON.stringify(evidence)};
 for(const selected of [...femaleKhaki,police]){
  const {requests,runwayGenerate}=runwayImageFixture([png,png]);
  let guide;
  const requestPortrait=args=>{
   const base=args.preparedFemalePayload??args.preparedMalePayload;
   if(base)guide=Buffer.from(base.image[0].split(',')[1],'base64');
   return requestRunwayCompositePortrait(args,{generate:runwayGenerate});
  };
  await processProductionPortrait({input,fields:selected,root,key:'inert',removeBackground:async()=>png,requestPortrait});
  const male=selected.portraitMode==='male';
  assert.deepEqual(requests.map(({model,promptText})=>[model,promptText]),[
   ['seedream5.5',male?MALE_LAB_PROMPT:FEMALE_PORTRAIT_PROMPT],
   ['seedream5_flash',male?MALE_LAB_FLASH_PROMPT:PRODUCTION_LAB_FLASH_PROMPT]
  ]);
  await assertOpaqueGuideReference(requests[0].referenceImages,guide);
  assert.deepEqual(requests[1].referenceImages,[{uri:'https://fixture.cloudfront.net/fixture-1.png'}]);
 }
});

test('new female live output is the same framed transparent foreground as the lab',async()=>{
 const {productionLabResult}=await import('../female-production-lab.js');
 const {compositeFemaleLabBackground}=await import('../female-lab-output.js');
 const mask=await sharp({create:{width:450,height:600,channels:4,background:'#fff'}}).extend({left:15,right:15,top:20,bottom:20,background:'#00000000'}).png().toBuffer();
 const main=await processProductionPortrait({input,fields:{...fields,femaleFrameVersion:'seedream-lab-preframed-v1'},root,key:'inert',removeBackground:async()=>mask,requestPortrait:async()=>({png})});
 const expected=await frameProductionLabFinal((await preserveExactFemalePixels(png,mask)).png);
 assert.deepEqual(main,expected);
 assert.deepEqual(await compositeFemaleLabBackground(main),await productionLabResult(png,async()=>mask));
});

test('native details are restored before framing both live full-outfit results',async()=>{
 const {MALE_LAB_PROCESS_VERSION}=await import('../male-lab-contract.js');
 const {englishTemplateBodyFinishForGender}=await import('../english-template-body-policy.js');
 const {restoreAcademicUniformDetails}=await import('../academic-uniform-details.js');
 const mask=await sharp({create:{width:450,height:610,channels:4,background:'#fff'}}).extend({left:15,right:15,top:15,bottom:15,background:'#00000000'}).png().toBuffer();
 const foreground=(await preserveExactFemalePixels(png,mask)).png;
 const unchanged=await frameProductionLabFinal(foreground);
 for(const [portraitMode,template] of [
  ['female','/assets/student-uniforms/female-msu.png'],
  ['male','/assets/gown-uniforms/kmitl-male.png'],
  ['female','/assets/government-uniforms/female-government-employee.png'],
  ['male','/assets/government-uniforms/male-government-employee.png']
 ]){
  const female=portraitMode==='female';
  const request={
   ...fields,portraitMode,neckOutfitReferencePath:template,femaleFrameVersion:'seedream-lab-preframed-v1',
   ...(female?{}:{thaiWholeHeadGuideVersion:undefined,femaleFinishSingleVersion:undefined,studioSkinVersion:undefined,maleLabProcessVersion:MALE_LAB_PROCESS_VERSION,
    hairId:'seedream-33',femaleEyeStyle:'natural',englishStudioFinishVersion:englishTemplateBodyFinishForGender('male')})
  };
  const output=await processProductionPortrait({input,fields:request,root,key:'inert',removeBackground:async()=>mask,requestPortrait:async()=>({png})});
  const expected=await frameProductionLabFinal(await restoreAcademicUniformDetails(foreground,template));
  assert.deepEqual(output,expected,template);
  assert(!unchanged.equals(output),template);
 }
});
