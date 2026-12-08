import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outputAccessResult,downloadRightsFailure} from '../src/output-rights.js';
const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
test('fresh verified unpaid photos go to the existing package offer; unknown or paid photos do not',()=>{
 assert.equal(outputAccessResult([{unlocked:false,checked:true}]).purchase,true);
 assert.equal(outputAccessResult([{unlocked:true,checked:true}]).allowed,true);
 assert.equal(outputAccessResult([downloadRightsFailure(404)]).purchase,false);
});
test('member menu sign-out cannot retain the old photo in a new wallet',()=>{
 const start=source.indexOf(' const logoutFromMemberMenu=()=>{'),end=source.indexOf(' const AccountUI=()=>{',start);
 const ref=current=>({current});let logoutCalls=0,screen='studio',confirm=false;
 const noop=()=>{},env={currentOutputJobRef:ref('old-job'),currentOutputTrialRef:ref(true),studioTrialRef:ref(true),currentOutputOwnerRef:ref({jobId:'old-job',walletId:'old-wallet'}),studioData:[{}],firstUploadedPhotoRef:ref({}),savedWorkOpenRequestRef:ref(0),editCache:ref({}),savedWorkIdRef:ref('old'),restoredCheckoutRef:ref({}),studioDraftRef:ref({}),paymentStudioRef:ref(()=>{}),window:{confirm:()=>confirm},logout:()=>logoutCalls++,setScreen:v=>screen=v};
 for(const name of ['setOutputJobId','setTrialPreview','setDownloadUnlockSignal','setDownloadNotice','setBuyOpen','setAuthOpen','setPendingPackage','setStudioData','setF','setA','setB','setCheckoutPreview'])env[name]=noop;
 const run=Function('env','with(env){'+source.slice(start,end)+';return logoutFromMemberMenu}') (env);
 run();assert.equal(logoutCalls,0);assert.equal(env.currentOutputJobRef.current,'old-job');
 confirm=true;run();assert.equal(logoutCalls,1);assert.equal(screen,'home');assert.equal(env.currentOutputJobRef.current,'');assert.equal(env.currentOutputOwnerRef.current.walletId,'');assert.equal(env.firstUploadedPhotoRef.current,null);
});
test('an output owned by the previous account requests sign-in instead of payment or purchased history',()=>{
 const start=source.indexOf(' const showDownloadProblem='),end=source.indexOf(' const DownloadNoticeUI=',start);let notice;
 const env={englishPreviewEnabled:()=>false,currentOutputOwnerRef:{current:{jobId:'old-job',walletId:'old-wallet'}},currentOutputJobRef:{current:'old-job'},currentWalletId:()=> 'new-wallet',setDownloadNotice:v=>notice=v,downloadRightsFailure,openDownloadSignIn:()=>{},openPurchasedPhotos:()=>{}};
 const run=Function('env','with(env){'+source.slice(start,end)+';return showDownloadProblem}')(env);run(downloadRightsFailure(404));assert.equal(notice.actionLabel,'เข้าสู่ระบบ');assert.match(notice.message,/บัญชีเดิม/);
 env.currentWalletId=()=> 'old-wallet';run(downloadRightsFailure(404));assert.equal(notice.actionLabel,'เปิดรูปที่ซื้อแล้ว');
});
