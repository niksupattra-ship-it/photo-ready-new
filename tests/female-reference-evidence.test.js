import test from 'node:test';
import assert from 'node:assert/strict';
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
