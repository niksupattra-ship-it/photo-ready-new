import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const draftSource=await readFile(new URL('../src/purchase-draft.js',import.meta.url),'utf8');
const tick=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
const deferred=()=>{let resolve,reject;const promise=new Promise((ok,bad)=>{resolve=ok;reject=bad});return {promise,resolve,reject}};
let tested=0;
async function test(name,run){await run();tested++;console.log('PASS:',name)}
function draftEnv(){
 const timers=new Map(),opens=[],session=new Map(),records=new Map(),transactions=[];let timerId=0;
 const e={DOMException,Blob,btoa,atob,File:globalThis.File,Uint8Array,sessionStorage:{getItem:key=>session.get(key)??null,setItem:(key,value)=>session.set(key,value),removeItem:key=>session.delete(key)},setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id),indexedDB:{open:()=>{const r={};opens.push(r);return r}}};
 const module=new Function('env',`with(env){${draftSource.replace(/export /g,'')};return {savePurchaseDraft,loadPurchaseDraft}}`)(e);
 function connect(index){const r=opens[index],db={closed:false,close(){this.closed=true},objectStoreNames:{contains:()=>true},transaction(store,mode){const tx={aborted:false,pending:null,abort(){this.aborted=true;this.onabort?.()},objectStore(){return {put(value,key){tx.pending={value,key};return {}},get(key){const result={result:records.get(key)};queueMicrotask(()=>result.onsuccess?.());return result}}},complete(){if(!this.aborted){if(this.pending)records.set(this.pending.key,this.pending.value);this.oncomplete?.()}}};transactions.push(tx);return tx}};r.result=db;r.onsuccess?.();return db}
 return {...module,e,timers,opens,records,transactions,session,connect,expire(){const scheduled=[...timers.values()];timers.clear();scheduled.forEach(fn=>fn())}};
}
await test('late IndexedDB open cannot overwrite a newer successful checkout draft',async()=>{
 const e=draftEnv();const first=e.savePurchaseDraft({walletId:'A',jobId:'A'});await tick();assert.equal(e.opens.length,1);e.expire();await first;
 const second=e.savePurchaseDraft({walletId:'B',jobId:'B'});await tick();e.connect(1);await tick();e.transactions[0].complete();await second;assert.equal(e.records.get('current').jobId,'B');
 const late=e.connect(0);await tick();assert.equal(e.transactions.length,1,'timed-out database open must never create a late write');assert.equal(late.closed,true);assert.equal(e.records.get('current').jobId,'B');
});
await test('timed-out IndexedDB write is aborted before a later draft is saved',async()=>{
 const e=draftEnv(),first=e.savePurchaseDraft({jobId:'A'});await tick();e.connect(0);await tick();assert.equal(e.transactions.length,1);e.expire();await first;assert.equal(e.transactions[0].aborted,true);
 const second=e.savePurchaseDraft({jobId:'B'});await tick();e.connect(1);await tick();e.transactions[1].complete();await second;e.transactions[0].complete();assert.equal(e.records.get('current').jobId,'B');
});
await test('storage quota denial prevents durable checkout and preserves complete memory draft',async()=>{
 const e=draftEnv(),photo=new Blob(['fixture-photo'],{type:'image/png'});e.e.sessionStorage.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};const saving=e.savePurchaseDraft({jobId:'A',originalFile:photo});await tick();e.opens[0].error=new DOMException('denied','SecurityError');e.opens[0].onerror();await assert.rejects(saving,{name:'DraftStorageError',primaryCode:'SecurityError',backupCode:'QuotaExceededError'});assert.equal((await e.loadPurchaseDraft()).originalFile,photo);
});
await test('session backup restores original blobs after IndexedDB denial',async()=>{
 const e=draftEnv(),photo=new Blob(['fixture-photo'],{type:'image/png'}),saving=e.savePurchaseDraft({walletId:'A',jobId:'A',originalFile:photo});await tick();e.opens[0].error=new DOMException('denied','SecurityError');e.opens[0].onerror();const result=await saving;assert.equal(result.storage,'session');const restored=draftEnv();for(const [key,value] of e.session)restored.session.set(key,value);const draft=await restored.loadPurchaseDraft();assert.equal(draft.jobId,'A');assert.equal(await draft.originalFile.text(),'fixture-photo');
});
await test('a broken original upload can be omitted while preserving the exact edited delivery draft',async()=>{
 const e=draftEnv(),file=new Blob(['original']);
 file.arrayBuffer=async()=>{throw new DOMException('original file moved','NotReadableError')};
 const layers=[{kind:'head',jobId:'job-original',source:'data:image/png;base64,fixture'}];
 const saving=e.savePurchaseDraft({walletId:'owner',jobId:'job-original',originalFile:file,studio:{sourcePhoto:file,layers}});
 await tick();e.opens[0].error=new DOMException('invalid input','DataError');e.opens[0].onerror();
 await tick();e.opens[1].onblocked();
 const backup=await saving;assert.equal(backup.storage,'session');assert.equal(backup.backupCode,'NotReadableError');
 const fresh=draftEnv();for(const [key,value] of e.session)fresh.session.set(key,value);
 const draft=await fresh.loadPurchaseDraft();assert.deepEqual(draft.studio.layers,layers);assert.equal(draft.originalFile,null);
});
await test('a compressed checkout backup restores exact edits when the plain draft exceeds quota',async()=>{
 const e=draftEnv(),photo=new Blob(['fixture-photo'],{type:'image/png'});
 const draft={jobId:'compressed',originalFile:photo,studio:{layers:[{source:'data:image/png;base64,'+'a'.repeat(20000)}]}};
 e.e.sessionStorage.setItem=(key,value)=>{if(value.length>1024)throw new DOMException('quota','QuotaExceededError');e.session.set(key,value)};
 const saving=e.savePurchaseDraft(draft);await tick();e.opens[0].onblocked();assert.equal((await saving).storage,'session');
 const fresh=draftEnv();for(const [key,value] of e.session)fresh.session.set(key,value);
 const restored=await fresh.loadPurchaseDraft();assert.equal(restored.jobId,draft.jobId);assert.deepEqual(restored.studio,draft.studio);assert.equal(await restored.originalFile.text(),await photo.text());
});
await test('completed IndexedDB read restores the saved checkout draft',async()=>{
 const e=draftEnv();e.records.set('current',{walletId:'A',jobId:'saved',studio:{layers:[{name:'head',jobId:'saved'}]}});const loading=e.loadPurchaseDraft();await tick();e.connect(0);await tick();e.transactions[0].complete();const draft=await loading;assert.equal(draft.jobId,'saved');assert.equal(draft.studio.layers[0].jobId,'saved');
});
await test('blocked database falls back to session and closes any late connection',async()=>{
 const e=draftEnv(),saving=e.savePurchaseDraft({jobId:'blocked'});await tick();e.opens[0].onblocked();const result=await saving;assert.equal(result.storage,'session');const late=e.connect(0);await tick();assert.equal(late.closed,true);assert.equal(e.transactions.length,0);
});
console.log(`PASS: ${tested} checkout draft storage checks`);
