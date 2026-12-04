import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {once} from 'node:events';
import {registerRetiredSurfaces,thaiEntryRedirect} from '../retired-surfaces.js';
import {databaseServiceFor,registerStorageInspection} from '../storage-inspection.js';
import {privateResponseHeaders} from '../public-assets-cache.js';
import {englishPreviewEnabled,defaultPortraitBackground,outfitsForLanguage} from '../src/english-preview.js';
test('old English entries become Thai and retain payment/download query values',()=>{
 assert.equal(thaiEntryRedirect({originalUrl:'/en/?session_id=cs_test&success=1&lang=en'}),'/?session_id=cs_test&success=1');
 assert.equal(thaiEntryRedirect({originalUrl:'/?lang=en&job=owned'}),'/?job=owned');
 assert.equal(thaiEntryRedirect({originalUrl:'/receive/opaque?lang=en'}),'/receive/opaque');
 assert.equal(thaiEntryRedirect({originalUrl:'/male-production-lab.html'}),null);
 for(const pathname of ['/','/en/'])assert.equal(englishPreviewEnabled({pathname,search:'?lang=en'}),false);
 assert.equal(defaultPortraitBackground().id,'default');const items=[{cat:'government'},{cat:'job'}];assert.equal(outfitsForLanguage(items),items);
});
test('retired work cannot create charges; Thai, Seedream, receipt and history routes survive',async()=>{
 const app=express();app.use(['/api','/receive'],privateResponseHeaders);registerRetiredSurfaces(app);let reads=0;const queries=[];
 registerStorageInspection(app,{key:()=> 'a'.repeat(64),url:()=> 'postgres://secret:password@postgres.railway.internal/db',pool:{connect:async()=>{reads++;return {query:async sql=>{queries.push(sql);return {rows:sql.includes('database_size')?[{bytes:'100'}]:sql.includes('pg_stat_user_tables')?[{name:'ai_jobs',estimated_rows:'2',bytes:'80'}]:[]}},release(){}}}}});
 app.use((_req,res)=>res.json({ok:true}));const server=app.listen(0,'127.0.0.1');await once(server,'listening');const root='http://127.0.0.1:'+server.address().port;
 try{
  for(const path of ['/api/payments/english-checkout','/api/english-ai-outfit/access','/api/gpt-image-lab/jobs']){const r=await fetch(root+path,{method:'POST'});assert.equal(r.status,410)}
  for(const path of ['/api/payments/stripe-webhook','/api/payments/checkout','/api/purchased-photos','/female-production-lab.html','/male-production-lab.html']){const response=await fetch(root+path);assert.equal(response.status,200,path);if(path.startsWith('/api/'))assert.equal(response.headers.get('cache-control'),'private, no-store')}
  assert.equal((await fetch(root+'/api/operations/storage')).status,404);assert.equal(reads,0);
  const report=await(await fetch(root+'/api/operations/storage',{headers:{'X-IDPROM-Storage-Key':'a'.repeat(64)}})).json();assert.equal(report.databaseService,'Postgres');assert.equal(report.databaseBytes,'100');assert(!JSON.stringify(report).includes('password'));assert.equal(queries[0],'BEGIN READ ONLY');assert.equal(queries.at(-1),'COMMIT');
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
});
test('only known database aliases are exposed, never credentials or arbitrary hosts',()=>{
 assert.equal(databaseServiceFor('postgres://u:p@postgres-gw0t.railway.internal:5432/db'),'Postgres-Gw0T');assert.equal(databaseServiceFor('not-a-url'),'unidentified');assert.equal(databaseServiceFor('postgres://secret:password@private.example/db'),'unidentified');
});
