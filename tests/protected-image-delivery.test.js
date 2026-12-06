import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import express from 'express';
import sharp from 'sharp';
import {protectedImagePreview,PROTECTED_PREVIEW_VERSION} from '../protected-image-preview.js';

const source=await readFile(new URL('../server.js',import.meta.url),'utf8');
const png=await sharp({create:{width:240,height:320,channels:4,background:{r:188,g:161,b:144,alpha:1}}}).extend({left:8,right:8,top:8,bottom:8,background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
const makeup=await sharp(png).tint('#b16f84').png().toBuffer();
async function fixture(t){
 const owned=new Map([['job-a','alice'],['job-a-hair','alice'],['job-b','bob'],['guest','guest']]),grants=new Set(),calls=[];
 const users={alice:{id:'u-a',wallet_id:'alice'},bob:{id:'u-b',wallet_id:'bob'}};
 const app=express();app.use((req,_res,next)=>{req.accountUser=users[req.get('X-Test-User')]||null;next()});
 let broken=false;
 const a=source.indexOf("app.get('/api/ai-jobs/:id/result'"),b=source.indexOf("\napp.post('/api/images/:id/claim'",a);assert(a>0&&b>a);
 Function('env','with(env){'+source.slice(a,b)+'}')({
  app,FEMALE_SINGLE_FINISH_VERSION:'female-single-finish-v1',PROTECTED_PREVIEW_VERSION,
  walletId:req=>req.accountUser?.wallet_id||req.get('X-Wallet-Id')||'',walletHasAccount:async wallet=>wallet==='alice'||wallet==='bob',
  accountPolicy:()=>({allowed:async(wallet,id)=>owned.get(id)===wallet&&grants.has(wallet)}),
  recordAiPhotoUse:async()=>{},
  getAiJobResult:async(id,wallet)=>{calls.push(id);return owned.get(id)===wallet?{status:'completed',result:png,result_makeup:makeup}:null},
  protectedImagePreview:async bytes=>{if(broken)throw Error('inert preview failure');return protectedImagePreview(bytes)}
 });
 const guard=source.indexOf("app.post(['/api/hairstyle/edit'"),end=source.indexOf('\napp.post("/api/hairstyle/edit"',guard);assert(guard>0&&end>guard);
 Function('app',source.slice(guard,end))(app);
 let legacyCalls=0;app.post(['/api/ai-finish','/api/hairstyle/edit','/api/job-outfit/generate'],(_req,res)=>{legacyCalls++;res.send(png)});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const get=async(path,{user='alice',wallet,headers={}}={})=>{
  const r=await fetch('http://127.0.0.1:'+server.address().port+path,{headers:{...(user?{'X-Test-User':user}:{}),...(wallet?{'X-Wallet-Id':wallet}:{}),...headers}});
  return {status:r.status,headers:r.headers,bytes:Buffer.from(await r.arrayBuffer())};
 };
 return {get,grants,calls,breakPreview:value=>broken=value,legacyCalls:()=>legacyCalls,origin:'http://127.0.0.1:'+server.address().port};
}
test('unpaid delivery changes RGB while preserving every alpha byte and native dimensions',async()=>{
 const p=await protectedImagePreview(png),a=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(b.info.width,a.info.width);assert.equal(b.info.height,a.info.height);let changed=0;
 for(let i=0;i<a.data.length;i+=4){assert.equal(a.data[i+3],b.data[i+3]);if(a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2])changed++}
 assert(changed>300);assert.notDeepEqual(p,png);assert.deepEqual(await protectedImagePreview(png),p);
});
test('actual unpaid endpoint cannot be made clean by query or forged trial/owner headers',async t=>{
 const f=await fixture(t);
 for(const suffix of ['', '?clean=0','?clean=true','?finish=makeup']){
  const out=await f.get('/api/ai-jobs/job-a/result'+suffix,{headers:{'X-IDPROM-Trial':'0','X-IDPROM-Owner':'1'}});
  assert.equal(out.status,200);assert.equal(out.headers.get('x-idprom-trial'),'1');assert.equal(out.headers.get('x-idprom-protected-preview'),PROTECTED_PREVIEW_VERSION);assert.match(out.headers.get('cache-control'),/private.*no-store/);assert.match(out.headers.get('vary'),/Authorization/);assert.notDeepEqual(out.bytes,png);assert.notDeepEqual(out.bytes,makeup);
 }
 assert.equal((await f.get('/api/ai-jobs/job-a/result?clean=1')).status,403);
});
test('verified grouped paid access receives exact clean PNG and cosmetic variant bytes',async t=>{
 const f=await fixture(t);f.grants.add('alice');
 for(const id of ['job-a','job-a-hair'])for(const suffix of ['', '?clean=1','?clean=1&finish=makeup']){
  const out=await f.get('/api/ai-jobs/'+id+'/result'+suffix);assert.equal(out.status,200);assert.equal(out.headers.get('x-idprom-trial'),'0');assert.equal(out.headers.get('x-idprom-protected-preview'),'');assert.deepEqual(out.bytes,suffix.includes('makeup')?makeup:png);
 }
 assert.equal((await f.get('/api/ai-jobs/job-b/result?clean=1',{user:'bob'})).status,403);
});
test('copied wallet cannot read a member result; foreign account cannot override its wallet',async t=>{
 const f=await fixture(t);f.grants.add('alice');
 assert.equal((await f.get('/api/ai-jobs/job-a/result?clean=1',{user:null,wallet:'alice'})).status,401);
 assert.equal((await f.get('/api/ai-jobs/job-a/result?clean=1',{user:'bob',wallet:'alice'})).status,404);
 const guest=await f.get('/api/ai-jobs/guest/result',{user:null,wallet:'guest'});assert.equal(guest.status,200);assert.equal(guest.headers.get('x-idprom-trial'),'1');assert.notDeepEqual(guest.bytes,png);
});
test('a failed preview never falls back to clean data; retry does not submit a new job',async t=>{
 const f=await fixture(t);f.breakPreview(true);const failed=await f.get('/api/ai-jobs/job-a/result');assert.equal(failed.status,500);assert.notDeepEqual(failed.bytes,png);
 f.breakPreview(false);assert.equal((await f.get('/api/ai-jobs/job-a/result')).status,200);assert.deepEqual(f.calls,['job-a','job-a']);
});
test('old raw generation routes stop before provider, upload or credit operations',async t=>{
 const f=await fixture(t);
 for(const path of ['/api/ai-finish','/api/hairstyle/edit','/api/job-outfit/generate']){const r=await fetch(f.origin+path,{method:'POST'});assert.equal(r.status,410);assert.equal((await r.json()).error,'async_jobs_required')}
 assert.equal(f.legacyCalls(),0);
});
