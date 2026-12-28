import {test,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPortraitOperation,assertPortraitOperationActive,waitForPortraitOperation,submitPortraitJob,cancelPortraitJob} from '../src/portrait-operation.js';
import {deadlineFetch} from '../src/deadline-fetch.js';
const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const nativeFetch=globalThis.fetch;
afterEach(()=>{globalThis.fetch=nativeFetch});
const extract=(start,end,name,env)=>{const a=main.indexOf(start),b=main.indexOf(end,a);assert(a>=0&&b>a);return Function('env','with(env){'+main.slice(a,b)+';return '+name+'}')(env)};
function reads(operation,scope=operation.scope){
 const env={activeProcessOperation:operation,assertProcessActive:op=>assertPortraitOperationActive(op,scope),portraitFetch:(url,options)=>deadlineFetch(url,options,{timeoutMs:30000}),walletHeaders:()=>({'X-Wallet-Id':'different-current-owner'}),analyticsTagError:error=>error,console:{warn(){}},waitForPortraitOperation};
 return extract('function transientPortraitRead(','async function waitForAiJob(','readExistingAiJob',env);
}
test('cancelling a hung response body stops actual status reads immediately and never retries generation',async()=>{
 const operation=createPortraitOperation({scope:'account-A',headers:{'X-Wallet-Id':'owner-A'}});operation.jobId='owned-job';let calls=0,settled=0,request;
 globalThis.fetch=async(url,options)=>{calls++;request={url,options};return new Response(new ReadableStream({start(){}}),{status:200,headers:{'Content-Type':'application/json'}})};
 const started=Date.now(),pending=reads(operation)('owned-job','','poll_job','json');
 await new Promise(resolve=>setTimeout(resolve,10));operation.cancelled=true;
 await cancelPortraitJob(operation,async()=>{settled++});
 await assert.rejects(pending,error=>error.code==='USER_CANCELLED');
 assert(Date.now()-started<1000,'Cancel must not wait for the 30 second network deadline');assert.equal(calls,1);assert.equal(settled,1);assert.equal(request.options.headers['X-Wallet-Id'],'owner-A');assert.equal(request.options.method,undefined);
});
test('cancellation interrupts retry backoff rather than leaving the editor waiting',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});let calls=0;
 globalThis.fetch=async()=>{calls++;return new Response('temporary',{status:503})};
 const pending=reads(operation)('owned-job','','poll_job','json');
 await new Promise(resolve=>setTimeout(resolve,15));operation.cancelled=true;await cancelPortraitJob(operation,async()=>{});
 await assert.rejects(pending,error=>error.code==='USER_CANCELLED');assert.equal(calls,1);
});
test('an empty or non-image success response retries the same completed result',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});
 const png=Uint8Array.of(137,80,78,71,13,10,26,10),calls=[];
 globalThis.fetch=async(url,options)=>{
  calls.push([url,options.method]);
  if(calls.length===1)return new Response('<html>try again</html>',{headers:{'Content-Type':'text/html'}});
  return new Response(png,{headers:{'Content-Type':'image/png','X-IDPROM-Protected-Preview':'server-watermark-v1'}});
 };
 const photo=await reads(operation)('owned-job','/result','fetch_result','blob');
 assert.deepEqual(new Uint8Array(await photo.blob.arrayBuffer()),png);
 assert.equal(photo.protectedPreview,true);
 assert.deepEqual(calls,Array(2).fill(['/api/ai-jobs/owned-job/result',undefined]));
});

test('Studio recovery can only reopen the matching owned job and never falls through to a new submission',async()=>{
 const jobId='job_'+'a'.repeat(36),otherId='job_'+'b'.repeat(36);
 const file={idpromDownloadWorkId:'current-work'},operation=createPortraitOperation({scope:'account-A'});
 const original={jobId,scope:'account-A',sourceDigest:'same-photo',submissionKey:'same-selection'};
 let record=original,status=200;
 const calls=[];
 const env={resultSourceDigest:async()=>original.sourceDigest,walletScope:()=>original.scope,authToken:()=>'',currentWalletId:()=>'',englishPreviewEnabled:()=>false,readActiveAiJob:()=>record,pendingPortraitSubmission:null,
  assertProcessActive:op=>assertPortraitOperationActive(op,'account-A'),shouldRecoverHairSubmission:(_prior,_selection,state)=>state==='completed',
  clearActiveAiJob:id=>{assert.equal(id,jobId);record=null},
  portraitFetch:async(url,options)=>{calls.push([url,options.method]);return Response.json({status:'completed'},{status})}
 };
 const start=main.indexOf(' const sourceDigest=await resultSourceDigest(originalFile);',main.indexOf('async function aiFinishPortraitUncached('));
 const end=main.indexOf(' const submissionId=',start);
 assert(start>=0&&end>start);
 const recover=Function('env','with(env){return async (originalFile, options, submissionKey, operation)=>{'+main.slice(start,end)+'return alreadyOwned}}')(env);
 const options={recoverExistingJob:true,portraitMode:'female'};
 assert.equal(await recover(file,{portraitMode:'male'},original.submissionKey,operation),null);
 assert.equal(calls.length,0,'an explicit new Thai generation must skip a historical completed job');
 env.pendingPortraitSubmission={source:file,scope:'account-A',key:original.submissionKey};
 assert.equal((await recover(file,{portraitMode:'male'},original.submissionKey,operation)).jobId,jobId);
 env.pendingPortraitSubmission=null;calls.length=0;
 assert.equal((await recover(file,options,original.submissionKey,operation)).jobId,jobId);
 assert.deepEqual(calls,[['/api/ai-jobs/'+jobId,undefined]]);
 for(const invalid of [null,{...original,scope:'account-B'},{...original,sourceDigest:'other-photo'},{...original,submissionKey:'other-selection'}]){
  record=invalid;
  await assert.rejects(recover(file,options,original.submissionKey,operation),{code:'AI_EXISTING_JOB_CHECK_FAILED'});
 }
 record=original;operation.jobId=otherId;
 await assert.rejects(recover(file,options,original.submissionKey,operation),{code:'AI_EXISTING_JOB_CHECK_FAILED'});
 assert.equal(calls.length,1);
 operation.jobId=jobId;
 for(const terminal of [404,410]){
  record=original;status=terminal;
  await assert.rejects(recover(file,options,original.submissionKey,operation),{code:'AI_EXISTING_JOB_CHECK_FAILED'});
  assert.equal(record,null);
 }
 assert.deepEqual(calls,Array(3).fill(['/api/ai-jobs/'+jobId,undefined]));
});

test('Studio retries laying out a completed portrait using the already received master',async()=>{
 const operation=createPortraitOperation({scope:'account-A'}),file={idpromPortraitMode:'male'};
 const master={idpromJobId:'owned-job',idpromMaleLabProcessVersion:'male-lab',idpromEnglishFramingVersion:'seedream-lab-native-frame-v1'};
 const lock={templatePath:'/outfit.png'},events=[];
 const env={activeProcessOperation:operation,englishPreviewEnabled:()=>false,isThaiOutfitPath:()=>false,studioPhotoTransactionRef:{current:false},busy:false,hairBusy:false,cancellationStillUnwinding:()=>false,setBusy(){},beginProgress(){},
  portraitFinishChoice:()=> 'natural',aiFinishPortrait:async()=>{events.push('receive');operation.serverCompleted=true;return master},finishFirstPortraitMaster:async blob=>blob,
  composePortrait:async blob=>{assert.equal(blob,master);events.push('compose');if(events.length===2)throw Error('local canvas temporarily unavailable');return {lock}},
  renderAdjustedFinal:async(blob,placement,...args)=>{assert.equal(blob,master);assert.equal(placement,lock);args.at(-1).push({name:'หัว · คอ · ผม',source:'exact result'})},
  backgroundRef:{current:null},assertProcessActive:op=>assertPortraitOperationActive(op,'account-A'),waitForPortraitOperation:async()=>events.push('retry'),
  HAIR_DESIGN_VERSION:'hair',maleHairPolicyVersion:()=>'hair',MALE_LAB_PROCESS_VERSION:'male-lab',femaleFinishMetadata:()=>({}),femaleHairContractMetadata:()=>({})
 };
 const process=extract(' const processStudioPhoto=async',' const applyStudioMakeup=','processStudioPhoto',env);
 const staged=await process(file,lock.templatePath,'seedream-86','male');
 assert.equal(staged.layer.source,'exact result');assert.equal(staged.layer.jobId,'owned-job');
 assert.deepEqual(events,['receive','compose','retry','compose']);
 staged.rollback();assert.equal(env.studioPhotoTransactionRef.current,false);
});
test('temporary submission storage failures retry the same upload until it is accepted',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});
 const delays=[];
 const submit=extract('async function submitPortraitWithRecovery(','async function aiFinishPortraitUncached(','submitPortraitWithRecovery',{
  assertProcessActive:op=>assertPortraitOperationActive(op,'account-A'),
  waitForPortraitOperation:async ms=>delays.push(ms),
  portraitFetch:async()=>assert.fail('A storage rejection occurred before the job could be created')
 });
 let calls=0;
 const result=await submit(async()=>{
  calls++;
  return calls===3?Response.json({jobId:'same-job'},{status:202}):Response.json({error:'portrait_storage_busy'},{status:503});
 },'same-submission',operation);
 assert.deepEqual(await result.json(),{jobId:'same-job'});
 assert.deepEqual(delays,[2000,4000]);
});
test('after a poll timeout the known job stays available without cancellation or refund',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});
 operation.jobId='same-job';
 const env={activeProcessOperation:operation,englishPreviewEnabled:()=>false,
  Date:{now:(()=>{let step=0;return ()=>step++*31*60*1000})()},
  settleProcessOperation:async()=>assert.fail('A client-side timeout must not cancel the existing job'),
  portraitResultCache:{clear(){}},progressTimerRef:{current:null},setMsg(){},setProcessProgress(){},
  walletRefreshRef:{current:{invalidate(){}}},refreshWallet:async()=>{}
 };
 const wait=extract('async function waitForAiJob(','\nlet landmarkerPromise','waitForAiJob',env);
 await assert.rejects(wait(operation.jobId),{code:'AI_JOB_POLL_TIMEOUT'});
 assert.equal(operation.awaitingResult,true);
 const finish=extract(' const finishProgress=async(success,render)=>{',' const cancelProgress=','finishProgress',env);
 await finish(false);
 assert.equal(operation.cancelled,false);
});
test('temporary status and download failures deliver the same completed pixels',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});
 const result=new Blob(['fixture generated photo'],{type:'image/png'});
 const reads=[];
 let statusCalls=0,resultCalls=0;
 const env={activeProcessOperation:operation,englishPreviewEnabled:()=>false,assertProcessActive(){},
  ENGLISH_BODY_PORTRAIT_VERSION:'studio-body',ENGLISH_HEAD_PORTRAIT_VERSION:'studio-head',MALE_LAB_PROCESS_VERSION:'male-lab',STUDIO_SKIN_WORKFLOW_VERSION:'studio-skin',
  isOriginalPortraitAiRequest:()=>false,needsOriginalAiSkinPolish:()=>false,isKnownThaiHeadVersion:()=>false,
  waitForPortraitOperation:async()=>{},verifyOutputRights:async()=>({fullEdit:false}),
  readExistingAiJob:async(jobId,path)=>{
   reads.push([jobId,path]);
   if(path===''&&++statusCalls>1)return {status:'completed',portraitComposition:'studio-body',portraitMode:'female'};
   if(path==='/result'&&++resultCalls>1)return {blob:result,trial:true,protectedPreview:true};
   throw Object.assign(Error('temporarily unavailable'),{status:503});
  }
 };
 env.transientPortraitRead=extract('function transientPortraitRead(','async function retryExistingAiJobRead(','transientPortraitRead',env);
 env.retryExistingAiJobRead=async(_job,_kind,read)=>read();
 const wait=extract('async function waitForAiJob(','\nlet landmarkerPromise','waitForAiJob',env);
 const photo=await wait('same-job');
 assert.equal(await photo.text(),'fixture generated photo');
 assert.equal(photo.idpromProtectedPreview,true);
 assert.equal(operation.serverCompleted,true);
 assert.equal(operation.awaitingResult,false);
 assert.equal(resultCalls,2);
 assert.ok(reads.every(([job])=>job==='same-job'));
});
test('a completed guided job must match the outfit and hair before Studio reads its pixels',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});
 const env={activeProcessOperation:operation,englishPreviewEnabled:()=>false,assertProcessActive(){},needsOriginalAiSkinPolish:()=>false,MALE_LAB_PROCESS_VERSION:'male-lab',
  readExistingAiJob:async(_job,path)=>{
   assert.equal(path,'');
   return {status:'completed',neckOutfitReferencePath:'/old-suit.png',hairId:'seedream-36'};
  }
 };
 const wait=extract('async function waitForAiJob(','\nlet landmarkerPromise','waitForAiJob',env);
 await assert.rejects(wait('old-job',undefined,operation,{template:'/new-suit.png',hairId:'seedream-36'}),/ชุดหรือทรงผม/);
 assert.equal(operation.qualityRejected,true);
 assert.equal(operation.awaitingResult,false);
});
test('account/work scope changes reject old results and abort their readers',()=>{
 for(const scope of ['account-B','another-saved-work']){
  const operation=createPortraitOperation({scope:'account-A'});assert.throws(()=>assertPortraitOperationActive(operation,scope),e=>e.code==='USER_CANCELLED');assert(operation.cancelled&&operation.readController.signal.aborted);
 }
});
test('headers are captured per operation; late cancellation cannot use another account or clear its active job',async()=>{
 const headers={'X-Wallet-Id':'owner-A',Authorization:'Bearer fixture-A'},operation=createPortraitOperation({scope:'account-A',headers});operation.jobId='old-job';headers.Authorization='Bearer fixture-B';
 let active={jobId:'new-job'},deleted=0,posted;
 const env={walletHeaders:()=>({'X-Wallet-Id':'owner-B'}),readActiveAiJob:()=>active,writeActiveAiJob:value=>{active=value},clearAiJobFile:async()=>{deleted++},portraitFetch:async(_url,options)=>{posted=options;return {ok:true}}};
 env.clearActiveAiJob=extract('function clearActiveAiJob(','async function portraitFetch(','clearActiveAiJob',env);
 const settle=extract('async function settleProcessOperation(','// Reads of an existing job','settleProcessOperation',env);
 await settle(operation,'cancel');assert.equal(posted.headers['X-Wallet-Id'],'owner-A');assert.equal(posted.headers.Authorization,'Bearer fixture-A');assert.deepEqual(active,{jobId:'new-job'});assert.equal(deleted,0);assert.equal(operation.settled,true);assert.equal(operation.headers,null);
});
test('successful settlement does not wait for unavailable legacy photo storage',async()=>{
 const operation=createPortraitOperation();operation.jobId='same-job';let active={jobId:'same-job'},cleanup=0;
 const env={walletHeaders:()=>({}),readActiveAiJob:()=>active,writeActiveAiJob:value=>{active=value},clearAiJobFile:()=>{cleanup++;return new Promise(()=>{})},portraitFetch:async()=>({ok:true})};
 env.clearActiveAiJob=extract('function clearActiveAiJob(','async function portraitFetch(','clearActiveAiJob',env);
 const settle=extract('async function settleProcessOperation(','// Reads of an existing job','settleProcessOperation',env);
 await settle(operation,'confirm');assert.equal(operation.settled,true);assert.equal(active,null);assert.equal(cleanup,1);
});
test('a pending upload retains its late job ID and cancels once after readers were aborted',async()=>{
 const operation=createPortraitOperation({scope:'account-A'});let resolve,settled=0;
 const pending=submitPortraitJob(operation,()=>new Promise(done=>{resolve=done}));await Promise.resolve();operation.cancelled=true;
 const cancellation=cancelPortraitJob(operation,async()=>{settled++;assert.equal(operation.jobId,'late-job')});
 assert(operation.readController.signal.aborted);assert.equal(settled,0);resolve({jobId:'late-job'});await pending;await cancellation;assert.equal(settled,1);
});
test('a failed cancellation keeps the original owner headers available for settlement retry',async()=>{
 const operation=createPortraitOperation({scope:'account-A',headers:{'X-Wallet-Id':'owner-A'}});operation.jobId='owned-job';
 const posted=[];let failures=1;
 const env={activeProcessOperation:operation,walletHeaders:()=>({'X-Wallet-Id':'owner-B'}),clearActiveAiJob(){},portraitFetch:async(_url,options)=>{posted.push(options.headers['X-Wallet-Id']);return{ok:failures--<=0}},portraitResultCache:{clear(){}},hairResultCacheRef:{current:new Map()},clearInterval(){},progressTimerRef:{current:null},setMsg(){},setProcessProgress(){},refreshWallet:async()=>{}};
 env.settleProcessOperation=extract('async function settleProcessOperation(','// Reads of an existing job','settleProcessOperation',env);
 const finish=extract(' const finishProgress=async(success,render)=>{',' const cancelProgress=','finishProgress',env);
 await assert.rejects(finish(false));assert.equal(operation.headers['X-Wallet-Id'],'owner-A');assert.equal(operation.settled,false);
 await env.settleProcessOperation(operation,'cancel');assert.deepEqual(posted,['owner-A','owner-A']);assert.equal(operation.headers,null);assert.equal(operation.settled,true);
});
