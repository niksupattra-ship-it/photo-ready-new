// Production route bodies, SQL, password hashes and PNG watermarking together.
// Only Stripe is simulated. No production secrets, users or payments are used.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import express from 'express';
import sharp from 'sharp';
import {packageFor,remaining} from '../package-rules.js';
import {createThaiWorkAiCredits,THAI_WORK_AI_PACKAGE} from '../thai-work-ai-credits.js';
import {sanitizeAiError,sanitizedAiJob} from '../ai-error-sanitizer.js';
import {createPromptpayIntentStore} from '../promptpay-intent-store.js';
import {registerPromptpayApi} from '../promptpay-api.js';
import {requestDownloadPolicy} from '../account-feature-policy.js';
import {protectedImagePreview,PROTECTED_PREVIEW_VERSION} from '../protected-image-preview.js';

const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();let tail=Promise.resolve();
async function lock(){let release;const prev=tail;tail=new Promise(r=>release=r);await prev;return release}
const query=async(sql,args=[])=>{const r=await db.query(sql,args);return {...r,rowCount:r.rowCount??r.affectedRows??r.rows.length}};
const pool={async query(sql,args){const release=await lock();try{return await query(sql,args)}finally{release()}},async connect(){const release=await lock();return {query,release}}};
const deps={crypto,promisify,pg:{Pool:class{constructor(){return pool}}},process:{env:{DATABASE_URL:'postgres://localhost/isolated-trial-unlock'}},packageFor,remaining,createThaiWorkAiCredits,THAI_WORK_AI_PACKAGE,sanitizeAiError,sanitizedAiJob};
async function load(path,names,trim=false){let source=await readFile(new URL('../'+path,import.meta.url),'utf8');if(trim)source=source.slice(0,source.indexOf('\nconst pool='));return Function('deps','with(deps){'+source.replace(/^import .*;\n/gm,'').replace(/export /g,'')+';return {'+names.join(',')+'}}')(deps)}
const payment=await load('payment-store.js',['ready','ensureWallet','creditPaid','getWallet','imageEntitlements','prepareThaiWorkAi']);
const jobs=await load('job-store.js',['ready','createAiJob','claimAiJob','completeAiJob','getAiJobResult','claimTrialImage','getAiJobsAccess']);
const auth=await load('auth-store.js',['registerUser','loginUser','authUser','walletHasAccount']);
const {createDownloadPolicy}=await load('download-policy-store.js',['createDownloadPolicy'],true);
const policy=createDownloadPolicy(pool),intents=new Map(),providerCalls=[];
const source=await readFile(new URL('../server.js',import.meta.url),'utf8');
const png=await sharp({create:{width:300,height:400,channels:4,background:{r:203,g:231,b:255,alpha:1}}}).png().toBuffer();
const app=express();app.use(express.json());
app.use(async(req,res,next)=>{try{if(req.get('authorization')){req.accountUser=await auth.authUser(req);if(!req.accountUser)return res.status(401).json({error:'auth_required'})}next()}catch(e){next(e)}});
const walletId=req=>req.accountUser?.wallet_id||req.get('X-Wallet-Id')||'';
const accountPolicy=req=>requestDownloadPolicy(req,policy,{getJobsAccess:jobs.getAiJobsAccess});
function routes(start,end,extra={}){const a=source.indexOf(start),b=source.indexOf(end,a);assert(a>=0&&b>a);Function('env','with(env){'+source.slice(a,b)+'}')({app,...auth,...jobs,...payment,walletId,accountPolicy,downloadPolicy:policy,protectedImagePreview,PROTECTED_PREVIEW_VERSION,FEMALE_SINGLE_FINISH_VERSION:'female-single-finish-v1',trialOptionAccess:async()=>({}),trialDeviceFingerprint:()=>'',trialNetworkFingerprint:()=>'',...extra})}
routes('app.post("/api/auth/register"','// Payment return fallback:');
routes("app.get('/api/ai-jobs/:id/result'",'const resumeQueuedAiJobs=');
const stripePost=async(endpoint,params,key)=>{
 providerCalls.push({endpoint,key});assert.equal(endpoint,'payment_intents');
 let intent=[...intents.values()].find(i=>i.fixtureKey===key);if(intent)return structuredClone(intent);
 intent={id:'pi_local'+(intents.size+1),status:'requires_action',currency:'thb',amount:params.amount,amount_received:0,metadata:{flow:params['metadata[flow]'],wallet_id:params['metadata[wallet_id]'],job_id:params['metadata[job_id]'],package_id:params['metadata[package_id]']},next_action:{promptpay_display_qr_code:{image_url_png:'https://qr.stripe.com/inert-fixture.png',expires_at:Math.floor(Date.now()/1000)+3600}},fixtureKey:key};intents.set(intent.id,intent);return structuredClone(intent);
};
registerPromptpayApi(app,{stripePost,stripeGet:async endpoint=>{const i=intents.get(endpoint.split('/')[1]);assert(i,'Unknown local gateway fixture');return structuredClone(i)},ensureWallet:payment.ensureWallet,getAiJobResult:jobs.getAiJobResult,creditPaid:payment.creditPaid,isUnlocked:policy.allowed,isPremium:policy.premiumHair,scopeForJob:policy.scopeForJob,walletRights:async w=>({...await payment.getWallet(w),...await policy.summary(w)}),intentStore:createPromptpayIntentStore(pool,{prepare:payment.ready})});
let server,base,passed=0;
const call=async(path,{token='',wallet='',method='GET',body,headers={}}={})=>{
 const r=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(wallet?{'X-Wallet-Id':wallet}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});
 const bytes=Buffer.from(await r.arrayBuffer());let data;try{data=JSON.parse(bytes.toString())}catch{}return {status:r.status,headers:r.headers,bytes,data};
};
const check=async(name,fn)=>{await fn();passed++;console.log('PASS '+name)};
const result=(job,options={})=>call('/api/ai-jobs/'+job+'/result'+(options.clean?'?clean=1':''),options);
async function createPreview(wallet,label){await payment.ensureWallet(wallet);const job=await jobs.createAiJob({walletId:wallet,usageId:'free_'+label,image:{buffer:png}});await jobs.claimAiJob(job);await jobs.completeAiJob(job,png);const work=await policy.beginWork(wallet,Buffer.from('original-'+label));await policy.attach(wallet,work,job);return job}
try{
 await payment.ready();await payment.prepareThaiWorkAi();await jobs.ready();
 await db.exec('CREATE TABLE IF NOT EXISTS saved_studio_work(id text PRIMARY KEY,wallet_id text NOT NULL,project jsonb NOT NULL)');
 await policy.ready();
 server=app.listen(0,'127.0.0.1');await once(server,'listening');base='http://127.0.0.1:'+server.address().port;
 for(const offer of ['99','159']){
  const guest='guest_'+offer,member='member_'+offer,password='fixture-password-123',email='member'+offer+'@example.invalid',job=await createPreview(guest,offer);let token,paymentId;
  await check(offer+': guest trial returns marked native PNG and denies clean bytes',async()=>{const r=await result(job,{wallet:guest});assert.equal(r.status,200);assert.equal(r.headers.get('x-idprom-trial'),'1');assert.notDeepEqual(r.bytes,png);const m=await sharp(r.bytes).metadata();assert.deepEqual([m.width,m.height],[300,400]);assert.equal((await result(job,{wallet:guest,clean:true})).status,403)});
  await check(offer+': real registration and session claim the guest photo without unlocking it',async()=>{const r=await call('/api/auth/register',{wallet:member,method:'POST',body:{email,password}});assert.equal(r.status,200);assert(r.data.ok);token=r.data.token;assert.equal((await call('/api/auth/me',{token})).data.walletId,member);assert.equal((await call('/api/images/'+job+'/claim',{token,method:'POST',body:{sourceWalletId:guest}})).status,200);assert.equal((await result(job,{wallet:guest})).status,404);assert.equal((await result(job,{token})).headers.get('x-idprom-trial'),'1');assert.equal((await result(job,{token,clean:true})).status,403)});
  await check(offer+': duplicate signup returns email_exists without damaging the active session',async()=>{const r=await call('/api/auth/register',{wallet:'spare_'+offer,method:'POST',body:{email,password}});assert.equal(r.status,409);assert.equal(r.data.error,'email_exists');assert.equal((await call('/api/auth/me',{token})).status,200)});
  await check(offer+': creating and polling an unpaid QR never unlocks the photo',async()=>{const r=await call('/api/payments/promptpay',{token,method:'POST',body:{packageId:offer,jobId:job},headers:{'X-Checkout-Attempt':'local_attempt_'+offer+'_12345'}});assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.data.amount,Number(offer));assert.equal(r.data.ok,false);paymentId=r.data.paymentIntentId;const poll=await call('/api/payments/promptpay/'+paymentId,{token});assert.equal(poll.data.ok,false);assert.equal((await result(job,{token,clean:true})).status,403)});
  await check(offer+': another account cannot settle or fetch the photo using a copied wallet',async()=>{const foreign=await call('/api/auth/register',{wallet:'foreign_'+offer,method:'POST',body:{email:'foreign'+offer+'@example.invalid',password}});assert.equal(foreign.status,200);assert.equal((await call('/api/payments/promptpay/'+paymentId,{token:foreign.data.token})).status,403);assert.equal((await result(job,{wallet:member,clean:true})).status,401);assert.equal((await result(job,{token:foreign.data.token,wallet:member,clean:true})).status,404)});
  await check(offer+': successful local gateway settlement removes watermark and returns original PNG bytes',async()=>{const intent=intents.get(paymentId);intent.status='succeeded';intent.amount_received=intent.amount;const r=await call('/api/payments/promptpay/'+paymentId,{token});assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.data.ok,true);const clean=await result(job,{token,clean:true});assert.equal(clean.status,200);assert.equal(clean.headers.get('x-idprom-trial'),'0');assert.deepEqual(clean.bytes,png);const rightsReply=await call('/api/images/'+job+'/rights',{token});assert.equal(rightsReply.status,200,JSON.stringify(rightsReply.data));const rights=rightsReply.data;assert.equal(rights.unlocked,true);assert.equal(rights.paidDownload,true);assert.equal(rights.premiumHair,offer==='159')});
  await check(offer+': login on a new device and repeated settlement retain one payment and the clean photo',async()=>{const login=await call('/api/auth/login',{method:'POST',body:{email,password,sessionOnly:true}});assert.equal(login.status,200);const before=await query('SELECT * FROM payments WHERE wallet_id=$1',[member]);for(let n=0;n<3;n++){assert.equal((await call('/api/payments/promptpay/'+paymentId,{token:login.data.token})).data.ok,true);assert.deepEqual((await result(job,{token:login.data.token,clean:true})).bytes,png)}assert.equal(before.rowCount,1);assert.equal((await query('SELECT * FROM payments WHERE wallet_id=$1',[member])).rowCount,1)});
  await check(offer+': a different original remains watermarked after the first photo is paid',async()=>{const other=await createPreview(member,offer+'-other');assert.equal((await result(other,{token})).headers.get('x-idprom-trial'),'1');assert.equal((await result(other,{token,clean:true})).status,403)});
 }
 console.log(JSON.stringify({passed,scope:'Actual production auth/result/claim/rights/PromptPay routes, isolated SQL and PNG watermarking, local gateway only',realCharges:0,productionAccounts:0,providerCreates:providerCalls.length}));
}finally{if(server)await new Promise(r=>server.close(r));await db.close()}
