import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {withDeadline} from '../src/async-deadline.js';
const main=await readFile(process.env.IDPROM_AUDIT_MAIN||new URL('../src/main.jsx',import.meta.url),'utf8');
function compile(env){const start=main.indexOf(' const submitAuth=async'),end=main.indexOf('\n };',start);return new Function('env',`with(env){return ${main.slice(start,end+4).trim().replace(/^const submitAuth=/,'').replace(/;$/,'')}}`)(env)}
function fixture(mode='register'){
 const storage=new Map([['wallet','guest']]),events=[];
 const e={document:{getElementById:()=>null},setAuthMode(){},authMode:mode,authEmail:'member@example.com',authPassword:'password123',pendingPackage:'119',authSubmitBusyRef:{current:false},currentOutputTrialRef:{current:true},currentOutputJobRef:{current:'job1'},authClaimRef:{current:null},walletRefreshRef:{current:{invalidate(){}}},AUTH_TOKEN_KEY:'token',WALLET_KEY:'wallet',appStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},currentWalletId:()=>storage.get('wallet'),authToken:()=>storage.get('token'),walletHeaders:()=>({'X-Wallet-Id':storage.get('wallet')}),walletScope:(...x)=>JSON.stringify(x),hasWalletBalance:()=>false,normalizedRights:x=>x,refreshWallet:async()=>({walletId:'guest'}),activatePrivateTrial(){},withDeadline,
 setAuthBusy:x=>events.push(['busy',x]),setAuthMsg:x=>events.push(['error',x]),setAccountEmail:x=>events.push(['email',x]),setWalletBalance(){},setRights(){},setQrPayment(){},setPurchaseEditing(){},setPrivateTrialActive(){},setFeatureSession(){},setFreeFeatureSession(){},setAuthOpen:x=>events.push(['auth',x]),setScreen(){},setPayBusy:x=>events.push(['payBusy',x]),setPendingPackage(){},setBuyOpen(){},setPayMsg(){},setAccountSaveNotice(){},claimAccountOutput:async()=>events.push(['claim']),startCheckout:async(...x)=>events.push(['checkout',...x]),redeemFreeLink(){},activeSavedDownloadWork:'',portraitFetch:async(url,options)=>{events.push(['request',url,JSON.parse(options.body),options.headers]);return{ok:true,json:async()=>({token:'member-token',walletId:'member-wallet'})}}};
 e.screen='studio';e.studioData=[{jobId:'job1'}];e.editCache={current:null};e.packageCodeSourcePending=false;e.currentOutputOwnerRef={current:{jobId:'job1',walletId:'guest'}};
 return {e,events,storage,submit:compile(e)};
}
for(const mode of ['register','login']){const f=fixture(mode);await f.submit();assert.equal(f.storage.get('token'),'member-token');assert.equal(f.storage.get('wallet'),'member-wallet');assert.deepEqual(f.events.filter(x=>x[0]==='checkout'),[['checkout','119',true]]);assert(f.events.findIndex(x=>x[0]==='claim')<f.events.findIndex(x=>x[0]==='checkout'));assert.equal(f.e.authSubmitBusyRef.current,false);console.log('PASS '+mode+' persists member session, claims output, opens selected QR once');}
{
 const f=fixture();let release;f.e.portraitFetch=async()=>{f.events.push(['request']);await new Promise(r=>release=r);return{ok:true,json:async()=>({token:'member-token',walletId:'member-wallet'})}};
 const first=f.submit();await new Promise(r=>setImmediate(r));const second=f.submit('login');release();await Promise.all([first,second]);assert.equal(f.events.filter(x=>x[0]==='request').length,1);assert.equal(f.events.filter(x=>x[0]==='checkout').length,1);console.log('PASS rapid duplicate auth submits create one request and one checkout');
}
{
 const f=fixture('login');f.e.portraitFetch=async()=>({ok:false,json:async()=>({message:'invalid login'})});await f.submit();assert.equal(f.storage.get('token'),undefined);assert.equal(f.events.filter(x=>x[0]==='checkout').length,0);assert(f.events.some(x=>x[0]==='error'&&x[1]==='invalid login'));assert.equal(f.e.authSubmitBusyRef.current,false);console.log('PASS invalid login remains retryable without checkout or session mutation');
}
{
 const f=fixture('login');let release;f.e.withDeadline=(operation,options)=>withDeadline(operation,{...options,timeoutMs:20});f.e.portraitFetch=async()=>({ok:true,json:()=>new Promise(r=>release=r)});await f.submit();assert.equal(f.e.authSubmitBusyRef.current,false);assert.equal(f.storage.get('token'),undefined);assert(f.events.some(x=>x[0]==='error'&&x[1].includes('ยืนยันบัญชีใช้เวลานาน')));release({token:'late-token',walletId:'late-wallet'});await new Promise(r=>setImmediate(r));assert.equal(f.storage.get('token'),undefined);console.log('PASS stalled auth response body times out, releases busy lock, ignores late session');
}
{
 const f=fixture();f.storage.delete('wallet');f.e.withDeadline=(operation,options)=>withDeadline(operation,{...options,timeoutMs:20});f.e.refreshWallet=()=>new Promise(()=>{});await f.submit();assert.equal(f.events.filter(x=>x[0]==='request').length,0);assert.equal(f.e.authSubmitBusyRef.current,false);console.log('PASS stalled pre-registration wallet read exits without creating an account');
}
for(const intent of ['download-flow','download-offer']){
 const f=fixture('login');f.e.pendingPackage=intent;let checks=0;
 f.e.refreshWallet=async()=>({walletId:f.storage.get('wallet'),processRemaining:0,ownerAccess:true,unlimitedDownloads:true,canSave:true});
 f.e.savedWorkOpenRequestRef={current:0};f.e.verifyOutputRights=async()=>{checks++;return{checked:true,unlocked:true,fullEdit:true,premiumHair:true}};
 f.e.setTrialPreview=value=>f.events.push(['trial',value]);f.e.setDownloadUnlockSignal=value=>f.events.push(['unlock',value]);f.e.setBuyOpen=value=>f.events.push(['buy',value]);
 const a=main.indexOf(' const savePaidCheckout=async'),b=main.indexOf('\n };',a);
 f.e.savePaidCheckout=new Function('env',`with(env){return ${main.slice(a,b+4).trim().replace(/^const savePaidCheckout=/,'').replace(/;$/,'')}}`)(f.e);
 await f.submit();assert.equal(checks,1);assert(f.events.some(x=>x[0]==='unlock'&&x[1].jobId==='job1'));assert(!f.events.some(x=>x[0]==='buy'&&x[1]===true));assert(!f.events.some(x=>x[0]==='checkout'));
 console.log('PASS verified owner '+intent+' checks owned image and completes free download without a package dialog');
}
{
 const f=fixture();let refreshes=0;f.e.refreshWallet=()=>{refreshes++;f.events.push(['balance-refresh']);return new Promise(()=>{})};await f.submit();assert.equal(refreshes,1);assert(f.events.findIndex(x=>x[0]==='request')<f.events.findIndex(x=>x[0]==='balance-refresh'));assert.equal(f.events.filter(x=>x[0]==='request').length,1);console.log('PASS existing guest wallet signup never waits for the balance service');
}
{
 const f=fixture();f.storage.delete('wallet');let refreshes=0;f.e.refreshWallet=async()=>{refreshes++;if(refreshes===1)f.storage.set('wallet','new-guest-wallet');return {walletId:f.storage.get('wallet')}};await f.submit();assert.equal(refreshes,2);const request=f.events.find(x=>x[0]==='request');assert.equal(request[3]['X-Wallet-Id'],'new-guest-wallet');console.log('PASS missing guest wallet is prepared once before registration');
}
{
 const f=fixture();f.e.authEmail='';f.e.authPassword='';f.e.document={getElementById:id=>({value:id==='idprom-auth-email'?'autofill@example.invalid':'autofilled-fixture-password'})};await f.submit('login');const request=f.events.find(x=>x[0]==='request');assert.equal(request[1],'/api/auth/login');assert.deepEqual(request[2],{email:'autofill@example.invalid',password:'autofilled-fixture-password',sessionOnly:true});console.log('PASS explicit login uses browser-autofilled fields and session-only authentication');
}
console.log('11 member auth/checkout scenarios passed; mock account requests only.');
