import {randomUUID} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import sharp from 'sharp';
import {THAI_PHOTO_ONLY_PACKAGE, THAI_WORK_AUTO5_PACKAGE} from '../package-rules.js';

const base = process.env.IDPROM_LOCAL_TEST_URL;
test('a purchased photo and all five automatic edits stay individually downloadable', {skip: !base}, async t => {
 const url = new URL(base);
 const dbUrl = new URL(process.env.DATABASE_URL);
 assert.equal(url.hostname, 'localhost');
 assert.equal(dbUrl.hostname, 'localhost');
 const db = new pg.Pool({connectionString:process.env.DATABASE_URL,ssl:false});
 t.after(()=>db.end());
 const {creditPaid,replaceThaiWorkSource,reserveThaiWorkAi,thaiWorkAiAccess,refundCredit} = await import('../payment-store.js');
 const {downloadPolicy} = await import('../download-policy-store.js');
 const {createSourceDownloadJob,createAiJob,claimAiJob,completeAiJob} = await import('../job-store.js');

 async function account(){
  const wallet = randomUUID();
  const response = await fetch(new URL('/api/auth/register',url),{
   method:'POST',
   headers:{'Content-Type':'application/json','X-Wallet-Id':wallet},
   body:JSON.stringify({email:wallet+'@example.test',password:'fixture-password-only'})
  });
  assert.equal(response.status,200);
  const {token,walletId} = await response.json();
  return {wallet:walletId,headers:{Authorization:'Bearer '+token}};
 }

 const png = color => sharp({create:{width:32,height:40,channels:3,background:color}}).png().toBuffer();
 const imageType = 'image/png';
 const original = await png('white');
 const buyer = await account();
 const other = await account();
 const request = (path,options={},member=buyer)=>fetch(new URL(path,url),{...options,headers:member.headers});
 async function sourceJob(image){
  const job = await createSourceDownloadJob({walletId:buyer.wallet,key:randomUUID(),image:{buffer:image,mimetype:imageType}});
  const work = await downloadPolicy.registerSource(buyer.wallet,job,image,imageType);
  return {job,work};
 }
 const {job:first,work:root} = await sourceJob(original);
 await creditPaid(buyer.wallet,randomUUID(),THAI_WORK_AUTO5_PACKAGE,first);
 const save = async(job,image)=>{
  const body = new FormData();
  body.append('image',new Blob([image],{type:imageType}),'photo.png');
  body.append('jobIds',JSON.stringify([job]));
  const response = await request('/api/purchased-photos',{method:'POST',body});
  assert.equal(response.status,200,await response.clone().text());
  return response.json();
 };
 const receipt = await save(first,original);
 assert.equal(receipt.replaceSource,true);

 const basic = await sourceJob(await png('black'));
 await creditPaid(buyer.wallet,randomUUID(),THAI_PHOTO_ONLY_PACKAGE,basic.job);
 const legacy = await sourceJob(await png('gray'));
 await creditPaid(buyer.wallet,randomUUID(),'download_159_work_ai10_v3',legacy.job);
 const next = await png('red');
 for(const job of [basic.job,legacy.job])assert.equal(await replaceThaiWorkSource(buyer.wallet,job,next,next,imageType),'');
 assert.equal(await replaceThaiWorkSource(other.wallet,first,next,next,imageType),'');
 const child = await replaceThaiWorkSource(buyer.wallet,first,next,next,imageType);
 assert.notEqual(child,root);
 assert.equal(await replaceThaiWorkSource(buyer.wallet,first,next,next,imageType),child);
 assert.equal((await thaiWorkAiAccess(buyer.wallet,root)).remaining,5);
 assert.deepEqual((await downloadPolicy.inputForWork(buyer.wallet,root)).buffer,original);
 assert.deepEqual((await downloadPolicy.inputForWork(buyer.wallet,child)).buffer,next);
 await assert.rejects(downloadPolicy.beginWork(buyer.wallet,next,root,'',next),{status:409});

 const failed = await reserveThaiWorkAi(buyer.wallet,child,'failed-fixture',true);
 await refundCredit(failed.credit.usageId);
 assert.equal((await thaiWorkAiAccess(buyer.wallet,child)).remaining,5);

 const reservations = await Promise.all(Array.from({length:7},(_,i)=>reserveThaiWorkAi(buyer.wallet,i%2?child:root,'edit-'+i,true)));
 const accepted = reservations.flatMap((result,i)=>result.credit?[{work:i%2?child:root,credit:result.credit}]:[]);
 assert.equal(accepted.length,5);
 assert.equal(reservations.filter(result=>result.error==='thai_work_ai_exhausted').length,2);
 const references = new Map([[first,original]]);
 for(const [i,{work,credit}] of accepted.entries()){
  const input = work===root?original:next;
  const output = await png({r:i*40,g:100,b:150});
  const job = await createAiJob({walletId:buyer.wallet,usageId:credit.usageId,fields:{downloadWorkId:work,delivery_pending:true},image:{buffer:input,mimetype:imageType}});
  await downloadPolicy.attach(buyer.wallet,work,job);
  assert(await claimAiJob(job));
  await completeAiJob(job,output);
  const access = await request('/api/thai-outfit-ai/access?automaticOutput=1&jobId='+job);
  assert.equal((await access.json()).automaticOutput,true);
  if(work===child){
   assert.equal((await request('/api/ai-jobs/'+job+'/result?clean=1')).status,403);
   const preview=await request('/api/ai-jobs/'+job+'/result');
   assert.equal(preview.headers.get('x-idprom-trial'),'0');
   assert.equal((await request('/api/ai-jobs/'+job+'/cancel',{method:'POST'})).status,409);
  }
  const confirm = async member=>{
   const body = new FormData();
   body.append('image',new Blob([output],{type:imageType}),'photo.png');
   return request('/api/ai-jobs/'+job+'/confirm',{method:'POST',body},member);
  };
  assert.equal((await confirm(other)).status,403);
  const confirmed=await confirm(buyer);
  assert.equal(confirmed.status,200,await confirmed.clone().text());
  assert.equal((await confirm(buyer)).status,200);
  assert.equal((await request('/api/ai-jobs/'+job+'/result?clean=1')).headers.get('x-idprom-trial'),'0');
  references.set(job,output);
 }
 assert.equal((await thaiWorkAiAccess(buyer.wallet,root)).remaining,0);
 assert.equal((await thaiWorkAiAccess(buyer.wallet,child)).remaining,0);
 const upload = new FormData();
 upload.append('image',new Blob([await png('green')],{type:imageType}),'replacement.png');
 upload.append('thaiReplacementJobId',first);
 upload.append('portraitMode','male');
 upload.append('hairId','original');
 const sixth = await request('/api/ai-jobs',{method:'POST',body:upload});
 assert.equal(sixth.status,402,await sixth.clone().text());
 assert.equal((await sixth.json()).error,'thai_work_ai_exhausted');
 const {items} = await (await request('/api/purchased-photos')).json();
 assert.equal(items.length,6);
 assert.equal(items.find(item=>item.jobIds[0]===first)?.id,receipt.id);
 assert(items.every(item=>Math.abs(new Date(item.expiresAt)-new Date(receipt.expiresAt))<1000));
 for(const item of items){
  assert.equal((await request(item.imageUrl,{},other)).status,404);
  const response = await request(item.imageUrl);
  assert.equal(response.status,200);
  const actual = await sharp(Buffer.from(await response.arrayBuffer())).raw().toBuffer();
  const expected = await sharp(references.get(item.jobIds[0])).raw().toBuffer();
  assert.deepEqual(actual,expected);
 }
 await db.query("UPDATE thai_work_ai_grants SET expires_at=now()-interval '1 second' WHERE wallet_id=$1 AND work_id=$2",[buyer.wallet,root]);
 await assert.rejects(replaceThaiWorkSource(buyer.wallet,first,next,next,imageType),{code:'thai_work_ai_expired'});
 assert.equal((await reserveThaiWorkAi(buyer.wallet,child,'expired',true)).error,'thai_work_ai_expired');
});
