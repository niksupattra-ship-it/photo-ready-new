import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),a=source.indexOf(' const archiveReceivedPhoto=async'),b=source.indexOf(' const receivePurchasedImage=async',a);
assert(a>0&&b>a);
function fixture(){
 let wallet='owner',notice=null,attempt=0;const calls=[],archivedJobs=[],photo={id:7,scope:'token:owner',blob:new Blob(['exact paid pixels'],{type:'image/png'}),jobIds:['paid-job'],name:'photo.png',silent:true};
 const env={finishArchivedCheckout:jobs=>archivedJobs.push(jobs),archiveBusyRef:{current:null},receiveSequence:{current:7},receivePhotoRef:{current:photo},activePurchasedPhotoRef:{current:null},walletScope:(a,b)=>a+':'+b,authToken:()=> 'token',currentWalletId:()=>wallet,walletHeaders:()=>({Authorization:'fixture'}),setReceivePhoto:()=>assert.fail('Silent downloads must not reopen another size/receipt dialog'),setDownloadNotice:update=>{notice=typeof update==='function'?update(notice):update},portraitFetch:async(url,options)=>{calls.push({url,blob:await options.body.get('image').text(),jobs:JSON.parse(options.body.get('jobIds'))});attempt++;return {ok:attempt>1,json:async()=>attempt===1?{message:'Temporary archive outage'}:{id:'photo-paid',receiveUrl:'/receive/'+'a'.repeat(64)}}}};
 const archive=Function('env','with(env){'+source.slice(a,b)+';return archiveReceivedPhoto}')(env);
 return {archive,photo,env,calls,archivedJobs,get notice(){return notice},switchAccount:()=>{wallet='foreign'}};
}
test('failed background archive exposes a retry that stores exactly the same paid PNG and jobs',async()=>{
 const f=fixture();await f.archive(f.photo);assert.equal(f.notice.state,'error');assert.equal(typeof f.notice.onRetry,'function');assert.equal(f.env.archiveBusyRef.current,null);assert.deepEqual(f.archivedJobs,[]);await f.notice.onRetry();assert.deepEqual(f.archivedJobs,[['paid-job']]);assert.equal(f.notice,null);assert.equal(f.env.receivePhotoRef.current.archive.id,'photo-paid');assert.equal(f.calls.length,2);assert.deepEqual(f.calls[0],f.calls[1]);assert(f.calls.every(c=>c.url==='/api/purchased-photos'));
});
test('a JPG delivery retries its archive from the same lossless crop',async()=>{
 const f=fixture();
 const source=new Blob(['lossless source'],{type:'image/png'});
 const crop={sizeId:'2-inch',x:.4,y:.6,zoom:1.2,freePosition:true};
 const frozen=new Blob(['exact paid pixels'],{type:'image/png'});
 const photo={...f.photo,blob:new Blob(['delivered JPEG'],{type:'image/jpeg'}),sourceBlob:source,crop,pixelScale:2};
 f.env.cropPhotoForDownload=async(blob,choice,options)=>{
  assert.equal(blob,source);assert.equal(choice,crop);assert.deepEqual(options,{pixelScale:2,type:'image/png'});
  return frozen;
 };
 await f.archive(photo);
 assert.equal(f.notice.state,'error');
 await f.notice.onRetry();
 assert.equal(f.calls.length,2);
 assert.deepEqual(f.calls[0],f.calls[1]);
 assert.equal(f.calls[0].blob,'exact paid pixels');
 assert.deepEqual(f.archivedJobs,[['paid-job']]);
});

test('a late retry after changing account or receipt never uploads an old or foreign work',async()=>{
 for(const change of ['account','receipt']){const f=fixture();await f.archive(f.photo);if(change==='account')f.switchAccount();else f.env.receiveSequence.current++;await f.notice.onRetry();assert.equal(f.calls.length,1);assert.equal(f.notice,null)}
});

test('an old retry cannot dismiss a newer work notice',async()=>{
 const f=fixture();await f.archive(f.photo);const retry=f.notice.onRetry;f.env.receiveSequence.current=8;f.env.setDownloadNotice({state:'error',archiveId:8,title:'new work'});await retry();assert.equal(f.notice.archiveId,8);assert.equal(f.calls.length,1);
});
