import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {preparePurchasedWorkContext,restorePurchasedWorkProject} from '../src/purchased-work-context.js';
import {walletScope} from '../src/wallet-refresh.js';
const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const a=main.indexOf(' const restoreNativePurchasedEditor=async'),b=main.indexOf(' const startPurchasedEditorPrefetch=',a);
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0X8AAAAASUVORK5CYII=';
function fixture({english=false,original=true,fetcher}={}){
 let wallet='owner';const calls=[];
 const work='dwork_'+'a'.repeat(36),data={id:'photo_owned',workId:work,downloadWorkId:work,jobIds:['job_owned'],jobId:'job_owned',originalAvailable:original,originalSource:original?image:undefined,resultSource:image,job:{id:'job_owned',portraitMode:'male',hairId:'seedream-77',neckOutfitReferencePath:'/assets/job-uniforms/male-job-black-suit-silver-gray-tie.webp',...(english?{portraitComposition:'en-outfit-body-v1'}:{})}};
 const env={walletScope,authToken:()=>wallet+'-token',currentWalletId:()=>wallet,
  portraitFetch:async(url,options)=>{calls.push({url,options});return fetcher?fetcher(data):{ok:true,json:async()=>data}},walletHeaders:()=>({Authorization:wallet+'-token','X-Wallet-Id':wallet}),
  preparePurchasedWorkContext,restorePurchasedWorkProject,ENGLISH_BODY_PORTRAIT_VERSION:'en-outfit-body-v1',
  composePortrait:async(blob,adjust,template)=>{assert.equal(blob.idpromJobId,'job_owned');assert.equal(template,data.job.neckOutfitReferencePath);return{lock:{W:900,H:1200,uX:0,uY:600,uW:900,uH:600,templatePath:template}}},
  renderAdjustedFinal:async(...args)=>args.at(-1).push({name:'หัว · คอ · ผม',kind:'head',source:image,sourceFrame:{x:100,y:0,w:700,h:900}}),
  defaultPortraitBackground:()=>({src:'/assets/background.jpg'}),loadImage:async()=>({naturalWidth:1,naturalHeight:1}),canvasFor:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=>image})};
 const open=Function('env',`with(env){${main.slice(a,b)};return restoreNativePurchasedEditor}`)(env);
 return {open,env,calls,data,switchAccount(){wallet='another-account'}};
}
test('stored editable snapshots retain their exact layers without native reconstruction or any network request',async()=>{
 const f=fixture(),work={project:{layers:[{kind:'head',source:'existing-manual-edits'}]},unlocked:true};assert.equal(await f.open(work,{id:'photo_owned'}),work);assert.equal(f.calls.length,0);
});
test('historical Thai and English archives restore native head geometry and owned canonical scope',async()=>{
 for(const english of [false,true]){const f=fixture({english}),work=await f.open({reconstructed:true},{id:'photo_owned'});assert.equal(f.calls[0].url,'/api/purchased-photos/photo_owned/edit');assert.equal(work.reconstructed,false);assert.equal(work.project.downloadWorkId,f.data.workId);assert.equal(work.project.canonicalInput,image);assert.deepEqual(work.project.layers.find(l=>l.kind==='head').sourceFrame,{x:100,y:0,w:700,h:900});assert.equal(work.project.layers.find(l=>l.kind==='suit').visible,!english);assert.equal(f.calls.length,1)}
});
test('a negotiated native context restores the same project without a second archive request',async()=>{
 for(const english of [false,true]){
  const f=fixture({english});f.env.portraitFetch=async()=>assert.fail('The first editor response already contains the owned context');
  const work=await f.open({reconstructed:true,nativeContext:f.data},{id:'photo_owned'});
  assert.equal(work.project.downloadWorkId,f.data.workId);assert.equal(work.project.canonicalInput,image);assert.equal(work.reconstructed,false);
  assert.equal(work.nativeContext,undefined,'Consumed native pixels must not remain in the returned editor work');
  assert.deepEqual(work.project.layers.find(l=>l.kind==='head').sourceFrame,{x:100,y:0,w:700,h:900});
 }
});
test('a source-only paid photo keeps its aspect ratio without adding a generated head or suit',async()=>{
 const f=fixture();f.data.job.source_only=true;f.env.loadImage=async()=>({naturalWidth:1200,naturalHeight:800});f.env.composePortrait=async()=>assert.fail('Source-only photos must not be recomposed');
 const {project}=await f.open({reconstructed:true},{id:'photo_owned'});assert.equal(project.layers.length,1);const layer=project.layers[0];assert.equal(layer.kind,'source-photo');assert.equal(layer.jobId,'job_owned');assert.equal(layer.outputUnlocked,true);assert.deepEqual(layer.sourceFrame,{x:0,y:300,w:900,h:600});assert.equal(project.downloadWorkId,f.data.workId);
});
test('changing account during a native restore rejects before composing someone else’s work',async()=>{
 let resolve;const pending=new Promise(r=>resolve=r),f=fixture({fetcher:()=>pending});const opening=f.open({reconstructed:true},{id:'photo_owned'});f.switchAccount();resolve({ok:true,json:async()=>f.data});await assert.rejects(opening,/บัญชีเปลี่ยน/);
});
test('expiry, revoked access and storage failures never replace the supplied editable snapshot',async()=>{
 for(const status of [403,410,503]){const f=fixture({fetcher:async()=>({ok:false,status,json:async()=>({message:'fixture unavailable'})})}),work={reconstructed:true,project:{fixture:'untouched'}};await assert.rejects(f.open(work,{id:'photo_owned'}),/fixture unavailable/);assert.deepEqual(work.project,{fixture:'untouched'});}
});

function editFromPurchaseHistory({screen, currentJob, unlocked, expired=false}){
 const start=main.indexOf('onEdit={(item,previewBlob)=>{');
 const end=main.indexOf('}} onOpen=',start);
 assert.ok(start>=0&&end>start);
 const archiveId='photo_owned',jobId='job_owned';
 const item={id:archiveId,jobIds:[jobId],editorStored:true,updatedAt:'fixture-revision',expiresAt:new Date(Date.now()+(expired?-86400000:86400000)).toISOString()};
 const work={project:{layers:[{kind:'head',jobId,source:'archived-edit'}]},unlocked:true};
 const mountedLayers=screen==='home'?null:[{kind:'head',jobId:currentJob,source:'unsaved-edit'}];
 const targetRef={current:null},screens=[],phases=[],opened=[];
 let opening=null,usedMountedEditor=false,historyOpen=true,readArchive=0;
 const env={
  screen,studioData:mountedLayers,knownWalletData:unlocked===null?null:{unlockedJobIds:unlocked?[jobId]:[]},
  currentOutputJobRef:{current:currentJob},activePurchasedPhotoRef:targetRef,
  walletScope:()=> 'owner-scope',authToken:()=> 'owner-token',currentWalletId:()=> 'owner',
  walletHeaders:()=>({Authorization:'owner-token','X-Wallet-Id':'owner'}),
  closeReceivePhoto(){},setPurchasedPhotosOpen:open=>{historyOpen=open},
  openPurchasedFullStudio:()=>{usedMountedEditor=true},
  setScreen:next=>screens.push(next),setStudioBusy(){},
  purchasedOpeningRequestRef:{current:0},purchasedOpeningPreviewRef:{current:null},
  freePurchasedOpeningPreview(){},
  setPurchasedOpening:update=>{opening=typeof update==='function'?update(opening):update;phases.push(opening.phase)},
  startPurchasedEditorPrefetch:async selected=>{
   readArchive++;
   assert.equal(selected.id,archiveId);
   return {work,restored:{layers:work.project.layers}};
  },
  openAccountWork:async (record,options)=>{
   assert.deepEqual(screens,[],'Opening the preview must not start the empty Studio scene');
   opened.push({record,options});
   const {ticket,...target}=options.openingPurchase;
   targetRef.current=target;
   env.setPurchasedOpening(current=>current.ticket===ticket?{...current,phase:'hydrating'}:current);
   env.setScreen('studio');
  },
  Blob,URL
 };
 const onEdit=Function('env',`with(env){return (${main.slice(start+'onEdit={'.length,end+1)})}`)(env);
 return {async click(){
  const preview=new Blob(['purchased thumbnail']);
  try{
   onEdit(item,preview);
   await new Promise(resolve=>setImmediate(resolve));
   return {screens,phases,opened,target:targetRef.current,usedMountedEditor,historyOpen,readArchive};
  }finally{
   if(env.purchasedOpeningPreviewRef.current)URL.revokeObjectURL(env.purchasedOpeningPreviewRef.current);
  }
 }};
}

test('Edit Photo from Home opens the selected archive in Studio before wallet rights finish loading',async()=>{
 const result=await editFromPurchaseHistory({screen:'home',unlocked:null}).click();
 assert.deepEqual(result.screens,['studio']);
 assert.deepEqual(result.phases,['loading','hydrating']);
 assert.equal(result.opened[0].options.purchasedPhoto,true);
 assert.equal(result.opened[0].record.project.layers[0].source,'archived-edit');
 assert.equal(result.target.id,'photo_owned');
 assert.equal(result.historyOpen,false);
});

test('Edit Photo always opens the purchased snapshot even when Studio holds newer edits',async()=>{
 for(const currentJob of ['job_owned','later-credit-job']){
  const restored=await editFromPurchaseHistory({screen:'studio',currentJob,unlocked:true}).click();
  assert.deepEqual(restored.screens,['studio']);
  assert.equal(restored.usedMountedEditor,false);
  assert.equal(restored.readArchive,1);
  assert.equal(restored.opened[0].options.purchasedPhoto,true);
  assert.equal(restored.opened[0].record.project.layers[0].source,'archived-edit');
 }
});

test('a purchased opening blocks the empty Studio scene, even if its starter load was already in flight',async()=>{
 const guard=main.indexOf("if(purchasedOpening||(screen!=='studio'&&!landingPhotoPendingRef.current)||studioData)return;");
 const start=main.lastIndexOf(' useEffect(()=>{',guard),end=main.indexOf(' const restorePurchaseDraft=',guard);
 assert.ok(guard>start&&end>guard);
 let resolveStarter,loadCount=0;
 const writes=[],starter=new Promise(resolve=>{resolveStarter=resolve});
 const portrait=[{kind:'head',source:'paid-photo'}];
 const env={useEffect:callback=>callback(),purchasedOpening:{ticket:2},screen:'studio',studioData:null,restoredSourcePhoto:null,
  landingPhotoPendingRef:{current:false},studioOriginRef:{current:{starter:true,easy:false}},purchasedOpeningRequestRef:{current:2},
  UNIFORM_GROUPS:[],allOptionsAvailable:true,activeUniformTemplate:'suit',setStudioBusy(){},setStudioEntryFailed(){},setMsg(){},
  defaultPortraitBackground:()=>({src:'background'}),studioStarterPlan:()=>({background:'background'}),loadStudioEditor:async()=>{},
  prepareStudioStarter:()=>{++loadCount;return starter},setStudioData:layers=>writes.push(layers),analyticsUniformSelection(){},setScreen(){}};
 const run=Function('env',`with(env){${main.slice(start,end)}}`);
 run(env);
 assert.equal(loadCount,0,'The purchased-photo preview must not initialize starter layers');
 env.purchasedOpening=null;
 run(env);
 assert.equal(loadCount,1,'A regular Studio entry can still initialize starter layers');
 ++env.purchasedOpeningRequestRef.current;
 env.setStudioData(portrait);
 // An old request resolving before React's effect cleanup cannot replace the paid work.
 resolveStarter({layers:[{kind:'background'},{kind:'suit'}]});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(writes,[portrait]);
});
