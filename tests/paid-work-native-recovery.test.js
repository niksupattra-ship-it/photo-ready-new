import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import express from 'express';
import {registerPurchasedPhotoApi} from '../purchased-photo-api.js';
const pixels=Buffer.from('existing result'),original=Buffer.from('original upload'),work='dwork_'+'a'.repeat(36),calls=[];
const app=express();app.use((req,res,next)=>{if(req.get('Authorization'))req.accountUser={wallet_id:req.get('Authorization')};next()});
registerPurchasedPhotoApi(app,{store:{},policy:{allowedJobs:async(wallet,ids)=>{calls.push('rights');return wallet==='owner'&&ids[0]==='paid-job'},scopeForJob:async()=>work,inputForWork:async()=>({buffer:original,mimetype:'image/png'})},getJobContext:async(id,wallet)=>{calls.push('context');return wallet==='owner'&&['paid-job','unpaid-job'].includes(id)?{status:'completed',fields:{portraitMode:'female',hairId:'hair',privateKey:'never return'},result:pixels}:null}});
const server=app.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))});
const get=(id,token='owner')=>fetch(origin+'/api/purchased-photos/recover-work/'+id,{headers:token?{Authorization:token}:{}});
test('paid recovery returns the existing owned result and proven original without client-controlled lineage',async()=>{
 const r=await get('paid-job');assert.equal(r.status,200);const data=await r.json();assert.equal(data.unlocked,true);assert.equal(data.reconstructed,true);assert.equal(data.nativeContext.downloadWorkId,work);assert.deepEqual(data.nativeContext.jobIds,['paid-job']);assert.equal(data.nativeContext.resultSource,'data:image/png;base64,'+pixels.toString('base64'));assert.equal(data.nativeContext.originalSource,'data:image/png;base64,'+original.toString('base64'));assert(!JSON.stringify(data).includes('never return'));assert.match(r.headers.get('cache-control'),/no-store/);
});
test('anonymous, foreign, missing and unpaid jobs cannot use the paid recovery route',async()=>{
 const count=calls.length;assert.equal((await get('paid-job',null)).status,401);assert.equal(calls.length,count);assert.equal((await get('paid-job','foreign')).status,404);assert.equal((await get('missing-job')).status,404);assert.equal((await get('unpaid-job')).status,403);assert.equal((await get('bad!')).status,400);
});
