import {FEMALE_LAB_PROCESS_VERSION,FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {THAI_REAL_FACE_VERSION,THAI_REAL_FACE_PREVIOUS_VERSION,normalizeThaiRealFaceAppearance} from './thai-real-face-policy.js';
import {MAKEUP_STUDIO_RETOUCH_POLICY,MAKEUP_STUDIO_RETOUCH_VERSION} from './female-portrait-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';
import {FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_PROCESS_VERSION} from './female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION,FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_FLASH_PROMPT} from './female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_PROMPT} from './female-seedream-flash-portrait.js';
// Record actual successful provider requests; no prompts, images or personal data.
export function createMakeupRequestAudit(provider,{requirePolicy=false}={}){
 let calls=0,version=null,proof=null,completedBase=null,finishStarted=false;
 let museStarted=false,museResult=null;
 return {
  requestPortrait:async request=>{
   const prompt=typeof request.prompt==='string'?request.prompt:'';
   if(museStarted||request.femaleMuseGuide!==undefined||request.femaleMuseFinish!==undefined){
    const base=!calls&&Buffer.isBuffer(request.femaleMuseGuide)&&request.femaleMuseGuide.length&&
     request.femaleMuseFinish===undefined&&prompt===FEMALE_MUSE_IMAGE_PROMPT;
    const finish=museStarted&&calls===1&&museResult?.length&&request.femaleMuseFinish===museResult&&
     request.femaleMuseGuide===undefined&&prompt===FEMALE_MUSE_FLASH_PROMPT;
    if((!base&&!finish)||request.singleAttempt!==true){
     throw Object.assign(Error('Invalid Muse and Flash sequence'),{code:'MAKEUP_POLICY_MISMATCH'});
    }
    museStarted=true;
    calls++;
    const result=await provider(request);
    if(base)museResult=result?.png;
    else if(result?.png?.length)version=FEMALE_MUSE_FLASH_PROCESS_VERSION;
    return result;
   }
   if(request.femaleNanoGuide!==undefined){
    if(calls||prompt!==FEMALE_NANO_PORTRAIT_PROMPT||!Buffer.isBuffer(request.femaleNanoGuide)||
       !request.femaleNanoGuide.length||request.singleAttempt!==true){
     throw Object.assign(Error('Invalid single-guide female makeup request'),{code:'MAKEUP_POLICY_MISMATCH'});
    }
    calls++;
    const result=await provider(request);
    if(result?.png?.length)version=FEMALE_NANO_PROCESS_VERSION;
    return result;
   }
   const original=prompt.split(MAKEUP_STUDIO_RETOUCH_POLICY).length-1;
   const adapted=prompt.split(normalizeThaiRealFaceAppearance(MAKEUP_STUDIO_RETOUCH_POLICY)).length-1;
   const realFace=[THAI_REAL_FACE_VERSION,THAI_REAL_FACE_PREVIOUS_VERSION].includes(request.thaiRealFaceVersion);
   const preplaced=request.femalePreplacedVersion===FEMALE_LAB_PROCESS_VERSION;
   const {femaleFinishingVersion}=request;
   const currentFinish=femaleFinishingVersion===FEMALE_SEEDREAM_FLASH_PROCESS_VERSION;
   const finishing=currentFinish||femaleFinishingVersion===FEMALE_LAB_PROCESS_VERSION;
   const finishPrompt=currentFinish?FEMALE_SEEDREAM_FLASH_PROMPT:PRODUCTION_LAB_FLASH_PROMPT;
   if(femaleFinishingVersion&&(!finishing||finishStarted||!completedBase||!Buffer.from(completedBase).equals(Buffer.from(request.portrait||[]))||prompt!==finishPrompt||request.outputSize!==NATIVE_PORTRAIT_OUTPUT_SIZE||request.singleAttempt!==true))throw Object.assign(Error('Invalid composite finishing sequence'),{code:'MAKEUP_POLICY_MISMATCH'});
   if(preplaced&&calls>0)throw Object.assign(Error('Composite base must be generated once'),{code:'MAKEUP_POLICY_MISMATCH'});
   const occurrences=finishing?1:preplaced?(prompt===FEMALE_PORTRAIT_PROMPT&&request.preparedFemalePayload?.prompt===prompt?1:0):request.femaleExactPromptVersion||request.femalePreplacedVersion?0:realFace?(original===0&&prompt.includes('THAI REAL FACE — ORIGINAL EYES, EXPRESSION AND ANATOMY TAKE FINAL PRIORITY:')?adapted:0):(adapted===0?original:0);
   if(requirePolicy&&occurrences!==1)throw Object.assign(Error('Makeup appearance policy is missing or duplicated'),{code:'MAKEUP_POLICY_MISMATCH'});
   if(finishing)finishStarted=true;
   calls++;
   const result=await provider(request);
   if(preplaced&&result?.png?.length)completedBase=result.png;
   if(preplaced&&result?.femaleRequestProof)proof=result.femaleRequestProof;
   if(occurrences===1&&result?.png?.length){
    version=finishing?femaleFinishingVersion:preplaced?FEMALE_LAB_PROCESS_VERSION:MAKEUP_STUDIO_RETOUCH_VERSION;
   }
   return result;
  },
  snapshot:()=>({providerCalls:calls,makeupPolicyVersion:version,...(proof?{femaleRequestProof:proof}:{})})
 };
}
