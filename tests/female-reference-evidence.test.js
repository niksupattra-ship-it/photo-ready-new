import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {FEMALE_FACE_OUTLINE,captureFemaleFaceEvidence} from '../female-preplaced-face-contract.js';
import {createPortraitGuideAnalyzer} from '../src/portrait-guide-face.js';
import {createFemaleReferenceAnalyzer} from '../female-reference-evidence-client.js';
test('shared female analyzer measures each source once and forwards the complete worker measurement',async()=>{
 const file=new Blob(['person']),other=new Blob(['person']);let calls=0,closed=0;
 const measurement={evidence:{version:'fixture'},landmarks:[{x:.5,y:.4}],width:480,height:640};
 const measure=createFemaleReferenceAnalyzer({createWorker:()=>{calls++;return {terminate(){closed++},postMessage(message){assert.equal(message.evidenceOnly,true);queueMicrotask(()=>this.onmessage({data:measurement}));}}}});
 const a=measure(file),b=measure(file);assert.equal(a,b);assert.equal(await a,measurement);assert.equal(await measure(file),measurement);assert.equal(calls,1);assert.equal(closed,1);
 await measure(other);assert.equal(calls,2);
});
test('failed shared face analysis can retry without retaining a failed cache entry',async()=>{
 let calls=0,closed=0;
 const measure=createFemaleReferenceAnalyzer({createWorker:()=>({terminate(){closed++},postMessage(){calls++;queueMicrotask(()=>this.onmessage({data:{error:'not frontal',code:'GUIDE_FACE_FRAMING'}}));}})}),file=new Blob(['person']);
 await assert.rejects(measure(file),/not frontal/);await assert.rejects(measure(file),/not frontal/);assert.equal(calls,2);assert.equal(closed,2);
});

test('a stalled face worker is terminated and the same original is measured with the compatible runtime',async()=>{
 const file=new Blob(['original']),attempts=[],terminated=[];
 const measurement={evidence:{version:'fixture'},landmarks:[{x:.5,y:.4}],width:480,height:640};
 const measure=createFemaleReferenceAnalyzer({timeoutMs:15,retryTimeoutMs:1000,createWorker:()=>({
  terminate(){terminated.push(this.mode)},
  postMessage({blob,forceCompatible}){
   assert.equal(blob,file);
   this.mode=forceCompatible;attempts.push(forceCompatible);
   if(forceCompatible)queueMicrotask(()=>this.onmessage({data:measurement}));
  }
 })});
 const pending=measure(file);
 assert.equal(measure(file),pending);
 assert.equal(await pending,measurement);
 assert.deepEqual(attempts,[false,true]);assert.deepEqual(terminated,[false,true]);
 assert.equal(await measure(file),measurement);
});

test('face validation does not retry and a repeated tool failure reports the model stage',async()=>{
 const file=new Blob(['original']);let constructions=0;
 const measure=createFemaleReferenceAnalyzer({createWorker:()=>({terminate(){},postMessage(message){
  constructions++;
  const code=constructions===1?'GUIDE_MULTIPLE_FACES':'PORTRAIT_MODEL_UNAVAILABLE';
  queueMicrotask(()=>this.onmessage({data:{error:'test',code}}));
 }})});
 await assert.rejects(measure(file),{code:'GUIDE_MULTIPLE_FACES',stage:'input_validation'});
 assert.equal(constructions,1);
 await assert.rejects(measure(file),{code:'PORTRAIT_MODEL_UNAVAILABLE',stage:'prepare_model'});
 assert.equal(constructions,3);
});

test('full composite requests skip the legacy preflight and optional hair-placement detection',async()=>{
 const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(source,/const usesGuideFaceAnalysis=thaiWholeOutfit\|\|maleLab;/);
 assert.match(source,/if\(!alreadyOwned&&!usesGuideFaceAnalysis\)await warmPortraitResources/);
 assert.match(source,/else if\(selected&&!usesGuideFaceAnalysis\)\{const fit=await measureEnglishHairPlacement/);
 assert.match(source,/includeFemalePreparation\?await measurePortraitGuide\(blob\)/);
});

test('browser guide fallback measures the same uploaded pixels and preserves the one-face rule',async()=>{
 const landmarks=[];
 for(const [i,id] of FEMALE_FACE_OUTLINE.entries()){
  const angle=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;
  landmarks[id]={x:.5+.22*Math.sin(angle),y:.475-.275*Math.cos(angle)};
 }
 for(const [id,x,y] of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
 const file=new Blob(['original']),image={naturalWidth:1500,naturalHeight:2000};
 const scanned=[];
 let faceCount=1,closed=0,workerCalls=0,decoded=0;
 const analyze=createPortraitGuideAnalyzer({
  measureInWorker:async()=>{workerCalls++;throw Object.assign(Error('worker blocked'),{code:'PORTRAIT_MODEL_UNAVAILABLE'});},
  decode:async input=>{assert.equal(input,file);decoded++;return image;},
  loadLandmarker:async()=>({
   detect:canvas=>({faceLandmarks:canvas.height===960?[]:Array(faceCount).fill(landmarks)}),
   close(){closed++;}
  }),
  createCanvas:()=>({getContext:()=>({drawImage(source,x,y,w,h){assert.equal(source,image);scanned.push([w,h]);}})})
 });
 const pending=analyze(file);
 assert.equal(analyze(file),pending);
 const result=await pending;
 assert.deepEqual(result.evidence,captureFemaleFaceEvidence(landmarks,1500,2000));
 assert.deepEqual(scanned,[[720,960],[1200,1600]]);
 assert.deepEqual([workerCalls,decoded,closed],[1,1,1]);
 assert.equal(await analyze(file),result);

 faceCount=2;
 const separate=createPortraitGuideAnalyzer({
  measureInWorker:async()=>{throw Object.assign(Error('worker unavailable'),{code:'PORTRAIT_MODEL_TIMEOUT'});},
  decode:async()=>image,
  loadLandmarker:async()=>({detect:()=>({faceLandmarks:Array(faceCount).fill(landmarks)}),close(){closed++;}}),
  createCanvas:()=>({getContext:()=>({drawImage(){}})})
 });
 await assert.rejects(separate(file),{code:'GUIDE_MULTIPLE_FACES',stage:'input_validation'});
 assert.equal(closed,2);
});

test('browser fallback is reserved for tool failures and reports its own failure component',async()=>{
 const file=new Blob(['original']);
 let code='GUIDE_FACE_NOT_FOUND',attempts=0;
 const analyze=createPortraitGuideAnalyzer({
  measureInWorker:async()=>{throw Object.assign(Error('worker response'),{code});},
  decode:async()=>({naturalWidth:480,naturalHeight:640}),
  loadLandmarker:async()=>{attempts++;throw Error('could not load runtime');}
 });
 await assert.rejects(analyze(file),{code:'GUIDE_FACE_NOT_FOUND'});
 assert.equal(attempts,0);
 code='PORTRAIT_MODEL_UNAVAILABLE';
 await assert.rejects(analyze(file),{code:'PORTRAIT_MODEL_UNAVAILABLE',stage:'prepare_model',component:'guide_browser_fallback'});
 assert.equal(attempts,1);
});
