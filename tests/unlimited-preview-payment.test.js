import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isUnlimitedPreview,unlimitedPreviewRights,unlimitedPreviewCredit} from '../unlimited-preview.js';
import {requestDownloadPolicy} from '../account-feature-policy.js';

const email='special@example.invalid',wallet='wallet-a';
const req={accountUser:{id:'user-1',email,wallet_id:wallet},get:()=>''};
test('only the configured authenticated account gets the unlimited preview allowance',()=>{
 assert.equal(isUnlimitedPreview(req,wallet,email),true);
 assert.equal(isUnlimitedPreview(req,wallet,'other@example.invalid, SPECIAL@example.invalid'),true);
 assert.equal(isUnlimitedPreview(req,'another-wallet',email),false);
 assert.equal(isUnlimitedPreview({accountUser:{email,wallet_id:wallet}},wallet,email),false);
 assert.equal(isUnlimitedPreview({body:{email},get:()=>email},wallet,email),false);
 assert.equal(isUnlimitedPreview({...req,accountUser:{...req.accountUser,email:'other@example.invalid'}},wallet,email),false);
 assert.equal(isUnlimitedPreview(req,wallet,''),false);
});
test('watermarked preview allowance grants no owner, download or paid credits',()=>{
 const prev=process.env.IDPROM_UNLIMITED_PREVIEW_EMAILS;
 process.env.IDPROM_UNLIMITED_PREVIEW_EMAILS=email;
 try{
  assert.deepEqual(unlimitedPreviewRights(req,wallet),{unlimitedPreview:true,trialAvailable:true,trialRemaining:1,freeGeneration:true});
  assert.deepEqual(unlimitedPreviewRights({},wallet),{unlimitedPreview:false});
  const first=unlimitedPreviewCredit(),second=unlimitedPreviewCredit();
  assert.match(first.usageId,/^free_preview_[a-f0-9]{36}$/);
  assert.notEqual(first.usageId,second.usageId);
  assert.equal(first.trialPreview,true);
  assert.equal(first.generationRemaining,0);assert.equal(first.hairRemaining,0);
 }finally{if(prev===undefined)delete process.env.IDPROM_UNLIMITED_PREVIEW_EMAILS;else process.env.IDPROM_UNLIMITED_PREVIEW_EMAILS=prev}
});
test('configured preview user has ordinary checkout, download and redemption rules',async()=>{
 const policy=requestDownloadPolicy(req,{ready:async()=>{},summary:async()=>({canSave:false}),allowed:async()=>false,allowedJobs:async()=>false,premiumHair:async()=>false,redeem:async()=>({ok:false})});
 const summary=await policy.summary(wallet);
 assert.equal(summary.ownerAccess,false);assert.equal(summary.unlimitedDownloads,false);assert.equal(summary.allFeatures,false);
 assert.equal(await policy.allowed(wallet,'new-preview'),false);
 assert.equal(await policy.allowedJobs(wallet,['new-preview']),false);
 assert.equal(await policy.premiumHair(wallet,'new-preview'),false);
 assert.deepEqual(await policy.redeem(wallet,'new-preview'),{ok:false});
});
test('generation allowance follows paid-credit and work guards, protected result path unchanged',async()=>{
 const code=await readFile(new URL('../server.js',import.meta.url),'utf8');
 const reservation=code.indexOf('return unlimitedPreviewCredit();');
 assert.ok(reservation>code.indexOf('if(bundle.owned)'));
 assert.ok(reservation>code.indexOf('const credit=await reserveThaiAccountCredit(wid,kind);'));
 assert.ok(reservation>code.indexOf('const credit=await reserveCredit(wid,kind);'));
 assert.ok(reservation<code.indexOf('const daily=await reserveTrialPreview(wid,fingerprint);'));
 assert.ok(code.includes("if(req.query.clean==='1'&&trial)return res.status(403)"));
 assert.ok(code.includes('const delivered=trial?await protectedImagePreview(chosen):chosen;'));
 const dialog=await readFile(new URL('../src/studio-rights-dialog.jsx',import.meta.url),'utf8');
 const summary=new Function(dialog.slice(dialog.indexOf('export function rightsSummary'),dialog.indexOf('export function StudioRightsDialog')).replace('export ','')+';return rightsSummary')();
 assert.deepEqual(summary({unlimitedPreview:true,processRemaining:0,trialRemaining:1}),{credits:0,trial:'∞'});
});
