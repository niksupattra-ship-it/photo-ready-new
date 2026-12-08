import crypto from 'node:crypto';

// This is a generation allowance only, never a download or owner entitlement.
// Identity comes exclusively from the authenticated account middleware.
export function isUnlimitedPreview(req,wallet,configured=process.env.IDPROM_UNLIMITED_PREVIEW_EMAILS){
 const user=req?.accountUser;
 const email=String(user?.email||'').trim().toLowerCase();
 return Boolean(user?.id&&wallet&&user.wallet_id===wallet&&email&&String(configured||'').split(',').map(v=>v.trim().toLowerCase()).includes(email));
}
export function unlimitedPreviewRights(req,wallet){
 return isUnlimitedPreview(req,wallet)?{unlimitedPreview:true,trialAvailable:true,trialRemaining:1,freeGeneration:true}:{unlimitedPreview:false};
}
export function unlimitedPreviewCredit(){
 return {usageId:'free_preview_'+crypto.randomBytes(18).toString('hex'),trialPreview:true,generationRemaining:0,hairRemaining:0};
}
