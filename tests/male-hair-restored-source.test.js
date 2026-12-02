import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const start=source.indexOf(' const changeStudioHair=async('),end=source.indexOf(' const LegacyPaidWarningUI=',start);
assert(start>0&&end>start);
const create=env=>Function('env','with(env){'+source.slice(start,end)+';return changeStudioHair}')(env);
function fixture(cache=null){
 const calls=[],file={name:'original.png'},env={studioPhotoTransactionRef:{current:false},busy:false,hairBusy:false,hairResultMode:(_id,mode)=>mode,portraitFinishChoice:value=>value||'natural',firstUploadedPhotoRef:{current:file},editCache:{current:cache},englishPreviewEnabled:()=>false,isThaiOutfitPath,ENGLISH_BODY_PORTRAIT_VERSION:'english-full-body-portrait-v1',FEMALE_SINGLE_FINISH_VERSION:'female-single-finish-v1',hairId:'seedream-82',currentOutputJobRef:{current:'job-original'},processStudioPhoto:async(...args)=>{calls.push(args);return {layer:{jobId:'job-new'}}}};
 return {file,calls,env,run:create(env)};
}
for(const outfit of ['/assets/government-uniforms/interior-01.png','/assets/job-uniforms/male-job-black-suit.png'])test('restored male native portrait reuses its original upload without a classic edit cache: '+outfit,async()=>{
 const f=fixture();const result=await f.run('seedream-36','male','natural',outfit);assert.equal(result.layer.jobId,'job-new');assert.deepEqual(f.calls,[[f.file,outfit,'seedream-36','male','natural',{creditKind:'hairstyle',sourceJobId:'job-original',freeOppositeFinish:false}]]);
});
test('cached male portraits retain the same request and restore-only intent',async()=>{
 const outfit='/assets/government-uniforms/interior-01.png',f=fixture({lock:{templatePath:outfit},master:{}});await f.run('seedream-36','male','natural',undefined,{restoreOnly:true});assert.equal(f.calls[0][1],outfit);assert.equal(f.calls[0][5].restoreOnly,true);
});
test('missing original, unknown legacy cache and in-flight work cannot create AI requests',async()=>{
 const f=fixture();f.env.firstUploadedPhotoRef.current=null;await assert.rejects(f.run('seedream-36','male','natural','/assets/government-uniforms/interior-01.png'));assert.equal(f.calls.length,0);
 const legacy=fixture();await assert.rejects(legacy.run('seedream-36','male','natural','/legacy-uniform.png'));assert.equal(legacy.calls.length,0);
 const busy=fixture();busy.env.studioPhotoTransactionRef.current=true;await assert.rejects(busy.run('seedream-36','male','natural','/assets/government-uniforms/interior-01.png'));assert.equal(busy.calls.length,0);
});
