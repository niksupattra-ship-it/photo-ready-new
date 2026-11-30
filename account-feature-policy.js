import {isPrivateOwner} from './private-trial.js';

// Account privileges are evaluated from the authenticated request, never from a
// supplied wallet ID, email, private-mode header or saved-project flag alone.
export function requestDownloadPolicy(req,policy,{getJobsAccess,premiumCredits,usdPremiumStatus}={}){
 const owner=wallet=>isPrivateOwner(req,wallet);
 const account=wallet=>req.accountUser?.id&&req.accountUser.wallet_id===wallet?req.accountUser:null;
 const activate=async wallet=>{const user=account(wallet);if(premiumCredits&&user)await premiumCredits.activateForAccount(user);return !!user};
 const premiumActive=async wallet=>Boolean(account(wallet)&&usdPremiumStatus&&(await usdPremiumStatus(wallet))?.usdPremiumActive===true);
 const owned=async(wallet,job)=>{await policy.ready();return policy.ownedJob(wallet,job)};
 return {...policy,
  async summary(wallet){
   const ownerAccess=owner(wallet);
   const verified=await activate(wallet);
   const premium=verified&&premiumCredits?await premiumCredits.summary(wallet):{premiumDownloadRemaining:0};
   return {...await policy.summary(wallet),...premium,ownerAccess,unlimitedDownloads:ownerAccess,allFeatures:ownerAccess,...(ownerAccess?{canSave:true}:{})};
  },
  async allowed(wallet,job,options){if(!owner(wallet)&&!await premiumActive(wallet))return policy.allowed(wallet,job,options);await owned(wallet,job);return true},
  async premiumHair(wallet,job,options){if(!owner(wallet)&&!await premiumActive(wallet))return policy.premiumHair(wallet,job,options);await owned(wallet,job);return true},
  async canGeneratePremiumHair(wallet,work=''){
   // Remaining premium download credits open hairstyle selection, without
   // unlocking an output or spending a credit before the customer downloads.
   // A redeemed work keeps its own premium access after the balance reaches 0.
   if(owner(wallet)||await premiumActive(wallet)||await policy.premiumWork(wallet,work))return true;
   if(!premiumCredits||!await activate(wallet))return false;
   const remaining=(await premiumCredits.summary(wallet)).premiumDownloadRemaining;
   return Number.isSafeInteger(remaining)&&remaining>0;
  },
  async allowedJobs(wallet,jobs){
   if(!owner(wallet)&&!await premiumActive(wallet))return policy.allowedJobs(wallet,jobs);
   const ids=[...new Set(jobs)];if(!ids.length)return false;
   const rows=await getJobsAccess(ids,wallet);
   return rows.length===ids.length&&rows.every(row=>ids.includes(row.id)&&row.status==='completed');
  },
  async suits(wallet,job,templates=[],savedWorkId='',currentTemplate=''){
   if(!owner(wallet)&&!await premiumActive(wallet))return policy.suits(wallet,job,templates,savedWorkId,currentTemplate);
   if(templates.length>2||templates.some(value=>value&&(typeof value!=='string'||value.length>500||!value.startsWith('/'))))throw Object.assign(Error('ชุดไม่ถูกต้อง'),{status:400});
   await owned(wallet,job);return {limited:false,limit:null,choices:[]};
  },
  async redeem(wallet,job,options={}){
   if(owner(wallet)){await owned(wallet,job);return {ok:true,reused:true,ownerAccess:true}}
   if(await premiumActive(wallet)){await owned(wallet,job);return {ok:true,reused:true,usdPremium:true}}
   if(premiumCredits){
    if(!await activate(wallet))throw Object.assign(Error('auth_required'),{status:401});
    const premium=await premiumCredits.redeem(wallet,job,{premium:options.premium===true});
    if(premium)return premium;
   }
   return policy.redeem(wallet,job);
  }
 };
}
