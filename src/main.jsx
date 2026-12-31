import {academicUniformDetailsRevision} from '../academic-uniform-templates.js';
import {collarPinsForUniform,collarPinPairForUniform,isKhakiUniform,khakiCollarPlacement,khakiChestCenter,khakiRibbonCenter,KHAKI_CHEST_SIZE_SCALE} from './khaki-insignia.js';
import {MALE_CHEST_RIBBON_SCALE} from './chest-pin-size.js';
import {THAI_PHOTO_ONLY_PACKAGE,THAI_WORK_AUTO5_PACKAGE,THAI_ACCOUNT_AUTO5_PACKAGE,THAI_AUTO5_CREDITS,thaiWorkEditQuantity} from '../package-rules.js';
import {ACCOUNT_CREDIT_CODE_PACKAGE,isAccountCreditCode} from '../package-unlock-code-format.js';
import {planGuideEditLabFrame,portraitCanvasSize} from './portrait-full-frame.js';
import {protectedPreviewMetadata} from './protected-output-contract.js';
import {femalePromptCacheKeyForOutfit} from '../female-prompt-cache-key.js';
import {MALE_LAB_PROCESS_VERSION,maleLabCacheRevision} from '../male-lab-contract.js';
import {FEMALE_LAB_PROCESS_VERSION,isFemaleCompositeProcessVersion} from '../female-portrait-prompt.js';
import {FEMALE_NANO_PROCESS_VERSION} from '../female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION} from '../female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION as FEMALE_EXACT_PROMPT_VERSION} from '../female-seedream-flash-portrait.js';
import {measureCatalogueHairReference,measureMaleCatalogueHairReference} from '../female-reference-evidence-client.js';
import {createPortraitGuideAnalyzer} from './portrait-guide-face.js';
import {FEMALE_HAIR_SUBMISSION_REVISION,shouldRecoverHairSubmission} from './female-hair-submission.js';
import {THAI_WHOLE_HEAD_GUIDE_VERSION,thaiFemaleGuideCacheRevision} from '../thai-whole-head-guide.js';
import './photo-upload-scan.css';
import {THAI_COLLAR_CONTEXT_VERSION} from '../thai-collar-context.js';
import {THAI_PORTRAIT_POLISH_VERSION} from '../thai-portrait-polish.js';
import {THAI_SOFT_EYE_MAKEUP_VERSION} from '../thai-soft-eye-makeup.js';
import {THAI_FEMALE_HEAD_SIZE_VERSION,THAI_FEMALE_HEAD_SCALE,usesThaiFrontalPose,isKnownThaiHeadVersion} from '../thai-female-head-size.js';
import {THAI_BODY_GEOMETRY_VERSION,parseThaiBodyReference} from '../thai-body-geometry-policy.js';
import {thaiBodyGeometry,checkNewThaiBodyGeometry} from './thai-body-geometry.js';
import {orderThaiFemaleSuits,THAI_FREE_FEMALE_SUIT_PATHS,THAI_FREE_MALE_SUIT_PATHS} from '../thai-female-suit-policy.js';
import {THAI_COLLARLESS_VERSION} from '../thai-collarless-version.js';
import {THAI_REAR_HAIR_SHORT_NECK_VERSION} from '../thai-rear-hair-short-neck.js';
import {THAI_REAL_FACE_VERSION} from '../thai-real-face-policy.js';
import {THAI_SINGLE_COLLAR_VERSION} from '../thai-single-collar-policy.js';
import {ENGLISH_CIVIL_SERVICE_OUTFIT,ENGLISH_CIVIL_SERVICE_TEMPLATE,ENGLISH_CIVIL_SERVICE_FABRIC_VERSION} from '../english-civil-service-outfit.js';
import {ENGLISH_OUTFIT_FIDELITY_VERSION} from '../english-outfit-fidelity-version.js';
import {ENGLISH_TEMPLATE_BODY_FINISH_VERSION,ENGLISH_FEMALE_MATCHED_PROPORTION_VERSION,ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION,englishTemplateBodyFinishForGender,ENGLISH_TEMPLATE_BODY_FRAMING_VERSION,isEnglishTemplateBodyFinish} from '../english-template-body-policy.js';
import {AutoHairTile} from './auto-hair-tile.jsx';
import {planEnglishHeadBalance,applyEnglishHeadBalance,ENGLISH_HEAD_BALANCE_VERSION} from './english-head-balance.js';
import {ENGLISH_STUDIO_FINISH_VERSION} from '../english-studio-finish-policy.js';
import {englishHairFitEvidence} from './english-hair-fit.js';
import {ENGLISH_HEAD_PORTRAIT_VERSION,ENGLISH_HEAD_FINISH_VERSION,ENGLISH_HEAD_PLACEMENT_VERSION,fitEnglishHeadTemplate} from '../english-head-portrait.js';
import {englishHeadCutoutAlpha,englishNeckClipAlpha} from './english-head-cutout.js';
import {ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_BODY_FRAMING_VERSION} from '../male-portrait-prompt.js';
import {THAI_OUTFIT_AI_VERSION,THAI_OUTFIT_APPEARANCE_VERSION,isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
import {measureThaiAdaptiveFace} from '../thai-adaptive-proportion.js';
import {ENGLISH_AUTO_HAIR_VERSION} from '../english-auto-hair.js';
import {THAI_NECK_BACKING_VERSION} from '../thai-neck-backing-policy.js';
import {rememberDownloadChoice} from './download-choice.js';
import {PROCESS_FAILURE_MESSAGE,PHOTO_EDITING_TITLE,PHOTO_EDITING_WAIT,photoEditingStage} from './processing-copy.js';
import {useAiMakeupPixels} from './ai-makeup-pair.js';
import {AI_MAKEUP_PAIR_VERSION} from '../ai-makeup-pair-policy.js';
import {FEMALE_SINGLE_FINISH_VERSION} from '../female-single-finish-policy.js';
import {SINGLE_PASS_PORTRAIT_VERSION} from '../single-pass-portrait-policy.js';
import {SINGLE_PASS_SKIN_QUALITY_VERSION} from '../single-pass-skin-quality.js';
import {MAKEUP_STUDIO_RETOUCH_VERSION} from '../female-portrait-prompt.js';
import {ENGLISH_MAKEUP_LIGHT_LOCK_VERSION} from '../english-makeup-light-policy.js';
import {measureUniformAnchors,planPortraitUniformFit} from './portrait-uniform-fit.js';
import {expandPortraitHairProtection} from './portrait-hair-protection.js';
import {boundPortraitNeckAlpha} from './portrait-neck-boundary.js';
import {startEnglishPreview,outfitsForLanguage,englishPreviewEnabled,defaultPortraitBackground} from './english-preview.js';
import {uniformMatchesSearch} from './uniform-search.js';
import {PurchaseReceipt,PurchasedPhotos,PurchaseSummary} from './purchase-delivery.jsx';
import {EasyMode} from './easy-mode.jsx';
import {PaidWorkWarning} from './paid-work-warning.jsx';
import {hasPaidDownloadForJobs,attachPaidBeforeUnload} from './paid-work-guard.js';
import {inspectPortraitGarments,inspectUnchangedPortraitHair} from './portrait-completion-check.js';
import {inspectSelectedPortraitHair} from './selected-hair-check.js';
import {removePortraitClothingAlpha} from './replace-studio-source.js';
import {ServiceTermsLink} from './service-terms.jsx';
import {SupportCenter} from './support-center.jsx';
import {portraitFinishChoice} from './portrait-finish-choice.js';
import {NATURAL_STUDIO_SKIN_VERSION,naturalStudioSkinMetadata} from '../natural-studio-skin.js';
import {STUDIO_SKIN_WORKFLOW_VERSION} from '../studio-skin-treatment.js';
import {studioSkinWorkflowMetadata,hasCurrentStudioSkin} from '../studio-skin-metadata.js';
import {ORIGINAL_PORTRAIT_AI_VERSION,isOriginalPortraitAiRequest,markOriginalPortraitAiFinish,hasOriginalPortraitAiFinish,needsOriginalAiSkinPolish} from '../original-portrait-ai.js';
import {SHARED_PORTRAIT_BASE_VERSION,portraitMakeupNeedsUpdate} from '../shared-portrait-policy.js';
import {finishSharedStudioSkin,sharedStudioSkinSource,isCompletedServerMakeup,studioSkinBlobFromSource,copyStudioSkinBlobMetadata,canReuseStudioSkinBase,isStudioSkinGeometry,studioSkinMasterFrame} from './shared-studio-skin.js';
import {finishFemaleMakeupEyeTone} from './female-makeup-eye-tone.js';
import {isFemaleFinishProfile} from './female-finish-profile.js';
import {isFemaleFinishReference} from './female-finish-reference.js';
import {StudioRightsDialog} from './studio-rights-dialog.jsx';
import {createWalletRefresh,hasWalletBalance,walletScope} from './wallet-refresh.js';
import {downloadReadCanRetry,downloadRightsFailure,fetchOutputRights,outputAccessResult} from './output-rights.js';
import {makeSavedProject,prepareSavedProject,blobDataURL} from './saved-project.js';
import {packSavedProjectTransfer,unpackSavedProjectTransfer,getSavedWorkRequestSize} from './saved-work-transfer.js';
import {encodeSavedWorkRequest} from './saved-work-request.js';
import {decodedStudioImage} from './studio-image-cache.js';
import {fitHairMasterFrame} from './hair-master-frame.js';
import {createStudioPortraitHairHistory} from './studio-portrait-hair-history.js';
import {PRODUCTION_HAIR_CATALOG,FIRST_GENERATION_FEMALE_HAIR,THAI_FREE_FEMALE_HAIR_IDS,THAI_FREE_MALE_HAIR_IDS,isTrialHairAllowed,HAIR_DESIGN_VERSION,maleHairPolicyVersion,selectedHairDesign} from '../hairstyle-catalog.js';
import {SOURCE_ORIGINAL_HAIR_ID,SOURCE_HAIR_MASK_MAX_BYTES} from '../source-original-hair.js';
import {ENGLISH_FEMALE_HAIR_CATALOG} from '../english-female-hair-catalog.js';
import {ENGLISH_MALE_HAIR_CATALOG,orderMaleHairPicker} from '../english-male-hair-catalog.js';
import {orderEnglishStudioHair,englishStudioDiamondActive} from './english-studio-hair-policy.js';
import {HAIR_REFERENCE_VERSION} from '../catalogue-hair-policy.js';
import {inspectGatheredPortraitHair} from './compact-hair-check.js';
import {inspectThaiGatheredBun} from './thai-gathered-bun-check.js';
import {FREE_FEMALE_HAIR_OPTIONS,isFreeFemaleHair} from './free-female-hair.js';
import {withDeadline} from './async-deadline.js';
import {cleanFemaleNeckRim} from './neck-edge-cleanup.js';
import {homePreviewSource} from './home-previews.js';
import {portraitJobError} from './portrait-job-error.js';
import {lowerPortraitOutline} from './lower-portrait-outline.js';
import {isSingleLayerHair,isSingleFemaleHair} from './short-female-hair.js';
import {eraseHeadExteriorExcess,eraseDetachedUpperHair} from './upper-hair-eraser.js';
import {eraseFemaleHairExterior} from './female-hair-exterior.js';
import {refineYoucamFemaleHairEdges} from './youcam-hair-edge.js';
import {finishPortraitLighting} from './portrait-adaptive-light.js';
import {inspectPortraitAlpha,refinePortraitAlpha} from './portrait-native-alpha.js';
import {auditFemalePortraitFinish} from './female-portrait-finish-check.js';
import {shortHairInterior} from './short-hair-skin-fill.js';
import {cleanTemplateForehead} from './hair-template-forehead-clean.js';
import {featherLongCrown} from './long-upper-hair-eraser.js';
import {fitProcessedForehead,eraseProcessedUpperHair} from './processed-forehead-fit.js';
import {eraseMaleTempleExcess} from './male-temple-cleanup.js';
import {createMaleSideburnGuide,skewMaleSideburnCorners} from './male-sideburn-fit.js';
import {MALE_SIDEBURN_ANCHORS} from './male-sideburn-anchors.js';
import {pushLongHairRear} from './long-hair-two-layer-fit.js';
import {portraitLevelTransform} from './portrait-level.js';
import {hairPreviewTransform,createTwoLayerHairPreview,eraseHairTemplateSkin} from './hair-preview-fit.js';
import {HAIR_TEMPLATE_ANCHORS} from './hair-template-anchors.js';
import {calculateHairRootTarget,measureCentralForeheadHairline} from '../hair-root-target.js';
import {PasswordReset} from './password-reset.jsx';
import {AccountFlowDialog} from './account-flow-dialog.jsx';
import {PackageCodeDialog} from './package-code-dialog.jsx';
import DirectCheckoutPanel from './direct-checkout-panel.jsx';
import {ProcessingCloseButton} from './processing-close-button.jsx';
import {prepareNeckInput} from './neck-input.js';
import {SavedWorks} from './saved-works.jsx';
import {deliverImage} from './image-download.js';
import {createPaidPhotoAutoDownload,isDirectPhotoPaymentId,paidPhotoDownloadKey} from './paid-photo-auto-download.js';
import {configureDownloadAudit,beginDownloadAudit,refreshDownloadAuditSession} from './download-audit.js';
import {appStorage} from './browser-storage.js';
import {isPlayAlpha,PLAY_ALPHA_PATH} from './play-alpha.js';
import {preparePhotoInput} from './photo-input.js';
import {requestPromptpay} from './promptpay-request.js';
import {deadlineFetch} from './deadline-fetch.js';
import React,{useEffect,useRef,useState}from'react';
import{createRoot}from'react-dom/client';
import {loadVisionRuntime,createCompatibleVisionModel} from './vision-runtime.js';
import {VISION_WASM_ROOT,FACE_LANDMARK_MODEL,PERSON_SEGMENTATION_MODEL} from './vision-assets.js';
import'./style.css';
import './download-notice.css';
import './home-layout.css';
import {MemberMenu,MemberMenuAction} from './member-menu.jsx';
import './trial-choice.css';
import {StudioEditor,loadStudioEditor} from './studio-editor-loader.jsx';
import {studioStarterPlan,prepareStudioStarter} from './studio-starter.js';
import {renderLocalSkin} from './local-skin.js';
import {makeupLook} from '../makeup-presets.js';
import {blendHairlineSeam} from './hairline-seam.js';
import {HAIRSTYLE_RULES,clearSourceHairTails} from '../hairstyle-rules.js';
import {createAiResultCache,resultSourceDigest} from './ai-result-cache.js';
import {fitYoucamToNative} from './youcam-native-face.js';
import {buildYoucamHairLayers} from './youcam-hair-mask.js';
import {composeYoucamHeadMasks} from './youcam-head-mask.js';
import {faceProportions,compareFaceProportions,compareThaiFaceShape,triageThaiFaceShape} from './face-proportion-check.js';
import {planThaiBodyFrame} from './thai-body-framing.js';
import {eyeIdentityMetrics,compareThaiEyeIdentity} from './thai-eye-identity.js';
import {portraitProtectedFeatures} from './portrait-feature-check.js';
import {createPortraitFaceCache} from './portrait-analysis-cache.js';
import {PackageOffers} from './package-offers.jsx';
import {HomePhotoSizes} from './home-photo-sizes.jsx';
import {savePurchaseDraft,loadPurchaseDraft} from './purchase-draft.js';
import {readPurchasedEditorCache,writePurchasedEditorCache,deletePurchasedEditorCache} from './purchased-editor-cache.js';
import {preparePurchasedWorkContext,restorePurchasedWorkProject} from './purchased-work-context.js';
import {PurchasedStudioOpening} from './purchased-studio-opening.jsx';
import {prefetchPurchasedEditor,clearPurchasedEditorPrefetch} from './purchased-editor-prefetch.js';
import {CheckoutRecovery} from './checkout-recovery.jsx';
import {canonicalPortraitInput} from './canonical-portrait-input.js';
import {submitPortraitJob,cancelPortraitJob,createPortraitOperation,assertPortraitOperationActive,waitForPortraitOperation} from './portrait-operation.js';
import {submitPortraitTransfer,portraitTransferError} from './portrait-transfer.js';
import{analyticsContext,analyticsEvent,analyticsSelection,analyticsCheckout,analyticsPurchase,analyticsTagError,analyticsProcessFailure}from'./analytics.js';
import{PHOTO_SIZES,photoSizesForLanguage,DEFAULT_PHOTO_CROP,PhotoSizeEditor,cropPhotoForDownload}from'./photo-size.jsx';

const WALLET_KEY='idprom_wallet_id';
const TOP_UP_TRIAL_WALLET_KEY='idprom_topup_trial_wallet_v1';
const AUTH_TOKEN_KEY='idprom_auth_token';
function authToken(){try{return appStorage.getItem(AUTH_TOKEN_KEY)||''}catch{return ''}}
function authHeaders(){const token=authToken();return token?{Authorization:`Bearer ${token}`}:{}}
function currentWalletId(){try{return appStorage.getItem(WALLET_KEY)||''}catch{return ''}}
const PRIVATE_TRIAL_KEY='idprom-private-trial-active';
// Restore private mode only after fresh server verification on each visit.
try{appStorage.removeItem(PRIVATE_TRIAL_KEY)}catch{}
function browserTrialTraits(){try{return JSON.stringify([navigator.platform,navigator.hardwareConcurrency||0,screen.width,screen.height,screen.colorDepth,Intl.DateTimeFormat().resolvedOptions().timeZone])}catch{return 'unknown'}}
let activeSavedDownloadWork='';
async function verifyOutputRights(jobId,operation){return fetchOutputRights(jobId,(url,options,timeout)=>portraitFetch(url,{...options,...(operation?.readController?{signal:operation.readController.signal}:{})},timeout),operation?.headers||walletHeaders(),{retries:1,prepareCheckout:operation?.prepareCheckout})}
function privateTrialRequested(){try{return appStorage.getItem(PRIVATE_TRIAL_KEY)==='1'}catch{return false}}
function walletHeaders(){const id=currentWalletId();return {...(activeSavedDownloadWork?{'X-IDPROM-Saved-Work':activeSavedDownloadWork}:{}),'X-IDPROM-Device':browserTrialTraits(),...authHeaders(),...(id?{'X-Wallet-Id':id}:{}),...(privateTrialRequested()?{'X-IDPROM-Private-Trial':'1'}:{})}}
function updateCreditsFromResponse(response){const value=response.headers.get('X-Rights-Remaining');if(value){try{window.dispatchEvent(new CustomEvent('idprom-rights',{detail:JSON.parse(value)}))}catch{}}}

const ACTIVE_AI_JOB_KEY='idprom-active-ai-job-v1';
const AI_JOB_DB='idprom-ai-jobs-v1';
function aiJobDb(){
 let abandoned=false;
 return withDeadline(()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open(AI_JOB_DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files')};
  req.onsuccess=()=>{const db=req.result;if(abandoned){db.close();return}db.onversionchange=()=>db.close();resolve(db)};
  req.onerror=()=>{abandoned=true;reject(req.error)};
  req.onblocked=()=>{abandoned=true;reject(Error('พื้นที่เก็บงานยังไม่พร้อม กรุณาลองอีกครั้ง'))};
 }),{timeoutMs:5000,message:'พื้นที่เก็บงานตอบสนองช้า กรุณาลองอีกครั้ง',code:'JOB_STORAGE_TIMEOUT',onTimeout:()=>{abandoned=true}});
}
async function aiJobFileTransaction(db,mode,run){
 let tx;
 try{return await withDeadline(()=>new Promise((resolve,reject)=>{
  tx=db.transaction('files',mode);const request=run(tx.objectStore('files'));let value;
  if(request)request.onsuccess=()=>{value=request.result};
  tx.oncomplete=()=>resolve(value);
  tx.onerror=()=>reject(tx.error||Error('บันทึกงานไม่สำเร็จ'));
  tx.onabort=()=>reject(tx.error||Error('การเก็บงานถูกยกเลิก'));
 }),{timeoutMs:5000,message:'พื้นที่เก็บงานตอบสนองช้า กรุณาลองอีกครั้ง',code:'JOB_STORAGE_TIMEOUT',onTimeout:()=>{try{tx?.abort()}catch{}}})}
 finally{db.close()}
}
// Legacy photo drafts are no longer read by the current editor. Generation
// must not depend on an unused IndexedDB write or wait for its cleanup.
async function clearAiJobFile(){try{await aiJobFileTransaction(await aiJobDb(),'readwrite',store=>store.delete('original'))}catch{}}
function readActiveAiJob(){try{return JSON.parse(appStorage.getItem(ACTIVE_AI_JOB_KEY)||'null')}catch{return null}}
function writeActiveAiJob(value){if(value)appStorage.setItem(ACTIVE_AI_JOB_KEY,JSON.stringify(value));else appStorage.removeItem(ACTIVE_AI_JOB_KEY)}
let activeProcessOperation=null;
function cancelledProcessError(){return Object.assign(Error('ยกเลิกการประมวลผลแล้ว'),{code:'USER_CANCELLED'})}
function portraitOperationScope(){return JSON.stringify([currentResultCacheScope(),activeSavedDownloadWork||''])}
function assertProcessActive(operation=activeProcessOperation){assertPortraitOperationActive(operation,operation?.scope===undefined?undefined:portraitOperationScope())}
function clearActiveAiJob(jobId){if(jobId&&readActiveAiJob()?.jobId===jobId){writeActiveAiJob(null);void clearAiJobFile()}}
async function portraitFetch(url,options={},timeoutMs=30000){
 return deadlineFetch(url,options,{timeoutMs,timeoutMessage:'การเชื่อมต่อใช้เวลานานเกินไป กรุณาลองใหม่'});
}
async function settleProcessOperation(operation,action,body){
 if(!operation?.jobId||operation.settled)return;
 const response=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(operation.jobId)+'/'+action,{method:'POST',headers:operation.headers||walletHeaders(),body});
 if(!response.ok)throw Object.assign(Error(action==='cancel'?'ยกเลิกงานไม่สำเร็จ กรุณากดปิดอีกครั้ง':'ยืนยันภาพไม่สำเร็จ กรุณาลองอีกครั้ง'),{status:response.status});
 if(operation.submissionId&&pendingPortraitSubmission?.id===operation.submissionId)pendingPortraitSubmission=null;
 operation.settled=true;operation.headers=null;clearActiveAiJob(operation.jobId);
}
// Reads of an existing job are idempotent. Brief network/deployment interruptions
// must not trigger a second POST /api/ai-jobs or another credit reservation.
function transientPortraitRead(error){
 const status=Number(error?.status||0);
 return [202,408,425,429,500,502,503,504].includes(status)||
  (!status&&(['TypeError','AbortError','SyntaxError'].includes(error?.name)||
   /failed to fetch|network|load failed|fetch failed|timeout|timed out|ใช้เวลานาน|การเชื่อมต่อ/i.test(String(error?.message||''))));
}
async function retryExistingAiJobRead(jobId,kind,read,operation=activeProcessOperation){
 for(let attempt=0;attempt<5;attempt++){
  assertProcessActive(operation);
  try{return await read()}
  catch(error){
   assertProcessActive(operation);
   const status=Number(error?.status||0);
   if(!transientPortraitRead(error)||attempt===4){
    if(!error.idpromProcessStage)error.idpromProcessStage=kind;
    throw analyticsTagError(error,{error_stage:kind,...(status?{http_status:status}:{})});
   }
   console.warn('Retry existing AI job read',{kind,attempt:attempt+1,status});
   await waitForPortraitOperation(Math.min(5000,500*Math.pow(2,attempt)),operation);
  }
 }
}
async function readExistingAiJob(jobId,path,kind,format,operation=activeProcessOperation){
 return retryExistingAiJobRead(jobId,kind,async()=>{
  const response=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(jobId)+path,{headers:operation?.headers||walletHeaders(),cache:'no-store',signal:operation?.readController?.signal});
  if(!response.ok||(format==='blob'&&response.status===202)){
   const message=await response.text().catch(()=>kind+' failed');
   throw Object.assign(Error(message||kind+' failed'),{status:response.status});
  }
  if(format==='json')return response.json();
  if(format==='blob'){
   const blob=await response.blob();
   if(!blob.size||!/^image\/(png|jpeg|webp)$/i.test(blob.type))throw Object.assign(Error('ยังโหลดไฟล์ภาพผลลัพธ์ไม่ครบ'),{status:502});
   return {blob,trial:response.headers.get('X-IDPROM-Trial')==='1',protectedPreview:response.headers.get('X-IDPROM-Protected-Preview')==='server-watermark-v1'};
  }
  return response;
 },operation);
}
async function waitForAiJob(jobId,onStatus,operation=activeProcessOperation,selection){
 const started=Date.now();let deadline=started+6*60*1000;
 let retriedCompletedRead=false;
 if(!englishPreviewEnabled())deadline=started+30*60*1000;
 if(operation)operation.awaitingResult=true;
 for(;;){
  if(Date.now()>deadline)throw Object.assign(Error('งาน AI ใช้เวลานาน กรุณาตรวจสถานะงานเดิมก่อนสร้างใหม่'),{code:'AI_JOB_POLL_TIMEOUT',idpromProcessStage:'poll_job'});
  assertProcessActive(operation);
  let j;
  try{j=await readExistingAiJob(jobId,'','poll_job','json',operation)}
  catch(error){
   assertProcessActive(operation);
   if(!transientPortraitRead(error))throw error;
   await waitForPortraitOperation(3000,operation);
   continue;
  }
  if(j.hasMakeupVariant||j.portraitMode==='female'||j.maleLabProcessVersion===MALE_LAB_PROCESS_VERSION)deadline=Math.max(deadline,started+15*60*1000);
  if(needsOriginalAiSkinPolish(j))deadline=Math.max(deadline,started+10*60*1000);
  assertProcessActive(operation);onStatus?.(j.status,j.stage);
  if(j.status==='failed'){if(operation)operation.awaitingResult=false;pendingPortraitSubmission=null;throw analyticsTagError(portraitJobError(j.error),{error_stage:'ai_job'});}
  if(j.status==='completed'&&j.proportionCorrection!=='processing'){
   if(selection&&(j.neckOutfitReferencePath!==selection.template||j.hairId!==selection.hairId)){
    if(operation){operation.awaitingResult=false;operation.qualityRejected=true}
    throw Object.assign(Error('ผลลัพธ์ไม่ตรงกับชุดหรือทรงผมที่เลือก กรุณาลองสร้างใหม่'),{code:'selected_hairstyle_mismatch',stage:'quality_check'});
   }
   // Generation already succeeded on the server. If receiving/finishing
   // the result fails in this tab, preserve it for a no-new-credit retry.
   if(operation){operation.awaitingResult=false;operation.serverCompleted=true}
   // Fetch the two completed PNGs and verify ownership at the same time.
   // Previously Makeup download waited for Natural download to complete.
   let original,verified,makeup;
   try{
    [original,verified,makeup]=await Promise.all([
     readExistingAiJob(jobId,'/result','fetch_result','blob',operation),
     retryExistingAiJobRead(jobId,'verify_rights',()=>verifyOutputRights(jobId,operation),operation),
     j.hasMakeupVariant?readExistingAiJob(jobId,'/result?finish=makeup','fetch_makeup','blob',operation):Promise.resolve(null)
    ]);
   }catch(error){
    assertProcessActive(operation);
    if(retriedCompletedRead||!transientPortraitRead(error))throw error;
    retriedCompletedRead=true;
    await waitForPortraitOperation(3000,operation);
    continue;
   }
   let natural=original.blob;
   if(makeup)natural.idpromAiMakeupBlob=makeup.blob;
   let blob;
   if([ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_HEAD_PORTRAIT_VERSION].includes(j.portraitComposition)){
    natural.idpromPortraitComposition=j.portraitComposition;
    if(j.englishStudioFinishVersion)natural.idpromEnglishStudioFinishVersion=j.englishStudioFinishVersion;
    blob=natural;
   }else blob=await levelPortraitCutout(natural);
   assertProcessActive(operation);
   if(isOriginalPortraitAiRequest(j)&&j.portraitMode==='female'){
    markOriginalPortraitAiFinish(blob,portraitFinishChoice(j.femaleEyeStyle),j.studioSkinVersion);
    if(j.femaleEyeStyle==='natural'&&j.naturalFinishVersion)blob.idpromNaturalStudioSkinVersion=j.naturalFinishVersion;
   }
   if(j.studioSkinVersion===STUDIO_SKIN_WORKFLOW_VERSION&&j.portraitMode==='female')blob.idpromStudioSkinVersion=STUDIO_SKIN_WORKFLOW_VERSION;
   blob.idpromTrial=original.trial;blob.idpromJobId=jobId;blob.idpromProtectedPreview=original.protectedPreview;blob.idpromSelectedFinish=j.femaleEyeStyle||'';blob.idpromFullEdit=verified.fullEdit;
   if(j.thaiPortraitPolishVersion)blob.idpromThaiPortraitPolishVersion=j.thaiPortraitPolishVersion;
   if(j.thaiRealFaceVersion)blob.idpromThaiRealFaceVersion=j.thaiRealFaceVersion;
   if(isKnownThaiHeadVersion(j.thaiFemaleHeadSizeVersion))blob.idpromThaiFemaleHeadSizeVersion=j.thaiFemaleHeadSizeVersion;
 if(j.thaiBodyGeometryVersion){blob.idpromBodyGeometryVersion=j.thaiBodyGeometryVersion;blob.idpromBodyReference=parseThaiBodyReference(j.thaiBodyReference);}
   if(j.femaleFinishSingleVersion)blob.idpromFemaleFinishSingleVersion=j.femaleFinishSingleVersion;
   if(j.femaleEyeStyle==='makeup')blob.idpromMakeupPolicyVersion=j.makeupPolicyVersion||null;
   if(j.femalePromptCacheKey)blob.idpromFemalePromptCacheKey=j.femalePromptCacheKey;
   if(j.femaleFrameVersion==='seedream-lab-preframed-v1')blob.idpromEnglishFramingVersion=j.femaleFrameVersion;
   if(j.maleLabProcessVersion===MALE_LAB_PROCESS_VERSION){blob.idpromMaleLabProcessVersion=j.maleLabProcessVersion;if(blob.idpromEnglishFramingVersion!=='seedream-lab-preframed-v1')blob.idpromEnglishFramingVersion='seedream-lab-native-frame-v1';}
   blob.idpromEnglishProportionCorrection=j.proportionCorrection;
   return blob;
  }
  await waitForPortraitOperation(900,operation);
 }
}

let landmarkerPromise;
let segmenterPromise;
async function getPersonSegmenter(){
 if(!segmenterPromise){
  let expired;
  const pending=withDeadline(async()=>{
  const {FilesetResolver,FaceLandmarker,ImageSegmenter}=await loadVisionRuntime();
  const vision=await FilesetResolver.forVisionTasks(VISION_WASM_ROOT);
  if(expired)throw expired;
  return ImageSegmenter.createFromOptions(vision,{
   baseOptions:{modelAssetPath:PERSON_SEGMENTATION_MODEL},
   runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false
  });
  },{timeoutMs:60000,message:'โหลดข้อมูลสำหรับปรับภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'PORTRAIT_MODEL_TIMEOUT',onTimeout:error=>{expired=error},onLateResolve:model=>model?.close?.()});
  segmenterPromise=pending;
  pending.catch(()=>{if(segmenterPromise===pending)segmenterPromise=null});
 }
 return segmenterPromise;
}
async function semanticProtectedSkinMask(image,W,H){
 // MediaPipe selfie-multiclass labels: 0 background, 1 hair, 2 body-skin,
 // 3 face-skin, 4 clothes, 5 other/accessories. Protect skin + clothes exactly;
 // hair deliberately remains editable. If segmentation is unavailable the caller
 // keeps the landmark hard-protection fallback instead of weakening protection.
 const seg=await getPersonSegmenter();
 const result=await new Promise((ok,bad)=>{try{seg.segment(image,r=>ok(r))}catch(e){bad(e)}});
 const mask=result?.categoryMask;if(!mask)return null;
 try{
  const mw=mask.width||256,mh=mask.height||256,cat=mask.getAsUint8Array();
  const small=document.createElement('canvas');small.width=mw;small.height=mh;
  const sc=small.getContext('2d'),id=sc.createImageData(mw,mh);
  for(let i=0;i<cat.length;i++){
   const v=cat[i],a=(v===2||v===3||v===4)?255:0,j=i*4;
   id.data[j]=id.data[j+1]=id.data[j+2]=255;id.data[j+3]=a;
  }
  sc.putImageData(id,0,0);
  const out=document.createElement('canvas');out.width=W;out.height=H;
  const oc=out.getContext('2d');oc.imageSmoothingEnabled=false;oc.drawImage(small,0,0,W,H);
  return out;
 }finally{mask.close?.()}
}


async function semanticClassMask(image,W,H,classes){
 const seg=await getPersonSegmenter();
 const result=await new Promise((ok,bad)=>{try{seg.segment(image,r=>ok(r))}catch(e){bad(e)}});
 const mask=result?.categoryMask;if(!mask)return null;
 try{
  const mw=mask.width||256,mh=mask.height||256,cat=mask.getAsUint8Array(),wanted=new Set(classes);
  const small=document.createElement('canvas');small.width=mw;small.height=mh;
  const sc=small.getContext('2d'),id=sc.createImageData(mw,mh);
  for(let i=0;i<cat.length;i++){const a=wanted.has(cat[i])?255:0,j=i*4;id.data[j]=id.data[j+1]=id.data[j+2]=255;id.data[j+3]=a}
  sc.putImageData(id,0,0);
  const out=document.createElement('canvas');out.width=W;out.height=H;const oc=out.getContext('2d');oc.imageSmoothingEnabled=false;oc.drawImage(small,0,0,W,H);return out;
 }finally{mask.close?.()}
}

async function getLandmarker(){
 if(!landmarkerPromise){
  let expired;
  const pending=withDeadline(async()=>{
  const {FilesetResolver,FaceLandmarker,ImageSegmenter}=await loadVisionRuntime();
  if(expired)throw expired;
  return createCompatibleVisionModel({resolver:FilesetResolver,root:VISION_WASM_ROOT,create:(vision,options)=>{if(expired)throw expired;return FaceLandmarker.createFromOptions(vision,options)},options:{
   baseOptions:{modelAssetPath:FACE_LANDMARK_MODEL},
   runningMode:'IMAGE',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5
  }});
  },{timeoutMs:60000,message:'โหลดข้อมูลสำหรับปรับภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'PORTRAIT_MODEL_TIMEOUT',onTimeout:error=>{expired=error},onLateResolve:model=>model?.close?.()});
  landmarkerPromise=pending;
  pending.catch(()=>{if(landmarkerPromise===pending)landmarkerPromise=null});
 }
 return landmarkerPromise;
}
// Reuse the local landmark model for garment fitting; no portrait-generation request.
async function measureStudioSuitFace(image){
 const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
 if(!face)throw Error('ตรวจตำแหน่งใบหน้าเพื่อจัดชุดไม่สำเร็จ');
 return face;
}
const staticImageCache=new Map();
function loadImage(src){
 // Cache decoded immutable app assets only. User photos/blob URLs remain fresh.
 const reusable=typeof src==='string'&&src.startsWith('/assets/');
 if(reusable&&staticImageCache.has(src)){const hit=staticImageCache.get(src);staticImageCache.delete(src);staticImageCache.set(src,hit);return hit}
 let im;
 const pending=withDeadline(()=>new Promise((ok,bad)=>{im=new Image();im.onload=()=>ok(im);im.onerror=()=>bad(Error('โหลดภาพไม่สำเร็จ กรุณาลองอีกครั้ง'));im.src=src}),{
  timeoutMs:30000,message:'โหลดภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'IMAGE_LOAD_TIMEOUT',
  onTimeout:()=>{if(im){im.onload=im.onerror=null;im.removeAttribute('src')}}
 }).finally(()=>{if(im)im.onload=im.onerror=null});
 if(reusable){staticImageCache.set(src,pending);while(staticImageCache.size>12)staticImageCache.delete(staticImageCache.keys().next().value);pending.catch(()=>{if(staticImageCache.get(src)===pending)staticImageCache.delete(src)})}
 return pending;
}
// Reuse the decoded pixels of immutable Blob objects, never resized images.
// Weak keys release portrait data when the owning work/session is released.
const decodedPortraitCache=new WeakMap();
function decodedPortraitImage(blob){
 let pending=decodedPortraitCache.get(blob);
 if(!pending){
  pending=(async()=>{const url=URL.createObjectURL(blob);try{return await loadImage(url)}finally{URL.revokeObjectURL(url)}})();
  decodedPortraitCache.set(blob,pending);
  pending.catch(()=>{if(decodedPortraitCache.get(blob)===pending)decodedPortraitCache.delete(blob)});
 }
 return pending;
}
const measurePortraitGuide=createPortraitGuideAnalyzer({decode:decodedPortraitImage});
const portraitFaceLandmarks=createPortraitFaceCache({decode:decodedPortraitImage,landmarker:getLandmarker});
const portraitGeometryBases=new WeakMap();
const originalSkinProfileCache=new WeakMap();
function originalSkinProfile(sourceBlob){
 if(!sourceBlob)return Promise.resolve(null);
 let pending=originalSkinProfileCache.get(sourceBlob);
 if(!pending){
  pending=readOriginalSkinProfile(sourceBlob);
  originalSkinProfileCache.set(sourceBlob,pending);
  pending.then(value=>{if(!value&&originalSkinProfileCache.get(sourceBlob)===pending)originalSkinProfileCache.delete(sourceBlob)},()=>{if(originalSkinProfileCache.get(sourceBlob)===pending)originalSkinProfileCache.delete(sourceBlob)});
 }
 return pending;
}
function warmPortraitResources(sourceBlob,templatePath,{requiresSegmentation=true,english=false}={}){
 // Prepare only resources used by the active portrait path.
 // Never segment/retouch the AI result early or reuse masks across changed pixels.
 if(!english)void Promise.allSettled([loadImage('/assets/background.jpg'),loadImage(templatePath||'/assets/uniform.png')]);
 // English female portraits retain the complete AI image and never segment
 // its clothes. Do not block that path on an unused segmentation model.
 // A deployment or intermittent CDN load may interrupt the first model fetch.
 // Retry initialization once before any paid AI job is submitted: no duplicate
 // generation and no credits reserved during this preflight.
 // Mobile WebAssembly can run out of resources when face and segmentation
 // models initialize at once. Load the required face model first; only then
 // prepare segmentation when that particular output actually needs it.
 // This is still a hard pre-submit gate: failed checks never use an AI credit.
 const initialize=async()=>{
  const face=await getLandmarker();
  if(requiresSegmentation)await getPersonSegmenter();
  return face;
 };
 return initialize().catch(async firstError=>{
  // Give a rejected import/model promise time to reset before its one retry.
  // Rapidly repeating the same failing initialization does not recover a
  // temporary Android fetch/WASM or resource-pressure error.
  await new Promise(resolve=>setTimeout(resolve,500));
  try{return await initialize()}catch(cause){
   console.warn('portrait_preflight_unavailable',{
    first:String(firstError?.code||firstError?.name||'load_error').slice(0,60),
    last:String(cause?.code||cause?.name||'load_error').slice(0,60)
   });
   throw Object.assign(Error('เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ กรุณาลองอีกครั้ง'),{
    code:'PORTRAIT_MODEL_UNAVAILABLE',stage:'prepare_model',component:'portrait_preflight',cause,initialCause:firstError
   });
  }
 });
}
function interp(points,x){
 for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];if(x>=a.x&&x<=b.x){const t=(x-a.x)/Math.max(1,b.x-a.x);return a.y+(b.y-a.y)*t}}
 return null;
}
async function headOnly(blob){
 const url=URL.createObjectURL(blob);
 try{
  const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
  const data=ctx.getImageData(0,0,W,H),px=data.data;
  const lm=(await getLandmarker()).detect(im).faceLandmarks?.[0];
  if(!lm) throw Error('ตรวจจับกรอบหน้าไม่สำเร็จ กรุณาใช้รูปหน้าตรงที่เห็นใบหน้าชัด');

  // MediaPipe ใช้เพื่อหา ROI/ตำแหน่งเท่านั้น ไม่ใช้เส้น landmark เป็นขอบตัดสุดท้าย
  const jawIdx=[234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454];
  const jaw=jawIdx.map(i=>({x:lm[i].x*W,y:lm[i].y*H})).sort((a,b)=>a.x-b.x);
  const left=jaw[0],right=jaw[jaw.length-1],faceW=right.x-left.x;
  const band=Math.max(10,faceW*.07), search=Math.max(7,faceW*.045);

  // หา "ขอบ alpha จริง" ใกล้แนวกราม: ไล่จากด้านล่างขึ้นบนจนพบ foreground
  // จึงเกาะ pixel ของผิวจริงแทนการตัดตามเส้นเรขาคณิต
  const samples=[];
  const x0=Math.max(0,Math.floor(left.x-faceW*.025)),x1=Math.min(W-1,Math.ceil(right.x+faceW*.025));
  for(let x=x0;x<=x1;x++){
   let seed;
   if(x>=left.x&&x<=right.x) seed=interp(jaw,x);
   else seed=x<left.x?left.y:right.y;
   if(seed==null)continue;
   const top=Math.max(0,Math.floor(seed-search)),bot=Math.min(H-1,Math.ceil(seed+band));
   let edge=null;
   // หา pixel สุดท้ายของ foreground ที่ต่อเนื่องกับใบหน้าในแถบ ROI
   for(let y=bot;y>=top;y--){
    const a=px[(y*W+x)*4+3];
    if(a>=24){edge=y;break;}
   }
   if(edge!=null)samples.push({x,y:edge});
  }
  if(samples.length<Math.max(20,faceW*.25)) throw Error('วิเคราะห์ขอบกรามจริงไม่สำเร็จ');

  // median filter ป้องกันรู/เส้นผม/เศษ alpha ทำให้ contour กระโดด
  const raw=new Map(samples.map(q=>[q.x,q.y])), contour=[];
  const radius=Math.max(2,Math.round(faceW*.008));
  for(const q of samples){
   const ys=[];
   for(let xx=q.x-radius;xx<=q.x+radius;xx++)if(raw.has(xx))ys.push(raw.get(xx));
   ys.sort((a,b)=>a-b);
   contour.push({x:q.x,y:ys[Math.floor(ys.length/2)]});
  }

  // จำกัด contour ให้อยู่ใกล้ anatomy ของกราม ป้องกัน alpha ของคอถูกเข้าใจเป็นหน้า
  for(const q of contour){
   let seed=q.x>=left.x&&q.x<=right.x?interp(jaw,q.x):(q.x<left.x?left.y:right.y);
   const maxDown=seed+faceW*.035;
   q.y=Math.min(q.y,maxDown);
  }

  // V3 matte: เก็บ alpha remove.bg เดิมทั้งหมดเหนือ contour
  // และทำ coverage anti-alias เฉพาะ 1 pixel รอบขอบจริงเท่านั้น
  const edgeAA=Math.max(.75,Math.min(1.35,faceW*.004));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const ai=(y*W+x)*4+3,orig=px[ai];if(orig===0)continue;
   let boundary=null;
   if(x>=contour[0].x&&x<=contour[contour.length-1].x)boundary=interp(contour,x);
   else if(x<contour[0].x)boundary=contour[0].y;
   else boundary=contour[contour.length-1].y;
   if(boundary==null)continue;
   const d=y-boundary;
   if(d>edgeAA)px[ai]=0;
   else if(d>-edgeAA){
    const coverage=Math.max(0,Math.min(1,(edgeAA-d)/(2*edgeAA)));
    // preserve original remove.bg alpha; only multiply coverage
    px[ai]=Math.round(orig*coverage);
   }
  }

  // RGB decontamination เฉพาะ pixel กึ่งโปร่งใสที่ขอบกราม:
  // ดึงสีจาก pixel ด้านใน 2px ลด halo โดยไม่แตะใบหน้าส่วนทึบ
  const copy=new Uint8ClampedArray(px);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=(y*W+x)*4,a=px[i+3];
   if(a<=0||a>=245)continue;
   let best=null,bestA=a;
   for(let dy=-3;dy<=0;dy++)for(let dx=-2;dx<=2;dx++){
    const yy=y+dy,xx=x+dx;if(yy<0||xx<0||yy>=H||xx>=W)continue;
    const j=(yy*W+xx)*4,aa=copy[j+3];
    if(aa>bestA){bestA=aa;best=j;}
   }
   if(best!=null&&bestA>180){px[i]=copy[best];px[i+1]=copy[best+1];px[i+2]=copy[best+2];}
  }

  ctx.putImageData(data,0,0);
  if(liveCanvas)return c; // Display directly: no JPEG/PNG encoding while the pointer is moving.
  return await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('สร้าง PNG ไม่สำเร็จ')),'image/png'));
 }finally{URL.revokeObjectURL(url)}
}
async function alphaBounds(img,threshold=12){
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data;
 let l=c.width,t=c.height,r=-1,b=-1;
 for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){
  if(d[(y*c.width+xx)*4+3]>threshold){if(xx<l)l=xx;if(xx>r)r=xx;if(y<t)t=y;if(y>b)b=y;}
 }
 return r>=l?{l,t,r,b,w:r-l+1,h:b-t+1}:{l:0,t:0,r:c.width-1,b:c.height-1,w:c.width,h:c.height};
}

async function composePortrait(headBlob,adjust={scale:1,x:0,y:0},templatePath='/assets/uniform.png',{placementOnly=false}={}){
 if(headBlob.idpromPortraitComposition===ENGLISH_HEAD_PORTRAIT_VERSION){
  const [head,uniform]=await Promise.all([decodedPortraitImage(headBlob),loadImage(templatePath)]),width=head.naturalWidth||head.width,height=head.naturalHeight||head.height;
  const face=await portraitFaceLandmarks(headBlob,head),bounds=await alphaBounds(head),c=canvasFor(uniform.naturalWidth||uniform.width,uniform.naturalHeight||uniform.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(uniform,0,0);
  let measured,uniformPixels;try{uniformPixels=x.getImageData(0,0,c.width,c.height).data;measured=measureUniformAnchors(uniformPixels,c.width,c.height)}finally{c.width=c.height=1}
  const fit=fitEnglishHeadTemplate({uniform:measured,face,width,height,crownY:bounds.t}),englishNeckClipMask=await createEnglishNeckClipMask({source:headBlob,face,uniform:measured,uniformPixels,headFrame:fit.head,garmentFrame:fit.garment});
  return {blob:placementOnly?null:headBlob,lock:{W:900,H:1200,hX:fit.head.x,hY:fit.head.y,scale:fit.scale,headW:width,headH:height,uX:fit.garment.x,uY:fit.garment.y,uW:fit.garment.w,uH:fit.garment.h,templatePath,portraitComposition:ENGLISH_HEAD_PORTRAIT_VERSION,nativeCrownY:bounds.t,englishNeckClipMask}};
 }

 if(headBlob.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
  const image=await decodedPortraitImage(headBlob),w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  let scale=Math.min(900/w,1200/h),hX=(900-w*scale)/2,hY=(1200-h*scale)/2;
  const preframed=headBlob.idpromEnglishFramingVersion==='seedream-lab-preframed-v1';
  const completedLabFrame=preframed||[FEMALE_EXACT_PROMPT_VERSION,FEMALE_LAB_PROCESS_VERSION,FEMALE_NANO_PROCESS_VERSION,FEMALE_MUSE_FLASH_PROCESS_VERSION].includes(headBlob.idpromMakeupPolicyVersion);
  // Position the complete native master like a Studio layer: one X/Y scale,
  // 7% crown clearance and lower/side overflow kept outside the viewport.
  if(!preframed&&(completedLabFrame||headBlob.idpromMaleLabProcessVersion===MALE_LAB_PROCESS_VERSION)){
   const {width,height}=portraitCanvasSize(w,h),left=Math.floor((width-w)/2),top=Math.floor((height-h)/2);
   const native=canvasFor(width,height),ctx=native.getContext('2d',{willReadFrequently:true});
   try{
    ctx.drawImage(image,left,top);
    const plan=planGuideEditLabFrame(ctx.getImageData(0,0,width,height).data,width,height);
    if(plan){const ratio=900/width;scale=plan.scale*ratio;hX=(Math.round(plan.x)+left*plan.scale)*ratio;hY=(Math.round(plan.y)+top*plan.scale)*ratio;}
   }
   finally{native.width=native.height=1}
  }

  const rearHairFrame=headBlob.idpromMakeupPolicyVersion==='thai-female-exact-three-ref-pro-v12-age-face-lock';
  if(!completedLabFrame&&(rearHairFrame||headBlob.idpromEnglishFramingVersion!=='seedream-lab-native-frame-v1'&&headBlob.idpromThaiRealFaceVersion===THAI_REAL_FACE_VERSION&&!headBlob.idpromThaiFemaleHeadSizeVersion&&!/female/i.test(templatePath))){
   const native=canvasFor(w,h),ctx=native.getContext('2d',{willReadFrequently:true});
   try{ctx.drawImage(image,0,0);let head=null;try{head=(await measureThaiBodyGeometry(headBlob))?.nativeHead||null}catch{}const plan=planThaiBodyFrame(ctx.getImageData(0,0,w,h).data,w,h,{head,headScale:(headBlob.idpromThaiFemaleHeadSizeVersion===THAI_FEMALE_HEAD_SIZE_VERSION||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-v1'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-full-body-v2'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-head-v3'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-new-neck-v4'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-garment-neck-v5'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-frontal-head-neck-v6')?THAI_FEMALE_HEAD_SCALE:1,crownFromAlpha:rearHairFrame,fullBodyFrame:rearHairFrame||headBlob.idpromThaiPortraitPolishVersion===THAI_PORTRAIT_POLISH_VERSION||headBlob.idpromThaiFemaleHeadSizeVersion===THAI_FEMALE_HEAD_SIZE_VERSION||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-full-body-v2'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-head-v3'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-new-neck-v4'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-english-makeup-garment-neck-v5'||headBlob.idpromThaiFemaleHeadSizeVersion==='thai-frontal-head-neck-v6'});scale=plan.scale;hX=plan.x;hY=plan.y;}
   finally{native.width=native.height=1}
  }
  return {blob:placementOnly?null:headBlob,lock:{W:900,H:1200,hX,hY,scale,headW:w,headH:h,uX:0,uY:0,uW:900,uH:1200,templatePath,portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION}};
 }
 const [bg,uniformImg]=await Promise.all([loadImage('/assets/background.jpg'),loadImage(templatePath)]);
 try{
  const head=await decodedPortraitImage(headBlob), uniform=uniformImg;
  const hb=await alphaBounds(head);
  const geometryBase=portraitGeometryBases.get(headBlob)||headBlob;
  const face=await portraitFaceLandmarks(geometryBase,geometryBase===headBlob?head:undefined);
  if(!face) throw Error('ตรวจจับสัดส่วนใบหน้าหลังตัดศีรษะไม่สำเร็จ');

  const W=bg.naturalWidth,H=bg.naturalHeight;
  const c=placementOnly?null:document.createElement('canvas');if(c){c.width=W;c.height=H}
  const ctx=c?.getContext('2d',{alpha:false});if(ctx){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bg,0,0,W,H)}

  // V158 PROPORTIONAL EDGE-FIT BODY MASTER:
  // Fit the REAL opaque width to the frame with one uniform X/Y scale. The collar
  // socket is re-anchored after scaling, so the outfit reaches both side edges
  // without looking horizontally stretched or vertically compressed.
  const ub=await alphaBounds(uniform);
  const edgeBleed=2;
  const collarCX=W*.5;
  // V12: anchor the anatomy to the REAL first opaque row of the uniform PNG.
  // The old .015 estimate pointed into transparent padding and made AI invent a long neck.
  // V14: COLLAR SOCKET ANCHOR — ห้ามใช้ pixel ทึบแถวแรกของทั้งชุด เพราะนั่นคือปลายปก/บ่า
  // ซึ่งอยู่สูงกว่าช่องคอกลางจริงมากและเป็นสาเหตุหลักที่ทำให้ AI เติมคอยาว
  // หา pixel ทึบแถวแรกเฉพาะบริเวณกึ่งกลางชุด (ช่องคอ/ปมเนกไท) แล้วใช้เป็น socket จริง
  const uc=document.createElement('canvas'); uc.width=uniform.naturalWidth; uc.height=uniform.naturalHeight;
  const ux=uc.getContext('2d',{willReadFrequently:true}); ux.drawImage(uniform,0,0);
  const ud=ux.getImageData(0,0,uc.width,uc.height).data;
  const cx0=Math.floor(uc.width*.46), cx1=Math.ceil(uc.width*.54);
  let socketY=ub.t;
  outer: for(let y=ub.t;y<=ub.b;y++){
    let opaque=0;
    for(let x=cx0;x<=cx1;x++){ if(ud[(y*uc.width+x)*4+3]>48) opaque++; }
    if(opaque>=(cx1-cx0+1)*.12){ socketY=y; break outer; }
  }
  const approvedScale=(W*.94)/uniform.naturalWidth;
  const approvedCollarSocketY=H*.425+socketY*approvedScale;
  const uScale=(W+edgeBleed*2)/Math.max(1,ub.w);
  const uW=uniform.naturalWidth*uScale,uH=uniform.naturalHeight*uScale;
  const uX=-edgeBleed-ub.l*uScale;
  const uY=approvedCollarSocketY-socketY*uScale;
  const collarSocketY=approvedCollarSocketY;
  // V15: SHOULDER-RELATIVE BODY MASTER
  // หลังวางตำแหน่งคางแล้ว ขนาดหัวขั้นสุดท้ายต้องอิงไหล่ของชุด ไม่ใช่กรอบ input
  // ใช้ช่วงไหล่ของ template เป็น physical reference คงที่สำหรับทุกภาพต้นฉบับ
  // Head normalization stays tied to the approved 94% body master. Horizontal
  // edge fitting must not make the person's head larger.
  const shoulderSpan=W*.94*.84;
  const targetHeadToShoulder=.385; // optical adult ID-photo balance for this fixed template
  const targetHeadW=shoulderSpan*targetHeadToShoulder;

  // FACE MASTER SCALE V10
  // วัดจาก landmark บนใบหน้าจริง (ขมับ/กราม) ไม่ใช้กรอบภาพ ไม่ใช้คอเดิม และไม่ใช้ alpha ของทรงผม
  // ดังนั้นภาพที่ถ่ายใกล้/ไกลจะถูก normalize ให้ขนาดหัวมาตรฐานเดียวกันก่อนประกอบ
  const L=face[234],R=face[454],chin=face[152],forehead=face[10];
  const le=face[33],re=face[263]; // outer eye anchors: stable even when jaw/hair shapes differ
  const sourceFaceW=Math.hypot((R.x-L.x)*head.naturalWidth,(R.y-L.y)*head.naturalHeight);
  const sourceFaceH=Math.hypot((chin.x-forehead.x)*head.naturalWidth,(chin.y-forehead.y)*head.naturalHeight);
  const sourceEyeW=Math.hypot((re.x-le.x)*head.naturalWidth,(re.y-le.y)*head.naturalHeight);
  if(sourceFaceW<20||sourceFaceH<20||sourceEyeW<12) throw Error('วัดขนาดใบหน้าไม่สำเร็จ');

  // Keep head placement tied to the facial eye anchor, not hair silhouette.
  // One common X/Y scale preserves the source face aspect ratio.
  const targetEyeW=W*.160;
  const canonicalScale=targetEyeW/sourceEyeW;
  const corrected=1;

  // V17: หลังได้ตำแหน่ง V16 แล้ว เพิ่ม optical head size เล็กน้อยให้สัมพันธ์กับช่วงไหล่มากขึ้น
  // ใช้ multiplier ภายใน ไม่ผูกกับขนาด/crop ของภาพต้นฉบับ
  // V37 FINAL HEAD PROPORTION: after canonical face normalization and shoulder fitting,
  // reduce the final head block slightly so head/neck reads naturally against the fixed real uniform.
  // Uniform geometry is untouched; only the head layer scale changes, uniformly in X/Y.
  // V228: return to V226's original placement; proportion is handled when
  // the AI creates the hair and neck, not by shrinking the finished layer.
  const v37FinalHeadScale=1.28; // Slightly smaller initial head; preserve face proportions and the existing chin/template anchors.
  let scale=canonicalScale*corrected*v37FinalHeadScale*(adjust.scale||1);
  scale=Math.max(.25,Math.min(4.0,scale));

  // ใช้ midpoint ของ landmark ซ้าย/ขวาเป็นแกนกลาง ป้องกัน alpha/hair ทำให้หัวเยื้อง
  const faceCX=((L.x+R.x)/2)*head.naturalWidth;
  const chinX=chin.x*head.naturalWidth, chinY=chin.y*head.naturalHeight;

  // Initial placement: anchor the detected chin at the vertical midpoint.
  // Keep the existing head scale, horizontal anchor and all user adjustments.
  let chinTargetY=H*.50,headCX=collarCX,femaleHeadFitVersion;
  if(headBlob.idpromStudioSkinVersion===ORIGINAL_PORTRAIT_AI_VERSION){
   const anchors=measureUniformAnchors(ud,uc.width,uc.height);
   const fit=planPortraitUniformFit({W,H,uniform:anchors,face:{width:head.naturalWidth,height:head.naturalHeight,cx:faceCX,chinY,faceWidth:sourceFaceW,faceHeight:sourceFaceH,eyeWidth:sourceEyeW},opaqueTop:hb.t,adjust,frame:{x:uX,y:uY,w:uW,h:uH}});
   scale=fit.scale;chinTargetY=fit.chinTargetY;headCX=fit.collarCX;femaleHeadFitVersion='female-collar-v1';
  }
  const hX=headCX-faceCX*scale + (adjust.x||0)*W;
  const hY=chinTargetY-chinY*scale + (adjust.y||0)*H;
  const hW=head.naturalWidth*scale,hH=head.naturalHeight*scale;

  // background -> normalized head only -> original uniform template
  if(ctx){ctx.drawImage(head,hX,hY,hW,hH);ctx.drawImage(uniform,uX,uY,uW,uH)}

  const blob=placementOnly?null:await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('สร้างภาพประกอบไม่สำเร็จ')),'image/png'));
  return {blob,lock:{W,H,hX,hY,scale,faceCX,chinY,...(femaleHeadFitVersion?{femaleHeadFitVersion}:{}),headW:head.naturalWidth,headH:head.naturalHeight,opaqueHeadW:hb.w*scale,opaqueHeadTop:hb.t,placedFaceW:sourceFaceW*scale,shoulderSpan,uX,uY,uW,uH,collarSocketY,templatePath}};
 }finally{}
}

const MALE_INITIAL_NECK_SPACING_VERSION='male-clear-submental-normal-neck-v2';
function applyInitialMaleNeckSpacing(lock){
 if(!lock||lock.maleInitialNeckSpacingVersion===MALE_INITIAL_NECK_SPACING_VERSION)return lock;
 if(![lock.W,lock.H,lock.hX,lock.hY,lock.scale,lock.opaqueHeadTop].every(Number.isFinite)||lock.W<=0||lock.H<=0||lock.scale<=0||lock.opaqueHeadTop<0)return lock;
 const crownTop=lock.hY+lock.opaqueHeadTop*lock.scale;
 if(!Number.isFinite(crownTop))return lock;
 // Give the chin a little more collar clearance without enlarging the head
 // or moving its crown into the portrait's minimum top margin.
 const lift=Math.min(lock.H*.02,Math.max(0,crownTop-lock.H*.025));
 return {...lock,hY:lock.hY-lift,maleInitialNeckSpacingVersion:MALE_INITIAL_NECK_SPACING_VERSION};
}


async function restoreIdentityCore(aiBlob,headBlob,lock,composedBlob){
 // AI ใช้เพื่อเติมคอ/ผมเท่านั้น จากนั้นวางใบหน้าต้นฉบับที่ normalize แล้วกลับคืน
 // ขั้นนี้เป็น geometry lock จริง จึงไม่ปล่อยให้ AI เปลี่ยน scale/ยืดหน้าในภาพสุดท้าย
 const aiURL=URL.createObjectURL(aiBlob),headURL=URL.createObjectURL(headBlob),baseURL=URL.createObjectURL(composedBlob);
 try{
  const ai=await loadImage(aiURL),head=await loadImage(headURL),base=await loadImage(baseURL);
  const face=(await getLandmarker()).detect(head).faceLandmarks?.[0];
  if(!face)return aiBlob;
  const c=document.createElement('canvas');c.width=lock.W;c.height=lock.H;
  const ctx=c.getContext('2d');
  // V34 ASPECT-RATIO LOCK: OpenAI returns 1024x1536 (2:3), while the V28 final canvas is 3:4.
  // Never stretch the AI image to the V28 canvas because that deforms the face/body horizontally.
  // Center-crop the AI output to the exact V28 aspect ratio first, then scale uniformly.
  const targetAR=lock.W/lock.H, aiAR=ai.naturalWidth/ai.naturalHeight;
  let sx=0,sy=0,sw=ai.naturalWidth,sh=ai.naturalHeight;
  if(aiAR<targetAR){ sh=sw/targetAR; sy=(ai.naturalHeight-sh)/2; }
  else if(aiAR>targetAR){ sw=sh*targetAR; sx=(ai.naturalWidth-sw)/2; }
  // V38: start from the locked V28 composition, never from a full-frame AI result.
  // This prevents any AI-generated uniform/epaulette/background from surviving behind the real template.
  ctx.drawImage(base,0,0,lock.W,lock.H);

  // AI may contribute ONLY inside a narrow central head/hair/neck window.
  // The window deliberately stops before the shoulder/epaulette zones.
  const aiCanvas=document.createElement('canvas'); aiCanvas.width=lock.W; aiCanvas.height=lock.H;
  const ac=aiCanvas.getContext('2d');
  ac.drawImage(ai,sx,sy,sw,sh,0,0,lock.W,lock.H);
  const headLeft=Math.max(0,Math.floor(lock.hX + lock.headW*lock.scale*.12));
  const headRight=Math.min(lock.W,Math.ceil(lock.hX + lock.headW*lock.scale*.88));
  const headTop=Math.max(0,Math.floor(lock.hY));
  const aiBottom=Math.min(lock.H,Math.round(lock.hY + lock.chinY*lock.headH*lock.scale + lock.W*.035));
  ctx.save();
  ctx.beginPath(); ctx.rect(headLeft,headTop,Math.max(1,headRight-headLeft),Math.max(1,aiBottom-headTop)); ctx.clip();
  ctx.drawImage(aiCanvas,0,0); ctx.restore();
  const m=document.createElement('canvas');m.width=lock.W;m.height=lock.H;
  const mc=m.getContext('2d');
  mc.drawImage(head,lock.hX,lock.hY,lock.headW*lock.scale,lock.headH*lock.scale);
  // protected face core: forehead -> cheeks -> jaw, feather edge; exclude outer hairstyle so AI hair remains visible
  const pts=[10,338,297,332,284,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,54,103,67,109];
  const mask=document.createElement('canvas');mask.width=lock.W;mask.height=lock.H;
  const x=mask.getContext('2d');x.beginPath();
  pts.forEach((id,i)=>{const q=face[id],px=lock.hX+q.x*lock.headW*lock.scale,py=lock.hY+q.y*lock.headH*lock.scale;(i?x.lineTo(px,py):x.moveTo(px,py));});
  x.closePath();x.fillStyle='#fff';x.fill();
  x.globalCompositeOperation='destination-in';
  // soften only the mask boundary without changing face geometry
  const tmp=document.createElement('canvas');tmp.width=lock.W;tmp.height=lock.H;tmp.getContext('2d').drawImage(mask,0,0);
  x.clearRect(0,0,lock.W,lock.H);
  // V18: broader but still local feather. It hides cutout/halo seams without blurring face pixels themselves.
  const feather=Math.max(3,Math.min(7,lock.W*.0045));
  x.filter=`blur(${feather}px)`;x.drawImage(tmp,0,0);x.filter='none';
  mc.globalCompositeOperation='destination-in';mc.drawImage(mask,0,0);
  // V26 REAL-SKIN LOCK: restore the original photographed face pixels directly.
  // No beauty pass, denoise, blur, synthetic texture, contrast remapping or heavy skin recoloring.
  // This is intentionally a pixel-preservation step: the AI may create only hair/neck transitions,
  // while the face interior comes back from the real source photo.
  // V28: NATURAL STUDIO SKIN — keep the real photographed face, then use a restrained
  // optical complexion blend to match the approved sample: smooth tonal transitions without
  // wax/plastic skin. This is local canvas processing, not AI face regeneration.
  // V35 PIPELINE LOCK:
  // Remove.bg has already been applied to the uploaded person BEFORE composePortrait().
  // AI is allowed to contribute only the head/skin/hair/very narrow neck transition.
  // Everything below the neck is restored from the untouched V28 composition.
  const restoreY=Math.max(0,Math.round(lock.hY + lock.chinY*lock.headH*lock.scale + lock.W*0.035));
  ctx.save();
  ctx.beginPath();ctx.rect(0,restoreY,lock.W,lock.H-restoreY);ctx.clip();
  ctx.drawImage(base,0,0,lock.W,lock.H);ctx.restore();

  // CRITICAL: overlay the ORIGINAL uniform PNG as the final pixel layer.
  // This happens AFTER AI and AFTER the neck seam. Therefore insignia, epaulettes, tie,
  // collar, buttons and every opaque uniform pixel never come from AI and retain the
  // exact sharpness/detail of the source template. Transparent neck socket remains open.
  const uniform=await loadImage(lock.templatePath||'/assets/uniform.png');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(uniform,lock.uX,lock.uY,lock.uW,lock.uH);

  return await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('ล็อกองค์ประกอบ V28 ขั้นสุดท้ายไม่สำเร็จ')),'image/png'));
 }finally{URL.revokeObjectURL(aiURL);URL.revokeObjectURL(headURL);URL.revokeObjectURL(baseURL)}
}

// V68: no face/skin overlay or post-process mask.
// Keep the V66 AI head/face/skin/hair pixels as one continuous layer.

async function makeEditableHeadLayer(finishedBlob,personMaskBlob,lock){
 // V45: editable layer must contain ONLY hair + head + generated neck.
 // Never use the full remove.bg person silhouette here because AI may have painted a uniform/body.
 const fu=URL.createObjectURL(finishedBlob);
 try{
  const finalImg=await loadImage(fu);
  const c=document.createElement('canvas');c.width=lock.W;c.height=lock.H;
  const x=c.getContext('2d');x.drawImage(finalImg,0,0,lock.W,lock.H);

  // Build a strict anatomy mask: broad head/hair region + narrow central neck bridge only.
  // The neck stops at the real collar socket; shoulders, lapels, tie, insignia and epaulettes are excluded.
  const mask=document.createElement('canvas');mask.width=lock.W;mask.height=lock.H;
  const m=mask.getContext('2d');m.fillStyle='#fff';
  const headL=Math.max(0,lock.hX+lock.headW*lock.scale*.08);
  const headR=Math.min(lock.W,lock.hX+lock.headW*lock.scale*.92);
  const headT=Math.max(0,lock.hY);
  const chinY=lock.hY+lock.chinY*lock.headH*lock.scale;
  // Head/hair: stop just below jaw so no AI clothing can enter this block.
  m.fillRect(headL,headT,Math.max(1,headR-headL),Math.max(1,chinY-headT+lock.W*.012));
  // Neck: narrow trapezoid centered on the fixed collar, from under chin to collar socket.
  const faceW=(headR-headL);
  const neckTopW=Math.max(lock.W*.075,faceW*.25);
  const neckBotW=Math.max(lock.W*.060,faceW*.20);
  const neckTop=chinY-lock.W*.004;
  const neckBottom=Math.min(lock.H,lock.collarSocketY ?? (chinY+lock.W*.055));
  const cx=lock.W*.5;
  m.beginPath();
  m.moveTo(cx-neckTopW/2,neckTop);
  m.lineTo(cx+neckTopW/2,neckTop);
  m.lineTo(cx+neckBotW/2,neckBottom);
  m.lineTo(cx-neckBotW/2,neckBottom);
  m.closePath();m.fill();

  x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);
  x.globalCompositeOperation='source-over';
  return c;
 }finally{URL.revokeObjectURL(fu)}
}
async function makePlacedHeadNeckLayer(personBlob,lock){
 const url=URL.createObjectURL(personBlob);
 try{
  const im=await loadImage(url);
  const c=document.createElement('canvas');c.width=lock.W;c.height=lock.H;
  const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  // AI result is already background-removed and contains only head + hair + bare neck/clavicle.
  // Place this transparent anatomy layer at the exact normalized geometry; no uniform pixels can enter this layer.
  x.drawImage(im,lock.hX,lock.hY,lock.headW*lock.scale,lock.headH*lock.scale);
  return c;
 }finally{URL.revokeObjectURL(url)}
}

async function warpUniformCollar(uniform,amount=0,heightAmount=0){
 // V53: deterministic inverse-mapped collar warp.
 // Rebuild the collar ROI from the ORIGINAL template pixels instead of drawing shifted tiles
 // over the untouched collar. This removes the duplicated lower collar/neck edge.
 if(Math.abs(amount)<.001&&Math.abs(heightAmount)<.001)return uniform;
 const W=uniform.naturalWidth,H=uniform.naturalHeight;
 const src=document.createElement('canvas');src.width=W;src.height=H;
 const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(uniform,0,0);
 const out=document.createElement('canvas');out.width=W;out.height=H;
 const ox=out.getContext('2d');ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(uniform,0,0);

 // Keep exactly the same V52 collar ROI/strength geometry.
 const cx=W*.50, roiL=Math.floor(W*.285), roiR=Math.ceil(W*.715), roiT=Math.floor(H*.015), roiB=Math.ceil(H*.36);
 const rw=roiR-roiL, rh=roiB-roiT;
 const source=sx.getImageData(roiL,roiT,rw,rh);
 const dest=new ImageData(rw,rh);
 const sd=source.data, dd=dest.data;
 const half=(roiR-roiL)/2;

 const displacement=(absX,absY)=>{
  const yn=(absY-roiT)/(roiB-roiT);
  const yFall=Math.pow(Math.max(0,1-yn),1.35);
  const xn=(absX-cx)/half;
  const xFall=Math.pow(Math.max(0,1-Math.abs(xn)),1.8);
  return Math.sign(xn||1)*amount*W*.075*xFall*yFall;
 };
 // Height control shares the same inverse-mapped collar ROI as the width control.
 // The displacement fades to zero at every ROI edge so the untouched template joins
 // without a visible seam. Positive values shorten the collar vertically.
 const verticalDisplacement=(absX,absY)=>{
  const yn=Math.max(0,Math.min(1,(absY-roiT)/(roiB-roiT)));
  const xn=Math.max(0,Math.min(1,(absX-roiL)/(roiR-roiL)));
  const fall=Math.pow(Math.sin(Math.PI*yn),2)*Math.pow(Math.sin(Math.PI*xn),.8);
  return heightAmount*H*.065*fall;
 };
 const sample=(fx,fy,di)=>{
  fx=Math.max(0,Math.min(rw-1,fx)); fy=Math.max(0,Math.min(rh-1,fy));
  const x0=Math.floor(fx), y0=Math.floor(fy), x1=Math.min(rw-1,x0+1), y1=Math.min(rh-1,y0+1);
  const tx=fx-x0, ty=fy-y0;
  const i00=(y0*rw+x0)*4, i10=(y0*rw+x1)*4, i01=(y1*rw+x0)*4, i11=(y1*rw+x1)*4;
  for(let c=0;c<4;c++){
   const a=sd[i00+c]*(1-tx)+sd[i10+c]*tx;
   const b=sd[i01+c]*(1-tx)+sd[i11+c]*tx;
   dd[di+c]=Math.round(a*(1-ty)+b*ty);
  }
 };

 for(let yy=0;yy<rh;yy++){
  const absY=roiT+yy;
  for(let xx=0;xx<rw;xx++){
   const absX=roiL+xx;
   // Invert xDest = xSource + displacement(xSource,y). A few fixed-point iterations
   // are deterministic and prevent source pixels from remaining underneath moved pixels.
   let srcX=absX;
   for(let k=0;k<5;k++) srcX=absX-displacement(srcX,absY);
   let srcY=absY;
   for(let k=0;k<5;k++) srcY=absY-verticalDisplacement(srcX,srcY);
   sample(srcX-roiL,srcY-roiT,(yy*rw+xx)*4);
  }
 }

 // Replace the ROI once. Falloff reaches zero at its lower/side boundaries, so it joins
 // the untouched template continuously without accumulating or double-drawing pixels.
 ox.putImageData(dest,roiL,roiT);
 return out;
}

async function warpPersonNeck(head,chinY,neckAdjust={width:0,length:0}){
 const width=Math.max(-1,Math.min(1,neckAdjust?.width||0));
 const length=Math.max(-1,Math.min(1,neckAdjust?.length||0));
 if(Math.abs(width)<.001&&Math.abs(length)<.001)return head;
 const W=head.naturalWidth||head.width,H=head.naturalHeight||head.height;
 const src=document.createElement('canvas');src.width=W;src.height=H;
 const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(head,0,0,W,H);
 const out=document.createElement('canvas');out.width=W;out.height=H;
 const ox=out.getContext('2d');ox.drawImage(head,0,0,W,H);

 // FACE + HAIR PROTECTION MASK.
 // `chinY` is stored in source-image pixels by composePortrait. Older code treated
 // it as a normalized 0..1 value, clamped it to .82 and consequently warped the
 // almost-empty bottom edge of the master instead of the actual neck.
 const rawChin=Number(chinY);
 const chinPx=Number.isFinite(rawChin)
  ?(rawChin<=1?rawChin*H:rawChin)
  :H*.62;
 const safeChinPx=Math.max(H*.35,Math.min(H*.82,chinPx));
 // Begin just below the chin: the face is untouched while the visible neck bridge
 // participates in the edit. The uniform is composited later and hides the far end.
 const protectedBottom=Math.min(H-2,Math.round(safeChinPx+H*.012));
 const neckBottom=Math.min(H-1,Math.round(protectedBottom+H*.255));
 const neckH=Math.max(2,neckBottom-protectedBottom);
 const cx=W*.5;
 // Narrower than the old rectangular ROI: top/bottom widths approximate the central
 // neck bridge and deliberately exclude side hair, jaw corners and shoulders.
 const topHalf=W*.105;
 const bottomHalf=W*.088;
 const feather=Math.max(2,Math.round(W*.008));
 const expandedScale=1+Math.max(0,width)*.52;
 const roiHalf=Math.ceil(Math.max(topHalf,bottomHalf)*expandedScale+feather+2);
 const left=Math.max(0,Math.floor(cx-roiHalf)),right=Math.min(W,Math.ceil(cx+roiHalf));
 const rw=right-left,rh=neckH;
 if(rw<4||rh<4)return head;
 const si=sx.getImageData(left,protectedBottom,rw,rh);
 const warped=sx.createImageData(rw,rh),sd=si.data,wd=warped.data;
 const sample=(fx,fy,idx)=>{
  if(fx<0||fx>rw-1||fy<0||fy>rh-1){wd[idx]=0;wd[idx+1]=0;wd[idx+2]=0;wd[idx+3]=0;return}
  const x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(rw-1,x0+1),y1=Math.min(rh-1,y0+1),tx=fx-x0,ty=fy-y0;
  const a=(y0*rw+x0)*4,b=(y0*rw+x1)*4,c=(y1*rw+x0)*4,d=(y1*rw+x1)*4;
  for(let k=0;k<4;k++){const u=sd[a+k]*(1-tx)+sd[b+k]*tx,v=sd[c+k]*(1-tx)+sd[d+k]*tx;wd[idx+k]=Math.round(u*(1-ty)+v*ty)}
 };
 for(let yy=0;yy<rh;yy++){
  const yn=yy/Math.max(1,rh-1);
  // Ramp in below the protected chin, then retain the requested change through the
  // collar join. Anchoring the vertical transform at the top makes length visible.
  const yInfluence=Math.pow(Math.sin(Math.PI*.5*Math.min(1,yn/.38)),1.1);
  for(let xx=0;xx<rw;xx++){
   const scaleX=1+width*.52*yInfluence;
   const srcX=(cx-left)+(xx-(cx-left))/Math.max(.62,scaleX);
   const lengthScale=1+length*.48*yInfluence;
   const srcY=yy/Math.max(.52,lengthScale);
   sample(srcX,srcY,(yy*rw+xx)*4);
  }
 }

 // Composite the warped pixels ONLY through the neck mask. Outside this mask the
 // original master remains byte-for-byte untouched. A small inner feather prevents
 // a hard seam without allowing the mask to enter the protected face/hair region.
 const wi=warped.data;
 const base=si.data;
 const merged=ox.createImageData(rw,rh),md=merged.data;
 for(let yy=0;yy<rh;yy++){
  const yn=yy/Math.max(1,rh-1),yInfluence=Math.pow(Math.sin(Math.PI*.5*Math.min(1,yn/.38)),1.1);
  const halfAtY=topHalf+(bottomHalf-topHalf)*yn;
  // Expansion needs a wider destination mask; narrowing retains the original mask
  // so pixels from the former outer edge can be cleared.
  const maskHalf=halfAtY*(1+Math.max(0,width)*.52*yInfluence);
  const yGuard=Math.min(1,yy/Math.max(1,feather));
  for(let xx=0;xx<rw;xx++){
   const absX=left+xx,dist=Math.abs(absX-cx);
   const edge=(maskHalf-dist)/Math.max(1,feather);
   const mask=Math.max(0,Math.min(1,edge))*Math.max(0,Math.min(1,yGuard));
   const i=(yy*rw+xx)*4;
   // The geometric mask, rather than the old alpha-only mask, lets the silhouette
   // actually widen or narrow. Sampled transparent pixels also clear the old edge
   // when the neck is shortened or narrowed.
   const alphaMask=mask;
   for(let k=0;k<4;k++)md[i+k]=Math.round(base[i+k]*(1-alphaMask)+wi[i+k]*alphaMask);
  }
 }
 ox.putImageData(merged,left,protectedBottom);
 return out;
}

const v192MasterMaskCache=new WeakMap();
async function getV192MasterMasks(blob,image){
 let pending=v192MasterMaskCache.get(blob);
 if(!pending){
  const W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
  pending=(async()=>{
   // One segmentation pass for all three masks; cache per full-resolution master.
   // Resample labels only, never the source portrait pixels.
   let categoryMask;
   try{
    const seg=await getPersonSegmenter();
    const result=await new Promise((ok,bad)=>{try{seg.segment(image,ok)}catch(e){bad(e)}});
    categoryMask=result?.categoryMask;
    if(!categoryMask)return {skinMask:null,hairMask:null,clothingMask:null};
    const mw=categoryMask.width||256,mh=categoryMask.height||256,cat=categoryMask.getAsUint8Array();
    const makeMask=classes=>{
     const wanted=new Set(classes),small=canvasFor(mw,mh),sc=small.getContext('2d'),pixels=sc.createImageData(mw,mh);
     for(let i=0;i<cat.length;i++){const j=i*4;pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=255;pixels.data[j+3]=wanted.has(cat[i])?255:0}
     sc.putImageData(pixels,0,0);
     const out=canvasFor(W,H),oc=out.getContext('2d');oc.imageSmoothingEnabled=false;oc.drawImage(small,0,0,W,H);return out;
    };
    return {skinMask:makeMask([2,3]),hairMask:makeMask([1]),clothingMask:makeMask([4])};
   }catch{return {skinMask:null,hairMask:null,clothingMask:null}}
   finally{categoryMask?.close?.()}

  })();
  v192MasterMaskCache.set(blob,pending);
  const evict=()=>{if(v192MasterMaskCache.get(blob)===pending)v192MasterMaskCache.delete(blob)};
  pending.then(value=>{if(!value?.skinMask||!value?.hairMask||!value?.clothingMask)evict()},evict);
 }
 return pending;
}
// V211: a very light (10%) skin-only low-frequency blend. The original
// photograph supplies 90% of every pixel, retaining real pores and identity.
// Hair, eye/lip detail, clothes and alpha are never softened.
async function gentlyEvenSkin(image,skinMask){
 if(!skinMask)return image;
 const W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
 const blur=canvasFor(W,H),bc=blur.getContext('2d');
 bc.filter=`blur(${Math.max(1,Math.min(2,W*.0015))}px)`;
 bc.drawImage(image,0,0,W,H);bc.filter='none';
 const c=canvasFor(W,H),x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(image,0,0,W,H);
 const orig=x.getImageData(0,0,W,H),d=orig.data;
 const bd=bc.getImageData(0,0,W,H).data;
 const md=skinMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<240||md[i+3]<220)continue;
  // Do not smooth sharp features or high-contrast skin edges.
  const delta=Math.max(Math.abs(d[i]-bd[i]),Math.abs(d[i+1]-bd[i+1]),Math.abs(d[i+2]-bd[i+2]));
  if(delta>18)continue;
  for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*.90+bd[i+k]*.10);
 }
 x.putImageData(orig,0,0);return c;
}

// V212: localized, low-strength tonal tint on the existing RGB pixels only.
// No AI face regeneration, landmark movement, blur or flat-color skin replacement.
async function gentlyWarmCheeksAndLips(image,skinMask,sourceProfile=null,required=false){
 if(!skinMask)return image;
 const W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
 let landmarks;
 try{landmarks=(await getLandmarker()).detect(image).faceLandmarks?.[0]}catch(e){if(required)throw e;return image}
 if(!landmarks){if(required)throw Error('skin_finish_landmarks_missing');return image}
 const c=canvasFor(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,W,H);
 const data=ctx.getImageData(0,0,W,H),d=data.data;
 const m=skinMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const a=landmarks[234],b=landmarks[454],top=landmarks[10],chin=landmarks[152];
 if(!a||!b||!top||!chin){if(required)throw Error('skin_finish_landmarks_incomplete');return image;}
 const fw=Math.abs(b.x-a.x)*W,fh=Math.abs(chin.y-top.y)*H;
 if(fw<20||fh<20){if(required)throw Error('skin_finish_face_too_small');return image;}
 const cheeks=[landmarks[117],landmarks[346]].filter(Boolean).map(v=>[v.x*W,v.y*H,fw*.16,fh*.105]);
 const lip=landmarks[13]&&landmarks[14]&&landmarks[61]&&landmarks[291]?
  [((landmarks[13].x+landmarks[14].x)/2)*W,((landmarks[13].y+landmarks[14].y)/2)*H,
   Math.abs(landmarks[291].x-landmarks[61].x)*W*.55,fh*.045]:null;
 const gaussian=(x,y,shape)=>{const dx=(x-shape[0])/Math.max(1,shape[2]),dy=(y-shape[1])/Math.max(1,shape[3]);return Math.exp(-2.6*(dx*dx+dy*dy))};
 const x0=Math.max(0,Math.floor(Math.min(...cheeks.map(v=>v[0]-v[2]*2),lip?lip[0]-lip[2]*2:W)));
 const x1=Math.min(W,Math.ceil(Math.max(...cheeks.map(v=>v[0]+v[2]*2),lip?lip[0]+lip[2]*2:0)));
 const y0=Math.max(0,Math.floor(Math.min(...cheeks.map(v=>v[1]-v[3]*2),lip?lip[1]-lip[3]*2:H)));
 const y1=Math.min(H,Math.ceil(Math.max(...cheeks.map(v=>v[1]+v[3]*2),lip?lip[1]+lip[3]*2:0)));
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const j=(y*W+x)*4;if(d[j+3]<245)continue;
  const blush=Math.min(1,cheeks.reduce((v,q)=>v+gaussian(x,y,q),0));
  const lipTint=lip?gaussian(x,y,lip):0;
  // 10% is a ceiling on a subtle color correction, NOT 10% solid pink paint.
  const r=d[j],g=d[j+1],b=d[j+2];
  // A 10% blend toward a mild healthy rosy tone; no blur, no replacement
  // texture, no change in geometry. Apply lip tint only on naturally reddish
  // lip pixels, not on the surrounding chin or face.
  const actualLip=(r>g*1.045&&r>b*1.025)?lipTint:0;
  // Cheeks require the skin segmentation. Lips are frequently labeled as
  // "other" by MediaPipe, so use the landmark-defined lip region instead.
  const cheekStrength=(m[j+3]/255)*blush;
  const naturalRosiness=Math.max(0,Math.min(1,(r-g-4)/35));
  const sourceRosiness=sourceProfile?.rosiness??naturalRosiness;
  const tintNeed=Math.max(.20,1-Math.max(naturalRosiness,sourceRosiness)*.60);
  const w=.10*Math.min(1,cheekStrength*.85+actualLip*.75)*tintNeed;
  if(w<.001)continue;
  // Add color to the existing RGB channels; never flatten or blur texture.
  d[j]=Math.min(255,Math.round(r+w*38));
  d[j+1]=Math.max(0,Math.round(g-w*12));
  d[j+2]=Math.min(255,Math.round(b+w*8));
 }
 ctx.putImageData(data,0,0);return c;
}

// V226: measure the actual uploaded photograph before the AI edit, so the
// automatic enhancement responds to each person's existing exposure/rosiness.
// No source pixels are altered; if detection fails, use conservative defaults.
async function readOriginalSkinProfile(sourceBlob){
 if(!sourceBlob)return null;
 try{
  const image=await decodedPortraitImage(sourceBlob),W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  if(!face?.[117]||!face?.[346]||!face?.[234]||!face?.[454])return null;
  const c=canvasFor(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,W,H);
  const pixels=ctx.getImageData(0,0,W,H).data;
  const fw=Math.abs(face[454].x-face[234].x)*W,radius=Math.max(2,Math.round(fw*.065));
  let light=0,red=0,count=0;
  for(const pt of [face[117],face[346]]){
   const cx=Math.round(pt.x*W),cy=Math.round(pt.y*H);
   for(let y=Math.max(0,cy-radius);y<Math.min(H,cy+radius);y+=3)
    for(let x=Math.max(0,cx-radius);x<Math.min(W,cx+radius);x+=3){
     if(((x-cx)**2+(y-cy)**2)>radius**2)continue;
     const i=(y*W+x)*4;if(pixels[i+3]<240)continue;
     light+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
     red+=Math.max(0,Math.min(1,(pixels[i]-pixels[i+1]-4)/35));count++;
    }
  }
  return count?{luma:light/count,rosiness:red/count}:null;
 }catch{return null}
}

// Automatic V227 skin enhancement on the existing transparent AI portrait, not the
// original file or AI prompt. +10% further light lift vs V225's 1.10 setting,
// bounded by original exposure and highlight protection; preserve pores.
async function optionalHealthySkin10(masterBlob,sourceBlob,{portraitMode}={}){
 let failure;
 // Each attempt starts from the unchanged AI master: never apply the lift twice.
 for(let attempt=0;attempt<2;attempt++){
  try{
   const image=await decodedPortraitImage(masterBlob),W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
   const skinMask=await semanticClassMask(image,W,H,[2,3]);
   if(!skinMask)throw Error('skin_finish_mask_missing');
   const mask=skinMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
   let skinPixels=0;for(let i=3;i<mask.length;i+=4)if(mask[i]>128)skinPixels++;
   if(!skinPixels)throw Error('skin_finish_mask_empty');
   const profile=await originalSkinProfile(sourceBlob);
   const exposureWeight=profile?Math.max(.20,Math.min(1,(225-profile.luma)/75)):1;
   // Female only: added skin-light lift ranges from 11% to 16.5%; retain shadow/highlight protection.
   const skinLightFactor=portraitMode==='female'?1+.11+.055*((exposureWeight-.20)/.80):1.15+.10*exposureWeight;
   const brighter=await applySkinBrightness(image,skinLightFactor,skinMask);
   const tinted=await gentlyWarmCheeksAndLips(brighter,skinMask,profile,true);
   // The male first portrait already has its requested fine, soft skin texture.
   // Keep the existing light/tint passes without sharpening those pores again.
   if(portraitMode==='male')return await canvasPng(tinted);
   return await refineSkinTextureBlob(await canvasPng(tinted),skinMask,true);
  }catch(e){
   failure=e;
   // Failed resource loads evict themselves; never wait for an unrelated warm load.
  }
 }
 console.warn('Automatic skin finish failed after retry',failure);
 const error=Error('ปรับผิวไม่สำเร็จหลังลองใหม่ กรุณาลองอีกครั้ง · ยังไม่แสดงภาพที่ข้ามการปรับผิว');
 error.code='skin_finish_failed';throw error;
}

async function applySkinBrightness(image,factor=null,skinMask=null){
 const W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
 if(!skinMask)try{skinMask=await semanticClassMask(image,W,H,[2,3])}catch{return image}
 if(!skinMask)return image;
 const soft=canvasFor(W,H),sc=soft.getContext('2d');
 sc.filter=`blur(${Math.max(1,Math.min(4,W*.002))}px)`;sc.drawImage(skinMask,0,0);sc.filter='none';
 const c=canvasFor(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0,W,H);
 const out=x.getImageData(0,0,W,H),d=out.data;
 const md=sc.getImageData(0,0,W,H).data;
 if(factor==null){
  let sum=0,count=0;
  for(let i=0;i<W*H;i++){
   const j=i*4;if(d[j+3]<128||md[j+3]<180)continue;
   const luma=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];
   if(luma>35&&luma<235){sum+=luma;count++}
  }
  const mean=count?sum/count:160;
  factor=mean<150?Math.min(1.12,150/Math.max(1,mean)):1;
 }
 const lift=Math.max(0,Math.min(.25,factor-1));
 for(let i=0;i<W*H;i++){
  const j=i*4;if(!d[j+3]||!md[j+3])continue;
  // Shadow-weighted neutral fill: preserve pores/local contrast and protect highlights.
  const luma=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];
  const shadowWeight=Math.max(0,Math.min(1,(235-luma)/145));
  const strength=lift*shadowWeight*(md[j+3]/255)*(d[j+3]/255);
  d[j]=Math.min(255,Math.round(d[j]*(1+strength)));
  d[j+1]=Math.min(255,Math.round(d[j+1]*(1+strength)));
  d[j+2]=Math.min(255,Math.round(d[j+2]*(1+strength)));
 }
 x.putImageData(out,0,0);return c;
}

const editorPreparedCache=new WeakMap();
const classicKhakiRibbonCenter=lock=>khakiRibbonCenter(khakiCollarPlacement(lock.templatePath),{w:lock.uW,h:lock.uH});
function legacyChestRibbonScale(templatePath){
 return /\/government-uniforms\/(?!female-)/.test(templatePath||'')?MALE_CHEST_RIBBON_SCALE:1;
}

async function renderAdjustedFinal(headMasterBlob,lock,adjust,collarWarp=0,neckAdjust={width:0,length:0},backgroundPath='/assets/background.jpg',ribbonPath=null,ribbonAdjust={x:0,y:0,scale:1},collarPinPair=null,collarPinAdjust={left:{x:0,y:0},right:{x:0,y:0}},preview=false,liveCanvas=null,collarHeight=0,chestPinPath=null,chestPinAdjust={x:0,y:0,scale:1},studioLayers=null){
 if(headMasterBlob.idpromPortraitComposition===ENGLISH_HEAD_PORTRAIT_VERSION){
  const source=await blobDataURL(headMasterBlob),factor=adjust.scale||1,w=lock.headW*lock.scale*factor,h=lock.headH*lock.scale*factor,frame={x:lock.hX+lock.headW*lock.scale*(1-factor)/2+(adjust.x||0)*900,y:lock.hY+lock.headH*lock.scale*(1-factor)/2+(adjust.y||0)*1200,w,h};
  if(studioLayers){studioLayers.push({name:'หัว · คอ · ผม',...protectedPreviewMetadata(headMasterBlob),...naturalStudioSkinMetadata(headMasterBlob),...studioSkinWorkflowMetadata(headMasterBlob),portraitComposition:ENGLISH_HEAD_PORTRAIT_VERSION,portraitFramingVersion:ENGLISH_HEAD_PLACEMENT_VERSION,englishStudioFinishVersion:ENGLISH_HEAD_FINISH_VERSION,sourcePixelSize:{width:lock.headW,height:lock.headH},nativeCrownY:lock.nativeCrownY||0,englishNeckClipMask:lock.englishNeckClipMask,generatedOutfitTemplate:lock.templatePath,source,sourceFrame:frame});return studioLayers}
  const [image,uniform,bg]=await Promise.all([decodedPortraitImage(headMasterBlob),loadImage(lock.templatePath),backgroundPath?loadImage(backgroundPath):null]),out=canvasFor(900,1200),ctx=out.getContext('2d');if(bg)ctx.drawImage(bg,0,0,900,1200);const native=canvasFor(image.naturalWidth||image.width,image.naturalHeight||image.height),nx=native.getContext('2d');nx.drawImage(image,0,0);if(lock.englishNeckClipMask){const mask=await decodedStudioImage(lock.englishNeckClipMask);nx.globalCompositeOperation='destination-in';nx.drawImage(mask,0,0,native.width,native.height)}ctx.drawImage(native,frame.x,frame.y,frame.w,frame.h);native.width=native.height=1;ctx.drawImage(uniform,lock.uX,lock.uY,lock.uW,lock.uH);if(liveCanvas){const c=liveCanvas.getContext('2d');c.clearRect(0,0,liveCanvas.width,liveCanvas.height);c.drawImage(out,0,0,liveCanvas.width,liveCanvas.height)}return canvasPng(out);
 }

 if(headMasterBlob.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
  const image=await decodedPortraitImage(headMasterBlob),w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  if(!studioLayers){
   const {width,height}=['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(headMasterBlob.idpromEnglishFramingVersion)?portraitCanvasSize(w,h):{width:lock.W,height:lock.H};
   const output=canvasFor(width,height),ctx=output.getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.setTransform(width/lock.W,0,0,height/lock.H,0,0);
   if(backgroundPath){const bg=await loadImage(backgroundPath);ctx.drawImage(bg,0,0,lock.W,lock.H)}
   const factor=adjust.scale||1,drawW=w*lock.scale*factor,drawH=h*lock.scale*factor;
   ctx.translate(lock.hX+w*lock.scale/2+(adjust.x||0)*lock.W,lock.hY+h*lock.scale/2+(adjust.y||0)*lock.H);
   ctx.rotate((adjust.rotation||0)*Math.PI/180);ctx.drawImage(image,-drawW/2,-drawH/2,drawW,drawH);
   if(liveCanvas){const x=liveCanvas.getContext('2d');x.clearRect(0,0,liveCanvas.width,liveCanvas.height);x.drawImage(output,0,0,liveCanvas.width,liveCanvas.height)}
   return canvasPng(output);
  }
  studioLayers.push({name:'หัว · คอ · ผม',...protectedPreviewMetadata(headMasterBlob),...naturalStudioSkinMetadata(headMasterBlob),...studioSkinWorkflowMetadata(headMasterBlob),portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:headMasterBlob.idpromEnglishFramingVersion,...(headMasterBlob.idpromThaiFemaleHeadSizeVersion?{thaiFemaleHeadSizeVersion:headMasterBlob.idpromThaiFemaleHeadSizeVersion}:{}),...(headMasterBlob.idpromThaiPortraitPolishVersion?{thaiPortraitPolishVersion:headMasterBlob.idpromThaiPortraitPolishVersion}:{}),...(headMasterBlob.idpromThaiRealFaceVersion?{thaiRealFaceVersion:headMasterBlob.idpromThaiRealFaceVersion}:{}),...(headMasterBlob.idpromEnglishStudioFinishVersion?{englishStudioFinishVersion:headMasterBlob.idpromEnglishStudioFinishVersion}:{}),...(headMasterBlob.idpromEnglishHeadBalanceVersion?{englishHeadBalanceVersion:headMasterBlob.idpromEnglishHeadBalanceVersion,englishHeadBalance:headMasterBlob.idpromEnglishHeadBalance}:{}),generatedOutfitTemplate:lock.templatePath,source:await blobDataURL(headMasterBlob),sourceFrame:{x:lock.hX,y:lock.hY,w:w*lock.scale,h:h*lock.scale}});
  return studioLayers;
 }
 // V80 MASTER-RESOLUTION COMPOSITE:
 // Always render the FINAL from the untouched full-resolution transparent head master (02).
 // Never use the already-resampled 03 placed-head canvas as a source for final/export.
 // A hairstyle-only Studio update needs the native head, not outfit/background
 // downloads or uniform preparation. Do not let those block an already-ready PNG.
 if(studioLayers?.headOnly&&!(adjust.rotation||0)&&!(neckAdjust.width||0)&&!(neckAdjust.length||0)){
  const head=await decodedPortraitImage(headMasterBlob);
  const master=canvasFor(head.naturalWidth||head.width,head.naturalHeight||head.height);
  master.getContext('2d').drawImage(head,0,0);
  const baseW=lock.headW*lock.scale,baseH=lock.headH*lock.scale,s=adjust.scale||1;
  const drawW=baseW*s,drawH=baseH*s;
  const cx=lock.hX+baseW/2+(adjust.x||0)*lock.W,cy=lock.hY+baseH/2+(adjust.y||0)*lock.H;
  studioLayers.push({name:'หัว · คอ · ผม',...protectedPreviewMetadata(headMasterBlob),...naturalStudioSkinMetadata(headMasterBlob),...studioSkinWorkflowMetadata(headMasterBlob),source:hasCurrentStudioSkin(headMasterBlob,'natural')&&sharedStudioSkinSource(headMasterBlob)||master.toDataURL('image/png'),sourceFrame:{x:(cx-drawW/2)/lock.W*900,y:(cy-drawH/2)/lock.H*1200,w:drawW/lock.W*900,h:drawH/lock.H*1200}});
  return studioLayers;
 }
 const [bg,uniform]=await Promise.all([loadImage(backgroundPath),loadImage(lock.templatePath||'/assets/uniform.png')]);
 let cache=editorPreparedCache.get(headMasterBlob);
 if(!cache){cache={};editorPreparedCache.set(headMasterBlob,cache)}
 const collarKey=`${lock.templatePath}|${collarWarp}|${collarHeight}`;
 if(cache.collarKey!==collarKey){cache.collarKey=collarKey;cache.uniformPromise=warpUniformCollar(uniform,collarWarp,collarHeight)}
 const warpedUniform=await cache.uniformPromise;
 const previewGeneration=preview&&liveCanvas?liveCanvas.__editorGeneration:null;
 const head=cache.head||(cache.head=await (async()=>{
  const url=URL.createObjectURL(headMasterBlob);
  try{return await loadImage(url)}finally{URL.revokeObjectURL(url)}
 })());
 {
  const neckKey=`${lock.chinY}|${neckAdjust.width||0}|${neckAdjust.length||0}`;
  if(cache.neckKey!==neckKey){cache.neckKey=neckKey;cache.neckPromise=warpPersonNeck(head,lock.chinY,neckAdjust);cache.cleanHead=null}
  const neckHead=await cache.neckPromise;
  // V201: lift only genuinely dark skin, capped at +12%. Correct exposure stays
  // unchanged; hair, uniform and background are never adjusted.
  // V210: gentle 20% fill-flash ceiling on existing skin pixels; no AI face redraw.
  // V217: V116 skin fidelity. No post-AI skin brightening, smoothing or makeup.
  // Preserve the exact skin pixels of the master layer; V216 hairstyle/compositor stays intact.
  // The production master already contains the matted head, hair and neck.
  // Preserve its complete native silhouette: a second anatomical envelope or
  // low-resolution semantic mask cuts side hair into square steps below the jaw.
  const cleanHead=neckHead;
  const bareSource=studioLayers&&sharedStudioSkinSource(headMasterBlob);
  const bareHead=bareSource?await loadImage(bareSource):null;
  const cleanBareHead=bareHead?await warpPersonNeck(bareHead,lock.chinY,neckAdjust):null;
  const aiMakeupHead=studioLayers&&headMasterBlob.idpromAiMakeupSource?await loadImage(headMasterBlob.idpromAiMakeupSource):null;
  const cleanAiMakeupHead=aiMakeupHead?await warpPersonNeck(aiMakeupHead,lock.chinY,neckAdjust):null;
  let capturedStudioBaseSource,capturedAiMakeupSource;
  // V231: compose offscreen. Resizing the visible canvas clears it on every slider tick.
 const c=preview&&liveCanvas?(cache.previewCanvas||(cache.previewCanvas=document.createElement('canvas'))):document.createElement('canvas');const ratio=preview?Math.min(1,Math.max(320,Math.round(liveCanvas?.clientWidth||320)*Math.min(1.5,window.devicePixelRatio||1))/lock.W):1;const targetW=Math.round(lock.W*ratio),targetH=Math.round(lock.H*ratio);if(c.width!==targetW||c.height!==targetH){c.width=targetW;c.height=targetH}
  // V299: a reused preview canvas retains its 2D transform between frames.
  // Reset and clear it before drawing; otherwise each drag compounds scale()
  // and paints progressively nested copies of the uniform/background.
  const x=c.getContext('2d');
  x.setTransform(1,0,0,1,0,0);
  x.clearRect(0,0,c.width,c.height);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality=preview?'medium':'high';
  x.setTransform(ratio,0,0,ratio,0,0);
  const captureStudioLayer=name=>{if(!studioLayers)return;if(studioLayers.headOnly&&name!=='หัว · คอ · ผม'){x.clearRect(0,0,lock.W,lock.H);return}const layer=canvasFor(c.width,c.height);layer.getContext('2d').drawImage(c,0,0);studioLayers.push({name,...(name==='หัว · คอ · ผม'?{...naturalStudioSkinMetadata(headMasterBlob),...studioSkinWorkflowMetadata(headMasterBlob),...(bareSource?{studioSkinBaseSource:capturedStudioBaseSource}:{}),...(capturedAiMakeupSource?{aiMakeupSource:capturedAiMakeupSource}:{})}:{}),source:layer.toDataURL('image/png')});x.clearRect(0,0,lock.W,lock.H)};
  x.drawImage(bg,0,0,lock.W,lock.H);
  captureStudioLayer('พื้นหลัง');
  const s=adjust.scale||1, dx=(adjust.x||0)*lock.W, dy=(adjust.y||0)*lock.H, rotation=(adjust.rotation||0)*Math.PI/180;
  // Combine normalization + user adjustment and sample 02 -> final canvas exactly once.
  // V81-quality direct sampling: draw the untouched transparent master directly to
  // its final destination rectangle. This avoids scaling the whole canvas CTM and
  // keeps face/skin/hair pixels on the same one-resample path used by V81.
  const baseW=lock.headW*lock.scale, baseH=lock.headH*lock.scale;
  const drawW=baseW*s, drawH=baseH*s;
  const centerX=lock.hX+baseW/2+dx, centerY=lock.hY+baseH/2+dy;
  // V199 AI NECK: draw only the coherent AI-generated anatomy layer. The old
  // Canvas extension is intentionally not rendered, preventing duplicated,
  // stretched or mottled synthetic neck skin.
  // Studio stores native cleaned master pixels plus placement metadata. No
  // intermediate placed/resized portrait is used as its source layer.
  if(studioLayers?.headOnly&&rotation===0){
   const master=canvasFor(cleanHead.width||cleanHead.naturalWidth,cleanHead.height||cleanHead.naturalHeight);
   master.getContext('2d').drawImage(cleanHead,0,0);
   let baseSource=bareSource;
   if(cleanBareHead){const base=canvasFor(master.width,master.height);base.getContext('2d').drawImage(cleanBareHead,0,0);baseSource=base.toDataURL('image/png');base.width=1;base.height=1}
   let aiMakeupSource=headMasterBlob.idpromAiMakeupSource;if(cleanAiMakeupHead){const pair=canvasFor(master.width,master.height);pair.getContext('2d').drawImage(cleanAiMakeupHead,0,0);aiMakeupSource=pair.toDataURL('image/png');pair.width=1;pair.height=1}
   studioLayers.push({name:'หัว · คอ · ผม',...protectedPreviewMetadata(headMasterBlob),...naturalStudioSkinMetadata(headMasterBlob),...studioSkinWorkflowMetadata(headMasterBlob),...(aiMakeupSource?{aiMakeupSource}:{}),...(baseSource?{studioSkinBaseSource:baseSource}:{}),source:master.toDataURL('image/png'),sourceFrame:{x:(centerX-drawW/2)/lock.W*900,y:(centerY-drawH/2)/lock.H*1200,w:drawW/lock.W*900,h:drawH/lock.H*1200}});
   return studioLayers;
  }
  if(studioLayers&&cleanBareHead){
   const base=canvasFor(c.width,c.height),bx=base.getContext('2d');bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality=preview?'medium':'high';bx.setTransform(ratio,0,0,ratio,0,0);bx.translate(centerX,centerY);bx.rotate(rotation);bx.drawImage(cleanBareHead,-drawW/2,-drawH/2,drawW,drawH);capturedStudioBaseSource=base.toDataURL('image/png');base.width=1;base.height=1;
  }
  if(studioLayers&&cleanAiMakeupHead){const pair=canvasFor(c.width,c.height),px=pair.getContext('2d');px.setTransform(ratio,0,0,ratio,0,0);px.translate(centerX,centerY);px.rotate(rotation);px.drawImage(cleanAiMakeupHead,-drawW/2,-drawH/2,drawW,drawH);capturedAiMakeupSource=pair.toDataURL('image/png');pair.width=1;pair.height=1}
  x.save();
  x.translate(centerX,centerY);
  x.rotate(rotation);
  x.drawImage(cleanHead,-drawW/2,-drawH/2,drawW,drawH);
  x.restore();
  captureStudioLayer('หัว · คอ · ผม');
  if(studioLayers?.headOnly)return studioLayers;
  x.drawImage(warpedUniform,lock.uX,lock.uY,lock.uW,lock.uH);
  captureStudioLayer('ชุด');
  collarPinPair=collarPinPairForUniform(lock.templatePath,collarPinPair);
  // V180: collar insignia are a matched left/right pair anchored to each
  // government-uniform template. Female pins sit on the upper lapels; male
  // pins sit on the inner standing collar. They never move with the head.
  if(collarPinPair){
   const [leftPin,rightPin]=await Promise.all([loadImage(collarPinPair.left),loadImage(collarPinPair.right)]);
   const isFemale=/\/government-uniforms\/female-/.test(lock.templatePath||'');
   const khaki=isKhakiUniform(lock.templatePath);
   const pinBoxW=lock.uW*(isFemale?.062438688:.0544)*(collarPinAdjust.scale||1);
   const drawPin=(pin,cx,cy)=>{
    const pinBoxH=pinBoxW*(pin.naturalHeight/pin.naturalWidth);
    x.drawImage(pin,cx-pinBoxW/2,cy-pinBoxH/2,pinBoxW,pinBoxH);
   };
   const leftOffset=collarPinAdjust.left||{x:0,y:0},rightOffset=collarPinAdjust.right||{x:0,y:0};
   if(khaki){
    const {left,right,y,width}=khakiCollarPlacement(lock.templatePath);
    const bounds=await Promise.all([alphaBounds(leftPin,8),alphaBounds(rightPin,8)]);
    const w=lock.uW*width*(collarPinAdjust.scale||1);
    [leftPin,rightPin].forEach((pin,i)=>{
     const a=bounds[i],offset=i?rightOffset:leftOffset;
     const cx=lock.uX+lock.uW*((i?right:left)+(offset.x||0)),cy=lock.uY+lock.uH*(y+(offset.y||0));
     const h=w*a.h/a.w;
     x.drawImage(pin,a.l,a.t,a.w,a.h,cx-w/2,cy-h/2,w,h);
    });
   }else if(isFemale){
    // Female reference: 15% smaller, nearer the tie; retain lapel height.
    const y=lock.uY+lock.uH*.28-4*lock.H/1200;
    drawPin(leftPin,lock.uX+lock.uW*(.34+(leftOffset.x||0))-2*lock.W/900,y+lock.uH*(leftOffset.y||0));
    drawPin(rightPin,lock.uX+lock.uW*(.66+(rightOffset.x||0))+2*lock.W/900,y+lock.uH*(rightOffset.y||0));
   }else{
    const y=lock.uY+lock.uH*.245-4*lock.H/1200;
    drawPin(leftPin,lock.uX+lock.uW*(.455+(leftOffset.x||0))+14*lock.W/900,y+lock.uH*(leftOffset.y||0));
    drawPin(rightPin,lock.uX+lock.uW*(.545+(rightOffset.x||0))-14*lock.W/900,y+lock.uH*(rightOffset.y||0));
   }
  }
  if(collarPinPair)captureStudioLayer('เข็มปกคอ');
  // V264: independent single chest insignia on the wearer's left breast (image right).
  if(chestPinPath){
   const chestPin=await loadImage(chestPinPath);
   const khaki=isKhakiUniform(lock.templatePath),female=/female-/.test(lock.templatePath||'');
   const anchor=khaki?khakiChestCenter(khakiCollarPlacement(lock.templatePath),{w:lock.uW,h:lock.uH}):{x:.28,y:.405};
   const w=lock.uW*.073*(khaki?KHAKI_CHEST_SIZE_SCALE:female?1:.85)*legacyChestRibbonScale(lock.templatePath)*(chestPinAdjust.scale||1);
   const h=w*(chestPin.naturalHeight/chestPin.naturalWidth);
   const cx=lock.uX+lock.uW*(anchor.x+(chestPinAdjust.x||0))+(female?0:49*lock.W/900);
   const cy=lock.uY+lock.uH*(anchor.y+(chestPinAdjust.y||0));
   const bounds=khaki?await alphaBounds(chestPin,8):null;
   const centerX=bounds?(bounds.l+bounds.w/2)/chestPin.naturalWidth:.5;
   const centerY=bounds?(bounds.t+bounds.h/2)/chestPin.naturalHeight:.5;
   x.drawImage(chestPin,cx-w*centerX,cy-h*centerY,w,h);
  }
  if(chestPinPath)captureStudioLayer('เข็มติดอก');
  // V126: ribbon is an independent original PNG layer, anchored to the uniform,
  // never baked into the AI head or moved with head adjustments.
  if(ribbonPath && (lock.templatePath==='/assets/uniform.png'||/\/government-uniforms\//.test(lock.templatePath||''))){
   const ribbon=await loadImage(ribbonPath);
   const ribbonWidth=lock.uW*.205*legacyChestRibbonScale(lock.templatePath)*(ribbonAdjust.scale||1);
   const ribbonHeight=ribbonWidth*(ribbon.naturalHeight/ribbon.naturalWidth);
   if(isKhakiUniform(lock.templatePath)){
    const anchor=classicKhakiRibbonCenter(lock),a=await alphaBounds(ribbon,8);
    const centerX=lock.uX+lock.uW*(anchor.x+(ribbonAdjust.x||0));
    const centerY=lock.uY+lock.uH*(anchor.centerY+(ribbonAdjust.y||0));
    x.drawImage(ribbon,centerX-ribbonWidth*(a.l+a.w/2)/ribbon.naturalWidth,
     centerY-ribbonHeight*(a.t+a.h/2)/ribbon.naturalHeight,ribbonWidth,ribbonHeight);
   }else{
    const centerX=lock.uX+lock.uW*(.73+(ribbonAdjust.x||0))-(/female-/.test(lock.templatePath||'')?0:3*lock.W/900);
    const topY=lock.uY+lock.uH*(.495+(ribbonAdjust.y||0));
    x.drawImage(ribbon,centerX-ribbonWidth/2,topY,ribbonWidth,ribbonHeight);
   }
  }
  if(studioLayers){if(ribbonPath)captureStudioLayer('แพรแถบ');return studioLayers;}
  if(preview&&liveCanvas){
   // Draw the completed frame in one operation; never encode during dragging.
   if(liveCanvas.__editorGeneration!==previewGeneration)return null;
   if(liveCanvas.width!==c.width||liveCanvas.height!==c.height){liveCanvas.width=c.width;liveCanvas.height=c.height}
   liveCanvas.getContext('2d').drawImage(c,0,0);
   return null;
  }
  return await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('ปรับส่วนหัวไม่สำเร็จ')),'image/png'));
 }
}

async function makeAiUploadBlob(composedBlob){
 // V31 transport-only fix: Railway was aborting the large lossless PNG multipart upload.
 // Keep the V28 composition itself untouched; only create a high-quality JPEG copy for the AI request.
 const url=URL.createObjectURL(composedBlob);
 try{
  const img=await loadImage(url);
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  c.getContext('2d').drawImage(img,0,0);
  return await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('เตรียมไฟล์ส่ง AI ไม่สำเร็จ')),'image/jpeg',0.95));
 }finally{URL.revokeObjectURL(url)}
}

async function makeForegroundFocusedRetryBlob(blob){
 // V85 fallback only: if remove.bg says unknown_foreground, retry with a face-centred crop.
 // The successful crop is restored to the ORIGINAL canvas size afterwards, so the normal pipeline is unchanged.
 const url=URL.createObjectURL(blob);
 try{
  const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;
  const lm=(await getLandmarker()).detect(im).faceLandmarks?.[0];
  if(!lm)return null;
  let minX=1,minY=1,maxX=0,maxY=0;
  for(const q of lm){minX=Math.min(minX,q.x);minY=Math.min(minY,q.y);maxX=Math.max(maxX,q.x);maxY=Math.max(maxY,q.y)}
  const fw=(maxX-minX)*W,fh=(maxY-minY)*H,cx=(minX+maxX)*W/2,cy=(minY+maxY)*H/2;
  // Include complete hair, ears and enough upper torso for remove.bg to recognise a person.
  const cw=Math.min(W,Math.max(fw*3.0,Math.min(W,H)*.48));
  const ch=Math.min(H,Math.max(fh*4.0,Math.min(W,H)*.64));
  let sx=Math.round(cx-cw/2),sy=Math.round(cy-fh*1.35);
  sx=Math.max(0,Math.min(W-Math.round(cw),sx));sy=Math.max(0,Math.min(H-Math.round(ch),sy));
  const sw=Math.min(W-sx,Math.round(cw)),sh=Math.min(H-sy,Math.round(ch));
  const c=document.createElement('canvas');c.width=sw;c.height=sh;
  const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
  const retryBlob=await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('เตรียมภาพสำรองไม่สำเร็จ')),'image/png'));
  return{blob:retryBlob,W,H,sx,sy,sw,sh};
 }finally{URL.revokeObjectURL(url)}
}
async function removeBackgroundRobust(blob,filename='person.png'){
 const call=async input=>{const fd=new FormData();fd.append('image',input,filename);return fetch('/api/remove-background',{method:'POST',body:fd})};
 let r=await call(blob);
 if(r.ok)return r.blob();
 const firstText=await r.text();
 if(!/unknown_foreground|Could not identify foreground/i.test(firstText))throw Error(firstText);
 const focus=await makeForegroundFocusedRetryBlob(blob);
 if(!focus)throw Error(firstText);
 r=await call(focus.blob);
 if(!r.ok)throw Error(await r.text());
 const cut=await r.blob(),u=URL.createObjectURL(cut);
 try{
  const im=await loadImage(u),c=document.createElement('canvas');c.width=focus.W;c.height=focus.H;
  const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(im,focus.sx,focus.sy,focus.sw,focus.sh);
  return await new Promise((ok,bad)=>c.toBlob(v=>v?ok(v):bad(Error('ประกอบภาพสำรองไม่สำเร็จ')),'image/png'));
 }finally{URL.revokeObjectURL(u)}
}
// Native-resolution edge recovery from the SAME AI image, not a new AI edit.
// Work only on semi-transparent head edges; opaque face/skin and neck stay intact.
function refineNativeHeadEdges(cutout,source,W,H,endY,skinAlpha=null){
 const stop=Math.max(0,Math.min(H,Math.floor(endY)));
 const alpha=new Uint8Array(W*stop);
 for(let i=0;i<alpha.length;i++)alpha[i]=cutout[i*4+3];
 const radius=Math.max(8,Math.min(20,Math.ceil(W/512*4)));
 const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
 const radii=[1,2,4,8,12,16,20].filter(r=>r<=radius);
 if(radii[radii.length-1]!==radius)radii.push(radius);
 for(let y=0;y<stop;y++)for(let x=0;x<W;x++){
  const i=y*W+x,j=i*4,a=alpha[i];
  if(a<=8||a>=248)continue;
  let fr=0,fg=0,fb=0,fw=0,br=0,bg=0,bb=0,bw=0,fgCount=0,bgCount=0;
  for(const [dx,dy] of dirs){
   let foundF=false,foundB=false;
   for(const r of radii){
    const xx=x+dx*r,yy=y+dy*r;
    if(xx<0||xx>=W||yy<0||yy>=stop)break;
    const n=yy*W+xx,k=n*4,weight=1/r;
    if(!foundF&&alpha[n]>=248){fr+=source[k]*weight;fg+=source[k+1]*weight;fb+=source[k+2]*weight;fw+=weight;foundF=true;fgCount++;}
    if(!foundB&&alpha[n]<=8){br+=source[k]*weight;bg+=source[k+1]*weight;bb+=source[k+2]*weight;bw+=weight;foundB=true;bgCount++;}
    if(foundF&&foundB)break;
   }
  }
  // Do not guess a foreground colour for detached wisps or ambiguous edges.
  if(fgCount<2||bgCount<2||!fw||!bw)continue;
  fr/=fw;fg/=fw;fb/=fw;br/=bw;bg/=bw;bb/=bw;
  const dr=fr-br,dg=fg-bg,db=fb-bb,norm=dr*dr+dg*dg+db*db;
  if(norm<1600)continue;
  const cr=source[j],cg=source[j+1],cb=source[j+2];
  const fit=Math.max(0,Math.min(1,((cr-br)*dr+(cg-bg)*dg+(cb-bb)*db)/norm));
  const er=cr-(br+fit*dr),eg=cg-(bg+fit*dg),eb=cb-(bb+fit*db);
  const residual=Math.sqrt((er*er+eg*eg+eb*eb)/3);
  if(residual>=12)continue;
  const confidence=(1-residual/12)**2;
  let revised=(a/255)*(1-confidence)+fit*confidence;
  // Tighten only confidently classified skin boundaries. Hair keeps its
  // native partial alpha, so fine strands do not become a hard silhouette.
  // This changes boundary transparency only, never opaque face/neck texture.
  const skinConfidence=skinAlpha?skinAlpha[j+3]/255:0;
  if(skinConfidence>.65){
   const tight=Math.max(0,Math.min(1,.5+(revised-.5)*2));
   revised+=(tight-revised)*confidence*Math.min(1,(skinConfidence-.65)/.25);
  }
  cutout[j+3]=Math.max(0,Math.min(255,Math.round(revised*255)));
  // Remove estimated background colour ONLY from mixed boundary pixels.
  // Bound corrections and leave all fully opaque facial texture untouched.
  if(fit>=.15&&fit<.97&&confidence>.25){
   const weight=confidence*Math.min(1,(248-a)/40);
   for(let c=0;c<3;c++){
    const back=c===0?br:c===1?bg:bb;
    const native=source[j+c];
    const unmixed=Math.max(0,Math.min(255,(native-(1-fit)*back)/fit));
    const delta=Math.max(-24,Math.min(24,unmixed-cutout[j+c]));
    cutout[j+c]=Math.max(0,Math.min(255,Math.round(cutout[j+c]+delta*weight)));
   }
  }
 }
}

async function refineAiCutoutEdges(cutoutBlob,sourceBlob){
 const sourceURL=URL.createObjectURL(sourceBlob),cutoutURL=URL.createObjectURL(cutoutBlob);
 try{
  const [original,cutout]=await Promise.all([loadImage(sourceURL),loadImage(cutoutURL)]);
  const W=original.naturalWidth,H=original.naturalHeight;
  if(cutout.naturalWidth!==W||cutout.naturalHeight!==H)return cutoutBlob;
  const face=(await getLandmarker()).detect(original).faceLandmarks?.[0];
  if(!face?.[152])return cutoutBlob;
  const originalCanvas=canvasFor(W,H),ox=originalCanvas.getContext('2d',{willReadFrequently:true});ox.drawImage(original,0,0);
  const canvas=canvasFor(W,H),cx=canvas.getContext('2d',{willReadFrequently:true});cx.drawImage(cutout,0,0);
  const pixels=cx.getImageData(0,0,W,H);
  // Classify skin only to select edge treatment; do not use the coarse
  // segmentation to replace the native high-resolution cutout silhouette.
  const skin=await semanticClassMask(original,W,H,[2,3]).catch(()=>null);
  const skinAlpha=skin?.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data||null;
  refineNativeHeadEdges(pixels.data,ox.getImageData(0,0,W,H).data,W,H,H,skinAlpha);
  cx.putImageData(pixels,0,0);
  return await canvasPng(canvas);
 }catch{return cutoutBlob}finally{URL.revokeObjectURL(sourceURL);URL.revokeObjectURL(cutoutURL)}
}

// Blend only the internal upper hairline after the existing skin finish.
// Face features are protected by a hard ROI ending safely above both brows.
async function finishHairlineSeam(masterBlob){
 try{
  const image=await decodedPortraitImage(masterBlob),W=image.naturalWidth,H=image.naturalHeight;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  if(!face?.[10]||!face?.[70]||!face?.[300])return masterBlob;
  const faceWidth=Math.abs(face[454].x-face[234].x)*W;
  const region={left:Math.min(face[234].x,face[454].x)*W,right:Math.max(face[234].x,face[454].x)*W,top:Math.max(0,(face[10].y*H)-faceWidth*.13),bottom:Math.min(face[70].y,face[63].y,face[105].y,face[66].y,face[107].y,face[336].y,face[296].y,face[334].y,face[293].y,face[300].y)*H-faceWidth*.04,faceWidth};
  if(region.bottom<=region.top)return masterBlob;
  const seg=await getPersonSegmenter();
  const result=await new Promise((ok,bad)=>{try{seg.segment(image,r=>ok(r))}catch(e){bad(e)}});
  const mask=result?.categoryMask;if(!mask)return masterBlob;
  let hair,skin;
  try{
   const mw=mask.width,mh=mask.height,cat=mask.getAsUint8Array();
   if(!mw||!mh)return masterBlob;
   hair=new Uint8Array(W*H);skin=new Uint8Array(W*H);
   for(let y=Math.max(0,Math.floor(region.top));y<Math.min(H,Math.ceil(region.bottom));y++)for(let x=Math.max(0,Math.floor(region.left));x<Math.min(W,Math.ceil(region.right));x++){
    const id=cat[Math.min(mh-1,Math.floor(y*mh/H))*mw+Math.min(mw-1,Math.floor(x*mw/W))],i=y*W+x;
    if(id===1)hair[i]=1;else if(id===3)skin[i]=1;
   }
  }finally{mask.close?.()}
  const canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,W,H),finished=blendHairlineSeam(pixels.data,hair,skin,W,H,region);
  if(!finished)return masterBlob;
  pixels.data.set(finished);ctx.putImageData(pixels,0,0);return await canvasPng(canvas);
 }catch{return masterBlob}
}

// Inspect the actual returned image, not its filename or an HTTP header.
// This also works when the result comes from a saved async job/cache.
async function hasRealPortraitTransparency(blob){
 try{
  const image=await decodedPortraitImage(blob),canvas=canvasFor(96,96),ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,96,96);
  const pixels=ctx.getImageData(0,0,96,96).data;
  let clear=0,visible=0;
  for(let i=3;i<pixels.length;i+=4){if(pixels[i]<250)clear++;if(pixels[i]>32)visible++;}
  return clear>=4&&visible>=4;
 }catch{return false}
}

async function removeBackgroundBlob(blob){
 // Native AI alpha is the master: no second segmentation or edge tightening.
 if(await hasRealPortraitTransparency(blob))return blob;
 const cutout=await removeBackgroundRobust(blob,'ai-person.png');
 return refineAiCutoutEdges(cutout,blob);
}

// First-portrait checks are isolated from all later PNG/YouCam hair edits.
function portraitConfidencePlane(mask,W,H,endY=H){
 if(!mask)return null;
 const rgba=mask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const out=new Float32Array(W*H),stop=Math.min(out.length,Math.max(0,Math.floor(endY))*W);
 for(let i=0;i<stop;i++)out[i]=rgba[i*4+3]/255;
 return out;
}
async function firstPortraitEvidence(blob,image){
 const W=image.naturalWidth||image.width,H=image.naturalHeight||image.height;
 const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
 const masks=await getV192MasterMasks(blob,image);
 return {face,skin:portraitConfidencePlane(masks.skinMask,W,H),hair:portraitConfidencePlane(masks.hairMask,W,H)};
}
async function removeFirstPortraitBackground(blob){
 const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
 const canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
 const frame=ctx.getImageData(0,0,W,H),inspection=inspectPortraitAlpha({pixels:frame.data,width:W,height:H});
 // Bypass the old "any alpha" shortcut when the AI merely returns padding.
 if(inspection.needsMatting){const cutout=await removeBackgroundRobust(blob,'ai-person.png');return refineAiCutoutEdges(cutout,blob)}
 // Keep native alpha untouched until the existing finishing/model passes are
 // complete: even one repaired pixel can change a later segmentation result.
 return blob;
}
async function protectNativePortraitHair(image,masks){
 if(masks.hairEdgesProtected)return masks.hairMask;
 const W=image.naturalWidth,H=image.naturalHeight,k=Math.min(1,512/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 const sample=src=>{const c=canvasFor(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);return x.getImageData(0,0,w,h).data};
 const grown=expandPortraitHairProtection(sample(image),sample(masks.hairMask),sample(masks.skinMask),w,h);
 const small=canvasFor(w,h),x=small.getContext('2d'),frame=x.createImageData(w,h);for(let i=0;i<grown.length;i++)frame.data[i*4+3]=grown[i];x.putImageData(frame,0,0);
 // Reuse generated-result masks instead of allocating two more native-size
 // surfaces on phones. Uploaded-photo masks are never changed here.
 const hair=masks.hairMask,hx=hair.getContext('2d');hx.imageSmoothingEnabled=false;hx.drawImage(small,0,0,W,H);masks.hairEdgesProtected=true;
 return hair;
}
// Remove source clothing before the completion check for every AI portrait.
// Use native pixels and the existing segmentation classes; no AI retry or resize.
async function cleanPortraitClothing(blob){
 const im=await decodedPortraitImage(blob),W=im.naturalWidth,H=im.naturalHeight;
 const face=await portraitFaceLandmarks(blob,im);
 if(!face?.[152])throw Error('ตรวจตำแหน่งคางในผลลัพธ์ไม่ได้ กรุณาลองรูปหน้าตรง');
 const masks=await getV192MasterMasks(blob,im);
 if(!masks.clothingMask||!masks.skinMask||!masks.hairMask)throw Error('ตรวจแยกเสื้อเดิมในผลลัพธ์ไม่สำเร็จ กรุณาลองอีกครั้ง');
 const c=canvasFor(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
 const frame=ctx.getImageData(0,0,W,H),read=m=>m.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const female=blob.idpromStudioSkinVersion===ORIGINAL_PORTRAIT_AI_VERSION;
 const protectedHair=female?await protectNativePortraitHair(im,masks):masks.hairMask;
 const hair=read(protectedHair),skin=read(masks.skinMask);
 const clothing=masks.clothingMask;
 if(female){const x=clothing.getContext('2d');x.globalCompositeOperation='destination-out';x.drawImage(protectedHair,0,0);x.globalCompositeOperation='source-over';}
 const completionMasks=female?{...masks,hairMask:protectedHair,clothingMask:clothing}:masks;
 const garmentChanged=removePortraitClothingAlpha(frame.data,read(clothing),skin,hair,W,H,face[152].y*H);
 const neckChanged=female&&boundPortraitNeckAlpha(frame.data,hair,W,H,face,{skin});
 if(!garmentChanged&&!neckChanged){v192MasterMaskCache.set(blob,Promise.resolve(completionMasks));return blob;}
 ctx.putImageData(frame,0,0);const cleaned=await canvasPng(c);
 for(const key of Object.getOwnPropertyNames(blob))if(key.startsWith('idprom'))Object.defineProperty(cleaned,key,Object.getOwnPropertyDescriptor(blob,key));
 // Completion uses the same conservative hair protection as alpha cleanup.
 v192MasterMaskCache.set(cleaned,Promise.resolve(completionMasks));
 return cleaned;
}

// Only the female AI makeup result receives this bounded colour correction.
// Model/landmark evidence is already available from clothing cleanup. Any
// unavailable local evidence leaves the generated result usable and unchanged.
async function finishFemaleMakeupEyeToneBlob(blob){
 try{
  const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
  if(!W||!H||W*H>8388608)return blob;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  const masks=await getV192MasterMasks(blob,image);
  if(!masks.skinMask||!masks.hairMask)return blob;
  const read=mask=>mask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const skin=read(masks.skinMask),hair=read(masks.hairMask);
  const c=canvasFor(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
  const frame=ctx.getImageData(0,0,W,H);
  const result=finishFemaleMakeupEyeTone({pixels:frame.data,width:W,height:H,face,skin,hair});
  if(!result.changed)return blob;
  frame.data.set(result.pixels);ctx.putImageData(frame,0,0);
  const corrected=await canvasPng(c);
  for(const key of Object.getOwnPropertyNames(blob))if(key.startsWith('idprom'))Object.defineProperty(corrected,key,Object.getOwnPropertyDescriptor(blob,key));
  const cachedMasks=v192MasterMaskCache.get(blob);if(cachedMasks)v192MasterMaskCache.set(corrected,cachedMasks);
  return corrected;
 }catch{return blob}
}

// A native-resolution, skin-only finish for the selected female makeup output.
// Reuse existing landmark/segmentation evidence; no extra generation or credit.
async function finishFemaleMakeupSoftFocusBlob(blob){
 try{
  const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
  if(!W||!H||W*H>8388608)return blob;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0],masks=await getV192MasterMasks(blob,image);
  if(!masks.skinMask||!masks.hairMask)return blob;
  const read=mask=>{
   const rgba=mask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,alpha=new Uint8Array(W*H);
   for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3];
   return alpha;
  };
  const canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
  const frame=ctx.getImageData(0,0,W,H);
  const result=await runFemaleFinishWorker({kind:'makeup-soft-focus',pixels:frame.data,width:W,height:H,face,skin:read(masks.skinMask),hair:read(masks.hairMask)},null);
  if(!result.changed)return blob;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(result.pixels),W,H),0,0);
  const finished=await canvasPng(canvas);
  for(const key of Object.getOwnPropertyNames(blob))if(key.startsWith('idprom'))Object.defineProperty(finished,key,Object.getOwnPropertyDescriptor(blob,key));
  const cachedMasks=v192MasterMaskCache.get(blob);if(cachedMasks)v192MasterMaskCache.set(finished,cachedMasks);
  return finished;
 }catch{return blob}
}

// Persist measurements + a bounded first-finish guide, never a second full face.
function femaleFinishMetadata(master,head={}){
 const profile=head.femaleFinishProfile||master?.idpromFemaleFinishProfile;
 const reference=head.femaleFinishReference||master?.idpromFemaleFinishReference;
 return {...(isFemaleFinishProfile(profile)?{femaleFinishProfile:profile}:{}),...(isFemaleFinishReference(reference)?{femaleFinishReference:reference}:{})};
}
function femaleHairContractMetadata(master){const version=master?.idpromMakeupPolicyVersion;return typeof version==='string'&&(isFemaleCompositeProcessVersion(version)||version.startsWith('thai-female-exact-three-ref-'))?{hairReferenceContractVersion:version}:{}}
function femaleFinishHeadMetadata(master,head={}){const metadata=femaleFinishMetadata(master,head);return Object.keys(metadata).length?{...metadata,portraitMode:'female',femaleEyeStyle:'makeup',initialFemaleEyeStyle:'makeup'}:{}}
function femaleFinishAnchor(source,master,head={}){const metadata=femaleFinishMetadata(master,head);const legacyBaseSource=!metadata.femaleFinishProfile&&head.makeupStyles?.look&&typeof head.makeupBaseSource==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(head.makeupBaseSource)?head.makeupBaseSource:null;return {source,master,...metadata,...(legacyBaseSource?{legacyBaseSource}:{})}}
async function runFemaleFinishWorker(input,profile){
 if(typeof Worker==='undefined')return {pixels:input.pixels,changed:false,profile:isFemaleFinishProfile(profile)?profile:null,report:{status:'unavailable'}};
 const worker=new Worker(new URL('./female-finish-worker.js',import.meta.url),{type:'module'});
 try{
  return await withDeadline(()=>new Promise((resolve,reject)=>{
   worker.onmessage=event=>resolve(event.data);worker.onerror=()=>reject(Error('female_finish_worker_unavailable'));
   worker.postMessage({...input,profile:isFemaleFinishProfile(profile)?profile:null},[input.pixels.buffer,input.skin.buffer,input.hair.buffer]);
  }),{timeoutMs:15000,code:'FEMALE_FINISH_TIMEOUT',message:'female_finish_timeout'});
 }finally{worker.terminate()}
}
async function finishFemaleSkinContinuityBlob(blob,profile=null,reference=null,captureOnly=false){
 let finished=blob;
 try{
  if(isFemaleFinishProfile(profile))blob.idpromFemaleFinishProfile=profile;
  if(isFemaleFinishReference(reference))blob.idpromFemaleFinishReference=reference;
  const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
  if(!W||!H||W*H>8388608)return blob;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0],masks=await getV192MasterMasks(blob,image);
  if(!masks.skinMask||!masks.hairMask)return blob;
  const read=mask=>mask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const c=canvasFor(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
  const frame=ctx.getImageData(0,0,W,H),input={pixels:frame.data,width:W,height:H,face,skin:read(masks.skinMask),hair:read(masks.hairMask)};
  const match=await runFemaleFinishWorker(input,captureOnly?null:profile);
  if(match.report?.status==='limited'&&match.report.comparableRegions>=2)throw Object.assign(Error('โทนผิวของทรงใหม่ต่างจากงานเดิมมาก · เก็บภาพเดิมไว้ กรุณาลองอีกครั้ง'),{code:'FEMALE_FINISH_DRIFT'});
  if(match.changed){
   ctx.putImageData(new ImageData(new Uint8ClampedArray(match.pixels),W,H),0,0);finished=await canvasPng(c);
   for(const key of Object.getOwnPropertyNames(blob))if(key.startsWith('idprom'))Object.defineProperty(finished,key,Object.getOwnPropertyDescriptor(blob,key));
   const cachedMasks=v192MasterMaskCache.get(blob);if(cachedMasks)v192MasterMaskCache.set(finished,cachedMasks);
  }
  if(!isFemaleFinishProfile(profile)&&isFemaleFinishProfile(match.profile))profile=match.profile;
 }catch(error){if(error.code==='FEMALE_FINISH_DRIFT')throw error}
 if(isFemaleFinishProfile(profile))finished.idpromFemaleFinishProfile=profile;
 try{
  const guide=isFemaleFinishReference(reference)?reference:await femaleMakeupReference(finished);
  if(isFemaleFinishReference(guide))finished.idpromFemaleFinishReference=guide;
 }catch{}
 return finished;
}
async function prepareFemaleFinishAnchor(anchor){
 if(!anchor?.master)return anchor;
 // Legacy saved head.source may already include its local Studio skin recipe.
 // Measure the stored clean base so that recipe is not applied twice.
 if(!isFemaleFinishProfile(anchor.femaleFinishProfile)&&anchor.legacyBaseSource){try{const cleanBase=await withDeadline(async()=>{const response=await fetch(anchor.legacyBaseSource);if(!response.ok)throw Error('legacy_finish_base_unavailable');return response.blob()},{timeoutMs:15000,code:'FEMALE_FINISH_BASE_TIMEOUT'});if(!cleanBase.size)throw Error('legacy_finish_base_empty');anchor.master=cleanBase;delete anchor.legacyBaseSource}catch{throw Error('อ่านภาพฐานก่อนปรับผิวในงานเก่าไม่ได้ · งานเดิมยังอยู่ กรุณาลองเปิดงานอีกครั้ง')}}
 if(!isFemaleFinishProfile(anchor.femaleFinishProfile)||!isFemaleFinishReference(anchor.femaleFinishReference)){
  const captured=await finishFemaleSkinContinuityBlob(anchor.master,anchor.femaleFinishProfile,anchor.femaleFinishReference,true);
  const capturedMeta=femaleFinishMetadata(captured);
  if(!isFemaleFinishProfile(anchor.femaleFinishProfile)&&capturedMeta.femaleFinishProfile)anchor.femaleFinishProfile=capturedMeta.femaleFinishProfile;
  if(!isFemaleFinishReference(anchor.femaleFinishReference)&&capturedMeta.femaleFinishReference)anchor.femaleFinishReference=capturedMeta.femaleFinishReference;
 }
 return anchor;
}

async function finishFirstPortraitMaster(aiHeadNeck){
 // Lighting and neck anatomy are finished together in the server AI request.
 // Keep the returned native master unchanged: no regional exposure overlay.
 return aiHeadNeck;
}

// First frontal portrait only; hair PNG placement and makeup do not use this.
async function cleanLowerPortraitOutline(blob){
 try{
  const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  if(!face?.[234]||!face?.[454])return blob;
  const faceWidth=Math.abs(face[454].x-face[234].x)*W;
  // Start below the ear field at the upper-jaw anchors; do not trim ear folds.
  const startY=Math.max(0,Math.min(face[132]?.y??face[234].y,face[361]?.y??face[454].y)*H);
  const {skinMask,clothingMask}=await getV192MasterMasks(blob,image);
  if(!skinMask||!clothingMask)return blob;
  const canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,W,H),skin=skinMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,clothes=clothingMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const cleaned=lowerPortraitOutline(pixels.data,W,H,skin,clothes,{startY,faceWidth,chinY:(face[152]?.y||1)*H});
  if(!cleaned)return blob;
  pixels.data.set(cleaned);ctx.putImageData(pixels,0,0);return await canvasPng(canvas);
 }catch{return blob}
}

async function levelPortraitCutout(blob){
 try{
  const image=await decodedPortraitImage(blob),W=image.naturalWidth,H=image.naturalHeight;
  const face=await portraitFaceLandmarks(blob,image);
  const transform=portraitLevelTransform(face,W,H);if(!transform)return blob;
  // Expand the transparent canvas to avoid cutting off hair or neck corners.
  const canvas=canvasFor(transform.width,transform.height),ctx=canvas.getContext('2d');
  ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(transform.angle);
  ctx.drawImage(image,-W/2,-H/2);
  const result=copyStudioSkinBlobMetadata(blob,await canvasPng(canvas));result.idpromPreviewProjection={width:transform.width,height:transform.height,angle:transform.angle};
  if(blob.idpromAiMakeupBlob){const pair=await decodedPortraitImage(blob.idpromAiMakeupBlob);ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(transform.angle);ctx.drawImage(pair,-W/2,-H/2);result.idpromAiMakeupBlob=await canvasPng(canvas)}
  return result;
 }catch(error){
  // Eye/pose analysis is optional. Keep the original natural/makeup pair
  // together instead of rejecting a perfectly usable server-generated photo.
  console.warn('Optional portrait levelling skipped',error?.code||error?.name||'unavailable');
  return blob;
 }
}

// Extend low-resolution hair segmentation along connected, hair-coloured pixels of
// the LOCKED transparent master. This catches long strands mislabelled as clothes.
// It is bounded by the skin/anatomy shield, and never traverses the central neck.
function refineOldHairMask(locked,semanticHair,protect,eyeD,chinY,centerX){
 const W=locked.naturalWidth,H=locked.naturalHeight,N=W*H;
 const src=document.createElement('canvas');src.width=W;src.height=H;
 const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(locked,0,0);
 const px=sx.getImageData(0,0,W,H).data;
 const mx=semanticHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const shield=protect.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const keep=new Uint8Array(N),distance=new Uint16Array(N),queue=new Int32Array(N);
 let n=0,meanR=0,meanG=0,meanB=0,samples=0;
 // Hair colour is measured only in reliable opaque hair seeds above the chin.
 for(let y=0;y<Math.min(H,Math.round(chinY));y+=2)for(let x=0;x<W;x+=2){
  const i=y*W+x,j=i*4;
  if(mx[j+3]>230&&px[j+3]>220&&shield[j+3]<32){meanR+=px[j];meanG+=px[j+1];meanB+=px[j+2];samples++}
 }
 if(samples<20)throw Error('ตรวจจับผมเดิมไม่ชัดเจน กรุณาใช้รูปที่เห็นเส้นผมชัด');
 meanR/=samples;meanG/=samples;meanB/=samples;
 // Follow connected strands to the bottom of the transparent master; do not
 // truncate long hair at an arbitrary 90px / 3.2-eye-distance boundary.
 const maxDist=Math.max(H,W);
 const maxY=H;
 const valid=(i)=>{
  const j=i*4,y=Math.floor(i/W),x=i-y*W;
  if(y>=maxY||px[j+3]<28||shield[j+3]>96||Math.abs(x-centerX)>eyeD*2.7)return false;
  // Below the chin, never flood through a dark tie or other central uniform parts.
  if(y>chinY+eyeD*.5&&Math.abs(x-centerX)<eyeD*.39)return false;
  const r=px[j],g=px[j+1],b=px[j+2];
  const brightness=(r+g+b)/3;
  const difference=Math.hypot(r-meanR,g-meanG,b-meanB);
  return brightness<Math.max(85,(meanR+meanG+meanB)/3+47)&&difference<105;
 };
 // Start with all confident hair pixels, then follow adjoining dark hair strands.
 for(let i=0;i<N;i++){
  const j=i*4;
  if(mx[j+3]>128&&px[j+3]>24&&shield[j+3]<96){keep[i]=255;queue[n++]=i}
 }
 if(n<Math.max(40,Math.round(N*.001)))throw Error('ตรวจจับผมเดิมไม่เพียงพอ จึงไม่เปลี่ยนภาพที่ล็อกไว้');
 let head=0;
 while(head<n){
  const i=queue[head++],d=distance[i];if(d>=maxDist)continue;
  const x=i%W,y=(i-x)/W;
  const neighbors=[x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1];
  for(const next of neighbors){if(next<0||keep[next]||!valid(next))continue;keep[next]=255;distance[next]=d+1;queue[n++]=next}
 }
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const ctx=c.getContext('2d'),out=ctx.createImageData(W,H);
 // Expand a few pixels into partially transparent old-hair edges; never expand
 // into locked skin/neck. The previous hard cut left long blue/black hair trails.
 const radius=Math.max(2,Math.min(5,Math.round(eyeD*.018)));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,j=i*4;
  let hit=keep[i]===255;
  if(!hit&&px[j+3]>0&&shield[j+3]<32){
   for(let dy=-radius;dy<=radius&&!hit;dy++)for(let dx=-radius;dx<=radius;dx++){
    if(dx*dx+dy*dy>radius*radius)continue;
    const xx=x+dx,yy=y+dy;
    if(xx>=0&&xx<W&&yy>=0&&yy<H&&keep[yy*W+xx]){hit=true;break}
   }
  }
  out.data[j]=out.data[j+1]=out.data[j+2]=255;
  out.data[j+3]=hit&&shield[j+3]<32?255:0;
 }
 ctx.putImageData(out,0,0);return c;
}

// V93: A genuinely hair-free immutable master. Never paste the old long-hair
// master beneath a new hairstyle. Generate missing ears/scalp/neck once and
// restore ONLY originally visible face/neck pixels that are also skin in donor.
function canvasFor(W,H){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
function canvasPng(c){return withDeadline(()=>new Promise((ok,bad)=>c.toBlob(b=>b?ok(b):bad(Error('บันทึกภาพ PNG ไม่สำเร็จ')),'image/png')),{timeoutMs:30000,message:'เตรียมไฟล์ภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'PORTRAIT_ENCODE_TIMEOUT'})}
function alignFaceCanvas(source,from,to,W,H){
 const c=canvasFor(W,H),x=c.getContext('2d');
 const a=from[33],b=from[263],la=to[33],lb=to[263];
 // Images expose naturalWidth/naturalHeight, while the normalized hairstyle
 // reference is a Canvas and exposes width/height. Reading only naturalWidth
 // made sw/sh undefined for local PNG hairstyles, producing a NaN transform
 // and a completely empty (bald) composite even though a style was selected.
 const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
 if(!sw||!sh)throw Error('ขนาดภาพสำหรับจัดตำแหน่งทรงผมไม่ถูกต้อง');
 const d=Math.hypot((b.x-a.x)*sw,(b.y-a.y)*sh)||1;
 const ld=Math.hypot((lb.x-la.x)*W,(lb.y-la.y)*H)||d;
 const rot=Math.atan2((lb.y-la.y)*H,(lb.x-la.x)*W)-Math.atan2((b.y-a.y)*sh,(b.x-a.x)*sw);
 x.translate((la.x+lb.x)*W*.5,(la.y+lb.y)*H*.5);x.rotate(rot);x.scale(ld/d,ld/d);
 x.translate(-(a.x+b.x)*sw*.5,-(a.y+b.y)*sh*.5);x.drawImage(source,0,0);
 return c;
}
// Reuse detection only for the exact same portrait. Makeup stays on this device.
let studioMakeupPreparation=null;
async function prepareStudioMakeup(source){
 if(studioMakeupPreparation?.source===source)return studioMakeupPreparation.promise;
 const entry={source,promise:null};studioMakeupPreparation=entry;
 entry.promise=(async()=>{
  const original=await loadImage(source),W=original.naturalWidth,H=original.naturalHeight;
  const detection=canvasFor(W,H),dx=detection.getContext('2d');dx.fillStyle='#fff';dx.fillRect(0,0,W,H);dx.drawImage(original,0,0);
  const [landmarker,segmenter]=await Promise.all([getLandmarker(),getPersonSegmenter()]);
  const face=landmarker.detect(detection).faceLandmarks?.[0];
  if(!face)throw Error('ไม่พบใบหน้าชัดเจน กรุณาใช้รูปที่เห็นใบหน้าครบ');
  const result=await new Promise((ok,bad)=>{try{segmenter.segment(detection,value=>ok(value))}catch(error){bad(error)}});
  const labels=result?.categoryMask;
  if(!labels)throw Error('ตรวจขอบผิวและผมไม่สำเร็จ กรุณาลองอีกครั้ง');
  let hairMask,skinMask;
  try{
   const mw=labels.width,mh=labels.height,values=labels.getAsUint8Array();
   const mask=category=>{
    const small=canvasFor(mw,mh),sx=small.getContext('2d'),pixels=sx.createImageData(mw,mh);
    for(let i=0;i<values.length;i++){const j=i*4;pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=255;pixels.data[j+3]=(Array.isArray(category)?category.includes(values[i]):values[i]===category)?255:0}
    sx.putImageData(pixels,0,0);const full=canvasFor(W,H),fx=full.getContext('2d');fx.imageSmoothingEnabled=false;fx.drawImage(small,0,0,W,H);return full;
   };
   hairMask=mask(1);skinMask=mask([2,3]);
  }finally{labels.close?.()}
  return {original,W,H,face,hairMask,skinMask};
 })().catch(error=>{if(studioMakeupPreparation===entry)studioMakeupPreparation=null;throw error});
 return entry.promise;
}
async function prepareSharedPortraitMakeup(blob){
 const original=await decodedPortraitImage(blob),face=await portraitFaceLandmarks(blob,original);
 const {hairMask,skinMask}=await getV192MasterMasks(blob,original);
 return {original,face,hairMask,skinMask};
}
const portraitResultCache=createAiResultCache();
const makeupResultCache=createAiResultCache({maxEntries:4});
let resultCacheScope=null;
function currentResultCacheScope(){
 const scope=JSON.stringify([currentWalletId()||'',appStorage.getItem('idprom_account_email')||'']);
 if(resultCacheScope!==scope){portraitResultCache.clear();makeupResultCache.clear();resultCacheScope=scope}
 return scope;
}
async function requestStudioMakeup(source,styles,options={}){
 const scope=currentResultCacheScope(),digest=await resultSourceDigest(source);
 const key=JSON.stringify([scope,digest,Object.entries(styles).sort(([a],[b])=>a.localeCompare(b)),'local-skin-v1']);
 const result=await makeupResultCache.get(key,()=>requestStudioMakeupUncached(source,styles,options));
 if(options.signal?.aborted)throw Object.assign(Error('ยกเลิกการประมวลผลแล้ว'),{name:'AbortError'});
 return result.value;
}
async function requestStudioMakeupUncached(source,styles,options={}){
 const abort=()=>{if(options.signal?.aborted)throw Object.assign(Error('ยกเลิกการแต่งเมคอัพแล้ว'),{name:'AbortError'})};abort();
 if(!makeupLook(styles.look))throw Error('กรุณาเลือกโทนปรับผิว');
 options.onProgress?.(8);
 const {original,face,hairMask,skinMask}=await prepareStudioMakeup(source);abort();
 options.onProgress?.(32);
 return renderLocalSkin({original,face,hairMask,skinMask,lookId:styles.look,signal:options.signal,onProgress:value=>options.onProgress?.(32+value*.66)});
}

function opaqueBounds(canvas){
 const W=canvas.width,H=canvas.height,d=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 let minX=W,minY=H,maxX=-1,maxY=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(d[(y*W+x)*4+3]<20)continue;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
 return maxX<minX?null:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
}
// Preview only: no provider request or wallet/credit mutation.
const fittedHairReferenceCache=new Map();
const fittedHairSkinCache=new WeakMap();
const fittedOriginalHairLabelsCache=new WeakMap();
async function studioHairLabels(target){
 let pending=fittedOriginalHairLabelsCache.get(target);
 if(!pending){
  pending=(async()=>{
   const segmenter=await getPersonSegmenter();
   const result=await new Promise((ok,bad)=>{try{segmenter.segment(target,r=>ok(r))}catch(e){bad(e)}});
   const labels=result?.categoryMask;
   if(!labels)throw Error('ตรวจขอบผมไม่สำเร็จ · เก็บภาพเดิมไว้');
   try{return {data:new Uint8Array(labels.getAsUint8Array()),width:labels.width,height:labels.height}}
   finally{labels.close?.()}
  })();
  if(target instanceof HTMLImageElement){fittedOriginalHairLabelsCache.set(target,pending);pending.catch(()=>fittedOriginalHairLabelsCache.delete(target))}
 }
 return pending;
}
async function finishStudioHairPreview(target,front,back,face,hairId,contourContext=null){
 const W=front.width,H=front.height;
 // Keep the supplied pair exact. Only erase the original portrait's upper
 // exterior hair from the selected FRONT crown through the image boundary.
 if(contourContext?.authoredPair&&contourContext?.preservePortrait){
  const originalHead=canvasFor(W,H),headContext=originalHead.getContext('2d');headContext.drawImage(target,0,0,W,H);
  const labels=await studioHairLabels(target),pixels=headContext.getImageData(0,0,W,H),originalPixels=new Uint8ClampedArray(pixels.data);
  const frontPixels=front.getContext('2d').getImageData(0,0,W,H).data;
  pixels.data.set(eraseProcessedUpperHair(pixels.data,frontPixels,W,H,face,labels));
  if(hairId==='hair-01'||hairId==='hair-07'){
   const coverage=canvasFor(W,H),cx=coverage.getContext('2d');if(back)cx.drawImage(back,0,0);cx.drawImage(front,0,0);
   pixels.data.set(eraseFemaleHairExterior({original:originalPixels,cleaned:pixels.data,overlay:cx.getImageData(0,0,W,H).data,width:W,height:H,face,labels}));
  }
  headContext.putImageData(pixels,0,0);
  return {source:front.toDataURL('image/png'),backSource:back?back.toDataURL('image/png'):null,cleanedHeadSource:originalHead.toDataURL('image/png')};
 }
 const labels=await studioHairLabels(target);
 if(/^manhair-\d{2}$/.test(hairId)||isSingleFemaleHair(hairId)){
  const shortFemale=/^hair-(?:22|24|25|26)$/.test(hairId),freeFemale=isFreeFemaleHair(hairId);
  const cleaned=canvasFor(W,H),cc=cleaned.getContext('2d');cc.drawImage(target,0,0,W,H);
  const pixels=cc.getImageData(0,0,W,H),hair=front.getContext('2d').getImageData(0,0,W,H),originalPixels=isSingleFemaleHair(hairId)?new Uint8ClampedArray(pixels.data):null;
  // Only misaligned sideburn corners are skewed; no sideburn eraser/warp grid.
  if(contourContext?.maleGuide){
   const fitted=skewMaleSideburnCorners(hair.data,pixels.data,W,H,face,labels,contourContext.maleGuide,contourContext.matrix);
   if(fitted.report.adjusted){hair.data.set(fitted.pixels);front.getContext('2d').putImageData(hair,0,0)}
  }
  pixels.data.set(eraseProcessedUpperHair(pixels.data,hair.data,W,H,face,labels));
  if(!shortFemale&&!freeFemale)pixels.data.set(eraseMaleTempleExcess(pixels.data,hair.data,W,H,face,labels));
  if(isSingleFemaleHair(hairId))pixels.data.set(eraseFemaleHairExterior({original:originalPixels,cleaned:pixels.data,overlay:hair.data,width:W,height:H,face,labels,aboveEarsOnly:shortFemale,preserveInterior:freeFemale}));
  cc.putImageData(pixels,0,0);
  const result={source:front.toDataURL('image/png'),backSource:null,cleanedHeadSource:cleaned.toDataURL('image/png')};
  return result;
 }
 // Authored pairs keep their supplied pixels and share the same rigid placement.
 const authoredPair=contourContext?.authoredPair===true;
 // Floating PNG fragments must not survive or become the measured crown edge.
 for(const layer of authoredPair?[]:[front,back]){
  if(!layer)continue;
  const cx=layer.getContext('2d'),pixels=cx.getImageData(0,0,W,H);
  pixels.data.set(eraseDetachedUpperHair(pixels.data,W,H,face,{softEdges:true}));cx.putImageData(pixels,0,0);
 }
 let upper=null;
 if(!authoredPair&&!isSingleLayerHair(hairId)&&back){
  const fx=front.getContext('2d'),bx=back.getContext('2d'),fp=fx.getImageData(0,0,W,H),bp=bx.getImageData(0,0,W,H);
  upper=featherLongCrown(fp.data,bp.data,W,H,face);
  fp.data.set(upper.front);bp.data.set(upper.back);fx.putImageData(fp,0,0);bx.putImageData(bp,0,0);
 }
 const coverage=canvasFor(W,H),ctx=coverage.getContext('2d');
 if(back)ctx.drawImage(back,0,0);ctx.drawImage(front,0,0);
 // Erase excess around the entire final head/hair silhouette with a soft
 // pixel eraser. Skin, ears and selected hair are protected, without a mask layer.
 const cleaned=canvasFor(W,H),cc=cleaned.getContext('2d');cc.drawImage(target,0,0,W,H);
 const headPixels=cc.getImageData(0,0,W,H),hairPixels=ctx.getImageData(0,0,W,H);
 const originalHead=new Uint8ClampedArray(headPixels.data);
 const single=isSingleLayerHair(hairId),interior=single?shortHairInterior(hairPixels.data,W,H,face):null;
 headPixels.data.set(eraseHeadExteriorExcess(headPixels.data,hairPixels.data,W,H,face,labels,{softEdges:single,...(single?{interior}:{})}));
 // Every hairstyle moves the same processed forehead with a continuous,
 // feature-locked warp. No style may use donor skin tiles or a painted patch.
 const processedFit=fitProcessedForehead(originalHead,front.getContext('2d').getImageData(0,0,W,H).data,W,H,face,labels,headPixels.data);
 if(processedFit)headPixels.data.set(processedFit.pixels);
 cc.putImageData(headPixels,0,0);
 // The original global placement remains shared. Deform only rear texture
 // after the FRONT / actual person / REAR composite exposes the real gaps.
 let rearReport=null;
 if(!authoredPair&&!single&&back&&contourContext?.skin&&contourContext?.guide){
  const bx=back.getContext('2d'),bp=bx.getImageData(0,0,W,H),sp=contourContext.skin.getContext('2d').getImageData(0,0,W,H).data,gp=contourContext.guide.getContext('2d').getImageData(0,0,W,H).data;
  const pushed=pushLongHairRear(bp.data,front.getContext('2d').getImageData(0,0,W,H).data,headPixels.data,sp,gp,W,H,face);bp.data.set(pushed.pixels);bx.putImageData(bp,0,0);rearReport=pushed.report;
 }
 const result={source:front.toDataURL('image/png'),backSource:back?back.toDataURL('image/png'):null,cleanedHeadSource:cleaned.toDataURL('image/png')};
 if(processedFit.unresolvedColumns>0||rearReport?.remaining>0||rearReport?.unavailable)result.hairGapWarning=true;
 return result;
}
async function prepareStudioHairOverlay(headSource,hairId){
 if(!HAIRSTYLE_RULES[hairId])throw Error('ไม่พบทรงผมที่เลือก');
 // Studio already holds a decoded image/canvas. Do not coerce it into an image URL.
 const target=typeof headSource==='string'?await loadImage(headSource):headSource;
 const W=target?.naturalWidth||target?.width,H=target?.naturalHeight||target?.height;
 if(!W||!H)throw Error('ภาพหัวไม่พร้อมสำหรับวางผม · กรุณาลองอีกครั้ง');
 const landmarker=await getLandmarker(),targetFace=landmarker.detect(target).faceLandmarks?.[0];
 if(!targetFace)throw Error('ไม่พบใบหน้าสำหรับวางผม · เก็บภาพเดิมไว้');
 let reference=fittedHairReferenceCache.get(hairId);
 if(!reference){
  const pending=(async()=>{
   const calibration=HAIR_TEMPLATE_ANCHORS[hairId];
   // Replaced 2–5 assets must not reuse the old pattern/reference browser cache.
   const assetVersion=/^hair-(?:15|19)$/.test(hairId)?'?v=authored-pair-20261018-r2':/^hair-(?:08|09|12)$/.test(hairId)?'?v=authored-pair-20261018':/^manhair-0[1-3]$/.test(hairId)?'?v=male-new-85':hairId==='hair-01'?'?v=authored-pair-78':hairId==='hair-02'?'?v=authored-pair-79':hairId==='hair-03'?'?v=authored-pair-80':/^hair-0[2-5]$/.test(hairId)?'?v=authored-pair-76':hairId==='hair-06'?'?v=authored-pair-83':hairId==='hair-07'?'?v=authored-pair-84':'';
   const hairAsset=async path=>{try{return await loadImage(path+assetVersion)}catch{throw Error('โหลดไฟล์ทรงผมไม่สำเร็จ: '+path+' · กรุณาอัปโหลดไฟล์ใน ZIP ให้ครบ')}};
   const [cutout,preview]=await Promise.all([hairAsset(`/assets/hair/${hairId}.png`),hairAsset(`/assets/hairstyle-previews/${hairId}.png`)]);
   const face=landmarker.detect(preview).faceLandmarks?.[0];
   const c=canvasFor(cutout.naturalWidth,cutout.naturalHeight);c.getContext('2d').drawImage(cutout,0,0);
   const bounds=opaqueBounds(c);
   if(!face||!bounds||!calibration||calibration.sourceSize[0]!==cutout.naturalWidth||calibration.sourceSize[1]!==cutout.naturalHeight||calibration.referenceSize[0]!==preview.naturalWidth||calibration.referenceSize[1]!==preview.naturalHeight)throw Error('จุดยึดไม่ตรงกับไฟล์ทรงผม · เก็บภาพเดิมไว้');
   if(calibration.layout==='authored-pair'){
    const back=await hairAsset(calibration.backSource);
    if(back.naturalWidth!==cutout.naturalWidth||back.naturalHeight!==cutout.naturalHeight)throw Error('ขนาดผมบนและผมล่างไม่ตรงกัน · เก็บภาพเดิมไว้');
    const backCutout=canvasFor(back.naturalWidth,back.naturalHeight);backCutout.getContext('2d').drawImage(back,0,0);
    if(!opaqueBounds(backCutout))throw Error('ไม่พบพิกเซลของผมด้านล่าง');
    return {cutout:c,backCutout,face,bounds,calibration,hairGuide:null,hairGuideNative:false,w:preview.naturalWidth,h:preview.naturalHeight};
   }
   if(/^manhair-\d{2}$/.test(hairId)||isSingleFemaleHair(hairId)){
    const reference=canvasFor(preview.naturalWidth,preview.naturalHeight);reference.getContext('2d').drawImage(preview,0,0);
    const maleGuide=createMaleSideburnGuide(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height,reference.getContext('2d').getImageData(0,0,reference.width,reference.height).data,reference.width,reference.height,face,calibration.sourceToReference,calibration.freshSideburnGuide?undefined:MALE_SIDEBURN_ANCHORS[hairId]);
    return {cutout:c,face,bounds,calibration,hairGuide:null,hairGuideNative:false,maleGuide,w:preview.naturalWidth,h:preview.naturalHeight};
   }
   const referenceSkin=await semanticClassMask(preview,preview.naturalWidth,preview.naturalHeight,[2,3]);
   if(!referenceSkin)throw Error('ตรวจผิวในต้นแบบทรงผมไม่สำเร็จ · เก็บภาพเดิมไว้');
   if(isSingleLayerHair(hairId)){
    const cx=c.getContext('2d'),pixels=cx.getImageData(0,0,c.width,c.height);
    pixels.data.set(eraseHairTemplateSkin(pixels.data,c.width,c.height,referenceSkin,face,preview.naturalWidth,preview.naturalHeight,calibration.sourceToReference,{softEdges:true}));cx.putImageData(pixels,0,0);
   }
   // Detect material on the actual PNG with the reference face as context.
   // This context canvas is never used as a hair layer or copied to the head.
   const guideInput=canvasFor(c.width,c.height),gc=guideInput.getContext('2d');
   const [a,b,d,e,x,y]=calibration.sourceToReference,det=a*e-b*d;
   gc.setTransform(e/det,-b/det,-d/det,a/det,(d*y-e*x)/det,(b*x-a*y)/det);
   gc.drawImage(preview,0,0);gc.setTransform(1,0,0,1,0,0);gc.drawImage(c,0,0);
   const nativeHair=await semanticClassMask(guideInput,c.width,c.height,[1]);
   const nativeSkin=await semanticClassMask(guideInput,c.width,c.height,[2,3]);
   if(!nativeHair||!nativeSkin)throw Error('ตรวจสีผิวติดขอบ PNG ไม่สำเร็จ');
   const reference=canvasFor(preview.naturalWidth,preview.naturalHeight);reference.getContext('2d').drawImage(preview,0,0);
   const cx=c.getContext('2d'),pixels=cx.getImageData(0,0,c.width,c.height);
   const foreheadClean=cleanTemplateForehead(pixels.data,c.width,c.height,face,preview.naturalWidth,preview.naturalHeight,calibration.sourceToReference,reference.getContext('2d').getImageData(0,0,reference.width,reference.height).data,referenceSkin.getContext('2d').getImageData(0,0,referenceSkin.width,referenceSkin.height).data,nativeSkin.getContext('2d').getImageData(0,0,c.width,c.height).data,nativeHair.getContext('2d').getImageData(0,0,c.width,c.height).data);
   pixels.data.set(foreheadClean.pixels);cx.putImageData(pixels,0,0);
   if(!opaqueBounds(c))throw Error('ต้นแบบทรงผมไม่มีพื้นที่ผมที่ใช้งานได้');
   const hairGuide=isSingleLayerHair(hairId)?await semanticClassMask(preview,preview.naturalWidth,preview.naturalHeight,[1]):nativeHair;
   if(!hairGuide)throw Error('ตรวจเส้นผมต้นแบบสำหรับปิดช่องว่างไม่สำเร็จ');
   return {cutout:c,face,bounds,calibration,hairGuide,hairGuideNative:!isSingleLayerHair(hairId),w:preview.naturalWidth,h:preview.naturalHeight};
  })();fittedHairReferenceCache.set(hairId,pending);
  while(fittedHairReferenceCache.size>4)fittedHairReferenceCache.delete(fittedHairReferenceCache.keys().next().value);
  pending.catch(()=>fittedHairReferenceCache.delete(hairId));reference=pending;
 }
 const ref=await reference;
 // One uniform fit for the complete hairstyle, based on upper-face anchors.
 // Front and rear are split only after this placement, without a second warp.
 const fit=hairPreviewTransform(ref.face,ref.w,ref.h,targetFace,W,H);
 const [a,b,c,d,e,f]=ref.calibration.sourceToReference;
 const out=canvasFor(W,H),x=out.getContext('2d');
 x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 const matrix=[fit.a*a+fit.c*b,fit.b*a+fit.d*b,fit.a*c+fit.c*d,fit.b*c+fit.d*d,fit.a*e+fit.c*f+fit.e,fit.b*e+fit.d*f+fit.f];
 x.setTransform(...matrix);
 x.drawImage(ref.cutout,0,0);x.setTransform(1,0,0,1,0,0);
 if(!opaqueBounds(out))throw Error('ทรงผมอยู่นอกภาพ · เก็บภาพเดิมไว้');
 if(ref.backCutout){
  const back=canvasFor(W,H),bx=back.getContext('2d');bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality='high';bx.setTransform(...matrix);bx.drawImage(ref.backCutout,0,0);bx.setTransform(1,0,0,1,0,0);
  if(!opaqueBounds(back))throw Error('ผมด้านล่างอยู่นอกภาพ · เก็บภาพเดิมไว้');
  return finishStudioHairPreview(target,out,back,targetFace,hairId,{authoredPair:true,preservePortrait:ref.calibration.preservePortrait===true});
 }
 if(/^manhair-\d{2}$/.test(hairId)||isSingleFemaleHair(hairId))return finishStudioHairPreview(target,out,null,targetFace,hairId,{maleGuide:ref.maleGuide,matrix:fit});
 let skin=fittedHairSkinCache.get(target);
 if(!skin){skin=await semanticClassMask(target,W,H,[2,3]);if(!skin)throw Error('ตรวจพื้นที่หูและคอไม่สำเร็จ · เก็บภาพเดิมไว้');
  // Decoded images are immutable. Warped canvases may be edited, so detect them afresh.
  if(target instanceof HTMLImageElement)fittedHairSkinCache.set(target,skin);
 }
 const rearHairGuide=ref.hairGuide?canvasFor(W,H):null;
 if(rearHairGuide){
  const gx=rearHairGuide.getContext('2d');
  if(ref.hairGuideNative)gx.setTransform(fit.a*a+fit.c*b,fit.b*a+fit.d*b,fit.a*c+fit.c*d,fit.b*c+fit.d*d,fit.a*e+fit.c*f+fit.e,fit.b*e+fit.d*f+fit.f);
  else gx.setTransform(fit.a,fit.b,fit.c,fit.d,fit.e,fit.f);
  gx.drawImage(ref.hairGuide,0,0);gx.setTransform(1,0,0,1,0,0);
 }
 const layers=createTwoLayerHairPreview(out,skin,targetFace,W,H,canvasFor,{singleLayer:isSingleLayerHair(hairId),rearHairGuide,...(!isSingleLayerHair(hairId)?{portrait:target,longContour:true}:{})});
 const result=await finishStudioHairPreview(target,layers.front,layers.back,targetFace,hairId,isSingleLayerHair(hairId)?null:{skin,guide:rearHairGuide});
 if(layers.gapReport&&(layers.gapReport.remaining>0||layers.gapReport.unavailable))result.hairGapWarning=true;
 return result;
}
// Keep confidence output separate from the category-only segmenter used by PNG
// hair and skin tools. Changing that shared instance's options would race them.
let youcamHairSegmenterPromise;
async function getYoucamHairSegmenter(){
 if(!youcamHairSegmenterPromise)youcamHairSegmenterPromise=(async()=>{
  const {FilesetResolver,FaceLandmarker,ImageSegmenter}=await loadVisionRuntime();
  const vision=await FilesetResolver.forVisionTasks(VISION_WASM_ROOT);
  return ImageSegmenter.createFromOptions(vision,{
   baseOptions:{modelAssetPath:PERSON_SEGMENTATION_MODEL},
   runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true
  });
 })().catch(error=>{youcamHairSegmenterPromise=null;throw error});
 return youcamHairSegmenterPromise;
}
function youcamDetectionCanvas(source,W,H){
 const c=canvasFor(W,H),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(source,0,0,W,H);return c;
}
async function youcamHairConfidence(source,W,H){
 const segmenter=await getYoucamHairSegmenter(),detection=youcamDetectionCanvas(source,W,H);
 const copied=await new Promise((resolve,reject)=>{
  try{segmenter.segment(detection,result=>{
   try{
    const masks=result.confidenceMasks;if(!masks?.[1]||!masks?.[2]||!masks?.[3])throw Error('ตรวจขอบผมจาก YouCam ไม่สำเร็จ · เก็บภาพเดิมไว้');
    // Read owned copies while the callback's MediaPipe buffers are still valid.
    const hair=new Float32Array(masks[1].getAsFloat32Array()),body=masks[2].getAsFloat32Array(),face=masks[3].getAsFloat32Array(),skin=new Float32Array(hair.length);
    for(let i=0;i<skin.length;i++)skin[i]=Math.min(1,body[i]+face[i]);
    resolve({hair,skin,width:masks[1].width,height:masks[1].height});
   }catch(error){reject(error)}
  })}catch(error){reject(error)}
 });
 const native=plane=>{
  const small=canvasFor(copied.width,copied.height),sx=small.getContext('2d'),pixels=sx.createImageData(small.width,small.height);
  for(let i=0;i<plane.length;i++){const j=i*4;pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=Math.round(Math.max(0,Math.min(1,plane[i]))*255);pixels.data[j+3]=255}
  sx.putImageData(pixels,0,0);const full=canvasFor(W,H),fx=full.getContext('2d');fx.imageSmoothingEnabled=true;fx.imageSmoothingQuality='high';fx.drawImage(small,0,0,W,H);
  const values=fx.getImageData(0,0,W,H).data,out=new Float32Array(W*H);for(let i=0;i<out.length;i++)out[i]=values[i*4]/255;return out;
 };
 return {hair:native(copied.hair),skin:native(copied.skin)};
}
function youcamPixelsSource(data,W,H){
 const c=canvasFor(W,H),x=c.getContext('2d'),pixels=x.createImageData(W,H);pixels.data.set(data);x.putImageData(pixels,0,0);return c.toDataURL('image/png');
}
async function prepareYoucamMaskedResult(target,generated,face,landmarker,W,H,options={}){
 const gw=generated.naturalWidth||generated.width,gh=generated.naturalHeight||generated.height;
 // Measure the provider's intact face, before background matting can change
 // the landmark detector's context. Both images use the same detection canvas.
 const raw=options.rawGenerated,landmarkSource=raw&&(raw.naturalWidth||raw.width)===gw&&(raw.naturalHeight||raw.height)===gh?raw:generated;
 const generatedFace=landmarker.detect(youcamDetectionCanvas(landmarkSource,gw,gh)).faceLandmarks?.[0];
 const proportions=compareFaceProportions(faceProportions(face,W,H),faceProportions(generatedFace,gw,gh));
 if(!proportions.ok)throw Object.assign(Error(proportions.reason==='unmeasurable'?'ตรวจสัดส่วนใบหน้าจาก YouCam ไม่ได้ · เก็บภาพเดิมไว้':'สัดส่วนใบหน้าจาก YouCam ต่างจากต้นฉบับ · เก็บภาพเดิมไว้'),{code:'face_proportion_changed'});
 const matrix=fitYoucamToNative(face,generatedFace,W,H,gw,gh);
 const aligned=canvasFor(W,H),ax=aligned.getContext('2d',{willReadFrequently:true});ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality='high';ax.setTransform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);ax.drawImage(generated,0,0);ax.setTransform(1,0,0,1,0,0);
 const original=canvasFor(W,H),ox=original.getContext('2d',{willReadFrequently:true});ox.drawImage(target,0,0,W,H);
 const nativePixels=ox.getImageData(0,0,W,H).data;
 // Only generated hair moves. The source face/skin/neck keep native RGB pixels.
 const transformedFace=generatedFace.map(p=>({...p,x:(matrix.a*p.x*gw+matrix.c*p.y*gh+matrix.e)/W,y:(matrix.b*p.x*gw+matrix.d*p.y*gh+matrix.f)/H}));
 const oldMasks=await youcamHairConfidence(original,W,H),newMasks=await youcamHairConfidence(aligned,W,H);
 let generatedPixels=ax.getImageData(0,0,W,H).data;
 if(/^youcam-f(?:[1-9]|1\d|2\d|3[01])$/.test(options.hairId||'')&&options.rawGenerated){
  const raw=options.rawGenerated;
  if((raw.naturalWidth||raw.width)===gw&&(raw.naturalHeight||raw.height)===gh){
   const rawAligned=canvasFor(W,H),rx=rawAligned.getContext('2d',{willReadFrequently:true});rx.imageSmoothingEnabled=true;rx.imageSmoothingQuality='high';rx.setTransform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);rx.drawImage(raw,0,0);rx.setTransform(1,0,0,1,0,0);
   generatedPixels=refineYoucamFemaleHairEdges({cutout:generatedPixels,source:rx.getImageData(0,0,W,H).data,width:W,height:H,hair:newMasks.hair,skin:newMasks.skin,face:transformedFace}).pixels;
  }
 }
 const layers=buildYoucamHairLayers({original:nativePixels,generated:generatedPixels,width:W,height:H,originalHair:oldMasks.hair,generatedHair:newMasks.hair,originalSkin:oldMasks.skin,generatedSkin:newMasks.skin,originalFace:face,generatedFace:transformedFace,hairId:options.hairId||''});
 const readHeadMask=async source=>{
  if(!source)return null;
  const saved=typeof source==='string'?await loadImage(source):source;
  if((saved.naturalWidth||saved.width)!==W||(saved.naturalHeight||saved.height)!==H)throw Error('ขนาดมาสก์ใบหน้าเดิมไม่ตรงภาพ · เก็บภาพเดิมไว้');
  const c=canvasFor(W,H),x=c.getContext('2d');x.drawImage(saved,0,0);return x.getImageData(0,0,W,H).data;
 };
 const previousMask=await readHeadMask(options.nativeHeadMask),previousAutomaticMask=await readHeadMask(options.nativeHeadAutomaticMask);
 const {headMask,automaticHeadMask,cleanedHead}=composeYoucamHeadMasks({original:nativePixels,cleanedHead:layers.cleanedHead,width:W,height:H,previousMask,previousAutomaticMask,nativeEarProtection:layers.nativeEarProtection||null,nativeInnerHairProtection:layers.nativeInnerHairProtection||null});
 // Restore the original feather, not an opaque replacement for translucent hair.
 const frontMaskSource=youcamPixelsSource(layers.frontMask,W,H),backMaskSource=layers.back?youcamPixelsSource(layers.backMask,W,H):null;
 return {aiHairLayers:true,width:W,height:H,nativeHeadSource:original.toDataURL('image/png'),headMaskSource:youcamPixelsSource(headMask,W,H),automaticHeadMaskSource:youcamPixelsSource(automaticHeadMask,W,H),cleanedHeadSource:youcamPixelsSource(cleanedHead,W,H),source:youcamPixelsSource(layers.front,W,H),maskSource:frontMaskSource,maskRestoreSource:frontMaskSource,...(layers.back?{backSource:youcamPixelsSource(layers.back,W,H),backMaskSource,backMaskRestoreSource:backMaskSource}:{})};
}
const youcamHairCache=createAiResultCache({maxEntries:24});
async function prepareSelectedStudioHair(source,hairId,options={}){
 if(/^youcam-m[1-4]$/.test(hairId))throw Error('ทรงผมนี้ถูกนำออกแล้ว กรุณาเลือกทรงใหม่');
 if(!/^youcam-(?:f(?:[1-9]|1\d|2\d|3[01])|m(?:[5-9]|1[0-8]))$/.test(hairId))return prepareStudioHairOverlay(source,hairId);
 const target=typeof source==='string'?await loadImage(source):source;
 const W=target.naturalWidth||target.width,H=target.naturalHeight||target.height;
 const base=canvasFor(W,H);base.getContext('2d').drawImage(target,0,0,W,H);
 const key=JSON.stringify([currentResultCacheScope(),await resultSourceDigest(await canvasPng(base)),hairId,options.sourceJobId||'',options.nativeHeadMask?await resultSourceDigest(options.nativeHeadMask):'',options.nativeHeadAutomaticMask?await resultSourceDigest(options.nativeHeadAutomaticMask):'',/^youcam-m/.test(hairId)?'male-catalog-14-v1:youcam-native-ears-inner-hair-v23':'youcam-native-ears-inner-hair-v23']);
 return (await youcamHairCache.get(key,()=>requestYoucamStudioHair(target,hairId,options))).value;
}
async function requestYoucamStudioHair(target,hairId,options={}){
 const W=target.naturalWidth||target.width,H=target.naturalHeight||target.height,landmarker=await getLandmarker();
 const face=landmarker.detect(youcamDetectionCanvas(target,W,H)).faceLandmarks?.[0];if(!face)throw Error('ไม่พบใบหน้าสำหรับเปลี่ยนทรงผม');
 // Load the local mask model before starting a provider job or reserving rights.
 await getYoucamHairSegmenter();
 const scale=Math.min(1,1024/Math.max(W,H)),fw=Math.abs(face[454].x-face[234].x)*W*scale;
 if(fw<128)throw Error('ใบหน้าเล็กเกินไปสำหรับ YouCam กรุณาใช้ภาพหน้าตรงที่เห็นใบหน้าชัดขึ้น');
 const input=canvasFor(Math.round(W*scale),Math.round(H*scale)),ix=input.getContext('2d');ix.fillStyle='#ffffff';ix.fillRect(0,0,input.width,input.height);ix.drawImage(target,0,0,input.width,input.height);
 const upload=await new Promise((resolve,reject)=>input.toBlob(b=>b?resolve(b):reject(Error('เตรียม JPG ไม่สำเร็จ')),'image/jpeg',.95));
 const fd=new FormData();fd.append('image',upload,'portrait.jpg');fd.append('hairId',hairId);fd.append('sourceJobId',options.sourceJobId||'');
 const response=await fetch('/api/youcam/hair/jobs',{method:'POST',headers:walletHeaders(),body:fd});const info=await response.json();if(!response.ok)throw Object.assign(Error(info.message||'เริ่มงาน YouCam ไม่สำเร็จ'),{code:info.error||''});
 try{
 let completed=false,pollFailures=0;
 for(let count=0;count<390;count++){
  await new Promise(r=>setTimeout(r,2000));
  let r,status;try{r=await fetch('/api/youcam/hair/jobs/'+encodeURIComponent(info.jobId),{headers:walletHeaders(),cache:'no-store'});if(r.status>=500)throw Error('เซิร์ฟเวอร์ขัดข้องชั่วคราว');status=await r.json();pollFailures=0}catch(e){if(++pollFailures<4)continue;throw Error('การเชื่อมต่อสะดุด กรุณาลองเลือกทรงเดิมอีกครั้ง')}
  if(!r.ok||status.status==='failed')throw Error(status.message||'YouCam เปลี่ยนทรงผมไม่สำเร็จ');options.onProgress?.(status.progress||5);
  if(status.status==='completed'){completed=true;break;}
 }
 if(!completed)throw Error('หมดเวลารอ YouCam · เก็บภาพเดิมไว้');
 const imageResponse=await fetch('/api/youcam/hair/jobs/'+encodeURIComponent(info.jobId)+'/image',{headers:walletHeaders(),cache:'no-store'});if(!imageResponse.ok)throw Error('รับรูป YouCam ไม่สำเร็จ');
 const providerBlob=await imageResponse.blob(),cutout=await removeBackgroundBlob(providerBlob);
 const u=URL.createObjectURL(cutout);let rawUrl=null;
 try{
  const generated=await loadImage(u);
  rawUrl=URL.createObjectURL(providerBlob);const rawGenerated=await loadImage(rawUrl);
  options.onProgress?.(82);
  const fitted=await prepareYoucamMaskedResult(target,generated,face,landmarker,W,H,{...options,hairId,...(rawGenerated?{rawGenerated}:{})});
  let confirmed=false;for(let attempt=0;attempt<3;attempt++){try{const c=await fetch('/api/youcam/hair/jobs/'+encodeURIComponent(info.jobId)+'/confirm',{method:'POST',headers:walletHeaders()});if(c.ok){confirmed=true;break}if(c.status<500)throw Object.assign(Error('ยืนยันเครดิตเปลี่ยนผมไม่สำเร็จ กรุณาลองใหม่'),{final:true})}catch(e){if(e.final)throw e}if(attempt<2)await new Promise(r=>setTimeout(r,800))}if(!confirmed)throw Error('การเชื่อมต่อสะดุดขณะยืนยันผล กรุณาเลือกทรงเดิมอีกครั้ง');
  return fitted;
 }finally{URL.revokeObjectURL(u);if(rawUrl)URL.revokeObjectURL(rawUrl)}
 }catch(e){await fetch('/api/youcam/hair/jobs/'+encodeURIComponent(info.jobId)+'/cancel',{method:'POST',headers:walletHeaders()}).catch(()=>{});throw e}
}
async function getHairAiAccess(sourceJobId){const r=await fetch('/api/youcam/hair/access?sourceJobId='+encodeURIComponent(sourceJobId||''),{headers:walletHeaders(),cache:'no-store'});const a=await r.json();if(!r.ok)throw Error(a.message||'ตรวจเครดิตทรงผมไม่สำเร็จ');return a}
// Processing and Studio use the same calibrated placement and ear contours.
async function localHairstyleOnCleanMaster(cleanBlob,hairId){
 if(!hairId)return cleanBlob;
 const cu=URL.createObjectURL(cleanBlob);
 try{
  const clean=await loadImage(cu),W=clean.naturalWidth,H=clean.naturalHeight;
  const fitted=await prepareStudioHairOverlay(clean,hairId);
  const [head,front,back]=await Promise.all([loadImage(fitted.cleanedHeadSource),loadImage(fitted.source),fitted.backSource?loadImage(fitted.backSource):null]);
  const out=canvasFor(W,H),ox=out.getContext('2d');
  if(back)ox.drawImage(back,0,0);ox.drawImage(head,0,0);ox.drawImage(front,0,0);
  return await canvasPng(out);
 }finally{URL.revokeObjectURL(cu)}
}
async function makeCleanHeadMaster(baldBlob,originalBlob){
 const bu=URL.createObjectURL(baldBlob),ou=URL.createObjectURL(originalBlob);
 try{
  const [bald,original]=await Promise.all([loadImage(bu),loadImage(ou)]);
  const lm=await getLandmarker();const bf=lm.detect(bald).faceLandmarks?.[0],of=lm.detect(original).faceLandmarks?.[0];
  if(!bf||!of)throw Error('ตรวจจับใบหน้าเพื่อสร้าง Clean Head Master ไม่สำเร็จ');
  const W=original.naturalWidth,H=original.naturalHeight;
  const aligned=alignFaceCanvas(bald,bf,of,W,H);
  // V105: MODNet can retain a rectangular patch of the AI temporary background
  // around the forehead. Alpha alone is NOT an anatomical matte. Intersect it
  // with MediaPipe's actual scalp/face/neck/hair silhouette before restoring
  // immutable source skin; otherwise the patch is visible on the blue ID backdrop.
  const anatomicalRaw=await semanticClassMask(bald,bald.naturalWidth,bald.naturalHeight,[1,2,3]);
  if(!anatomicalRaw)throw Error('แยกขอบศีรษะของภาพฐานไม่สำเร็จ — คงพรีวิวเดิม');
  const anatomicalAligned=alignFaceCanvas(anatomicalRaw,bf,of,W,H);
  const anatomicalSoft=canvasFor(W,H),as=anatomicalSoft.getContext('2d');
  as.filter=`blur(${Math.max(1,Math.min(3,W*.002))}px)`;
  as.drawImage(anatomicalAligned,0,0);as.filter='none';
  const ax=aligned.getContext('2d');
  ax.globalCompositeOperation='destination-in';ax.drawImage(anatomicalSoft,0,0);
  ax.globalCompositeOperation='source-over';
  // Reject bald edits that still contain a long hairstyle. This must not be
  // silently cached as a "clean" base or every later hairstyle will ghost.
  const hair=await semanticClassMask(bald,bald.naturalWidth,bald.naturalHeight,[1]);
  if(!hair)throw Error('ตรวจ Clean Head Master ไม่สำเร็จ');
  const hd=hair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,hair.width,hair.height).data;
  // A bald head may still have tiny false-positive hair labels on eyebrows/scalp.
  // Reject specifically the long strands below the jaw, rather than counting
  // all hair-like pixels across the entire portrait.
  const originalW=original.naturalWidth,originalH=original.naturalHeight;
  const jawY=Math.round(of[152].y*originalH),eyeSpan=Math.hypot((of[263].x-of[33].x)*originalW,(of[263].y-of[33].y)*originalH);
  const center=(of[33].x+of[263].x)*originalW*.5;
  const alignedHair=alignFaceCanvas(hair,bf,of,originalW,originalH);
  const ah=alignedHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,originalW,originalH).data;
  // Scan connected hair components over the whole visible side/shoulder area.
  // A percentage in a narrow jaw box missed strands beyond that box.
  const visited=new Uint8Array(originalW*originalH),queue=new Int32Array(originalW*originalH);
  let residualComponents=0;
  const minY=Math.max(0,Math.floor(jawY-eyeSpan*.12));
  for(let y=minY;y<originalH;y++)for(let x=0;x<originalW;x++){
   const seed=y*originalW+x;
   if(visited[seed]||ah[seed*4+3]<160)continue;
   let n=0,read=0,minX=x,maxX=x,minCompY=y,maxCompY=y;
   queue[n++]=seed;visited[seed]=1;
   while(read<n){
    const i=queue[read++],xx=i%originalW,yy=(i-xx)/originalW;
    minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);
    minCompY=Math.min(minCompY,yy);maxCompY=Math.max(maxCompY,yy);
    for(const j of [xx>0?i-1:-1,xx+1<originalW?i+1:-1,yy>minY?i-originalW:-1,yy+1<originalH?i+originalW:-1]){
     if(j<0||visited[j]||ah[j*4+3]<160)continue;
     visited[j]=1;queue[n++]=j;
    }
   }
   const side=(minX<center-eyeSpan*.37||maxX>center+eyeSpan*.37);
   const extendsBelowJaw=maxCompY>jawY+eyeSpan*.35;
   const longEnough=maxCompY-minCompY>eyeSpan*.30;
   const enoughPixels=n>Math.max(24,eyeSpan*eyeSpan*.0025);
   if(side&&extendsBelowJaw&&longEnough&&enoughPixels)residualComponents++;
  }
  if(residualComponents)throw Error('ภาพฐานยังตรวจพบผมยาวต่อเนื่องถึงข้างคอหรือไหล่ จึงคงภาพเดิมไว้');
  // Independent pixel heuristic for dark side strands that the segmenter may
  // label as background. This is deliberately conservative: only inspect
  // transparent-head pixels outside the central neck and above the uniform.
  const baldData=aligned.getContext('2d',{willReadFrequently:true}).getImageData(0,0,originalW,originalH).data;
  const darkVisited=new Uint8Array(originalW*originalH);
  const strandTop=Math.max(0,Math.floor(jawY-eyeSpan*.10));
  const strandBottom=Math.min(originalH,Math.ceil(jawY+eyeSpan*.95));
  let darkStrands=0;
  const isDarkSide=i=>{
   const y=(i/originalW)|0,x=i-y*originalW,j=i*4;
   if(y<strandTop||y>=strandBottom||Math.abs(x-center)<eyeSpan*.49||Math.abs(x-center)>eyeSpan*1.65)return false;
   if(baldData[j+3]<220)return false;
   const r=baldData[j],g=baldData[j+1],b=baldData[j+2];
   return Math.max(r,g,b)<78&&Math.max(r,g,b)-Math.min(r,g,b)<35;
  };
  for(let y=strandTop;y<strandBottom;y++)for(let x=0;x<originalW;x++){
   const seed=y*originalW+x;if(darkVisited[seed]||!isDarkSide(seed))continue;
   let n=0,read=0,minY=y,maxY=y,minX=x,maxX=x;
   queue[n++]=seed;darkVisited[seed]=1;
   while(read<n){const i=queue[read++],xx=i%originalW,yy=(i-xx)/originalW;
    minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);
    for(const j of [xx>0?i-1:-1,xx+1<originalW?i+1:-1,yy>strandTop?i-originalW:-1,yy+1<strandBottom?i+originalW:-1]){
     if(j<0||darkVisited[j]||!isDarkSide(j))continue;darkVisited[j]=1;queue[n++]=j;
    }
   }
   if(minY<jawY+eyeSpan*.15&&maxY>jawY+eyeSpan*.55&&maxY-minY>eyeSpan*.47&&
      maxX-minX<eyeSpan*.49&&n>Math.max(28,eyeSpan*eyeSpan*.003))darkStrands++;
  }
  // Darkness alone cannot distinguish hair from a naturally dark neck shadow.
  // Semantic connected hair below the jaw remains a hard failure above;
  // preserve this heuristic as a warning for diagnostic review instead.
  const darkStrandWarning=darkStrands>0;
  const donorSkinRaw=await semanticClassMask(bald,bald.naturalWidth,bald.naturalHeight,[2,3]);
  const originalSkin=await semanticClassMask(original,W,H,[2,3]);
  if(!donorSkinRaw||!originalSkin)throw Error('ตรวจผิวใบหน้าสำหรับ Clean Head Master ไม่สำเร็จ');
  const donorSkin=alignFaceCanvas(donorSkinRaw,bf,of,W,H);
  const originalHair=await semanticClassMask(original,W,H,[1]);
  if(!originalHair)throw Error('แยกผมเดิมก่อนป้องกันใบหน้าไม่สำเร็จ');
  const face=canvasFor(W,H),fc=face.getContext('2d');fc.drawImage(originalSkin,0,0);
  fc.globalCompositeOperation='destination-in';fc.drawImage(donorSkin,0,0);
  // A segmenter's skin label must not paste back a strand explicitly labeled
  // as original hair. Preserve the immutable central facial core separately.
  fc.globalCompositeOperation='destination-out';fc.drawImage(originalHair,0,0);
  // Protect the central originally visible facial pixels even if the 256px
  // segmenter makes a small classification error at the eyes or nose.
  fc.globalCompositeOperation='source-over';fc.fillStyle='#fff';
  const eyeD=Math.hypot((of[263].x-of[33].x)*W,(of[263].y-of[33].y)*H);
  const cx=(of[33].x+of[263].x)*W*.5,forehead=of[10].y*H,chin=of[152].y*H;
  // The central facial safety ellipse must have a feathered edge; a hard
  // source-over ellipse on AI skin produced the visible oval seam in V98.
  const oval=canvasFor(W,H),ovalCtx=oval.getContext('2d');
  ovalCtx.fillStyle='#fff';ovalCtx.beginPath();ovalCtx.ellipse(cx,(forehead+chin)*.53,eyeD*.48,(chin-forehead)*.31,0,0,Math.PI*2);ovalCtx.fill();
  const softOval=canvasFor(W,H),softCtx=softOval.getContext('2d');
  softCtx.filter=`blur(${Math.max(4,Math.min(12,eyeD*.035))}px)`;softCtx.drawImage(oval,0,0);softCtx.filter='none';
  fc.drawImage(softOval,0,0);
  // Keep the immutable visible skin (face AND neck) independently of the AI.
  // Both skin segmentations must agree, so hair mislabeled as skin by only one
  // model pass is not blindly pasted back onto the clean master.
  // The central core is checked strictly; feathered hairline pixels are not.
  const core=canvasFor(W,H),coreCtx=core.getContext('2d');
  coreCtx.fillStyle='#fff';coreCtx.beginPath();
  coreCtx.ellipse(cx,(forehead+chin)*.55,eyeD*.38,(chin-forehead)*.25,0,0,Math.PI*2);coreCtx.fill();
  coreCtx.globalCompositeOperation='destination-in';coreCtx.drawImage(face,0,0);
  // Feather the low-resolution semantic edge without softening any actual
  // facial pixels. The inner originalCore is restored fully opaque below.
  const featheredFace=canvasFor(W,H),ff=featheredFace.getContext('2d');
  ff.filter=`blur(${Math.max(2,Math.min(5,eyeD*.012))}px)`;ff.drawImage(face,0,0);ff.filter='none';
  ff.drawImage(core,0,0);
  const originalPixels=canvasFor(W,H),opc=originalPixels.getContext('2d');opc.drawImage(original,0,0);
  opc.globalCompositeOperation='destination-in';opc.drawImage(featheredFace,0,0);
  const clean=canvasFor(W,H),cc=clean.getContext('2d');cc.drawImage(aligned,0,0);cc.drawImage(originalPixels,0,0);
  // Check the actual cached image AFTER restoration, not just the AI donor.
  const mergedHair=await semanticClassMask(clean,W,H,[1]);
  if(!mergedHair)throw Error('ตรวจภาพฐานหลังประกอบไม่สำเร็จ');
  const mh=mergedHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const mergedPixels=cc.getImageData(0,0,W,H).data;
  let residualSideHair=0;
  for(let y=Math.max(0,Math.floor(jawY+eyeSpan*.18));y<Math.min(H,Math.ceil(jawY+eyeSpan*1.10));y++)
   for(let x=0;x<W;x++){
    if(Math.abs(x-center)<eyeSpan*.48||Math.abs(x-center)>eyeSpan*2.25)continue;
    const j=(y*W+x)*4;
    if(mh[j+3]>200&&mergedPixels[j+3]>180)residualSideHair++;
   }
  if(residualSideHair>Math.max(70,eyeSpan*eyeSpan*.045))
   throw Error('ภาพฐานหลังประกอบยังมีผมยาวข้างคอ กรุณาตรวจภาพต้นฉบับก่อนลองใหม่');
  const data=cc.getImageData(0,0,W,H).data,fd=face.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const od=canvasFor(W,H);od.getContext('2d').drawImage(original,0,0);
  const orig=od.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  let missing=0,needed=0;
  for(let i=0;i<W*H;i++){const j=i*4;if(fd[j+3]>245&&orig[j+3]>245){needed++;if(data[j+3]<240)missing++}}
  if(missing>0||needed<100)throw Error('Clean Head Master ไม่สามารถรักษาใบหน้าเดิมได้ครบ จึงคงภาพที่ล็อกไว้');
  // Reject transparent holes in the reconstructed side-of-face/neck area.
  // Limit the scan to the head and neck; transparent background is intentional.
  const donorPixels=aligned.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  let headSamples=0,headHoles=0;
  const left=Math.max(0,Math.floor(cx-eyeD*.91)),right=Math.min(W,Math.ceil(cx+eyeD*.91));
  const top=Math.max(0,Math.floor(forehead-eyeD*.12)),bottom=Math.min(H,Math.ceil(chin+eyeD*.43));
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
   const j=(y*W+x)*4;
   // Only require donor coverage near visible original skin; never demand a
   // filled rectangular background or invent skin outside the person.
   if(orig[j+3]<245||fd[j+3]<245)continue;
   headSamples++;
   if(donorPixels[j+3]<230)headHoles++;
  }
  if(headSamples<100||headHoles>Math.max(12,headSamples*.01))
   throw Error('ภาพฐานมีช่องว่างบริเวณใบหน้าหรือคอ กรุณาลองภาพอื่น — ยังไม่ใช้เครดิตเปลี่ยนทรงผม');
  return {source:originalBlob,blob:await canvasPng(clean),faceMask:featheredFace,originalFace:originalPixels,originalCore:core,eyeD,forehead,chin,cx,darkStrandWarning};
 }finally{URL.revokeObjectURL(bu);URL.revokeObjectURL(ou)}
}
async function compositeHairOnCleanMaster(aiBlob,prepared){
 const au=URL.createObjectURL(aiBlob),cu=URL.createObjectURL(prepared.blob);
 try{
  const [ai,clean]=await Promise.all([loadImage(au),loadImage(cu)]);
  const lm=await getLandmarker(),af=lm.detect(ai).faceLandmarks?.[0],cf=lm.detect(clean).faceLandmarks?.[0];
  if(!af||!cf)throw Error('ตรวจจับใบหน้าเพื่อวางผมใหม่ไม่สำเร็จ');
  const W=clean.naturalWidth,H=clean.naturalHeight;
  const donor=alignFaceCanvas(ai,af,cf,W,H);
  // V102: the 256px semantic segmenter frequently misses dark braided hair
  // on a transparent donor. Build an additional donor-alpha/dark-strand mask
  // only in the hair region, never in the protected face or neck.
  const raw=await semanticClassMask(ai,ai.naturalWidth,ai.naturalHeight,[1]);
  const hairMask=raw?alignFaceCanvas(raw,af,cf,W,H):canvasFor(W,H);
  const maskCtx=hairMask.getContext('2d',{willReadFrequently:true});
  const maskImage=maskCtx.getImageData(0,0,W,H),maskPixels=maskImage.data;
  const skinPixels=prepared.faceMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const donorPixels=donor.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const corePixels=prepared.originalCore.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const crownTop=Math.max(0,Math.floor(prepared.forehead-prepared.eyeD*1.5));
  const crownBottom=Math.min(H,Math.ceil(prepared.forehead+prepared.eyeD*.35));
  const crownLeft=Math.max(0,Math.floor(prepared.cx-prepared.eyeD*1.35));
  const crownRight=Math.min(W,Math.ceil(prepared.cx+prepared.eyeD*1.35));
  let donorCrown=0,donorHair=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const j=(y*W+x)*4,alpha=donorPixels[j+3];
   if(alpha<80||corePixels[j+3]>24){maskPixels[j+3]=0;continue;}
   const r=donorPixels[j],g=donorPixels[j+1],b=donorPixels[j+2];
   const brightness=Math.max(r,g,b),min=Math.min(r,g,b);
   // Reject the white cutout fringe and skin; the fallback only accepts
   // sufficiently dark, near-neutral hair above the brow or beside temples.
   // V106: no horizontal forehead/temple crop. V105's nearCrown
   // y-threshold produced a visibly straight cut across the hairline.
   // The semantic hair matte defines the actual silhouette. For dark hair
   // missed by segmentation, admit only pixels outside a smooth facial
   // envelope; do not substitute a rectangular image crop for a hair mask.
   const dx=Math.abs(x-prepared.cx)/prepared.eyeD;
   const foreheadCurve=prepared.forehead+prepared.eyeD*(.035+.16*Math.min(1,dx*dx));
   const aboveFace=y<foreheadCurve;
   const besideFace=dx>.82&&y<prepared.chin+prepared.eyeD*.12;
   const hairRegion=aboveFace||besideFace;
   const darkStrand=brightness<115&&brightness-min<68;
   const semantic=maskPixels[j+3]>100&&brightness<190;
   const fallback=hairRegion&&darkStrand;
   const keep=semantic||fallback;
   maskPixels[j+3]=keep?Math.min(255,alpha):0;
   if(!keep||maskPixels[j+3]<160)continue;
   donorHair++;
   if(y>=crownTop&&y<crownBottom&&x>=crownLeft&&x<crownRight)donorCrown++;
  }
  maskCtx.putImageData(maskImage,0,0);
  // V106: feather the actual hair silhouette, not a rectangular face crop.
  // The previous binary mask left a visible box across the forehead/temples.
  const softenedMask=canvasFor(W,H),sm=softenedMask.getContext('2d');
  const edgeBlur=Math.max(1.2,Math.min(3.5,prepared.eyeD*.008));
  sm.filter=`blur(${edgeBlur}px)`;sm.drawImage(hairMask,0,0);sm.filter='none';
  // Keep the donor's real alpha: a blurred mask must never invent pixels
  // outside the original hair cutout or turn the white matte into a halo.
  sm.globalCompositeOperation='destination-in';sm.drawImage(donor,0,0);
  sm.globalCompositeOperation='source-over';
  // Count actual donor strands rather than the segmentation model alone.
  // Never commit a bald result if both methods failed to find new hair.
  const minCrown=Math.max(45,Math.round(prepared.eyeD*prepared.eyeD*.012));
  if(donorCrown<minCrown||donorHair<minCrown*2)
   throw Error('ไม่พบเส้นผมใหม่ในภาพ AI ที่ใช้ประกอบได้ — ยังคงพรีวิวเดิม');
  const hair=canvasFor(W,H),hc=hair.getContext('2d');hc.drawImage(donor,0,0);
  hc.globalCompositeOperation='destination-in';hc.drawImage(softenedMask,0,0);
  // Use a soft curved forehead/temple envelope, intersected with the actual
  // donor hair segmentation. No hard rectangular cut across the face.
  const frontRegion=canvasFor(W,H),fr=frontRegion.getContext('2d');
  const foreheadY=prepared.forehead,eyeD=prepared.eyeD;
  const foreheadGradient=fr.createRadialGradient(prepared.cx,foreheadY-eyeD*.35,eyeD*.18,prepared.cx,foreheadY-eyeD*.35,eyeD*1.13);
  foreheadGradient.addColorStop(0,'rgba(255,255,255,1)');
  foreheadGradient.addColorStop(.75,'rgba(255,255,255,1)');
  foreheadGradient.addColorStop(1,'rgba(255,255,255,0)');
  fr.fillStyle=foreheadGradient;
  fr.beginPath();fr.ellipse(prepared.cx,foreheadY-eyeD*.35,eyeD*1.13,eyeD*.92,0,0,Math.PI*2);fr.fill();
  for(const temple of [cf[234],cf[454]]){
   const tx=temple.x*W,ty=temple.y*H;
   const g=fr.createRadialGradient(tx,ty-eyeD*.12,eyeD*.07,tx,ty-eyeD*.12,eyeD*.49);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.72,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');
   fr.fillStyle=g;fr.beginPath();fr.ellipse(tx,ty-eyeD*.12,eyeD*.49,eyeD*.68,0,0,Math.PI*2);fr.fill();
  }
  // Allow actual segmented wisps beside the cheeks, not inside protected skin.
  // The donor hair mask is intersected later, so this cannot create hair by itself.
  for(const temple of [cf[234],cf[454]]){
   const tx=temple.x*W,ty=temple.y*H;
   const g=fr.createRadialGradient(tx,ty+eyeD*.23,eyeD*.08,tx,ty+eyeD*.23,eyeD*.78);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.65,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');
   fr.fillStyle=g;fr.beginPath();fr.ellipse(tx,ty+eyeD*.23,eyeD*.46,eyeD*.84,0,0,Math.PI*2);fr.fill();
  }
  // Protect the immutable central facial core, not the whole forehead.
  fr.globalCompositeOperation='destination-out';fr.drawImage(prepared.originalCore,0,0);
  const front=canvasFor(W,H),fc=front.getContext('2d');fc.drawImage(hair,0,0);
  fc.globalCompositeOperation='destination-in';fc.drawImage(frontRegion,0,0);
  const back=canvasFor(W,H),bc=back.getContext('2d');bc.drawImage(hair,0,0);
  bc.globalCompositeOperation='destination-out';bc.drawImage(frontRegion,0,0);
  // Subtract the protected anatomy from BACK hair once, explicitly. The
  // face mask is an alpha stencil; it is never painted as visible content.
  bc.globalCompositeOperation='destination-out';
  bc.drawImage(prepared.originalCore,0,0);
  bc.globalCompositeOperation='source-over';
  // Clean scalp must sit UNDER donor hair: drawing the opaque clean scalp
  // after back hair erased the new hairstyle except inside the front envelope.
  // Both hair layers are segmented donor pixels; the original visible skin is
  // restored last and never sourced from the hairstyle AI.
  const out=canvasFor(W,H),oc=out.getContext('2d');oc.drawImage(clean,0,0);oc.drawImage(back,0,0);oc.drawImage(front,0,0);
  // Reapply immutable originally visible face AND neck pixels, then compare against
  // the ORIGINAL source (not against the AI-generated clean base).
  const coreData=prepared.originalCore.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const originalData=prepared.originalFace.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const cleanData=canvasFor(W,H);cleanData.getContext('2d').drawImage(clean,0,0);
  const cd=cleanData.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  let originalMissing=0,coreCount=0;
  for(let i=0;i<W*H;i++){
   const j=i*4;
   if(coreData[j+3]<250)continue;
   coreCount++;
   if(originalData[j+3]<250||cd[j+3]<250||
      Math.abs(cd[j]-originalData[j])>2||
      Math.abs(cd[j+1]-originalData[j+1])>2||
      Math.abs(cd[j+2]-originalData[j+2])>2)originalMissing++;
  }
  if(coreCount<100||originalMissing)throw Error('ภาพฐานไม่รักษาพิกเซลใบหน้าต้นฉบับครบ จึงคงภาพเดิม');
  // V100: keep original skin where it is truly visible, but never paint
  // the original forehead/temple layer OVER the selected hairstyle. The
  // immutable facial core is exempt from the donor-hair subtraction.
  // A segmented hair pixel is not permission to overwrite eyes/nose/mouth.
  const restoredSkin=canvasFor(W,H),rsc=restoredSkin.getContext('2d');
  const skinEdge=canvasFor(W,H),sec=skinEdge.getContext('2d');
  sec.filter=`blur(${Math.max(2,Math.min(6,prepared.eyeD*.016))}px)`;
  sec.drawImage(prepared.originalFace,0,0);sec.filter='none';
  rsc.drawImage(skinEdge,0,0);
  const hairOverSkin=canvasFor(W,H),hos=hairOverSkin.getContext('2d');
  hos.drawImage(softenedMask,0,0);
  hos.globalCompositeOperation='destination-out';hos.drawImage(prepared.originalCore,0,0);
  rsc.globalCompositeOperation='destination-out';rsc.drawImage(hairOverSkin,0,0);
  rsc.globalCompositeOperation='source-over';
  // Restore the exact, unmodified central face pixels, including where the
  // segmentation model incorrectly calls eyebrows/eyes hair.
  const immutableCore=canvasFor(W,H),icc=immutableCore.getContext('2d');
  icc.drawImage(prepared.originalFace,0,0);
  icc.globalCompositeOperation='destination-in';icc.drawImage(prepared.originalCore,0,0);
  rsc.drawImage(immutableCore,0,0);
  oc.drawImage(restoredSkin,0,0);
  // Validate the COMPOSITED output too: a mask may contain hair, yet a later
  // layer or original-skin restore can accidentally erase the hairstyle.
  const visible=oc.getImageData(0,0,W,H).data;
  let visibleCrown=0;
  for(let y=crownTop;y<crownBottom;y++)for(let x=crownLeft;x<crownRight;x++){
   const j=(y*W+x)*4;
   if(maskPixels[j+3]<160||donorPixels[j+3]<160)continue;
   if(visible[j+3]<160)continue;
   const delta=Math.abs(visible[j]-donorPixels[j])+Math.abs(visible[j+1]-donorPixels[j+1])+Math.abs(visible[j+2]-donorPixels[j+2]);
   if(delta<48)visibleCrown++;
  }
  if(visibleCrown<Math.max(60,donorCrown*.30))
   throw Error('ทรงผมใหม่หายระหว่างประกอบภาพ — ยังคงรูปเดิมที่ล็อกไว้');
  const result=oc.getImageData(0,0,W,H).data;
  for(let i=0;i<W*H;i++){
   const j=i*4;if(coreData[j+3]<250)continue;
   if(result[j+3]<250||Math.abs(result[j]-originalData[j])>2||
      Math.abs(result[j+1]-originalData[j+1])>2||Math.abs(result[j+2]-originalData[j+2])>2)
    throw Error('ใบหน้าต้นฉบับเปลี่ยนไปหลังประกอบผม จึงคงภาพเดิม');
  }
  return canvasPng(out);
 }finally{URL.revokeObjectURL(au);URL.revokeObjectURL(cu)}
}
// V103: supply only the head and a short neck to the AI edit endpoint.
// Keep the full-resolution original/master untouched for pixel-safe compositing.
async function headOnlyAIEditFile(file,hairId,options={}){
 const url=URL.createObjectURL(file);
 try{
  const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;
  const face=(await getLandmarker()).detect(im).faceLandmarks?.[0];
  if(!face)throw Error('ไม่พบใบหน้าในภาพสำหรับเตรียมทรงผม');
  const eyeD=Math.hypot((face[263].x-face[33].x)*W,(face[263].y-face[33].y)*H);
  const chin=face[152].y*H;
  // Keep the jaw and a small amount of neck; exclude shoulders/chest entirely.
  const cutoff=Math.min(H,Math.max(1,Math.round(chin+eyeD*.60)));
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f2f2f2';ctx.fillRect(0,0,W,H);
  ctx.drawImage(im,0,0,W,cutoff,0,0,W,cutoff);
  let inputCorrection=false;
  if(options.firstPortrait&&['female','male'].includes(options.portraitMode)&&W*H<=33554432){
   const masks=await getV192MasterMasks(file,im),skin=portraitConfidencePlane(masks.skinMask,W,H,cutoff);
   const frame=ctx.getImageData(0,0,W,H),lighting=finishPortraitLighting({pixels:frame.data,width:W,height:H,face,skin,stage:'input'});
   if(lighting.changed){frame.data.set(lighting.pixels);ctx.putImageData(frame,0,0);inputCorrection=true}
  }
  // Remove obsolete exterior source hair from the temporary upload only.
  // Central face, ears, source file and current editor master remain untouched.
  if(HAIRSTYLE_RULES[hairId]){
   const rawHair=await semanticClassMask(im,W,H,[1]);
   if(!rawHair)throw Error('เตรียมผมต้นฉบับไม่สำเร็จ กรุณาลองอีกครั้ง');
   const alpha=rawHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
   const hair=new Uint8Array(W*H);for(let i=0;i<hair.length;i++)hair[i]=alpha[i*4+3]>=248?1:0;
   const pixels=ctx.getImageData(0,0,W,H);
   const padding=eyeD*.30;
   clearSourceHairTails(pixels.data,hair,W,H,{left:Math.min(face[234].x,face[454].x)*W-padding,right:Math.max(face[234].x,face[454].x)*W+padding,earTop:Math.min(face[127].y,face[356].y)*H,chin:chin+eyeD*.08});
   ctx.putImageData(pixels,0,0);
  }
  // Every style uses the same below-jaw reconstruction field. Do not send
  // a source collar that the image model may preserve as part of identity.
  const [sourceHair,sourceClothing]=await Promise.all([
   semanticClassMask(im,W,H,[1]),semanticClassMask(im,W,H,[4])
  ]);
  if(!sourceHair||!sourceClothing)throw Error('เตรียมส่วนคอและปกเสื้อไม่สำเร็จ กรุณาลองใหม่');
  const hairPixels=sourceHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const clothingPixels=sourceClothing.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const hairAlpha=new Uint8Array(W*H),clothingAlpha=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++){hairAlpha[i]=hairPixels[i*4+3];clothingAlpha[i]=clothingPixels[i*4+3]}
  const preparedNeck=ctx.getImageData(0,0,W,H);
  prepareNeckInput(preparedNeck.data,hairAlpha,clothingAlpha,W,H,{
   left:Math.min(face[234].x,face[454].x)*W-eyeD*.08,
   right:Math.max(face[234].x,face[454].x)*W+eyeD*.08,chin,eyeDistance:eyeD
  },{keepOriginalHair:!hairId||hairId==='original'});
  ctx.putImageData(preparedNeck,0,0);
  // A visible lower-body portion would be a preprocessing error, not a reason
  // to silently submit the unmodified image or consume another API request.
  if(cutoff>=H*.93)throw Error('ตัดภาพเฉพาะศีรษะไม่ได้ กรุณาใช้รูปที่เห็นศีรษะและคอชัดเจน');
  const png=await canvasPng(canvas);
  const prepared=new File([png],'head-only-ai-input.png',{type:'image/png'});
  if(inputCorrection)prepared.idpromPortraitInputCorrection='low-light-v1';
  return prepared;
 }finally{URL.revokeObjectURL(url)}
}
// Read only the fixed template alpha; this never edits the outfit or skin.
function measureTemplateNeckline(data,W,H){
 const cx=Math.floor(W/2),edge=Math.floor(W*.15);let top=H,bottom=-1,maxWidth=0;
 for(let y=0;y<H;y++){
  let left=-1,right=-1;
  for(let x=cx;x>=edge;x--)if(data[(y*W+x)*4+3]>96){left=x;break}
  for(let x=cx;x<W-edge;x++)if(data[(y*W+x)*4+3]>96){right=x;break}
  if(left<0||right<0)continue;
  if(top===H)top=y;
  if(data[(y*W+cx)*4+3]>96){bottom=y;break}
  maxWidth=Math.max(maxWidth,right-left);
 }
 return {width:Math.min(.65,maxWidth/W),depth:Math.min(.65,Math.max(0,bottom-top)/H)};
}
const necklineProfileCache=new Map();
async function templateNecklineProfile(templatePath){
 if(!templatePath)return null;
 let pending=necklineProfileCache.get(templatePath);
 if(!pending){pending=(async()=>{
  try{const im=await loadImage(templatePath),W=im.naturalWidth,H=im.naturalHeight,c=canvasFor(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return measureTemplateNeckline(x.getImageData(0,0,W,H).data,W,H)}catch{return null}
 })();necklineProfileCache.set(templatePath,pending)}
 return pending;
}
const studioHeadBoundsCache=new Map();
async function measureStudioWholeHead(source){
 let pending=studioHeadBoundsCache.get(source);
 if(!pending){pending=measureThaiBodyGeometry(studioSkinBlobFromSource(source)).then(g=>g?.nativeHead||null);studioHeadBoundsCache.set(source,pending);while(studioHeadBoundsCache.size>4)studioHeadBoundsCache.delete(studioHeadBoundsCache.keys().next().value);pending.catch(()=>studioHeadBoundsCache.delete(source))}
 return pending;
}
const thaiBodyEvidenceCache=new WeakMap();
async function measureThaiBodyGeometry(blob){
 if(thaiBodyEvidenceCache.has(blob))return thaiBodyEvidenceCache.get(blob);
 const pending=(async()=>{
  const im=await decodedPortraitImage(blob),face=await portraitFaceLandmarks(blob,im),masks=await getV192MasterMasks(blob,im);
  const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1,900/W,1200/H),w=Math.round(W*k),h=Math.round(H*k),c=canvasFor(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
  try{
   ctx.drawImage(im,0,0,w,h);const pixels=ctx.getImageData(0,0,w,h).data;
   let clothing=null;if(masks.clothingMask){ctx.clearRect(0,0,w,h);ctx.drawImage(masks.clothingMask,0,0,w,h);clothing=ctx.getImageData(0,0,w,h).data}
   let hair=null;if(masks.hairMask){ctx.clearRect(0,0,w,h);ctx.drawImage(masks.hairMask,0,0,w,h);hair=ctx.getImageData(0,0,w,h).data}
   const geometry=thaiBodyGeometry({pixels,hair,clothing,width:w,height:h,face});
   if(geometry?.head){const q=geometry.head;geometry.nativeHead={left:q.left*W/w,right:q.right*W/w,top:q.top*H/h,bottom:q.bottom*H/h,width:q.width*W/w,height:q.height*H/h,centerX:q.centerX*W/w}}
   return geometry;
  }finally{c.width=c.height=1}
 })();
 thaiBodyEvidenceCache.set(blob,pending);pending.catch(()=>thaiBodyEvidenceCache.delete(blob));return pending;
}
const faceMetricsCache=new WeakMap();
async function portraitFaceMetrics(blob){
 if(faceMetricsCache.has(blob))return faceMetricsCache.get(blob);
 const pending=(async()=>{
  const image=await decodedPortraitImage(blob);
  const face=await portraitFaceLandmarks(blob,image);
  const proportions=faceProportions(face,image.naturalWidth,image.naturalHeight);
  return proportions?{...proportions,eyeIdentity:eyeIdentityMetrics(face,image.naturalWidth,image.naturalHeight)}:null;
 })();
 faceMetricsCache.set(blob,pending);pending.catch(()=>faceMetricsCache.delete(blob));return pending;
}
async function checkPortraitProportions(source,result,{protectFeatures=false}={}){
 const original=await portraitFaceMetrics(source),generated=await portraitFaceMetrics(result);
 const comparison=compareFaceProportions(original,generated);
 if(!comparison.ok){
  const error=Error(comparison.reason==='unmeasurable'?'ตรวจสัดส่วนใบหน้าไม่ได้ · เก็บงานเดิมไว้':'สัดส่วนใบหน้าจาก AI ต่างจากต้นฉบับ · เก็บงานเดิมไว้');
  error.code='face_proportion_changed';throw error;
 }
 if(protectFeatures){
  // Eye/iris micro-measurements are not a reliable delivery gate after AI
  // retouching or on small phone uploads. Keep the face geometry guard only.
  const limits={faceWidth:.08,jawWidth:.08,eyeToChin:.07,eyeToNose:.08,eyeToMouth:.08};
  const sourceAspect=original.eyeToChin/original.faceWidth,outputAspect=generated.eyeToChin/generated.faceWidth;
  const aspectChanged=!Number.isFinite(sourceAspect)||!Number.isFinite(outputAspect)||Math.abs(outputAspect/sourceAspect-1)>.06;
  if(aspectChanged||Object.entries(limits).some(([key,limit])=>comparison.changes[key]>limit)){
   const error=Error('สัดส่วนใบหน้าจาก AI ต่างจากต้นฉบับ · เก็บงานเดิมไว้');
   error.code='face_proportion_changed';throw error;
  }
 }
}
// Check the returned AI cutout before hydration and delivery confirmation.
// Evidence canvases are small; the output master is never resampled or edited.
async function portraitCompletionEvidence(blob,includeGarments=false,{includeHair=true}={}){
 const im=await decodedPortraitImage(blob),W=im.naturalWidth,H=im.naturalHeight;
 const face=await portraitFaceLandmarks(blob,im);
 const masks=await getV192MasterMasks(blob,im);
 if(!face?.[33]||!face?.[263]||!face?.[152]||!face?.[234]||!face?.[454]||!masks.hairMask||(includeGarments&&!masks.clothingMask))throw Object.assign(Error('ตรวจความครบถ้วนของภาพไม่สำเร็จ กรุณาลองใหม่'),{code:'portrait_finish_incomplete'});
 const lx=face[33].x*W,ly=face[33].y*H,rx=face[263].x*W,ry=face[263].y*H,d=Math.hypot(rx-lx,ry-ly);
 if(d<8)throw Object.assign(Error('ใบหน้าเล็กเกินไปสำหรับตรวจผล กรุณาใช้รูปที่เห็นใบหน้าชัด'),{code:'portrait_finish_incomplete'});
 const evidence={};
 if(includeHair){
  const ex=(rx-lx)/d,ey=(ry-ly)/d,k=64/d,cx=(lx+rx)/2,cy=(ly+ry)/2;
  const normal=src=>{const c=canvasFor(256,320),ctx=c.getContext('2d');ctx.setTransform(k*ex,-k*ey,k*ey,k*ex,128-k*(ex*cx+ey*cy),144-k*(-ey*cx+ex*cy));ctx.drawImage(src,0,0);return ctx.getImageData(0,0,256,320).data};
  const normalY=point=>point?144+k*(-ey*(point.x*W-cx)+ex*(point.y*H-cy)):null;
  const normalPoint=(x,y)=>({x:128+k*(ex*(x-cx)+ey*(y-cy)),y:144+k*(-ey*(x-cx)+ex*(y-cy))});
  Object.assign(evidence,{pixels:normal(im),hair:normal(masks.hairMask),chinY:normalY(face[152]),faceTopY:normalY(face[10]),sourceBounds:[[0,0],[W,0],[W,H],[0,H]].map(([x,y])=>normalPoint(x,y))});
 }
 if(includeGarments){
  const scale=Math.min(1,384/Math.max(W,H)),w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale));
  const sample=src=>{const c=canvasFor(w,h),ctx=c.getContext('2d');ctx.drawImage(src,0,0,w,h);return ctx.getImageData(0,0,w,h).data};
  evidence.garments=inspectPortraitGarments({pixels:sample(im),clothing:sample(masks.clothingMask),width:w,height:h,chinY:face[152].y*h,faceWidth:Math.hypot((face[454].x-face[234].x)*w,(face[454].y-face[234].y)*h)});
 }
 return evidence;
}
const selectedHairEvidenceCache=new Map();
async function selectedHairEvidence(hairId){
 const selected=PRODUCTION_HAIR_CATALOG.find(item=>item.id===hairId);
 if(!selected||selected.hidden||selected.promptOnly)return null;
 const key=HAIR_DESIGN_VERSION+'|'+selected.src;
 if(!selectedHairEvidenceCache.has(key)){
  const pending=(async()=>{
   try{
    const response=await portraitFetch(selected.src+'?hair='+encodeURIComponent(HAIR_DESIGN_VERSION),{cache:'force-cache'},8000);
    if(!response.ok)return null;
    return await portraitCompletionEvidence(await response.blob());
   }catch{return null}
  })();
  selectedHairEvidenceCache.set(key,pending);
  pending.then(value=>{if(!value&&selectedHairEvidenceCache.get(key)===pending)selectedHairEvidenceCache.delete(key)});
 }
 return selectedHairEvidenceCache.get(key);
}
async function checkPortraitCompletion(originalFile,result,hairId){
 if([ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_HEAD_PORTRAIT_VERSION].includes(result.idpromPortraitComposition)){
  const image=await decodedPortraitImage(result),face=await portraitFaceLandmarks(result,image);
  if(!face?.[152]){
   if(!englishPreviewEnabled()){
    result.idpromQualityReviewNeeded=true;
    console.warn('Thai completed portrait face detection inconclusive; preserving image for review');
    return;
   }
   throw Error('No clear face was found in the generated portrait.');
  }
  if(result.idpromThaiRealFaceVersion===THAI_REAL_FACE_VERSION&&['short','gathered'].includes(selectedHairDesign(PRODUCTION_HAIR_CATALOG.find(h=>h.id===hairId))?.kind)){
   try{
    const compact=inspectThaiGatheredBun(await portraitCompletionEvidence(result,false));
    if(compact.retained)throw Object.assign(Error('AI ยังสร้างมวยผมหรือผมก้อนข้างคอ · เก็บภาพเดิมไว้'),{code:'selected_hairstyle_mismatch'});
    if(!compact.measurable)result.idpromQualityReviewNeeded=true;
   }catch(error){
    if(error?.code==='selected_hairstyle_mismatch')throw error;
    result.idpromQualityReviewNeeded=true;
   }
  }
  return; // Versioned English framing is fitted by its matching composition path.
 }
 const requestedHair=Boolean(hairId&&hairId!=='original');
 const compareSelected=requestedHair&&(originalFile.idpromStudioSourceReplacement===true||Boolean(result.idpromHairReferenceVersion));
 const compareUnchanged=requestedHair&&result.idpromStudioSkinVersion!==ORIGINAL_PORTRAIT_AI_VERSION;
 const selected=PRODUCTION_HAIR_CATALOG.find(item=>item.id===hairId);
 const gathered=result.idpromStudioSkinVersion===ORIGINAL_PORTRAIT_AI_VERSION&&(!requestedHair||selectedHairDesign(selected)?.kind==='gathered');
 let output;
 try{output=await portraitCompletionEvidence(result,true,{includeHair:compareSelected||compareUnchanged||gathered})}
 catch(error){
  // Failure to load the segmentation model is not proof of a bad AI photo.
  // Only an independently detected face can allow an inconclusive quality
  // review; definite garment/hairstyle mismatches remain rejected.
  const modelUnavailable=/model|segment|mediapipe|wasm|timeout|timed out|โหลดเครื่องมือ|เครื่องมือ.*ไม่พร้อม/i.test(String(error?.message||''))||
   ['PORTRAIT_MODEL_TIMEOUT','PORTRAIT_MODEL_UNAVAILABLE'].includes(error?.code);
  const missingEvidence=error?.code==='portrait_finish_incomplete'&&String(error.message).includes('ตรวจความครบถ้วน');
  if(!modelUnavailable&&!missingEvidence)throw error;
  const im=await decodedPortraitImage(result);
  const face=await portraitFaceLandmarks(result,im);
  if(!face?.[33]||!face?.[263]||!face?.[152])throw error;
  console.warn('Studio quality model did not provide all labels; keeping generated face for user review');
  result.idpromQualityReviewNeeded=true;
  return;
 }
 if(!output.garments?.measurable){
  // A segmentation measurement is not proof that AI generation failed.
  // Retain a completed image if the local quality checker is inconclusive.
  console.warn('Portrait clothing check inconclusive; retaining generated result');
  result.idpromQualityReviewNeeded=true;
  return;
 }
 if(output.garments.retained)throw Object.assign(Error('AI ยังตัดเสื้อเดิมออกไม่ครบ ผลนี้ยังไม่ผ่านการตรวจ กรุณาลองใหม่'),{code:'portrait_finish_incomplete'});
 if(gathered){
  const compact=inspectGatheredPortraitHair(output,{strict:result.idpromStudioSkinVersion==='studio-original-ai-v5-clear-gathered-v1'});
  if(!compact.measurable&&!englishPreviewEnabled()){
   // A missing mask measurement does not establish that the generated hair is wrong.
   result.idpromQualityReviewNeeded=true;
   console.warn('Thai Studio gathered-hair measurement inconclusive; retaining completed portrait');
  }else if(!compact.measurable||compact.retained)throw Object.assign(Error('AI ยังเก็บผมยาวข้างคอออกไม่ครบสำหรับทรงรวบ · เก็บภาพเดิมไว้ กรุณาลองสร้างใหม่'),{code:'selected_hairstyle_mismatch'});
 }
 if(requestedHair){
  if(compareSelected){
   const reference=await selectedHairEvidence(hairId);
   const comparison=reference?inspectSelectedPortraitHair(reference,output):null;
   if(comparison?.mismatch){
    if(englishPreviewEnabled())throw Object.assign(Error('ทรงผมที่ได้ยังไม่ตรงกับแบบที่เลือก · เก็บรูปและเลเยอร์เดิมไว้ กรุณาลองอีกครั้ง'),{code:'selected_hairstyle_mismatch'});
    // The eye-aligned catalogue mask is a heuristic, not an exact style match:
    // different heads, poses and transparent crops can change its fringe/length.
    // Thai Studio already presents the image for user review. Do not cancel
    // a completed job (or require another paid generation) on this signal alone.
    result.idpromQualityReviewNeeded=true;
    console.warn('Thai Studio catalogue hair review needed:',comparison.reason);
   }
  }
  // V5 already permits a selected style to resemble the upload. Its old
  // source-hair segmentation/comparison could not reject a result.
  if(compareUnchanged){
   const source=await portraitCompletionEvidence(originalFile),hair=inspectUnchangedPortraitHair(source,output);
   if(hair.unchanged)throw Object.assign(Error('AI ยังคืนทรงผมเดิมโดยแทบไม่เปลี่ยนแปลง ผลนี้ยังไม่ผ่านการตรวจ กรุณาลองใหม่'),{code:'portrait_finish_incomplete'});
  }
 }
}

const femaleMakeupGuideCache=new WeakMap(),femaleMakeupMasterKeys=new WeakMap();
let femaleMakeupMasterSequence=0;
function femaleMakeupReferenceKey(master){
 if(!master||typeof master!=='object')return '';
 if(!femaleMakeupMasterKeys.has(master))femaleMakeupMasterKeys.set(master,'makeup-anchor-'+(++femaleMakeupMasterSequence));
 return femaleMakeupMasterKeys.get(master);
}
async function femaleMakeupReference(master){
 let pending=femaleMakeupGuideCache.get(master);
 if(!pending){
  pending=(async()=>{
   const image=await decodedPortraitImage(master),W=image.naturalWidth,H=image.naturalHeight;
   const face=(await getLandmarker()).detect(image).faceLandmarks?.[0],ids=[10,33,263,152,234,454,70,300,105,334];
   if(!face||ids.some(id=>!Number.isFinite(face[id]?.x)||!Number.isFinite(face[id]?.y)))throw Error('เตรียมโทนแต่งหน้าเดิมไม่สำเร็จ · รูปเดิมยังอยู่ กรุณาลองอีกครั้ง');
   const eye=Math.hypot((face[263].x-face[33].x)*W,(face[263].y-face[33].y)*H);
   const left=Math.max(0,Math.min(face[234].x,face[454].x,face[33].x)*W-eye*.16),right=Math.min(W,Math.max(face[234].x,face[454].x,face[263].x)*W+eye*.16);
   const top=Math.max(0,Math.min(...[10,70,300,105,334].map(id=>face[id].y))*H-eye*.06),bottom=Math.min(H,face[152].y*H+eye*.95);
   const width=right-left,height=bottom-top;
   if(eye<8||width<16||height<16)throw Error('ใบหน้าเล็กเกินไปสำหรับเก็บโทนแต่งหน้าเดิม · กรุณาใช้รูปที่เห็นใบหน้าชัด');
   const masks=await getV192MasterMasks(master,image);
   if(!masks.hairMask)throw Error('แยกผมออกจากตัวอย่างแต่งหน้าเดิมไม่สำเร็จ · รูปเดิมยังอยู่ กรุณาลองอีกครั้ง');
   const scale=Math.min(1,512/Math.max(width,height)),w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
   const guide=canvasFor(w,h),ctx=guide.getContext('2d',{willReadFrequently:true});
   ctx.fillStyle='#d5d5d5';ctx.fillRect(0,0,w,h);ctx.drawImage(image,left,top,width,height,0,0,w,h);
   const mask=canvasFor(w,h),mx=mask.getContext('2d',{willReadFrequently:true});mx.drawImage(masks.hairMask,left,top,width,height,0,0,w,h);
   const frame=ctx.getImageData(0,0,w,h),hair=mx.getImageData(0,0,w,h).data;
   // This small reference carries cosmetics only. Hide old fringe/hair so it
   // cannot override the selected haircut; never paste it onto output pixels.
   for(let i=0;i<frame.data.length;i+=4)if(hair[i+3]>=96){frame.data[i]=frame.data[i+1]=frame.data[i+2]=213;frame.data[i+3]=255}
   ctx.putImageData(frame,0,0);
   const reference=guide.toDataURL('image/jpeg',.9);
   if(!reference.startsWith('data:image/jpeg;base64,')||reference.length>512*1024)throw Error('ตัวอย่างแต่งหน้าเดิมมีขนาดไม่เหมาะสม · รูปเดิมยังอยู่ กรุณาลองอีกครั้ง');
   return reference;
  })();
  femaleMakeupGuideCache.set(master,pending);
  pending.catch(()=>{if(femaleMakeupGuideCache.get(master)===pending)femaleMakeupGuideCache.delete(master)});
 }
 return pending;
}
function validateFemaleMakeupReference(reference){
 if(typeof reference!=='string'||reference.length>512*1024||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(reference))throw Error('ตัวอย่างแต่งหน้าเดิมไม่ถูกต้อง · รูปเดิมยังอยู่ กรุณาลองอีกครั้ง');
 return reference;
}
const uploadGenerationScopes=new WeakMap();let uploadGenerationSequence=0;
function uploadGenerationScope(file){if(!uploadGenerationScopes.has(file))uploadGenerationScopes.set(file,'upload-'+(++uploadGenerationSequence));return uploadGenerationScopes.get(file)}
const englishHeadSegmentationCache=new WeakMap();
async function englishHeadLabels(image){
 let pending=englishHeadSegmentationCache.get(image);
 if(!pending){pending=(async()=>{let mask;try{mask=(await getPersonSegmenter()).segment(image)?.categoryMask;return mask?{width:mask.width,height:mask.height,data:mask.getAsUint8Array().slice()}:null}catch{return null}finally{mask?.close?.()}})();englishHeadSegmentationCache.set(image,pending)}
 return pending;
}
async function createEnglishNeckClipMask({source,face,uniform,uniformPixels,headFrame,garmentFrame}){
 const im=typeof source==='string'?await decodedStudioImage(source):await decodedPortraitImage(source),width=im.naturalWidth||im.width,height=im.naturalHeight||im.height,labels=await englishHeadLabels(im),mask=englishNeckClipAlpha({width,height,labels,chinY:face[152].y*height,uniform,uniformPixels,headFrame,garmentFrame}),c=canvasFor(width,height),x=c.getContext('2d'),frame=x.createImageData(width,height);
 try{for(let i=0;i<mask.length;i++){frame.data[i*4]=frame.data[i*4+1]=frame.data[i*4+2]=255;frame.data[i*4+3]=mask[i]}x.putImageData(frame,0,0);return c.toDataURL('image/png')}finally{c.width=c.height=1}
}
// A complete English AI portrait has its old outfit baked into the pixels.
 // When a user selects a native PNG, retain just the actual face, neck and
 // intended hair; otherwise the previous jacket would show through new lapels.
async function prepareEnglishBodyOutfitClip(head){
 const source=head.studioSkinBaseSource||head.source,im=await decodedStudioImage(source),width=im.naturalWidth||im.width,height=im.naturalHeight||im.height;
 const face=await measureStudioSuitFace(im),labels=await englishHeadLabels(im),c=canvasFor(width,height),x=c.getContext('2d',{willReadFrequently:true});
 try{
  x.drawImage(im,0,0);
  const pixels=x.getImageData(0,0,width,height).data,alpha=englishHeadCutoutAlpha(pixels,width,height,face,labels),mask=x.createImageData(width,height);
  for(let i=0;i<alpha.length;i++){mask.data[i*4]=255;mask.data[i*4+1]=255;mask.data[i*4+2]=255;mask.data[i*4+3]=alpha[i]?255:0}
  x.putImageData(mask,0,0);return c.toDataURL('image/png');
 }finally{c.width=c.height=1}
}
async function prepareEnglishHeadOutfitClip(head,uniformSource,headFrame,garmentFrame){
 if(head?.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION)return prepareEnglishBodyOutfitClip(head);
 const source=head.studioSkinBaseSource||head.source,[image,garment]=await Promise.all([decodedStudioImage(source),decodedStudioImage(uniformSource)]),face=await measureStudioSuitFace(image),c=canvasFor(garment.naturalWidth||garment.width,garment.naturalHeight||garment.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(garment,0,0);
 try{const pixels=x.getImageData(0,0,c.width,c.height).data,uniform=measureUniformAnchors(pixels,c.width,c.height);return createEnglishNeckClipMask({source,face,uniform,uniformPixels:pixels,headFrame,garmentFrame})}finally{c.width=c.height=1}
}

async function cleanEnglishHeadPair(blob){
 const image=await decodedPortraitImage(blob),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height,face=await portraitFaceLandmarks(blob,image),c=canvasFor(width,height),x=c.getContext('2d',{willReadFrequently:true});
 try{
  const labels=await englishHeadLabels(image);
  x.drawImage(image,0,0);const frame=x.getImageData(0,0,width,height),alpha=englishHeadCutoutAlpha(frame.data,width,height,face,labels);let changed=false;
  for(let i=0;i<alpha.length;i++)if(frame.data[i*4+3]!==alpha[i]){frame.data[i*4+3]=alpha[i];changed=true}
  if(!changed)return blob;
  x.putImageData(frame,0,0);const result=copyStudioSkinBlobMetadata(blob,await canvasPng(c));
  if(blob.idpromAiMakeupBlob){const makeup=await decodedPortraitImage(blob.idpromAiMakeupBlob);if((makeup.naturalWidth||makeup.width)!==width||(makeup.naturalHeight||makeup.height)!==height)throw Error('Makeup portrait dimensions do not match');x.clearRect(0,0,width,height);x.drawImage(makeup,0,0);const m=x.getImageData(0,0,width,height);for(let i=0;i<alpha.length;i++)m.data[i*4+3]=alpha[i];x.putImageData(m,0,0);result.idpromAiMakeupBlob=await canvasPng(c)}
  return result;
 }finally{c.width=c.height=1}
}

async function balanceEnglishPortrait(blob,onStatus,assertCurrent=assertProcessActive){
 if(blob.idpromEnglishHeadBalanceVersion===ENGLISH_HEAD_BALANCE_VERSION)return blob;
 let canvas;
 try{
  const image=await decodedPortraitImage(blob),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height,face=await portraitFaceLandmarks(blob,image);canvas=canvasFor(width,height);const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);const frame=ctx.getImageData(0,0,width,height),plan=planEnglishHeadBalance(frame.data,width,height,face);let makeupFrame=null;
  if(!plan.applied){blob.idpromEnglishHeadBalanceCheck={reason:plan.reason,metrics:plan.metrics};return blob;}
  assertCurrent();onStatus?.('balancing');
  let labels=null,mask;
  try{const segmenter=await getPersonSegmenter(),segmented=segmenter.segment(image);mask=segmented?.categoryMask;if(mask)labels={width:mask.width,height:mask.height,data:mask.getAsUint8Array().slice()}}catch{}finally{mask?.close?.()}
  if(!labels?.data){assertCurrent();blob.idpromEnglishHeadBalanceCheck={reason:'unavailable'};return blob;}
  assertCurrent();frame.data.set(applyEnglishHeadBalance(frame.data,width,height,plan,labels));ctx.putImageData(frame,0,0);
  const result=copyStudioSkinBlobMetadata(blob,await canvasPng(canvas));result.idpromPreviewProjection={width:transform.width,height:transform.height,angle:transform.angle};
  if(blob.idpromAiMakeupBlob){const im=await decodedPortraitImage(blob.idpromAiMakeupBlob);if((im.naturalWidth||im.width)!==width||(im.naturalHeight||im.height)!==height)throw Error('Makeup portrait dimensions do not match');ctx.clearRect(0,0,width,height);ctx.drawImage(im,0,0);makeupFrame=ctx.getImageData(0,0,width,height);const paired=makeupFrame;paired.data.set(applyEnglishHeadBalance(paired.data,width,height,plan,labels));for(let i=3;i<paired.data.length;i+=4)paired.data[i]=frame.data[i];ctx.putImageData(paired,0,0);result.idpromAiMakeupBlob=await canvasPng(canvas)}
  assertCurrent();result.idpromEnglishHeadBalanceVersion=ENGLISH_HEAD_BALANCE_VERSION;result.idpromEnglishHeadBalancePlan=plan;result.idpromEnglishHeadBalance={scale:plan.scale,faceRatioBefore:plan.metrics.faceRatio,faceRatioAfter:plan.faceRatioAfter,headRatioBefore:plan.metrics.headRatio,headRatioAfter:plan.headRatioAfter};
  return result;
 }catch(error){assertCurrent();blob.idpromEnglishHeadBalanceCheck={reason:'unavailable'};return blob}
 finally{if(canvas)canvas.width=canvas.height=1}
}

async function balanceExistingEnglishPortraitLayer(head,{assertCurrent=()=>{}}={}){
 if(head.englishHeadBalanceVersion===ENGLISH_HEAD_BALANCE_VERSION)return {applied:false,reason:'balanced'};
 const source=head.studioSkinBaseSource||head.source,blob=await(await fetch(source)).blob();assertCurrent();
 if(head.aiMakeupSource)blob.idpromAiMakeupBlob=await(await fetch(head.aiMakeupSource)).blob();
 const result=await balanceEnglishPortrait(blob,null,assertCurrent);assertCurrent();
 if(result===blob)return {applied:false,reason:blob.idpromEnglishHeadBalanceCheck?.reason||'unmeasurable'};
 const encode=value=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(value)});
 const natural=await encode(result),makeup=result.idpromAiMakeupBlob?await encode(result.idpromAiMakeupBlob):null;
 const useMakeup=makeup&&portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle)!=='natural',display=useMakeup?makeup:natural;
 const image=await decodedPortraitImage(result),face=await portraitFaceLandmarks(result,image),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
 assertCurrent();return {applied:true,patch:{source:display,studioSkinBaseSource:natural,...(makeup?{aiMakeupSource:makeup}:{}),processedOriginalSource:display,mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,makeupBaseSource:null,makeupCleanBaseSource:null,makeupFullSource:null,englishHeadBalanceVersion:ENGLISH_HEAD_BALANCE_VERSION,englishHeadBalance:result.idpromEnglishHeadBalance,portraitFramingVersion:(head.englishStudioFinishVersion===ENGLISH_TEMPLATE_BODY_FINISH_VERSION||head.englishStudioFinishVersion===ENGLISH_FEMALE_MATCHED_PROPORTION_VERSION||head.englishStudioFinishVersion===ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION)?ENGLISH_TEMPLATE_BODY_FRAMING_VERSION:ENGLISH_BODY_FRAMING_VERSION,...(face?.[152]&&face?.[234]&&face?.[454]?{studioSkinGeometry:{width,height,chinY:face[152].y*height,faceCX:(face[234].x+face[454].x)/2*width,faceWidth:Math.hypot((face[454].x-face[234].x)*width,(face[454].y-face[234].y)*height)}}:{})}};
}

// Reuse the SAME immutable, wallet-owned AI job for the opposite female
// finish. The server enforces identical hair/outfit and exactly two finishes,
// so this action never reserves a second generation credit.
async function requestFreeFemaleAlternate(jobId,finish,hairId,templatePath,onStatus,operation,{recoverExistingJob=false}={}){
 if(!/^job_[a-f0-9]{36}$/.test(jobId))throw Error('ไม่พบสิทธิ์รูปเดิม กรุณาเปิดรูปที่สร้างแล้วอีกครั้ง');
 let wasReady=false;
 if(!recoverExistingJob){
  const request=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(jobId)+'/finish',{
   method:'POST',headers:{'Content-Type':'application/json',...(operation?.headers||walletHeaders())},
   body:JSON.stringify({finish,hairId:hairId||'original',templatePath:templatePath||''}),cache:'no-store',signal:operation?.readController?.signal
  },20000);
  if(![200,202].includes(request.status)){
   const body=await request.json().catch(()=>({}));
   throw Object.assign(Error(body.message||(body.error==='finish_not_eligible'?'แบบแต่งหน้าเดิมไม่ตรงกับรูปหรือชุดที่เลือก กรุณาเปิดงานเดิมก่อน':'ยังสร้างแบบแต่งหน้าจากรูปเดิมไม่ได้ กรุณาลองอีกครั้ง')),{code:body.error||'alternate_finish_unavailable',status:request.status});
  }
  wasReady=request.status===200;
 }
 const deadline=Date.now()+15*60*1000;
 for(;;){
  assertProcessActive(operation);
  const j=await readExistingAiJob(jobId,'','poll_job','json',operation);
  if(j.status!=='completed')throw Error('งานรูปต้นฉบับยังไม่พร้อม');
  if(j.femaleFinishSingleVersion!==FEMALE_SINGLE_FINISH_VERSION)throw Error('รูปเดิมไม่รองรับการสร้างการแต่งหน้าแยกกันฟรี');
  if(finish===j.femaleEyeStyle||j.alternateFinish===finish&&j.alternateFinishStatus==='completed')break;
  if(j.alternateFinishStatus==='failed')throw Error('ตัดต่อภาพอีกแบบไม่สำเร็จ รูปเดิมยังอยู่และไม่เสียเครดิต');
  if(recoverExistingJob&&j.alternateFinish!==finish)throw Object.assign(Error('ยังไม่พบผลเดิมของภาพแบบนี้'),{code:'AI_EXISTING_JOB_CHECK_FAILED'});
  if(Date.now()>deadline)throw Object.assign(Error('ระบบกำลังประมวลผลอีกแบบ กรุณาเปิดงานเดิมเพื่อรับผล'),{code:'AI_JOB_POLL_TIMEOUT'});
  onStatus?.('processing',j.alternateFinishStatus==='processing'?'makeup':'generation');
  await waitForPortraitOperation(900,operation);
 }
 const [response,rights]=await Promise.all([
  readExistingAiJob(jobId,'/result?finish='+encodeURIComponent(finish),'fetch_result','blob',operation),
  retryExistingAiJobRead(jobId,'verify_rights',()=>verifyOutputRights(jobId,operation),operation)
 ]);
 let blob=response.blob;
 const job=await readExistingAiJob(jobId,'','poll_job','json',operation);
 if([ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_HEAD_PORTRAIT_VERSION].includes(job.portraitComposition)){
  blob.idpromPortraitComposition=job.portraitComposition;
  if(job.englishStudioFinishVersion)blob.idpromEnglishStudioFinishVersion=job.englishStudioFinishVersion;
 }else blob=await levelPortraitCutout(blob);
 if(job.studioSkinVersion===ORIGINAL_PORTRAIT_AI_VERSION)markOriginalPortraitAiFinish(blob,finish,job.studioSkinVersion);
 if(finish==='natural')blob.idpromNaturalStudioSkinVersion=NATURAL_STUDIO_SKIN_VERSION;
 blob.idpromJobId=jobId;blob.idpromProtectedPreview=response.protectedPreview;blob.idpromSelectedFinish=finish;blob.idpromTrial=!rights.unlocked;blob.idpromFullEdit=rights.fullEdit;blob.idpromReused=true;
 if(job.thaiPortraitPolishVersion)blob.idpromThaiPortraitPolishVersion=job.thaiPortraitPolishVersion;
 if(job.thaiRealFaceVersion)blob.idpromThaiRealFaceVersion=job.thaiRealFaceVersion;
 if(isKnownThaiHeadVersion(job.thaiFemaleHeadSizeVersion))blob.idpromThaiFemaleHeadSizeVersion=job.thaiFemaleHeadSizeVersion;
 if(job.thaiBodyGeometryVersion){blob.idpromBodyGeometryVersion=job.thaiBodyGeometryVersion;blob.idpromBodyReference=parseThaiBodyReference(job.thaiBodyReference);}
 blob.idpromFemaleFinishSingleVersion=FEMALE_SINGLE_FINISH_VERSION;
 if(finish==='makeup'){
  blob.idpromMakeupPolicyVersion=job.femaleEyeStyle==='makeup'?job.makeupPolicyVersion||null:job.alternateMakeupPolicyVersion||null;
  console.info('Makeup result provenance',{route:recoverExistingJob||wasReady?'stored-result':'alternate-generation',makeupPolicyVersion:blob.idpromMakeupPolicyVersion,expected:MAKEUP_STUDIO_RETOUCH_VERSION});
 }
 if(operation)operation.serverCompleted=true;
 onStatus?.('completed');
 return blob;
}
async function aiFinishPortrait(originalFile,hairId,options={}){
 const operation=activeProcessOperation;
 const assertCurrentOperation=()=>{assertProcessActive(operation);if(activeProcessOperation!==operation)throw cancelledProcessError()};
 const template=options.templatePath||options.jobContext?.uniformTemplate||'';
 const gender=options.portraitMode||originalFile.idpromPortraitMode||PRODUCTION_HAIR_CATALOG.find(h=>h.id===hairId)?.gender||(/female|woman|women/i.test(template)?'female':/male|man|men/i.test(template)?'male':'female');
 const thaiWholeOutfit=!englishPreviewEnabled()&&isThaiOutfitPath(template)&&!options.manualOutfitFallback;
 if(thaiWholeOutfit)options={...options,freeOppositeFinish:false,keepCurrentHair:false,preserveHairJobId:'',bodyReferenceBlob:null,thaiBodyReference:null};
 const maleFullOutfit=gender==='male'&&(thaiWholeOutfit||englishPreviewEnabled()&&Boolean(template)&&!options.manualOutfitFallback);
 if(maleFullOutfit)options={...options,keepCurrentHair:false,preserveHairJobId:'',bodyReferenceBlob:null,thaiBodyReference:null};
 options={...options,portraitMode:gender,requiresSegmentation:!(englishPreviewEnabled()||thaiWholeOutfit),femaleEyeStyle:gender==='female'?(thaiWholeOutfit?'makeup':portraitFinishChoice(options.femaleEyeStyle,originalFile.idpromFemaleEyeStyle)):'natural'};
 const requestedFinish=options.femaleEyeStyle;
 // New jobs produce the selected finish, not an automatic Natural+Makeup pair.
 // Every new generation starts from the upload; never inherit a generated finish.
 options={...options,femaleMakeupReference:null,femaleFinishProfile:null};
 const scope=currentResultCacheScope(),digest=await resultSourceDigest(originalFile);
 const makeupGuideKey='upload-adaptive-korean-v1';
 const neckline=null; // Current pipeline uses a fixed neck cutout; no template segmentation before AI.
 const firstPortrait=(!hairId||hairId==='original')&&options.creditKind!=='hairstyle';
 const key=JSON.stringify([SINGLE_PASS_PORTRAIT_VERSION,...thaiFemaleGuideCacheRevision(thaiWholeOutfit,gender,template),...(maleFullOutfit?academicUniformDetailsRevision(template):[]),...maleLabCacheRevision((thaiWholeOutfit||englishPreviewEnabled()&&Boolean(template)&&!options.manualOutfitFallback)&&!options.keepCurrentHair,gender),...(thaiWholeOutfit&&gender==='female'?['complete-lab-process-pro-v16']:[]),...(!englishPreviewEnabled()&&gender==='female'?[THAI_FEMALE_HEAD_SIZE_VERSION]:[]),...(thaiWholeOutfit?[THAI_OUTFIT_APPEARANCE_VERSION,THAI_SINGLE_COLLAR_VERSION,THAI_REAL_FACE_VERSION,THAI_COLLARLESS_VERSION]:[]),...(thaiWholeOutfit?['complete-garment-rear-hair-v2']:[]),...(thaiWholeOutfit?[THAI_REAR_HAIR_SHORT_NECK_VERSION]:[]),...(englishPreviewEnabled()&&gender==='female'&&template===ENGLISH_CIVIL_SERVICE_TEMPLATE?[ENGLISH_CIVIL_SERVICE_FABRIC_VERSION]:[]),gender==='female'?SINGLE_PASS_SKIN_QUALITY_VERSION:'male-unchanged',...(gender==='female'&&options.femaleEyeStyle==='makeup'?[MAKEUP_STUDIO_RETOUCH_VERSION]:[]),englishPreviewEnabled()?ENGLISH_OUTFIT_FIDELITY_VERSION+':'+ENGLISH_BODY_PORTRAIT_VERSION+':'+ENGLISH_TEMPLATE_BODY_FRAMING_VERSION+':'+englishTemplateBodyFinishForGender(gender)+':'+(gender==='female'&&(!hairId||hairId==='original')&&!options.keepCurrentHair?ENGLISH_AUTO_HAIR_VERSION:'en-western-business-auto-hair-v1'):thaiWholeOutfit?THAI_OUTFIT_AI_VERSION+':'+ENGLISH_OUTFIT_FIDELITY_VERSION+':'+ENGLISH_BODY_PORTRAIT_VERSION+':'+ENGLISH_TEMPLATE_BODY_FRAMING_VERSION+':'+englishTemplateBodyFinishForGender(gender):gender==='female'?'head-only:'+THAI_NECK_BACKING_VERSION:'head-only',gender==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(hairId),'download-v1',uploadGenerationScope(originalFile),'garment-alpha-v1',options.keepCurrentHair?'keep-current-hair:'+String(options.preserveHairJobId||'input'):'catalogue-hair',AI_MAKEUP_PAIR_VERSION,...(englishPreviewEnabled()?[ENGLISH_MAKEUP_LIGHT_LOCK_VERSION]:[]),makeupGuideKey,originalFile.idpromStudioSourceReplacement===true?'replacement-identity-v1':'initial',gender==='male'?'combined-seedream-server4-catalog34-male-shave-v19-measured-roll':options.femaleEyeStyle==='makeup'?'combined-seedream-server4-catalog34-makeup-source-eye-lock-v32-no-local-tone-measured-roll':'combined-seedream-server4-catalog34-eye-choice-v19-measured-roll',scope,digest,hairId||'original',options.portraitMode,options.femaleEyeStyle,neckline,template,...(options.femaleEyeStyle==='soft-rosy-v1'?['soft-radiance-korean-brows-v7']:[]),...(['korean-rosy-v1','soft-rosy-v1'].includes(options.femaleEyeStyle)?[options.templatePath||'']:[]),...(gender==='female'&&options.femaleEyeStyle==='natural'?[NATURAL_STUDIO_SKIN_VERSION]:[]),...(gender==='female'?[ORIGINAL_PORTRAIT_AI_VERSION,'native-aspect-hair-edges-v1']:[])]);
 const freshThaiRequest=!englishPreviewEnabled();
 if(options.creditKind==='hairstyle'&&gender!=='female'&&!maleFullOutfit)portraitResultCache.delete(key);
 assertCurrentOperation();
 const generatePortrait=async()=>{
  assertCurrentOperation();
  if(thaiWholeOutfit&&options.bodyReferenceBlob){
   try{options.thaiBodyReference=parseThaiBodyReference(await measureThaiBodyGeometry(options.bodyReferenceBlob),{strict:true})}catch{options.thaiBodyReference=null}
   assertCurrentOperation();
  }
  let result=await aiFinishPortraitUncached(originalFile,hairId,options,neckline);
  assertCurrentOperation();
  if(thaiWholeOutfit&&gender==='female'||result.idpromMaleLabProcessVersion===MALE_LAB_PROCESS_VERSION){
   result.idpromPortraitComposition=ENGLISH_BODY_PORTRAIT_VERSION;
   if(result.idpromEnglishFramingVersion!=='seedream-lab-preframed-v1')result.idpromEnglishFramingVersion='seedream-lab-native-frame-v1';
   return result;
  }
  const bodyPortrait=englishPreviewEnabled()||thaiWholeOutfit;
  if(bodyPortrait){if(result.idpromPortraitComposition===ENGLISH_HEAD_PORTRAIT_VERSION){result=await cleanEnglishHeadPair(result);result.idpromEnglishFramingVersion=ENGLISH_HEAD_PLACEMENT_VERSION}else{result.idpromPortraitComposition=ENGLISH_BODY_PORTRAIT_VERSION;result.idpromEnglishFramingVersion=isEnglishTemplateBodyFinish(result.idpromEnglishStudioFinishVersion)?ENGLISH_TEMPLATE_BODY_FRAMING_VERSION:ENGLISH_BODY_FRAMING_VERSION}assertCurrentOperation();}
  assertCurrentOperation();
  const cleaned=bodyPortrait?result:await cleanPortraitClothing(result);
  assertCurrentOperation();
  let finished=cleaned;
  if(bodyPortrait&&([ENGLISH_STUDIO_FINISH_VERSION,ENGLISH_HEAD_FINISH_VERSION].includes(finished.idpromEnglishStudioFinishVersion)||isEnglishTemplateBodyFinish(finished.idpromEnglishStudioFinishVersion))&&finished.idpromAiMakeupBlob){
   // The completed server pair already has identical alpha. Keep its geometry.
   // Keep its lossless native PNG instead of decoding/repainting it once more.
   finished.idpromAiMakeupSource=await blobDataURL(finished.idpromAiMakeupBlob);delete finished.idpromAiMakeupBlob;
  }else if(gender==='female'&&finished.idpromAiMakeupBlob){
   const natural=await decodedPortraitImage(finished),im=await decodedPortraitImage(finished.idpromAiMakeupBlob);
   const W=natural.naturalWidth||natural.width,H=natural.naturalHeight||natural.height,canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(im,0,0,W,H);const makeup=ctx.getImageData(0,0,W,H).data;
   ctx.clearRect(0,0,W,H);ctx.drawImage(natural,0,0);const frame=ctx.getImageData(0,0,W,H);
   frame.data.set(useAiMakeupPixels({natural:frame.data,makeup,width:W,height:H}));ctx.putImageData(frame,0,0);
   finished.idpromAiMakeupSource=canvas.toDataURL('image/png');delete finished.idpromAiMakeupBlob;
  }
  // Do not re-run Natural-base cosmetics over the AI's already completed
  // Makeup PNG. Its original Natural base is intentionally NOT stored in
  // the new single-finish protocol, so local post-cosmetics cannot run.
  // Preserve exactly the delivered Makeup pixels, alpha, hair and outfit.
  if(gender==='female'&&!thaiWholeOutfit&&[STUDIO_SKIN_WORKFLOW_VERSION,ORIGINAL_PORTRAIT_AI_VERSION].includes(finished.idpromStudioSkinVersion)&&!isCompletedServerMakeup(finished,options.femaleEyeStyle)){
   const image=await decodedPortraitImage(finished),face=await portraitFaceLandmarks(finished,image),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
   if(!face?.[152]||!face?.[234]||!face?.[454])throw Error('ตรวจตำแหน่งคางในผลลัพธ์ไม่ได้ กรุณาลองรูปหน้าตรง');
   finished.idpromStudioSkinGeometry={width,height,chinY:face[152].y*height,faceCX:(face[234].x+face[454].x)/2*width,faceWidth:Math.hypot((face[454].x-face[234].x)*width,(face[454].y-face[234].y)*height)};
   finished=await finishSharedStudioSkin(finished,{style:options.femaleEyeStyle,encodeBase:async blob=>{if(bodyPortrait&&([ENGLISH_STUDIO_FINISH_VERSION,ENGLISH_HEAD_FINISH_VERSION].includes(blob.idpromEnglishStudioFinishVersion)||isEnglishTemplateBodyFinish(blob.idpromEnglishStudioFinishVersion)))return blobDataURL(blob);if(blob.type==='image/png')return blobDataURL(blob);const image=await decodedPortraitImage(blob),native=canvasFor(image.naturalWidth||image.width,image.naturalHeight||image.height);native.getContext('2d').drawImage(image,0,0);try{return native.toDataURL('image/png')}finally{native.width=1;native.height=1}},prepare:async source=>{const url=URL.createObjectURL(source);try{return await prepareStudioMakeup(url)}finally{URL.revokeObjectURL(url)}},toBlob:canvasPng,signal:{get aborted(){return Boolean(operation?.cancelled||activeProcessOperation!==operation)}}});
  }
  // Legacy makeup retains its existing selective finish. The new rosy look
  // uses AI skin refinement and soft light, without a separate face overlay.
  if(gender==='female'&&!thaiWholeOutfit&&options.femaleEyeStyle==='makeup'&&finished.idpromStudioSkinVersion!==STUDIO_SKIN_WORKFLOW_VERSION&&!isOriginalPortraitAiRequest({studioSkinVersion:finished.idpromStudioSkinVersion}))finished=await finishFemaleMakeupSoftFocusBlob(finished);
  assertCurrentOperation();
  return finished;
 };
 const cached=freshThaiRequest||options.recoverExistingJob?{value:await generatePortrait(),reused:false}:await portraitResultCache.get(key,generatePortrait);
 // New Thai full-outfit images must preserve the original cheek/jaw width and
 // face aspect. Show completed Thai images with a review flag if needed.
 try{
  if(thaiWholeOutfit&&gender!=='female'&&cached.value.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
   try{
    // Validate only newly generated pixels. Accepted cache restores remain instant
    // and are never invalidated or silently submitted for another AI generation.
    await checkNewThaiBodyGeometry({result:cached.value,reused:cached.reused,reference:options.thaiBodyReference||cached.value.idpromBodyReference,gender,measure:measureThaiBodyGeometry});
    const original=await portraitFaceMetrics(originalFile);
    const generated=await portraitFaceMetrics(cached.value);
    const faceLock=compareThaiFaceShape(original,generated);
    const triage=triageThaiFaceShape(original,generated);
    if(cached.value.idpromThaiRealFaceVersion===THAI_REAL_FACE_VERSION){
     const eyeLock=compareThaiEyeIdentity(original?.eyeIdentity,generated?.eyeIdentity);
     const frontalPose=usesThaiFrontalPose({thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,thaiFemaleHeadSizeVersion:cached.value.idpromThaiFemaleHeadSizeVersion,femaleEyeStyle:options.femaleEyeStyle},gender);
     if(frontalPose){
      if(eyeLock.action==='reject'||triage.action==='reject'){const error=Error('AI เปลี่ยนโครงหน้าหรือดวงตาจากต้นฉบับ · เก็บรูปเดิมไว้');error.code='face_proportion_changed';throw error;}
      if(!faceLock.ok)cached.value.idpromQualityReviewNeeded=true;
     }else{
     if((!faceLock.ok&&faceLock.reason==='face_geometry_changed')||eyeLock.action==='reject'){
      const error=Error('AI เปลี่ยนโครงหน้าหรือดวงตาจากต้นฉบับ · เก็บรูปเดิมไว้');error.code='face_proportion_changed';throw error;
     }
     }
     if(eyeLock.action==='review')cached.value.idpromQualityReviewNeeded=true;
    }
    if(triage.action==='review'){
     cached.value.idpromQualityReviewNeeded=true;
     console.warn('Thai face geometry needs human review',faceLock.reason);
    }else if(triage.action==='reject'){
     const error=Error('AI ปรับโครงหน้าต่างจากรูปต้นฉบับ · เก็บรูปเดิมไว้');
     error.code='face_proportion_changed';throw error;
    }
   }catch(error){
    if(error?.code==='face_proportion_changed')throw error;
    cached.value.idpromQualityReviewNeeded=true;
   }
  }
  if(gender!=='female'&&![ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_HEAD_PORTRAIT_VERSION].includes(cached.value.idpromPortraitComposition))
   await checkPortraitProportions(originalFile,cached.value);
  if(!(thaiWholeOutfit&&gender==='female')&&cached.value.idpromMaleLabProcessVersion!==MALE_LAB_PROCESS_VERSION)await checkPortraitCompletion(originalFile,cached.value,hairId);
  assertCurrentOperation();
 }catch(error){
  assertCurrentOperation();
  if(!englishPreviewEnabled()){
   cached.value.idpromQualityReviewNeeded=true;
   console.warn('Thai portrait ready for review',error?.code||error?.name||'quality_check');
  }else{
   if(!error.idpromProcessStage)error.idpromProcessStage='quality_check';
   const definiteQualityReject=['portrait_finish_incomplete','selected_hairstyle_mismatch','face_proportion_changed'].includes(error?.code)||
    /No clear face was found|ไม่พบใบหน้าในผลลัพธ์|ตรวจ.*ใบหน้า.*ไม่พบ/i.test(String(error?.message||''));
   if(operation&&definiteQualityReject)operation.qualityRejected=true;
   else if(operation?.serverCompleted)error.idpromRecoverableJob=true;
   portraitResultCache.delete(key);throw error;
  }
 }
 if(gender==='female'&&options.femaleEyeStyle==='natural')cached.value.idpromNaturalStudioSkinVersion=NATURAL_STUDIO_SKIN_VERSION;
 if(firstPortrait)cached.value.idpromPortraitCacheKey=key;
 const finishRequested=async base=>{
  if(thaiWholeOutfit||gender!=='female'||!sharedStudioSkinSource(base))return base;
  // Natural was already finished before caching. Copy its exact bytes and
  // metadata rather than decode and rebuild the identical base a second time.
  if(requestedFinish==='natural'&&base.idpromFemaleEyeStyle==='natural'&&base.idpromNaturalStudioSkinVersion===NATURAL_STUDIO_SKIN_VERSION){
   const finished=copyStudioSkinBlobMetadata(base,base.slice(0,base.size,base.type));
   portraitGeometryBases.set(finished,base);
   return finished;
  }
  try{
   const finished=await finishSharedStudioSkin(base,{style:requestedFinish,prepare:prepareSharedPortraitMakeup,toBlob:canvasPng,signal:{get aborted(){return Boolean(operation?.cancelled||activeProcessOperation!==operation)}}});
   assertCurrentOperation();
   portraitGeometryBases.set(finished,base);
   return finished;
  }catch(error){if(operation?.cancelled||activeProcessOperation!==operation)portraitResultCache.delete(key);throw error}
 };
 if(cached.reused){
  // Recheck current entitlement: a trial may have been purchased since caching.
  // Never reuse an old watermark decision or grant rights from memory alone.
  const jobId=cached.value.idpromJobId;
  if(!jobId)throw Error('ตรวจเครดิตรูปเดิมไม่สำเร็จ');
  const verified=await verifyOutputRights(jobId);
  assertCurrentOperation();
  if(verified.checked===false||typeof verified.unlocked!=='boolean')throw Error(verified.message||'ยังตรวจสอบเครดิตรูปเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่จำเป็นต้องชำระเงินซ้ำ');
  const result=copyStudioSkinBlobMetadata(cached.value,cached.value.slice(0,cached.value.size,cached.value.type));
  result.idpromJobId=jobId;result.idpromTrial=!verified.unlocked;result.idpromReused=true;result.idpromFullEdit=verified.fullEdit;
  if(hasCurrentStudioSkin(cached.value,options.femaleEyeStyle)||hasOriginalPortraitAiFinish(cached.value,options.femaleEyeStyle)){result.idpromStudioSkinVersion=cached.value.idpromStudioSkinVersion;if(cached.value.idpromStudioCosmeticsVersion)result.idpromStudioCosmeticsVersion=cached.value.idpromStudioCosmeticsVersion;if(sharedStudioSkinSource(cached.value))result.idpromStudioSkinBaseSource=cached.value.idpromStudioSkinBaseSource;}
  if(gender==='female'&&options.femaleEyeStyle==='natural'&&cached.value.idpromNaturalStudioSkinVersion===NATURAL_STUDIO_SKIN_VERSION)result.idpromNaturalStudioSkinVersion=NATURAL_STUDIO_SKIN_VERSION;
  const finishMeta=femaleFinishMetadata(cached.value);if(finishMeta.femaleFinishProfile)result.idpromFemaleFinishProfile=finishMeta.femaleFinishProfile;if(finishMeta.femaleFinishReference)result.idpromFemaleFinishReference=finishMeta.femaleFinishReference;
  if(firstPortrait)result.idpromPortraitCacheKey=key;
  const finished=await finishRequested(result);
  if(thaiWholeOutfit&&gender==='female'&&isKnownThaiHeadVersion(cached.value.idpromThaiFemaleHeadSizeVersion))finished.idpromThaiFemaleHeadSizeVersion=cached.value.idpromThaiFemaleHeadSizeVersion;
 if(cached.value.idpromThaiPortraitPolishVersion)finished.idpromThaiPortraitPolishVersion=cached.value.idpromThaiPortraitPolishVersion;
  if(cached.value.idpromQualityReviewNeeded)finished.idpromQualityReviewNeeded=true;
  assertCurrentOperation();
  writeActiveAiJob({...(readActiveAiJob()?.jobId===jobId?readActiveAiJob():{}),jobId,hairId:hairId||'original',context:options.jobContext||null,trialPreview:result.idpromTrial,createdAt:Date.now()});
  window.dispatchEvent(new CustomEvent('idprom-output-job',{detail:{jobId,isTrial:result.idpromTrial,fullEdit:verified.fullEdit}}));
  options.onJobStatus?.('completed');
  return finished;
 }
 const finished=await finishRequested(cached.value);
 if(thaiWholeOutfit&&gender==='female'&&isKnownThaiHeadVersion(cached.value.idpromThaiFemaleHeadSizeVersion))finished.idpromThaiFemaleHeadSizeVersion=cached.value.idpromThaiFemaleHeadSizeVersion;
 if(cached.value.idpromThaiPortraitPolishVersion)finished.idpromThaiPortraitPolishVersion=cached.value.idpromThaiPortraitPolishVersion;
 if(cached.value.idpromQualityReviewNeeded)finished.idpromQualityReviewNeeded=true;
 window.dispatchEvent(new CustomEvent('idprom-output-job',{detail:{jobId:cached.value.idpromJobId,isTrial:cached.value.idpromTrial,fullEdit:cached.value.idpromFullEdit}}));
 return finished;
}
let acceptedPaidTrial=false;
async function measuredHairRootTarget(blob){
 const url=URL.createObjectURL(blob);
 try{const image=await loadImage(url),W=image.naturalWidth,H=image.naturalHeight,face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  if(!face)throw Error('ไม่พบใบหน้าสำหรับวัดตำแหน่งรากผม กรุณาใช้ภาพหน้าตรง');
  const brow={x:(face[55].x+face[285].x)/2,y:(face[55].y+face[285].y)/2};
  const eyeDistance=Math.hypot((face[263].x-face[33].x)*W,(face[263].y-face[33].y)*H);
  const hairMask=await semanticClassMask(image,W,H,[1]);
  if(!hairMask)throw Error('วัดแนวผมบนหน้าผากไม่สำเร็จ กรุณาลองใช้ภาพที่เห็นแนวผมชัดเจน');
  const rgba=hairMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,mask=new Uint8Array(W*H);
  for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3];
  const foreheadTop=measureCentralForeheadHairline(mask,W,H,brow,eyeDistance);
  return calculateHairRootTarget({brow,foreheadTop});
 }finally{URL.revokeObjectURL(url)}
}
async function replacementFaceIdentityBox(blob,{protectFeatures=false,returnEvidence=false,includeFemalePreparation=false}={}){
 const shared=includeFemalePreparation?await measurePortraitGuide(blob):null;
 const image=shared?null:await decodedPortraitImage(blob),W=shared?.width??image.naturalWidth,H=shared?.height??image.naturalHeight;
 const face=shared?.landmarks??await portraitFaceLandmarks(blob,image);
 const ids=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
 if(!face||ids.some(id=>!Number.isFinite(face[id]?.x)||!Number.isFinite(face[id]?.y))){
  throw Object.assign(Error('ตรวจใบหน้าในรูปใหม่ไม่สำเร็จ กรุณาใช้รูปที่เห็นใบหน้าชัดเจน'),{code:'GUIDE_FACE_FRAMING',stage:'input_validation'});
 }
 if(protectFeatures&&!portraitProtectedFeatures(face,W,H))throw Error('ตรวจรูปตาในต้นฉบับไม่ครบ กรุณาใช้รูปหน้าตรงที่เห็นตาชัด');
 const xs=ids.map(id=>face[id].x),ys=ids.map(id=>face[id].y);
 const box=[Math.max(0,Math.min(...xs)),Math.max(0,Math.min(...ys)),Math.min(1,Math.max(...xs)),Math.min(1,Math.max(...ys))];
 if((box[2]-box[0])*W<16||(box[3]-box[1])*H<16)throw Error('ใบหน้าในรูปใหม่เล็กเกินไป กรุณาใช้รูปที่เห็นใบหน้าชัดเจน');
 // Female production and lab use the same worker, downsampling, landmarks
 // and evidence. Other portrait flows retain their existing analysis.
 if(!returnEvidence)return box;
 // The current composite is built directly from landmarks. Legacy body
 // ratios are required only for the older adaptive-body renderer.
 const evidence=shared?{femalePreplacedFace:shared.evidence}:{geometry:measureThaiAdaptiveFace(face,W,H)};
 return {box,...evidence};
}
const englishHairPlacementCache=new WeakMap();
function measureEnglishHairPlacement(blob){
 let pending=englishHairPlacementCache.get(blob);
 if(!pending){
  pending=(async()=>{
   try{
    const image=await decodedPortraitImage(blob),face=await portraitFaceLandmarks(blob,image),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;let labels=null,mask;
    try{mask=(await getPersonSegmenter()).segment(image)?.categoryMask;if(mask)labels={width:mask.width,height:mask.height,data:mask.getAsUint8Array().slice()}}catch{}finally{mask?.close?.()}
    return englishHairFitEvidence(face,width,height,labels);
   }catch{return null}
  })();
  englishHairPlacementCache.set(blob,pending);pending.then(value=>{if(!value)englishHairPlacementCache.delete(blob)});
 }
 return pending;
}
// Preserve the one upload identity across disconnects. Query the original
// wallet job first; retransmit only with the SAME nonce if no receipt exists.
// Server-side nonce deduplication prevents duplicate AI jobs or credit use.
// Keep the logical upload identity if recovery exhausts and the user presses
// Generate again on this exact source/selection. A finished job clears it.
let pendingPortraitSubmission=null;
async function submitPortraitWithRecovery(transfer,submissionId,operation){
 const lookup=async()=>{
  const response=await portraitFetch('/api/ai-jobs/submission/'+submissionId,{
   headers:operation?.headers||walletHeaders(),cache:'no-store',signal:operation?.readController?.signal
  },12000);
  if(response.status===404)return null;
  if(!response.ok)throw Object.assign(Error('Submission status temporarily unavailable'),{status:response.status});
  const info=await response.json();
  return info?.jobId?info:null;
 };
 const recover=async()=>{
  for(let i=0;i<10;i++){
   assertProcessActive(operation);
   try{
    const existing=await lookup();
    if(existing)return new Response(JSON.stringify(existing),{status:202,headers:{'Content-Type':'application/json'}});
   }catch(error){assertProcessActive(operation);console.warn('AI upload recovery lookup',i+1,error?.status||error?.code||'network')}
   await waitForPortraitOperation(i<3?1200:2200,operation);
  }
  return null;
 };
 const send=async()=>{
  for(let attempt=0;;attempt++){
   const response=await transfer();
   if(response.status!==503||attempt===3)return response;
   const body=await response.clone().json().catch(()=>null);
   if(body?.error!=='portrait_storage_busy')return response;
   await waitForPortraitOperation(2000*(attempt+1),operation);
  }
 };
 try{return await send()}
 catch(error){
  assertProcessActive(operation);
  const transient=error?.code==='REQUEST_TIMEOUT'||error?.name==='AbortError'||error?.name==='TypeError'||
   /failed to fetch|network|timeout|timed out|load failed|การเชื่อมต่อ|ใช้เวลานาน/i.test(String(error?.message||''));
  if(!transient)throw error;
  const recovered=await recover();
  if(recovered)return recovered;
  // No receipt was found. This is the same logical submission, not a new
  // generation: the wallet-scoped nonce is deduplicated atomically on server.
  try{return await send()}
  catch(secondError){
   const again=await recover();
   if(again)return again;
   throw secondError;
  }
 }
}
async function aiFinishPortraitUncached(originalFile,hairId,options={},neckline=null){
 if(options.freeOppositeFinish&&options.sourceJobId&&options.portraitMode==='female'){
  return requestFreeFemaleAlternate(options.sourceJobId,portraitFinishChoice(options.femaleEyeStyle),hairId,options.templatePath||options.jobContext?.uniformTemplate,options.onJobStatus,activeProcessOperation,{recoverExistingJob:options.recoverExistingJob});
 }
 // Persistent job: the server keeps processing even if this tab is closed.
 const operation=activeProcessOperation;assertProcessActive(operation);
 const template=options.templatePath||options.jobContext?.uniformTemplate||'';
 const thaiWholeOutfit=!englishPreviewEnabled()&&!options.manualOutfitFallback&&isThaiOutfitPath(template);
 const submissionKey=JSON.stringify([SINGLE_PASS_PORTRAIT_VERSION,...(thaiWholeOutfit&&options.portraitMode==='female'?[FEMALE_HAIR_SUBMISSION_REVISION]:[]),...thaiFemaleGuideCacheRevision(thaiWholeOutfit,options.portraitMode,template),...(thaiWholeOutfit&&options.portraitMode==='male'?academicUniformDetailsRevision(template):[]),...maleLabCacheRevision((thaiWholeOutfit||englishPreviewEnabled()&&Boolean(options.templatePath||options.jobContext?.uniformTemplate)&&!options.manualOutfitFallback)&&!options.keepCurrentHair,options.portraitMode,{forSubmission:true}),...(thaiWholeOutfit&&options.portraitMode==='female'?['direct-modelark-original-refs-v6']:[]),...(!englishPreviewEnabled()&&options.portraitMode==='female'?[THAI_FEMALE_HEAD_SIZE_VERSION]:[]),...(thaiWholeOutfit?[THAI_OUTFIT_APPEARANCE_VERSION,THAI_SINGLE_COLLAR_VERSION,THAI_REAL_FACE_VERSION,THAI_COLLARLESS_VERSION]:[]),...(thaiWholeOutfit?['complete-garment-rear-hair-v2']:[]),...(thaiWholeOutfit?[THAI_REAR_HAIR_SHORT_NECK_VERSION]:[]),options.portraitMode==='female'?SINGLE_PASS_SKIN_QUALITY_VERSION:'male-unchanged',hairId||'original',options.templatePath||options.jobContext?.uniformTemplate||'',options.femaleEyeStyle||'natural',options.creditKind||'',Boolean(options.keepCurrentHair),options.sourceJobId||'',options.portraitMode||'',englishPreviewEnabled()?'en':thaiWholeOutfit?THAI_OUTFIT_AI_VERSION:'th']);
 const sourceDigest=await resultSourceDigest(originalFile);
 const ownerScope=walletScope(authToken(),currentWalletId());
 const priorJob=readActiveAiJob();
 let alreadyOwned=null;
 // A server-side generation can finish even if this browser crashes while
 // decoding / rendering its result. On the SAME source, settings and account,
 // attach to that job first, rather than reserving another AI generation.
 const matchingJob=priorJob&&priorJob.scope===ownerScope&&priorJob.sourceDigest===sourceDigest&&priorJob.submissionKey===submissionKey&&/^job_[a-f0-9]{36}$/.test(priorJob.jobId||'');
 const pendingSubmissionMatches=()=>pendingPortraitSubmission?.source===originalFile&&pendingPortraitSubmission.scope===ownerScope&&pendingPortraitSubmission.key===submissionKey;
 const eligibleForRecovery=options.recoverExistingJob
  ?!operation?.jobId||operation.jobId===priorJob?.jobId
  :englishPreviewEnabled()||pendingSubmissionMatches();
 if(matchingJob&&eligibleForRecovery){
  try{
   const response=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(priorJob.jobId),{headers:operation?.headers||walletHeaders(),cache:'no-store',signal:operation?.readController?.signal},20000);
   assertProcessActive(operation);
   if(response.ok){
    const status=await response.json();
    if(shouldRecoverHairSubmission(priorJob.submissionKey,submissionKey,status.status))alreadyOwned={jobId:priorJob.jobId,status:status.status,trialPreview:Boolean(priorJob.trialPreview),downloadWorkId:originalFile.idpromDownloadWorkId||''};
    else if(status.status==='failed'){
     clearActiveAiJob(priorJob.jobId);
     if(pendingSubmissionMatches())pendingPortraitSubmission=null;
    }
   }else if(response.status===404||response.status===410){
    clearActiveAiJob(priorJob.jobId);
    if(pendingSubmissionMatches())pendingPortraitSubmission=null;
   }else throw Object.assign(Error('ยังตรวจงาน AI ที่ทำไว้ก่อนหน้าไม่ได้ กรุณาลองเปิดอีกครั้ง ไม่ต้องส่งสร้างภาพซ้ำ'),{status:response.status,code:'AI_EXISTING_JOB_CHECK_FAILED'});
  }catch(error){
   if(error.code==='USER_CANCELLED')throw error;
   // A failed status lookup is NOT evidence that it is safe to charge again.
   throw Object.assign(Error('ยังตรวจสอบงาน AI ที่สร้างไว้ก่อนหน้าไม่ได้ กรุณาลองเปิดอีกครั้งโดยไม่สร้างงานใหม่'),{code:'AI_EXISTING_JOB_CHECK_FAILED',cause:error});
  }
 }
 if(options.recoverExistingJob&&!alreadyOwned)throw Object.assign(Error('ยังไม่พบงานเดิมสำหรับรูปและตัวเลือกนี้'),{code:'AI_EXISTING_JOB_CHECK_FAILED'});
 const submissionId=pendingSubmissionMatches()&&/^[a-f0-9]{32}$/.test(pendingPortraitSubmission.id)
  ?pendingPortraitSubmission.id:crypto.randomUUID().replaceAll('-','');
 pendingPortraitSubmission={source:originalFile,scope:ownerScope,key:submissionKey,id:submissionId};
 if(operation)operation.submissionId=submissionId;
 const selected=PRODUCTION_HAIR_CATALOG.find(h=>h.id===hairId);
 const portraitMode=options.portraitMode||originalFile.idpromPortraitMode||selected?.gender||'female',originalAi=portraitMode==='female';
 const sourceOriginalHair=hairId===SOURCE_ORIGINAL_HAIR_ID;
 const maleLab=portraitMode==='male'&&(thaiWholeOutfit||englishPreviewEnabled()&&Boolean(options.templatePath||options.jobContext?.uniformTemplate)&&!options.manualOutfitFallback)&&!options.keepCurrentHair;
 const usesGuideFaceAnalysis=thaiWholeOutfit||maleLab;
 // Full composite guides measure the original with their own face analyzer.
 if(!alreadyOwned&&!usesGuideFaceAnalysis)await warmPortraitResources(originalFile,options.templatePath||options.jobContext?.uniformTemplate,{requiresSegmentation:options.requiresSegmentation,english:englishPreviewEnabled()});
 assertProcessActive(operation);
 const originalInputRequired=maleLab||originalAi;
 const rawUpload=originalFile.idpromRawUpload;
 const originalInput=originalFile.idpromOriginalAiInput||((maleLab||thaiWholeOutfit)&&rawUpload?.size<=20*1024*1024&&/^image\/(png|jpeg|webp)$/.test(rawUpload.type)?rawUpload:originalFile);
 const info=alreadyOwned||await submitPortraitJob(operation,async()=>{
 let pinnedInput=null;
 for(let canonicalAttempt=0;canonicalAttempt<2;canonicalAttempt++){
 const fd=new FormData();
 const firstPortrait=(!hairId||hairId==='original')&&options.creditKind!=='hairstyle';
 const aiInput=originalInputRequired?originalInput:pinnedInput||await canonicalPortraitInput(originalFile,{normalize:levelPortraitCutout,legacy:Boolean(activeSavedDownloadWork)});assertProcessActive(operation);
 fd.append('image',aiInput,aiInput.name||'portrait-upright.png');
 if(originalInputRequired||aiInput===originalFile)fd.append('originalSourceIsImage','1');
 else fd.append('originalSource',originalFile,originalFile.name||'original-portrait.png');
 fd.append('hairId',hairId||'original');
 fd.append('submissionId',submissionId);
 if(originalFile.idpromDownloadWorkId)fd.append('downloadWorkId',originalFile.idpromDownloadWorkId);
 else if(originalFile.idpromReplacementAnchor)fd.append('thaiReplacementJobId',originalFile.idpromReplacementAnchor);
 if(options.sourceJobId)fd.append('sourceJobId',options.sourceJobId);
 fd.append('femaleEyeStyle',portraitFinishChoice(options.femaleEyeStyle));
 const neckOutfit=options.templatePath||options.jobContext?.uniformTemplate;
 if(neckOutfit)fd.append('neckOutfitReferencePath',neckOutfit);
 if(englishPreviewEnabled()||thaiWholeOutfit){
  fd.append('englishOutfitFidelityVersion',ENGLISH_OUTFIT_FIDELITY_VERSION);
  if(portraitMode==='female'&&neckOutfit===ENGLISH_CIVIL_SERVICE_TEMPLATE)fd.append('englishCivilServiceFabricVersion',ENGLISH_CIVIL_SERVICE_FABRIC_VERSION);
  // Rendering is shared, but the server still authorizes a Thai request as Thai.
  if(englishPreviewEnabled())fd.append('interfaceLanguage','en');
  else {if(portraitMode==='female')fd.append('thaiWholeHeadGuideVersion',FEMALE_EXACT_PROMPT_VERSION);fd.append('thaiCollarContextVersion',THAI_COLLAR_CONTEXT_VERSION);fd.append('thaiPortraitPolishVersion',THAI_PORTRAIT_POLISH_VERSION);if(portraitMode==='female'){fd.append('thaiFemaleHeadSizeVersion',THAI_FEMALE_HEAD_SIZE_VERSION);fd.append('thaiSoftEyeMakeupVersion',THAI_SOFT_EYE_MAKEUP_VERSION);}fd.append('thaiBodyGeometryVersion',THAI_BODY_GEOMETRY_VERSION);if(options.thaiBodyReference)fd.append('thaiBodyReference',JSON.stringify(options.thaiBodyReference));fd.append('thaiOutfitAiVersion',THAI_OUTFIT_AI_VERSION);fd.append('thaiOutfitAppearanceVersion',THAI_OUTFIT_APPEARANCE_VERSION);fd.append('thaiSingleCollarVersion',THAI_SINGLE_COLLAR_VERSION);fd.append('thaiRealFaceVersion',THAI_REAL_FACE_VERSION);fd.append('thaiCollarlessVersion',THAI_COLLARLESS_VERSION);fd.append('thaiRearHairShortNeckVersion',THAI_REAR_HAIR_SHORT_NECK_VERSION);}
  fd.append('portraitComposition',ENGLISH_BODY_PORTRAIT_VERSION);fd.append('englishStudioFinishVersion',englishTemplateBodyFinishForGender(portraitMode));
  if(options.keepCurrentHair){fd.append('keepCurrentHair','1');if(options.preserveHairJobId)fd.append('preserveHairJobId',options.preserveHairJobId);}
  else if(selected&&!usesGuideFaceAnalysis){const fit=await measureEnglishHairPlacement(aiInput);assertProcessActive(operation);if(fit)fd.append('englishHairFit',JSON.stringify(fit));}
 }
 if(portraitMode==='female'){
  fd.append('femaleFinishSingleVersion',FEMALE_SINGLE_FINISH_VERSION);
  fd.append('singlePassPortraitVersion',SINGLE_PASS_PORTRAIT_VERSION);
 }
 if(['korean-rosy-v1','soft-rosy-v1'].includes(options.femaleEyeStyle)&&options.templatePath)fd.append('outfitReferencePath',options.templatePath);
 // Every NEW Thai full-outfit photo (women and men, regardless of hairstyle)
 // needs a measured FACE identity envelope. Without it the server falls back
 // to the original camera crop and head/body scale varies by upload.
 if(maleLab)fd.append('maleLabProcessVersion',MALE_LAB_PROCESS_VERSION);
 if(usesGuideFaceAnalysis){
  if(selected&&!selected.hidden)fd.append('hairReferenceVersion',HAIR_REFERENCE_VERSION);
  const hairReference=sourceOriginalHair?null:maleLab?measureMaleCatalogueHairReference(selected?.id||THAI_FREE_MALE_HAIR_IDS[0])
   :thaiWholeOutfit&&portraitMode==='female'?measureCatalogueHairReference(selected?.id||FIRST_GENERATION_FEMALE_HAIR):null;
  const sourceMask=sourceOriginalHair?import(/* @vite-ignore */ '/female-lab-original-hair.js?v=2')
   .then(({encodeOriginalHairMask})=>encodeOriginalHairMask(aiInput,SOURCE_HAIR_MASK_MAX_BYTES))
   .catch(error=>{throw analyticsTagError(error,{error_stage:'prepare_guide'})}):null;
  const [measured,reference,mask]=await Promise.all([
   replacementFaceIdentityBox(aiInput,{returnEvidence:true,includeFemalePreparation:portraitMode==='female'||maleLab})
    .catch(error=>{throw analyticsTagError(error,{error_stage:error.stage||'prepare_guide'})}),
   hairReference,sourceMask
  ]);
  fd.append('faceIdentityBox',JSON.stringify(measured.box));
  if(thaiWholeOutfit&&measured.geometry)fd.append('thaiAdaptiveFaceGeometry',JSON.stringify(measured.geometry));
  if(measured.femalePreplacedFace)fd.append('femalePreplacedFace',JSON.stringify(measured.femalePreplacedFace));
  if(reference)fd.append('labHairReference',JSON.stringify(reference));
  if(mask)fd.append('sourceHairMask',mask);
  assertProcessActive(operation);
 }
 else if(selected){if(!selected.hidden)fd.append('hairReferenceVersion',HAIR_REFERENCE_VERSION);fd.append('faceIdentityBox',JSON.stringify(await replacementFaceIdentityBox(aiInput)));assertProcessActive(operation)}
 else if(originalAi){try{fd.append('faceIdentityBox',JSON.stringify(await replacementFaceIdentityBox(aiInput)));assertProcessActive(operation)}catch(error){assertProcessActive(operation)}}
 else if(!originalAi&&((originalFile.idpromStudioSourceReplacement===true&&selected)||(portraitMode==='female'&&['makeup','soft-rosy-v1'].includes(options.femaleEyeStyle)))){
  fd.append('faceIdentityBox',JSON.stringify(await replacementFaceIdentityBox(aiInput,{protectFeatures:portraitMode==='female'&&['makeup','soft-rosy-v1'].includes(options.femaleEyeStyle)})));assertProcessActive(operation);
 }
 if(originalAi&&!englishPreviewEnabled()&&!thaiWholeOutfit)fd.append('thaiNeckBackingVersion',THAI_NECK_BACKING_VERSION);
 if(originalAi){fd.append('studioSkinVersion',ORIGINAL_PORTRAIT_AI_VERSION);if(portraitFinishChoice(options.femaleEyeStyle)==='natural')fd.append('naturalFinishVersion',NATURAL_STUDIO_SKIN_VERSION);}
 fd.append('portraitMode',portraitMode);
 if(neckline)fd.append('necklineProfile',JSON.stringify(neckline));
 if(options.creditKind==='hairstyle')fd.append('creditKind','hairstyle');
 assertProcessActive(operation);
 const acceptTrial=acceptedPaidTrial;acceptedPaidTrial=false;
 const submitHeaders={...(operation?.headers||walletHeaders()),...(acceptTrial?{'X-IDPROM-Accept-Trial':'1'}:{})};
 const transfer=()=>submitPortraitTransfer(portraitFetch,fd,{headers:submitHeaders,source:originalInput,originalAi:originalInputRequired,hashSource:resultSourceDigest,assertActive:()=>assertProcessActive(operation)});
 let r=await submitPortraitWithRecovery(transfer,submissionId,operation);
 // A different tab can already be generating for this wallet. Wait for that
 // wallet-owned job to leave the active queue, then submit THIS photo once.
 // The conflict response has not created a job or spent a generation.
 const conflictDeadline=Date.now()+8*60*1000;
 let conflicts=0;
 while(r.status===429&&conflicts<4){
  const body=await r.json().catch(()=>null);
  const activeJobId=typeof body?.activeJobId==='string'&&/^job_[a-f0-9]{36}$/.test(body.activeJobId)?body.activeJobId:null;
  if(!activeJobId)throw analyticsTagError(Object.assign(Error('มีงาน AI ก่อนหน้ากำลังประมวลผลอยู่ กรุณาลองใหม่หลังงานนั้นเสร็จ'),{status:429,code:'ACTIVE_AI_JOB'}),{error_stage:'submit_job',http_status:429});
  conflicts++;
  options.onJobStatus?.('queued','waiting-other-job');
  for(;;){
   assertProcessActive(operation);
   if(Date.now()>=conflictDeadline)throw analyticsTagError(Object.assign(Error('งาน AI ก่อนหน้ายังประมวลผลอยู่ กรุณาลองใหม่หลังงานนั้นเสร็จ'),{status:429,code:'ACTIVE_AI_JOB'}),{error_stage:'submit_job',http_status:429});
   const statusResponse=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(activeJobId),{headers:operation?.headers||walletHeaders(),cache:'no-store',signal:operation?.readController?.signal},20000);
   if(statusResponse.status===404||statusResponse.status===410)break;
   if(!statusResponse.ok)throw Error('ตรวจสอบสถานะงาน AI ก่อนหน้าไม่ได้ กรุณาลองอีกครั้ง');
   const existingJob=await statusResponse.json();
   if(!['queued','processing'].includes(existingJob.status))break;
   await waitForPortraitOperation(3000,operation);
  }
  assertProcessActive(operation);
  r=await submitPortraitWithRecovery(transfer,submissionId,operation);
 }

 if(r.status===409&&r.headers.get('X-IDPROM-Canonical-Input')==='1'){
  if(originalInputRequired||canonicalAttempt!==0)throw Error('กรอบผิวไม่ตรงกับภาพต้นฉบับของงาน กรุณาเปิดงานเดิมใหม่แล้วลองอีกครั้ง');
  const frozen=await r.blob();assertProcessActive(operation);
  if(!frozen.size||frozen.size>20*1024*1024||!['image/png','image/jpeg','image/webp'].includes(frozen.type))throw Error('กรอบผิวไม่ตรงกับภาพต้นฉบับของงาน กรุณาเปิดงานเดิมใหม่แล้วลองอีกครั้ง');
  pinnedInput=frozen;continue;
 }
 if(!r.ok){
  const responseText=await r.text();
  let responseBody=null;try{responseBody=JSON.parse(responseText)}catch{}
  if(r.status===429){throw analyticsTagError(Object.assign(Error('มีงาน AI ก่อนหน้ากำลังประมวลผลอยู่ กรุณารอให้งานเดิมเสร็จหรือยกเลิกก่อน แล้วจึงประมวลผลรูปนี้อีกครั้ง'),{code:'ACTIVE_AI_JOB',status:429}),{error_stage:'submit_job',http_status:429})}
  const code=responseBody?.error||'AI_SUBMIT_FAILED';
  if(r.status===402&&!['daily_trial_limit','thai_work_ai_exhausted','thai_work_ai_expired','thai_account_ai_exhausted'].includes(code))window.dispatchEvent(new Event('idprom-buy'));
  const error=Object.assign(Error(responseBody?.message||responseText||'รับคำขอสร้างรูปไม่สำเร็จ'),{status:r.status,code});
  throw analyticsTagError(portraitTransferError(error,'submit_job'),{error_stage:'submit_job',http_status:r.status,request_id:r.headers.get('X-IDPROM-Request-ID')});
 }
 let submitted;try{submitted=await r.json()}catch(error){throw analyticsTagError(portraitTransferError(error,'submit_job'),{request_id:r.headers.get('X-IDPROM-Request-ID')})}if(pinnedInput)originalFile.idpromCanonicalInput=pinnedInput;return submitted;
 }
 });
 if(info.downloadWorkId)originalFile.idpromDownloadWorkId=info.downloadWorkId;
 if(originalInputRequired&&!alreadyOwned)originalFile.idpromOriginalAiInput=originalInput;
 if(operation){operation.jobId=info.jobId;if(operation.cancelled){await cancelPortraitJob(operation,()=>settleProcessOperation(operation,'cancel'));throw cancelledProcessError()}}
 assertProcessActive(operation);
 writeActiveAiJob({jobId:info.jobId,hairId:hairId||'original',context:options.jobContext||null,trialPreview:Boolean(info.trialPreview),createdAt:Date.now(),sourceDigest,submissionKey,scope:ownerScope});
 // Keep the displayed balance until processing is confirmed; reservations prevent concurrent overspending.
 const selection=thaiWholeOutfit?{template:options.templatePath||options.jobContext?.uniformTemplate,hairId:hairId||'original'}:undefined;
 const result=await waitForAiJob(info.jobId,options.onJobStatus,operation,selection);
 // A reserved paid generation is not a trial just because its download has
 // not yet been confirmed. Use the job's credit reservation classification.
 if(typeof info.trialPreview==='boolean')result.idpromTrial=info.trialPreview;
 // A resumed, already-paid job keeps the version returned by its own server record.
 // Never relabel the pixels of an older completed female v9 portrait as v1.
 if((englishPreviewEnabled()||thaiWholeOutfit)&&!result.idpromEnglishStudioFinishVersion)result.idpromEnglishStudioFinishVersion=englishTemplateBodyFinishForGender(portraitMode);if(selected)result.idpromHairReferenceVersion=HAIR_REFERENCE_VERSION;if((PRODUCTION_HAIR_CATALOG.find(h=>h.id===hairId)?.gender||options.portraitMode||originalFile.idpromPortraitMode||'female')==='female'&&(!hasOriginalPortraitAiFinish(result,portraitFinishChoice(options.femaleEyeStyle))||(portraitFinishChoice(options.femaleEyeStyle)==='natural'&&result.idpromNaturalStudioSkinVersion!==NATURAL_STUDIO_SKIN_VERSION)))throw Error('ระบบปรับผิวกำลังอัปเดต กรุณารีเฟรชหน้าเว็บแล้วลองใหม่');return result;
}

// V206: provider edit masks are not a pixel-identity guarantee. Restore the
// photographed face after background removal, aligned from the original eyes.
async function restoreOriginalFacePixels(processedBlob,originalFile){
 const pu=URL.createObjectURL(processedBlob),ou=URL.createObjectURL(originalFile);
 try{
  const [processed,original]=await Promise.all([loadImage(pu),loadImage(ou)]);
  const landmarker=await getLandmarker(),pf=landmarker.detect(processed).faceLandmarks?.[0],of=landmarker.detect(original).faceLandmarks?.[0];
  if(!pf||!of)throw Error('ล็อกใบหน้าต้นฉบับไม่สำเร็จ');
  const W=processed.naturalWidth,H=processed.naturalHeight;
  const aligned=alignFaceCanvas(original,of,pf,W,H);
  // Protect only actual facial skin, not the scalp/hair inside the old
  // face-contour polygon. The old polygon pasted a second hairline/forehead
  // over the newly generated hairstyle, producing a visible mask-shaped seam.
  const eyeD=Math.hypot((pf[263].x-pf[33].x)*W,(pf[263].y-pf[33].y)*H);
  const [newSkin,oldSkin]=await Promise.all([
   semanticClassMask(processed,W,H,[3]),
   semanticClassMask(aligned,W,H,[3])
  ]);
  if(!newSkin||!oldSkin)throw Error('ตรวจบริเวณผิวหน้าก่อนเปลี่ยนทรงผมไม่สำเร็จ');
  const contour=faceProtection(pf,W,H);
  const a=newSkin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const b=oldSkin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const c=contour.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const stencil=canvasFor(W,H),st=stencil.getContext('2d');
  const pixels=st.createImageData(W,H);
  for(let j=0;j<pixels.data.length;j+=4){
   pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=255;
   pixels.data[j+3]=Math.min(a[j+3],b[j+3],c[j+3]);
  }
  st.putImageData(pixels,0,0);
  // Broad feather makes the transition gradual, rather than a sharp oval
  // or a horizontal stripe across the forehead. Never draw the stencil itself.
  const soft=canvasFor(W,H),sx=soft.getContext('2d');
  sx.filter=`blur(${Math.max(8,Math.min(28,eyeD*.085))}px)`;
  sx.drawImage(stencil,0,0);sx.filter='none';
  const originalFace=canvasFor(W,H),fx=originalFace.getContext('2d');
  fx.drawImage(aligned,0,0);fx.globalCompositeOperation='destination-in';fx.drawImage(soft,0,0);
  const out=canvasFor(W,H),ox=out.getContext('2d');ox.drawImage(processed,0,0);ox.drawImage(originalFace,0,0);
  return await canvasPng(out);
 }finally{URL.revokeObjectURL(pu);URL.revokeObjectURL(ou)}
}

// V207: one coherent image layer, with a restrained local unsharp-mask only on
// segmented skin. It clarifies real pore texture without pasting another face,
// reshaping landmarks, whitening skin or touching hair/background/clothing.
async function refineSkinTextureBlob(blob,skinMask=null,required=false){
 const url=URL.createObjectURL(blob);
 try{
  const image=await loadImage(url),W=image.naturalWidth,H=image.naturalHeight;
  const skin=skinMask||await semanticClassMask(image,W,H,[2,3]);
  if(!skin)return blob;
  const base=canvasFor(W,H),bx=base.getContext('2d',{willReadFrequently:true});bx.drawImage(image,0,0);
  const blur=canvasFor(W,H),ux=blur.getContext('2d',{willReadFrequently:true});ux.filter=`blur(${Math.max(.7,Math.min(1.4,W*.0011))}px)`;ux.drawImage(image,0,0);ux.filter='none';
  const out=bx.getImageData(0,0,W,H),soft=ux.getImageData(0,0,W,H).data,mask=skin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  for(let i=0;i<W*H;i++){
   const j=i*4;if(out.data[j+3]<32||mask[j+3]<32)continue;
   const amount=.24*(mask[j+3]/255);
   for(let c=0;c<3;c++)out.data[j+c]=Math.max(0,Math.min(255,Math.round(out.data[j+c]+(out.data[j+c]-soft[j+c])*amount)));
  }
  bx.putImageData(out,0,0);return await canvasPng(base);
 }catch(e){if(required)throw e;console.warn('Skin texture refinement skipped',e);return blob}
 finally{URL.revokeObjectURL(url)}
}

async function responseError(response,fallback){
 let data=null;
 try{
  data=(response.headers.get('content-type')||'').includes('application/json')?await response.json():await response.text();
 }catch{}
 const error=Error((typeof data==='string'?data:data?.message)||fallback);
 error.code=typeof data==='object'&&data?data.code:'';
 error.appCreditCharged=typeof data==='object'&&data?data.appCreditCharged:undefined;
 error.keepOriginal=typeof data==='object'&&data?data.keepOriginal:undefined;
 return error;
}

// V204: segment + landmark guided EDIT of the immutable head master.
// The AI edits an image, never supplies a separately aligned donor face.
const HAIR_FACE_CONTOUR=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
function faceProtection(face,W,H){
 const c=canvasFor(W,H),x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();
 HAIR_FACE_CONTOUR.forEach((i,n)=>{const q=face[i];n?x.lineTo(q.x*W,q.y*H):x.moveTo(q.x*W,q.y*H)});
 x.closePath();x.fill();return c;
}
async function prepareHairEdit(masterBlob){
 const url=URL.createObjectURL(masterBlob);
 try{
  const image=await loadImage(url),W=image.naturalWidth,H=image.naturalHeight;
  const face=(await getLandmarker()).detect(image).faceLandmarks?.[0];
  if(!face)throw Error('ตรวจใบหน้าในภาพฐานไม่สำเร็จ — ยังไม่เรียก AI');
  const hair=await semanticClassMask(image,W,H,[1]);
  const faceSkinMask=await semanticClassMask(image,W,H,[3]);
  const bodyAndClothesMask=await semanticClassMask(image,W,H,[2,4]);
  if(!hair||!faceSkinMask||!bodyAndClothesMask)throw Error('โมเดลแยกผมหรือผิวไม่พร้อม — ยังไม่เรียก AI');
  const hc=hair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const faceSkin=faceSkinMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const bodyAndClothes=bodyAndClothesMask.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const shield=faceProtection(face,W,H).getContext('2d').getImageData(0,0,W,H).data;
  const faceRegion=new Uint8ClampedArray(shield);
  const eyeD=Math.hypot((face[33].x-face[263].x)*W,(face[33].y-face[263].y)*H);
  let count=0;for(let i=0;i<W*H;i++)if(hc[i*4+3]>128&&shield[i*4+3]===0)count++;
  if(count<Math.max(120,eyeD*eyeD*.025))throw Error('ไม่พบผมในภาพฐานเพียงพอ — ยังไม่เรียก AI');
  // Dilate existing hair and add bounded top/side corridors. The corridors let
  // a selected long style extend past short source hair without opening the
  // face, neck or uniform to the model.
  const expanded=canvasFor(W,H),ex=expanded.getContext('2d');
  const radius=Math.max(3,Math.round(eyeD*.085));
  for(let dy=-radius;dy<=radius;dy+=Math.max(2,Math.round(radius/3)))
   for(let dx=-radius;dx<=radius;dx+=Math.max(2,Math.round(radius/3)))
    if(dx*dx+dy*dy<=radius*radius)ex.drawImage(hair,dx,dy);
  const forehead=face[10].y*H,cx=(face[33].x+face[263].x)*W/2;
  ex.fillStyle='#fff';ex.beginPath();ex.ellipse(cx,forehead-eyeD*.43,eyeD*1.55,eyeD*.85,0,0,Math.PI*2);ex.fill();
  const jawY=face[152].y*H,sideTop=forehead-eyeD*.25,sideBottom=Math.min(H,jawY+eyeD*2.75);
  ex.beginPath();ex.roundRect(cx-eyeD*1.78,sideTop,eyeD*.92,sideBottom-sideTop,eyeD*.35);ex.fill();
  ex.beginPath();ex.roundRect(cx+eyeD*.86,sideTop,eyeD*.92,sideBottom-sideTop,eyeD*.35);ex.fill();
  const edit=ex.getImageData(0,0,W,H),mask=canvasFor(W,H),mx=mask.getContext('2d');
  const md=mx.createImageData(W,H),allowed=new Uint8Array(W*H),immutable=new Uint8ClampedArray(W*H*4);
  const browIds=[70,63,105,66,107,336,296,334,293,300];
  const browY=browIds.reduce((sum,index)=>sum+face[index].y*H,0)/browIds.length;
  const fringeLimit=browY-eyeD*.12;
  for(let i=0;i<W*H;i++){
   const j=i*4,y=Math.floor(i/W);
   // Upper forehead may receive fringe; everything from the brow line down,
   // plus neck/body/clothes, is immutable at the pixel level.
   const protect=bodyAndClothes[j+3]>128||(faceSkin[j+3]>128&&y>=fringeLimit)||(shield[j+3]>0&&y>=fringeLimit);
   immutable[j]=immutable[j+1]=immutable[j+2]=255;immutable[j+3]=protect?255:0;
   if(y<fringeLimit)shield[j+3]=0;
   allowed[i]=!protect&&edit.data[j+3]>0?1:0;
   md.data[j]=md.data[j+1]=md.data[j+2]=255;
   // OpenAI mask: transparent = editable; opaque = protected.
   md.data[j+3]=allowed[i]?0:255;
  }
  mx.putImageData(md,0,0);
  const input=canvasFor(W,H),ix=input.getContext('2d');
  ix.fillStyle='#349cf0';ix.fillRect(0,0,W,H);ix.drawImage(image,0,0);
  return {input:await canvasPng(input),mask:await canvasPng(mask),allowed,W,H,eyeD,forehead,originalHair:hc,protectedSkin:immutable,faceShield:shield,faceRegion};
 }finally{URL.revokeObjectURL(url)}
}
// V204: provider receives one immutable portrait, one exact style and one hard mask.
async function requestHairstyleEngine(master,id){
 const fd=new FormData();fd.append('image',new File([master],'head.png',{type:'image/png'}));fd.append('hairId',id);
 fd.append('hairRootTarget',JSON.stringify(await measuredHairRootTarget(master)));
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
 try{const r=await fetch('/api/hairstyle/edit',{method:'POST',body:fd,signal:controller.signal,headers:walletHeaders()});
  if(!r.ok){const text=await r.text();if(r.status===402)window.dispatchEvent(new Event('idprom-buy'));throw Error(text||'เครดิตเปลี่ยนทรงผมหมดแล้ว กรุณาซื้อแพ็กเกจเพิ่มเติม')}updateCreditsFromResponse(r);return await r.blob();
 }catch(e){if(e?.name==='AbortError')throw Error('เปลี่ยนทรงผมใช้เวลานานเกิน 120 วินาที');throw e}
 finally{clearTimeout(timer)}
}
async function composeHairEdit(aiBlob,masterBlob,prepared){
 const au=URL.createObjectURL(aiBlob),mu=URL.createObjectURL(masterBlob);
 try{
  const [ai,master]=await Promise.all([loadImage(au),loadImage(mu)]);
  const {W,H,allowed,originalHair,protectedSkin,faceShield,faceRegion}=prepared;
  const oldC=canvasFor(W,H),oc=oldC.getContext('2d',{willReadFrequently:true});oc.drawImage(master,0,0);
  const original=oc.getImageData(0,0,W,H),out=oc.createImageData(W,H);
  out.data.set(original.data);
  const newC=canvasFor(W,H),nc=newC.getContext('2d',{willReadFrequently:true});nc.drawImage(ai,0,0,W,H);
  const generated=nc.getImageData(0,0,W,H).data;
  // Segmentation is a soft classification hint, not a hard "no hair" abort.
  // The inpaint mask itself is the strict write boundary.
  const newHair=await semanticClassMask(ai,W,H,[1]);
  if(!newHair)throw Error('โมเดลตรวจผมผลลัพธ์ไม่พร้อม — คงภาพเดิม');
  const fresh=newHair.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  const newFaceSkin=await semanticClassMask(ai,W,H,[3]);
  const generatedSkin=newFaceSkin?.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
  // V214: AI generates the selected hairstyle; segmentation is used ONLY to extract its hair.
  // The original photographed face/skin and its texture remain immutable.
  // V213: 256px segmentation misses thin roots and braids at full resolution.
  // Reclaim only genuinely dark, neutral donor pixels immediately next to a
  // confirmed hair pixel, within the already permitted hair edit region.
  // Blue background and face skin are never used as hair fill.
  const refined=new Uint8Array(W*H);
  const isDonorHair=i=>{
   const j=i*4,r=generated[j],g=generated[j+1],b=generated[j+2];
   return generated[j+3]>245&&Math.max(r,g,b)<155&&Math.abs(r-g)<52&&b<r+30;
  };
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=y*W+x,j=i*4;
   if(!allowed[i]||protectedSkin[j+3]>128||faceShield[j+3]>0)continue;
   if(fresh[j+3]>64){refined[i]=255;continue}
   if(!isDonorHair(i))continue;
   const nearby=[i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1];
   if(nearby.some(k=>fresh[k*4+3]>64))refined[i]=255;
  }
  // Feather only the outermost hair boundary (not the whole hairstyle).
  // Retain real strand contrast and protect the photographed skin exactly.
  const matte=new Uint8Array(W*H);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=y*W+x;if(!refined[i])continue;
   let neighbors=0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)neighbors+=refined[i+dy*W+dx]?1:0;
   matte[i]=neighbors===9?255:Math.max(110,Math.round(neighbors/9*255));
  }
  const hairlineY=(prepared.forehead||0),hairlineHalf=prepared.eyeD*.14;
  let changed=0;
  for(let i=0;i<W*H;i++){
   if(!allowed[i])continue;
   const j=i*4,old=originalHair[j+3]>96,newPx=matte[i]>0;
   if(old&&!newPx){
    // V213: never punch a blue hole in the photographed hairline when the
    // coarse segmenter drops a few roots at the forehead. Keep the original
    // strand there, but only in this narrow anatomical transition band.
    const x=i%W,y=Math.floor(i/W);
    if(Math.abs(y-hairlineY)<hairlineHalf&&Math.abs(x-W/2)<prepared.eyeD*1.3)continue;
    // When a shorter/newly parted style exposes upper forehead, keep the AI's
    // skin fill only inside that tiny permitted face region. Removed hair in
    // the surrounding background becomes transparent for the chosen backdrop.
    if(faceRegion?.[j+3]>0&&generatedSkin?.[j+3]>64){
     out.data[j]=generated[j];out.data[j+1]=generated[j+1];out.data[j+2]=generated[j+2];out.data[j+3]=255;
    }else {
     // A missing segmentation pixel must never punch a blue hole through a
     // photographic hairline. Retain source strands touching AI hair; remove
     // genuinely displaced old hair elsewhere so the selected style is visible.
     const x=i%W,y=Math.floor(i/W);
     let touchesNew=false;
     if(y<prepared.forehead+prepared.eyeD*.32){
      for(let dy=-3;dy<=3&&!touchesNew;dy++)for(let dx=-3;dx<=3;dx++){
       const xx=x+dx,yy=y+dy;if(xx>=0&&xx<W&&yy>=0&&yy<H&&matte[yy*W+xx]>0){touchesNew=true;break;}
      }
     }
     if(touchesNew)continue;
     out.data[j+3]=0;
    }
    changed++;continue
   }
   if(newPx){
    out.data[j]=generated[j];out.data[j+1]=generated[j+1];out.data[j+2]=generated[j+2];
    out.data[j+3]=Math.max(0,Math.min(255,Math.round(matte[i]*generated[j+3]/255)));
    changed++;
   }
  }
  if(changed<Math.max(80,prepared.eyeD*prepared.eyeD*.025))throw Error('ผลแก้ผมไม่มีการเปลี่ยนแปลงเพียงพอ — คงภาพเดิม');
  for(let i=0;i<W*H;i++){
   const j=i*4;
   if((faceShield[j+3]>0||protectedSkin[j+3]>128)&&(
    out.data[j]!==original.data[j]||out.data[j+1]!==original.data[j+1]||
    out.data[j+2]!==original.data[j+2]||out.data[j+3]!==original.data[j+3]))
    throw Error('พื้นที่ใบหน้าหรือชุดถูกแก้ไข — คงภาพเดิม');
  }
  oc.putImageData(out,0,0);return await canvasPng(oldC);
 }finally{URL.revokeObjectURL(au);URL.revokeObjectURL(mu)}
}
const RIBBON_OPTIONS=[
 {id:'general-new-appointee',name:'ทั่วไป-บรรจุใหม่',src:'/assets/ribbons/general-new-appointee.png'},
 {id:'2548-2549',name:'2548-2549',src:'/assets/ribbons/2548-2549.png'},
 {id:'2543-2547',name:'2543-2547',src:'/assets/ribbons/2543-2547.png'},
 {id:'2540-2542',name:'2540-2542',src:'/assets/ribbons/2540-2542.png'},
 {id:'2536-2539',name:'2536-2539',src:'/assets/ribbons/2536-2539.png'},
 {id:'2532-2535',name:'2532-2535',src:'/assets/ribbons/2532-2535.png'},
 {id:'2531',name:'2531',src:'/assets/ribbons/2531.png'},
 {id:'2528-2530',name:'2528-2530',src:'/assets/ribbons/2528-2530.png'},
 {id:'2526-2527',name:'2526-2527',src:'/assets/ribbons/2526-2527.png'},
 {id:'2521-2525',name:'2521-2525',src:'/assets/ribbons/2521-2525.png'},
 {id:'2516-2520',name:'2516-2520',src:'/assets/ribbons/2516-2520.png'},
 {id:'2515',name:'2515',src:'/assets/ribbons/2515.png'},
 {id:'2504-2514',name:'2504-2514',src:'/assets/ribbons/2504-2514.png'},
 {id:'ทช-ทม',name:'ทช-ทม',src:'/assets/ribbons/ทช-ทม.png'},
 {id:'ทช',name:'ทช',src:'/assets/ribbons/ทช.png'},
 {id:'ตช',name:'ตช',src:'/assets/ribbons/ตช.png'},
 {id:'ทม',name:'ทม',src:'/assets/ribbons/ทม.png'},
 {id:'ตม',name:'ตม',src:'/assets/ribbons/ตม.png'},
 {id:'จม-ทช',name:'จม-ทช',src:'/assets/ribbons/จม-ทช.png'},
 {id:'ทม-ตช',name:'ทม-ตช',src:'/assets/ribbons/ทม-ตช.png'},
 {id:'บช-บม',name:'บช-บม',src:'/assets/ribbons/บช-บม.png'},
 {id:'จช-จม',name:'จช-จม',src:'/assets/ribbons/จช-จม.png'},
 {id:'ตช-ตม',name:'ตช-ตม',src:'/assets/ribbons/ตช-ตม.png'}
];
// Match visible artwork height to PAO, preserving each emblem's native aspect ratio.
const CHEST_PIN_OPTIONS=[
 {id:'pao',name:'อบจ.',src:'/assets/government-insignia/chest-pao.png'},
 {id:'sao',name:'อบต.',sizeScale:1.42,src:'/assets/government-insignia/chest-sao.png'},
 {id:'municipality',name:'ทต.',sizeScale:1.44,src:'/assets/government-insignia/chest-municipality.png'},
 {id:'bma',name:'กทม.',sizeScale:1.47,src:'/assets/government-insignia/chest-bma.png'}
];
const COLLAR_PIN_OPTIONS=[
 {id:'garuda-pair',name:'มท.',left:'/assets/government-insignia/garuda-left.png',right:'/assets/government-insignia/garuda-right.png'},
 {id:'education-pair',name:'ศึกษาธิการ',sizeScale:.65,left:'/assets/government-insignia/education-left.png',right:'/assets/government-insignia/education-right.png'},
 {id:'public-health-pair',name:'สาธารณสุข',left:'/assets/government-insignia/public-health-left.png',right:'/assets/government-insignia/public-health-right.png'},
 {id:'finance-pair',name:'การคลัง',left:'/assets/government-insignia/finance-left.png',right:'/assets/government-insignia/finance-right.png'},
 {id:'agriculture-pair',name:'เกษตร',left:'/assets/government-insignia/agriculture-left.png',right:'/assets/government-insignia/agriculture-right.png'},
 {id:'transport-pair',name:'คมนาคม',left:'/assets/government-insignia/transport-left.png',right:'/assets/government-insignia/transport-right.png'} ,
 {id:'labor-pair',name:'แรงงาน',left:'/assets/government-insignia/labor-left.png',right:'/assets/government-insignia/labor-right.png'},
 {id:'higher-education-pair',name:'อุดมศึกษา',left:'/assets/government-insignia/higher-education-left.png',right:'/assets/government-insignia/higher-education-right.png'},
 {id:'justice-pair',name:'ยุติธรรม',left:'/assets/government-insignia/justice-left.png',right:'/assets/government-insignia/justice-right.png'},
 {id:'industry-pair',name:'อุตสาหกรรม',left:'/assets/government-insignia/industry-left.png',right:'/assets/government-insignia/industry-right.png'},
 {id:'culture-pair',name:'วัฒนธรรม',left:'/assets/government-insignia/culture-left.png',right:'/assets/government-insignia/culture-right.png'},
 {id:'energy-pair',name:'พลังงาน',left:'/assets/government-insignia/energy-left.png',right:'/assets/government-insignia/energy-right.png'},
 {id:'audit-pair',name:'สตง.',left:'/assets/government-insignia/audit-left.png',right:'/assets/government-insignia/audit-right.png'},
 {id:'court-of-justice-pair',name:'ศาลยุติธรรม',left:'/assets/government-insignia/court-of-justice-left.png',right:'/assets/government-insignia/court-of-justice-right.png'},
 {id:'environment-pair',name:'สิ่งแวดล้อม',left:'/assets/government-insignia/environment-left.png',right:'/assets/government-insignia/environment-right.png'},
 {id:'administrative-court-pair',name:'ศาลปกครอง',left:'/assets/government-insignia/administrative-court-left.png',right:'/assets/government-insignia/administrative-court-right.png'},
 {id:'digital-pair',name:'ดิจิทัล',left:'/assets/government-insignia/digital-left.png',right:'/assets/government-insignia/digital-right.png'},
 {id:'nacc-pair',name:'ป.ป.ช.',left:'/assets/government-insignia/nacc-left.png',right:'/assets/government-insignia/nacc-right.png'}
];
const BACKGROUND_OPTIONS=[{id:'default',name:'พื้นหลังเดิม',src:'/assets/background.jpg'},{id:'light-blue',name:'ฟ้าอ่อน',src:'/assets/background-options/light-blue.jpg'},{id:'deep-blue',name:'ฟ้าเข้ม',src:'/assets/background-options/deep-blue.jpg'},{id:'white',name:'ขาว',src:'/assets/background-options/white.jpg'},{id:'periwinkle',name:'ฟ้าอมม่วง',src:'/assets/background-options/periwinkle.jpg'}];
const BASIC_MALE_HAIR_IDS=THAI_FREE_MALE_HAIR_IDS;
const MALE_HAIR_OPTIONS=orderMaleHairPicker(PRODUCTION_HAIR_CATALOG.filter(h=>h.gender==='male'&&h.sharedMale&&!h.hidden&&!h.thaiHidden),BASIC_MALE_HAIR_IDS);
const HAIR_OPTIONS=PRODUCTION_HAIR_CATALOG.filter(h=>h.gender==='female'&&!h.hidden&&h.interfaceLanguage!=='en');
const BASIC_FEMALE_HAIR_IDS=THAI_FREE_FEMALE_HAIR_IDS;
const PRIORITY_PREMIUM_FEMALE_HAIR_IDS=['seedream-15','seedream-43','seedream-42','seedream-16','seedream-23'];
const REMOVED_FEMALE_HAIR_IDS=new Set(['seedream-81','seedream-14','hair-21','hair-25','seedream-19','seedream-01','seedream-38','hair-26','seedream-25','seedream-27']);
const STUDIO_FEMALE_HAIR_OPTIONS=[...BASIC_FEMALE_HAIR_IDS.map(id=>HAIR_OPTIONS.find(h=>h.id===id)).filter(Boolean),...PRIORITY_PREMIUM_FEMALE_HAIR_IDS.map(id=>HAIR_OPTIONS.find(h=>h.id===id)).filter(Boolean),...HAIR_OPTIONS.filter(h=>!BASIC_FEMALE_HAIR_IDS.includes(h.id)&&!PRIORITY_PREMIUM_FEMALE_HAIR_IDS.includes(h.id))].filter(h=>!REMOVED_FEMALE_HAIR_IDS.has(h.id));
const JOB_UNIFORMS=[
 {"id":"male-job-black-blazer-white-shirt","title":"สูทชายสีดำ เชิ้ตขาวไม่ผูกเนกไท","titleEn":"Men’s black blazer with white shirt","img":"/assets/uniform-quick-previews/job-uniforms--male-job-black-blazer-white-shirt.webp","template":"/assets/job-uniforms/male-job-black-blazer-white-shirt.png","cat":"job","gender":"male","jobPickerOrder":1},
 {"id":"female-job-navy-blazer-white-button-up","title":"สูทหญิงกรมท่า เชิ้ตขาวติดกระดุม","titleEn":"Women’s navy blazer with white button-up shirt","img":"/assets/uniform-quick-previews/job-uniforms--female-job-navy-blazer-white-button-up.webp","template":"/assets/job-uniforms/female-job-navy-blazer-white-button-up.png","cat":"job","gender":"female","jobPickerOrder":3},
 {"id":"female-job-black-blazer-white-open-collar","title":"สูทหญิงสีดำ เชิ้ตขาวคอเปิด","titleEn":"Women’s black blazer with white open-collar shirt","img":"/assets/uniform-quick-previews/job-uniforms--female-job-black-blazer-white-open-collar.webp","template":"/assets/job-uniforms/female-job-black-blazer-white-open-collar.png","cat":"job","gender":"female","jobPickerOrder":4},
 {id:'female-job-ivory-bow-blouse',title:'เสื้อหญิงไอวอรีผูกโบ',titleEn:"Women’s ivory bow-neck blouse",img:'/assets/uniform-quick-previews/job-uniforms--female-job-ivory-bow-blouse.webp',template:'/assets/job-uniforms/female-job-ivory-bow-blouse.png',cat:'job',gender:'female',searchKeywords:'cream ivory bow neck tie blouse women female เสื้อสีครีม โบว์ ผูกโบ'},
 {id:'female-job-light-pink-tweed-pearl-trim',title:'แจ็กเก็ตหญิงทวีดชมพูอ่อนขอบครีม กระดุมมุก',titleEn:"Women’s light pink tweed jacket with cream trim and pearl buttons",img:'/assets/uniform-quick-previews/job-uniforms--female-job-light-pink-tweed-pearl-trim.webp',template:'/assets/job-uniforms/female-job-light-pink-tweed-pearl-trim.png',cat:'job',gender:'female',searchKeywords:'light pink tweed cream trim pearl buttons women female แจ็คเก็ต ทวีต สีชมพู คอกลม',retired:true},
 {id:'female-job-navy-suit-gathered-cream-blouse',title:'สูทหญิงกรมท่า เสื้อในครีมคอจีบ',titleEn:"Women’s navy suit with gathered cream blouse",img:'/assets/uniform-quick-previews/job-uniforms--female-job-navy-suit-gathered-cream-blouse.webp',template:'/assets/job-uniforms/female-job-navy-suit-gathered-cream-blouse.png',cat:'job',gender:'female',searchKeywords:'navy dark blue suit blazer cream gathered blouse women female สีน้ำเงินเข้ม เสื้อคอจีบ ปกแหลม'},
 {id:'female-job-dusty-rose-tweed-pearl-buttons',title:'แจ็กเก็ตหญิงทวีดชมพูกุหลาบ กระดุมมุก',titleEn:"Women’s dusty rose tweed jacket with pearl buttons",img:'/assets/uniform-quick-previews/job-uniforms--female-job-dusty-rose-tweed-pearl-buttons.webp',template:'/assets/job-uniforms/female-job-dusty-rose-tweed-pearl-buttons.png',cat:'job',gender:'female',searchKeywords:'dusty rose pink tweed pearl buttons cream blouse women female แจ็คเก็ต ทวีต สีชมพูเข้ม คอกลม',retired:true},
 {id:'female-job-ivory-tweed-cream-trim-gold-buttons',title:'แจ็กเก็ตหญิงทวีดไอวอรีขอบครีม กระดุมทอง',titleEn:"Women’s ivory tweed jacket with cream trim and gold buttons",img:'/assets/uniform-quick-previews/job-uniforms--female-job-ivory-tweed-cream-trim-gold-buttons.webp',template:'/assets/job-uniforms/female-job-ivory-tweed-cream-trim-gold-buttons.png',cat:'job',gender:'female',searchKeywords:'ivory cream white tweed trim gold buttons women female แจ็คเก็ต ทวีต สีขาว คอกลม',retired:true},
 {id:'male-job-navy-three-piece-burgundy-tie',title:'สูทชายกรมท่าสามชิ้น เสื้อกั๊ก เนกไทแดงไวน์',titleEn:"Men’s navy three-piece suit with waistcoat and burgundy tie",img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-three-piece-burgundy-tie.webp',template:'/assets/job-uniforms/male-job-navy-three-piece-burgundy-tie.png',cat:'job',gender:'male',searchKeywords:'navy three piece 3 piece waistcoat vest burgundy red wine tie men male สูท 3 ชิ้น สีน้ำเงินเข้ม เชิ้ตขาว'},
 {id:'male-job-navy-v-neck-knit-shirt',title:'เสื้อไหมพรมชายกรมท่าคอวี สวมทับเชิ้ต',titleEn:"Men’s navy V-neck sweater over shirt",img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-v-neck-knit-shirt.webp',template:'/assets/job-uniforms/male-job-navy-v-neck-knit-shirt.png',cat:'job',gender:'male',searchKeywords:'navy dark blue v neck knit sweater shirt men male เสื้อถัก ไหมพรม สเวตเตอร์ คอวี เชิ้ต'},
 {id:'male-job-blue-two-button-navy-tie',title:'สูทชายสีน้ำเงินสองกระดุม เนกไทกรมท่า',titleEn:"Men’s blue two-button suit with navy tie",img:'/assets/uniform-quick-previews/job-uniforms--male-job-blue-two-button-navy-tie.webp',template:'/assets/job-uniforms/male-job-blue-two-button-navy-tie.png',cat:'job',gender:'male',searchKeywords:'blue navy two button 2 button tie white shirt men male สูท 2 กระดุม เชิ้ตขาว'},
 {id:'female-job-taupe-cream-blouse',title:'สูทหญิงเบจ เสื้อในครีม',titleEn:"Women’s taupe blazer with cream blouse",img:'/assets/uniform-quick-previews/job-uniforms--female-job-taupe-cream-blouse.webp',template:'/assets/job-uniforms/female-job-taupe-cream-blouse.png',cat:'job',gender:'female',searchKeywords:'beige taupe cream blouse women female suit blazer เบลเซอร์ เบจ น้ำตาลอ่อน เสื้อครีม'},
 {id:'female-job-light-blue-shirt',title:'เชิ้ตหญิงฟ้าอ่อน',titleEn:"Women’s light blue shirt",img:'/assets/uniform-quick-previews/job-uniforms--female-job-light-blue-shirt.webp',template:'/assets/job-uniforms/female-job-light-blue-shirt.png',cat:'job',gender:'female',searchKeywords:'light blue pale blue shirt women female เสื้อเชิ้ต สีฟ้า กระดุม'},
 {id:'female-job-ivory-tweed-gold-buttons',title:'แจ็กเก็ตหญิงทวีดไอวอรี กระดุมทอง',titleEn:"Women’s ivory tweed jacket with gold buttons",img:'/assets/uniform-quick-previews/job-uniforms--female-job-ivory-tweed-gold-buttons.webp',template:'/assets/job-uniforms/female-job-ivory-tweed-gold-buttons.png',cat:'job',gender:'female',searchKeywords:'ivory cream white tweed gold buttons jacket women female แจ็คเก็ต แจ็กเก็ต สีขาว ครีม ทวีด ทวีต คอกลม',retired:true},
 {id:'female-job-navy-notch-white-shirt',title:'สูทหญิงกรมท่า เชิ้ตขาว',titleEn:"Women’s navy suit with white shirt",img:'/assets/uniform-quick-previews/job-uniforms--female-job-navy-notch-white-shirt.webp',template:'/assets/job-uniforms/female-job-navy-notch-white-shirt.png',cat:'job',gender:'female',searchKeywords:'navy dark blue white shirt suit blazer notch lapel women female สีน้ำเงินเข้ม ปกแหลม ปกเทเลอร์'},
 {id:'female-job-navy-double-breasted-cream-blouse',title:'สูทหญิงกรมท่ากระดุมสองแถว เสื้อในครีม',titleEn:"Women’s navy double-breasted suit with cream blouse",img:'/assets/uniform-quick-previews/job-uniforms--female-job-navy-double-breasted-cream-blouse.webp',template:'/assets/job-uniforms/female-job-navy-double-breasted-cream-blouse.png',cat:'job',gender:'female',searchKeywords:'navy double breasted cream blouse suit blazer women female กระดุม 2 แถว สีน้ำเงินเข้ม เบลเซอร์'},
 {id:'male-job-blue-navy-tie',title:'สูทชายสีน้ำเงิน เนกไทกรมท่า',titleEn:"Men’s blue suit with navy tie",img:'/assets/uniform-quick-previews/job-uniforms--male-job-blue-navy-tie.webp',template:'/assets/job-uniforms/male-job-blue-navy-tie.png',cat:'job',gender:'male',searchKeywords:'blue navy tie white shirt suit men male สีน้ำเงิน กรมท่า เชิ้ตขาว'},
 {id:'male-job-navy-double-breasted-black-tie',title:'สูทชายกรมท่ากระดุมสองแถว เนกไทดำ',titleEn:"Men’s navy double-breasted suit with black tie",img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-double-breasted-black-tie.webp',template:'/assets/job-uniforms/male-job-navy-double-breasted-black-tie.png',cat:'job',gender:'male',searchKeywords:'navy double breasted black tie light blue shirt suit men male กระดุม 2 แถว สีน้ำเงินเข้ม เชิ้ตฟ้า'},
 {id:'male-job-charcoal-burgundy-tie',title:'สูทชายเทาเข้ม เนกไทแดงไวน์',titleEn:"Men’s charcoal suit with burgundy tie",img:'/assets/uniform-quick-previews/job-uniforms--male-job-charcoal-burgundy-tie.webp',template:'/assets/job-uniforms/male-job-charcoal-burgundy-tie.png',cat:'job',gender:'male',searchKeywords:'charcoal dark gray grey burgundy red wine tie light lavender white shirt suit men male สีเทา เชิ้ตม่วงอ่อน'},
 {id:'male-job-navy-burgundy-shirt',title:'สูทชายกรมท่าเชิ้ตแดงไวน์',img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-burgundy-shirt.webp',template:'/assets/job-uniforms/male-job-navy-burgundy-shirt.webp',cat:'job',gender:'male',editorOnly:true},
 {id:'male-job-navy-solid-tie',title:'สูทชายกรมท่าเนกไทสีพื้น',img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-solid-tie.webp',template:'/assets/job-uniforms/male-job-navy-solid-tie.webp',cat:'job',gender:'male',editorOnly:true},
 {id:'male-job-navy-striped-tie',title:'สูทชายกรมท่าเนกไทลายเฉียง',img:'/assets/uniform-quick-previews/job-uniforms--male-job-navy-striped-tie.webp',template:'/assets/job-uniforms/male-job-navy-striped-tie.webp',cat:'job',gender:'male',editorOnly:true},
 {id:'male-job-charcoal-patterned-tie',title:'สูทชายเทาเข้มเนกไทลาย',img:'/assets/uniform-quick-previews/job-uniforms--male-job-charcoal-patterned-tie.webp',template:'/assets/job-uniforms/male-job-charcoal-patterned-tie.webp',cat:'job',gender:'male',editorOnly:true},
 {id:'male-job-black-solid-tie',title:'สูทชายดำเนกไทสีพื้น',img:'/assets/uniform-quick-previews/job-uniforms--male-job-black-solid-tie.webp',template:'/assets/job-uniforms/male-job-black-solid-tie.webp',cat:'job',gender:'male',editorOnly:true},
 {id:'female-white-shirt',title:'เชิ้ตหญิง',img:'/assets/job-uniforms/female-white-shirt-example.png',template:'/assets/job-uniforms/female-white-shirt.png',cat:'job',gender:'female'},
 {id:'female-white-shirt-02',title:'เชิ้ตหญิง แบบ 2',img:'/assets/job-uniforms/female-white-shirt-02-example.png',template:'/assets/job-uniforms/female-white-shirt-02.png',cat:'job',gender:'female'},
 {id:'male-white-shirt-v132',title:'เชิ้ตชาย',img:'/assets/job-uniforms/male-white-shirt-v132-example.png',template:'/assets/job-uniforms/male-open-collar-suit.png',cat:'job',gender:'male'},
 {id:'female-navy-suit-6',title:'สูทชาย แบบ 6',img:'/assets/job-uniforms/previews/female-navy-suit-6.webp',template:'/assets/job-uniforms/female-navy-suit-6.png',cat:'job',gender:'male'},
 {id:'female-navy-suit-7',title:'สูทชาย แบบ 7',img:'/assets/job-uniforms/previews/female-navy-suit-7.webp',template:'/assets/job-uniforms/female-navy-suit-7.png',cat:'job',gender:'male'},
 {id:'male-navy-suit-5',title:'สูทหญิง แบบ 5',img:'/assets/job-uniforms/previews/male-navy-suit-5.webp',template:'/assets/job-uniforms/male-navy-suit-5.png',cat:'job',gender:'female'},
 {id:'female-job-navy-collared',title:'ชุดสมัครงานหญิงกรมท่าคอเชิ้ต',img:'/assets/uniform-quick-previews/job-uniforms--female-job-navy-collared.webp',template:'/assets/job-uniforms/female-job-navy-collared.png',cat:'job',gender:'female'},
 {id:'female-job-navy-white-collar',title:'ชุดสมัครงานหญิงกรมท่าปกขาว',img:'/assets/uniform-quick-previews/job-uniforms--female-job-navy-white-collar.webp',template:'/assets/job-uniforms/female-job-navy-white-collar.png',cat:'job',gender:'female'},
 {id:'female-job-black-round-collar',title:'ชุดสมัครงานหญิงดำคอมน',img:'/assets/uniform-quick-previews/job-uniforms--female-job-black-round-collar.webp',template:'/assets/job-uniforms/female-job-black-round-collar.png',cat:'job',gender:'female'},
 {id:'female-job-tan-round-collar',title:'ชุดสมัครงานหญิงน้ำตาลคอมน',img:'/assets/uniform-quick-previews/job-uniforms--female-job-tan-round-collar.webp',template:'/assets/job-uniforms/female-job-tan-round-collar.png',cat:'job',gender:'female'},
 {id:'female-job-burgundy-patterned-blouse',title:'ชุดสมัครงานหญิงแดงไวน์เชิ้ตลาย',img:'/assets/uniform-quick-previews/job-uniforms--female-job-burgundy-patterned-blouse.webp',template:'/assets/job-uniforms/female-job-burgundy-patterned-blouse.png',cat:'job',gender:'female'},
 {id:'female-job-black-cream-blouse',title:'ชุดสมัครงานหญิงดำเสื้อในครีม',img:'/assets/uniform-quick-previews/job-uniforms--female-job-black-cream-blouse.webp',template:'/assets/job-uniforms/female-job-black-cream-blouse.png',cat:'job',gender:'female'},
  {"id":"female-job-ivory-tweed-burgundy-trim-gold-buttons","title":"แจ็กเก็ตหญิงทวีดสีไอวอรี ขอบแดงไวน์ กระดุมทอง","titleEn":"Women ivory tweed jacket with burgundy trim and gold buttons","img":"/assets/job-uniforms/female-job-ivory-tweed-burgundy-trim-gold-buttons.webp","template":"/assets/job-uniforms/female-job-ivory-tweed-burgundy-trim-gold-buttons.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application cream off white ivory tweed texture burgundy maroon gold buttons collarless jacket สูทหญิง แจ็กเก็ตครีม ทวีด ขอบแดงไวน์ กระดุมทอง คอกลม","retired":true},
 {"id":"female-job-ivory-bow-collar-blouse","title":"เสื้อหญิงสีไอวอรีคอผูกโบใหญ่","titleEn":"Women ivory bow collar blouse","img":"/assets/job-uniforms/female-job-ivory-bow-collar-blouse.webp","template":"/assets/job-uniforms/female-job-ivory-bow-collar-blouse.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application white cream ivory satin bow tie neck blouse shirt ผูกโบ โบใหญ่ เสื้อสีครีม เสื้อขาว เสื้อผูกโบ"},
 {"id":"female-job-powder-blue-knit-peter-pan-collar","title":"คาร์ดิแกนหญิงไหมพรมสีฟ้าอ่อน ปกบัวสีขาว","titleEn":"Women light blue knit cardigan with white Peter Pan collar","img":"/assets/job-uniforms/female-job-powder-blue-knit-peter-pan-collar.webp","template":"/assets/job-uniforms/female-job-powder-blue-knit-peter-pan-collar.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application pastel baby powder blue knit cardigan white peter pan collar buttons ไหมพรม สีฟ้า ปกบัว ปกขาว กระดุม"},
 {"id":"female-job-taupe-ribbed-round-neck-cardigan","title":"คาร์ดิแกนหญิงไหมพรมสีเบจ คอกลม","titleEn":"Women taupe ribbed round-neck knit cardigan","img":"/assets/job-uniforms/female-job-taupe-ribbed-round-neck-cardigan.webp","template":"/assets/job-uniforms/female-job-taupe-ribbed-round-neck-cardigan.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application beige taupe tan knit cardigan ribbed round neck ivory inner sweater คาร์ดิแกน สีเบจ น้ำตาลอ่อน ไหมพรม คอกลม","retired":true},
 {"id":"female-job-dusty-blue-tailored-blazer-ivory-top","title":"สูทหญิงสีฟ้าหม่นปกเทเลอร์ เสื้อในไอวอรี","titleEn":"Women dusty blue tailored blazer with ivory top","img":"/assets/job-uniforms/female-job-dusty-blue-tailored-blazer-ivory-top.webp","template":"/assets/job-uniforms/female-job-dusty-blue-tailored-blazer-ivory-top.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application powder dusty slate blue tailored notch lapel blazer ivory cream blouse สูทหญิง ฟ้าหม่น ปกเทเลอร์ ปกแหลม เสื้อครีม"},
 {"id":"female-job-blush-pink-tweed-burgundy-trim","title":"แจ็กเก็ตหญิงทวีดชมพูอ่อน ขอบแดงไวน์","titleEn":"Women blush pink tweed jacket with burgundy trim","img":"/assets/job-uniforms/female-job-blush-pink-tweed-burgundy-trim.webp","template":"/assets/job-uniforms/female-job-blush-pink-tweed-burgundy-trim.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application pale blush pink tweed collarless maroon burgundy trim jacket แจ็กเก็ต ทวีด ชมพูอ่อน ขอบแดงไวน์ คอกลม","retired":true},
 {"id":"female-job-sand-beige-wide-lapel-blazer","title":"สูทหญิงสีเบจทรายปกกว้าง เสื้อในครีม","titleEn":"Women sand beige wide-lapel blazer with cream blouse","img":"/assets/job-uniforms/female-job-sand-beige-wide-lapel-blazer.webp","template":"/assets/job-uniforms/female-job-sand-beige-wide-lapel-blazer.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application beige sand ivory light tan wide notched lapel blazer cream inner suit สูทหญิง สีเบจ ปกกว้าง เสื้อครีม"},
 {"id":"female-job-charcoal-pinstripe-tailored-blazer","title":"สูทหญิงสีเทาเข้มลายทาง ปกเทเลอร์","titleEn":"Women charcoal pinstripe tailored blazer","img":"/assets/job-uniforms/female-job-charcoal-pinstripe-tailored-blazer.webp","template":"/assets/job-uniforms/female-job-charcoal-pinstripe-tailored-blazer.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application charcoal black gray grey navy pinstripe striped blazer tailored notch lapel สูทหญิง สีเทาเข้ม ลายทาง ลายเส้น ปกเทเลอร์"},
 {"id":"female-job-ivory-pleated-round-neck-blouse","title":"เสื้อหญิงสีไอวอรีคอจีบ แขนยาว","titleEn":"Women ivory pleated round-neck blouse","img":"/assets/job-uniforms/female-job-ivory-pleated-round-neck-blouse.webp","template":"/assets/job-uniforms/female-job-ivory-pleated-round-neck-blouse.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application white ivory cream pleated gathered round neck blouse long sleeve chiffon เสื้อหญิง สีขาว เสื้อคอจีบ แขนยาว"},
 {"id":"female-job-deep-navy-double-breasted-blazer","title":"สูทหญิงกรมท่ากระดุมสองแถว ปกแหลม","titleEn":"Women deep navy double-breasted blazer","img":"/assets/job-uniforms/female-job-deep-navy-double-breasted-blazer.webp","template":"/assets/job-uniforms/female-job-deep-navy-double-breasted-blazer.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application navy dark blue royal two row buttons double breasted notch blazer สูทหญิง กรมท่า น้ำเงินเข้ม กระดุมสองแถว ปกแหลม"},
 {"id":"female-job-warm-taupe-blazer-beige-shirt","title":"สูทหญิงสีน้ำตาลเทา เสื้อเชิ้ตเบจ","titleEn":"Women warm taupe blazer with beige shirt","img":"/assets/job-uniforms/female-job-warm-taupe-blazer-beige-shirt.webp","template":"/assets/job-uniforms/female-job-warm-taupe-blazer-beige-shirt.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application brown gray grey taupe warm mocha blazer collared button shirt สูทหญิง น้ำตาล เทา เบจ เสื้อเชิ้ต"},
 {"id":"female-job-cream-neck-tie-blouse","title":"เสื้อหญิงสีครีมผูกโบคอเสื้อ","titleEn":"Women cream neck-tie blouse","img":"/assets/job-uniforms/female-job-cream-neck-tie-blouse.webp","template":"/assets/job-uniforms/female-job-cream-neck-tie-blouse.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application cream ivory white long neck tie bow blouse shirt ribbon เสื้อหญิง เสื้อครีม เชิ้ตขาว ผูกโบ ผูกไท"},
 {"id":"female-job-sage-blue-mandarin-collar-jacket","title":"แจ็กเก็ตหญิงสีฟ้าอมเขียวคอตั้ง เสื้อในครีม","titleEn":"Women sage blue mandarin-collar jacket with cream top","img":"/assets/job-uniforms/female-job-sage-blue-mandarin-collar-jacket.webp","template":"/assets/job-uniforms/female-job-sage-blue-mandarin-collar-jacket.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application sage teal mist blue green mandarin stand collar jacket no lapel cream shirt สูทหญิง สีฟ้าอมเขียว สีเขียวหม่น คอตั้ง กระดุมเดียว"},
 {"id":"female-job-rose-pink-tweed-collarless-pockets","title":"แจ็กเก็ตหญิงทวีดชมพูกุหลาบ คอกลมมีกระเป๋า","titleEn":"Women rose pink tweed collarless jacket with pockets","img":"/assets/job-uniforms/female-job-rose-pink-tweed-collarless-pockets.webp","template":"/assets/job-uniforms/female-job-rose-pink-tweed-collarless-pockets.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application dusty rose pink tweed textured collarless round neck pockets jacket แจ็กเก็ต ทวีด สีชมพูกุหลาบ คอกลม มีกระเป๋า","retired":true},
 {"id":"female-job-midnight-navy-blazer-cream-ruffle-blouse","title":"สูทหญิงกรมท่า เสื้อในครีมคอจีบ","titleEn":"Women midnight navy blazer with cream ruffle blouse","img":"/assets/job-uniforms/female-job-midnight-navy-blazer-cream-ruffle-blouse.webp","template":"/assets/job-uniforms/female-job-midnight-navy-blazer-cream-ruffle-blouse.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application deep dark midnight navy black tailored blazer ivory cream gathered pleated ruffle blouse สูทหญิง กรมท่า เสื้อในครีม คอจีบ"},
 {"id":"female-job-royal-blue-blazer-white-collar-shirt","title":"สูทหญิงสีน้ำเงินสด เสื้อเชิ้ตคอปกสีขาว","titleEn":"Women royal blue blazer with white collared shirt","img":"/assets/job-uniforms/female-job-royal-blue-blazer-white-collar-shirt.webp","template":"/assets/job-uniforms/female-job-royal-blue-blazer-white-collar-shirt.webp","cat":"job","gender":"female","searchKeywords":"สมัครงาน job application royal cobalt blue bright navy blazer white formal collared shirt สูทหญิง สีน้ำเงินสด สีน้ำเงินโคบอลต์ เชิ้ตขาว คอปก"},
 {"id":"male-job-black-suit-silver-gray-tie","title":"สูทชายสีดำ เสื้อเชิ้ตขาว เนกไทเทาเงิน","titleEn":"Men black suit with white shirt and silver gray tie","img":"/assets/job-uniforms/male-job-black-suit-silver-gray-tie.webp","template":"/assets/job-uniforms/male-job-black-suit-silver-gray-tie.webp","cat":"job","gender":"male","searchKeywords":"สมัครงาน job application black tailored suit white shirt silver grey gray tie formal สูทชาย สีดำ เชิ้ตขาว เนกไทเทาเงิน"},
 {"id":"male-job-slate-navy-suit-burgundy-tie","title":"สูทชายสีน้ำเงินเทา เสื้อเชิ้ตขาว เนกไทแดงไวน์","titleEn":"Men slate navy suit with burgundy tie and white shirt","img":"/assets/job-uniforms/male-job-slate-navy-suit-burgundy-tie.webp","template":"/assets/job-uniforms/male-job-slate-navy-suit-burgundy-tie.webp","cat":"job","gender":"male","searchKeywords":"สมัครงาน job application slate navy gray blue suit burgundy wine red tie white shirt สูทชาย น้ำเงินเทา เนกไทแดงไวน์ เชิ้ตขาว"},
 {"id":"male-job-charcoal-gray-suit-burgundy-tie","title":"สูทชายสีเทาถ่าน เสื้อเชิ้ตขาว เนกไทแดงไวน์","titleEn":"Men charcoal gray suit with burgundy tie and white shirt","img":"/assets/job-uniforms/male-job-charcoal-gray-suit-burgundy-tie.webp","template":"/assets/job-uniforms/male-job-charcoal-gray-suit-burgundy-tie.webp","cat":"job","gender":"male","searchKeywords":"สมัครงาน job application charcoal dark gray grey suit maroon burgundy wine tie white shirt สูทชาย สีเทาเข้ม เทาถ่าน เนกไทแดงไวน์ เชิ้ตขาว"},
 {"id":"male-job-midnight-black-suit-textured-silver-tie","title":"สูทชายสีดำเข้ม เสื้อเชิ้ตขาว เนกไทเงินลายทอ","titleEn":"Men midnight black suit with textured silver tie","img":"/assets/job-uniforms/male-job-midnight-black-suit-textured-silver-tie.webp","template":"/assets/job-uniforms/male-job-midnight-black-suit-textured-silver-tie.webp","cat":"job","gender":"male","searchKeywords":"สมัครงาน job application black midnight navy suit white shirt silver textured woven tie สูทชาย สีดำเข้ม เนกไทสีเงินลายทอ เชิ้ตขาว"},
 {"id":"male-job-black-suit-black-tie","title":"สูทชายสีดำ เสื้อเชิ้ตขาว เนกไทดำ","titleEn":"Men’s black suit with white shirt and black tie","img":"/assets/uniform-quick-previews/job-uniforms--male-job-black-suit-black-tie.webp","template":"/assets/job-uniforms/male-job-black-suit-black-tie.png","cat":"job","gender":"male","searchKeywords":"สูทชาย สูทสมัครงานชาย ชุดสมัครงานชาย สีดำ เชิ้ตขาว เนกไทดำ black suit white shirt black tie job application"},
 {"id":"male-job-dark-suit-open-collar","title":"สูทชายสีเข้ม เสื้อเชิ้ตขาวคอเปิด","titleEn":"Men’s dark suit with open-collar white shirt","img":"/assets/uniform-quick-previews/job-uniforms--male-job-dark-suit-open-collar.webp","template":"/assets/job-uniforms/male-job-dark-suit-open-collar.png","cat":"job","gender":"male","searchKeywords":"สูทชาย สูทสมัครงานชาย ชุดสมัครงานชาย สีเข้ม เชิ้ตขาว คอเปิด ไม่ผูกเนกไท dark suit white shirt open collar no tie job application"},
];
if(!englishPreviewEnabled())JOB_UNIFORMS.splice(0,JOB_UNIFORMS.length,...orderThaiFemaleSuits(JOB_UNIFORMS));
if(englishPreviewEnabled())JOB_UNIFORMS.push(ENGLISH_CIVIL_SERVICE_OUTFIT);
// Retain retired templates for previously saved or purchased photos.
const SELECTABLE_JOB_UNIFORMS=JOB_UNIFORMS.filter(item=>!item.retired);

const STUDENT_UNIFORMS=[
 {id:'student-female-01',title:'นักศึกษาหญิง แบบ 1',img:'/assets/student-uniforms/previews/female-01.jpg',template:'/assets/student-uniforms/female-01.png',cat:'student',gender:'female'},
 {id:'student-female-02',title:'นักศึกษาหญิง แบบ 2',img:'/assets/student-uniforms/previews/female-02.jpg',template:'/assets/student-uniforms/female-02.png',cat:'student',gender:'female'},
 {id:'student-male-01',title:'นักศึกษาชาย แบบ 1',img:'/assets/student-uniforms/previews/male-01.jpg',template:'/assets/student-uniforms/male-01.png',cat:'student',gender:'male'},
 {id:'student-male-02',title:'นักศึกษาชาย แบบ 2',img:'/assets/student-uniforms/previews/male-02.jpg',template:'/assets/student-uniforms/male-02.png',cat:'student',gender:'male'},
 {id:'student-female-rajamangala',title:'ราชมงคล',img:'/assets/student-uniforms/previews/female-rajamangala.webp',template:'/assets/student-uniforms/female-rajamangala.png',cat:'student',gender:'female'},
 {id:'student-female-msu',title:'มมส',img:'/assets/student-uniforms/previews/female-msu.webp',template:'/assets/student-uniforms/female-msu.png',cat:'student',gender:'female'},
 {id:'student-female-rajabhat',title:'ราชภัฏ',img:'/assets/student-uniforms/previews/female-rajabhat.webp',template:'/assets/student-uniforms/female-rajabhat.png',cat:'student',gender:'female'},
];

const GOWN_UNIFORMS=[
 {id:'kmitl-female',title:'ครุย สจล. หญิง',img:'/assets/gown-uniforms/kmitl-female-example.jpg',template:'/assets/gown-uniforms/kmitl-female.png',cat:'gown',gender:'female'},
 {id:'kmitl-male',title:'ครุย สจล. ชาย',img:'/assets/gown-uniforms/kmitl-male-example.jpg',template:'/assets/gown-uniforms/kmitl-male.png',cat:'gown',gender:'male'},
 {id:'khon-kaen-female',title:'ขอนแก่นหญิง',img:'/assets/gown-uniforms/previews/khon-kaen-female.webp',template:'/assets/gown-uniforms/khon-kaen-female.png',cat:'gown',gender:'female'},
 {id:'khon-kaen-male',title:'ขอนแก่นชาย',img:'/assets/gown-uniforms/previews/khon-kaen-male.webp',template:'/assets/gown-uniforms/khon-kaen-male.png',cat:'gown',gender:'male'},
 {id:'thai-bar-female',title:'เนติบัณฑิตหญิง',img:'/assets/gown-uniforms/previews/thai-bar-female.webp',template:'/assets/gown-uniforms/thai-bar-female.png',cat:'gown',gender:'female'},
 {id:'thai-bar-male',title:'เนติบัณฑิตชาย',img:'/assets/gown-uniforms/previews/thai-bar-male.webp',template:'/assets/gown-uniforms/thai-bar-male.png',cat:'gown',gender:'male'},
 {id:'stou-operational',title:'มสธ.ปฏิบัติงาน',img:'/assets/gown-uniforms/previews/stou-operational.webp',template:'/assets/gown-uniforms/stou-operational.png',cat:'gown'},

];

const INTERIOR_UNIFORMS=[
 {id:'interior-01',name:'ปฏิบัติงาน',level:'operational',img:'/assets/government-uniforms/interior-01.png',preview:'/assets/government-uniforms/male-operational-example.png'},
 {id:'interior-02',name:'ปฏิบัติการ',level:'academic',img:'/assets/government-uniforms/interior-02.png',preview:'/assets/government-uniforms/male-academic-example.png'},
 {id:'interior-03',name:'ชำนาญการ / อาวุโส',level:'senior',img:'/assets/government-uniforms/interior-03.png',preview:'/assets/government-uniforms/male-senior-example.png'},
 {id:'male-government-employee',name:'พนักงานราชการ',level:'government-employee',img:'/assets/government-uniforms/male-government-employee.png',preview:'/assets/government-uniforms/male-government-employee-example.jpg'},
 {id:'male-police-khaki',name:'ตำรวจ',level:'police',img:'/assets/government-uniforms/male-police-khaki.png',preview:'/assets/uniform-quick-previews/government-uniforms--male-police-khaki.webp'},
];
const FEMALE_GOVERNMENT_UNIFORMS=[
 {id:'female-operational',name:'ปฏิบัติงาน',level:'operational',img:'/assets/government-uniforms/female-operational.png',preview:'/assets/government-uniforms/female-operational-example.jpg'},
 {id:'female-academic',name:'ปฏิบัติการ',level:'academic',img:'/assets/government-uniforms/female-academic.png',preview:'/assets/government-uniforms/female-academic-example.jpg'},
 {id:'female-senior',name:'ชำนาญการ / อาวุโส',level:'senior',img:'/assets/government-uniforms/female-senior.png',preview:'/assets/government-uniforms/female-senior-example.jpg'},
 {id:'female-government-employee',name:'พนักงานราชการ',level:'government-employee',img:'/assets/government-uniforms/female-government-employee.png',preview:'/assets/government-uniforms/female-government-employee-example.jpg'},
 {"id":"female-khaki-operational","name":"สีกากี ปฏิบัติงาน","level":"khaki-operational","img":"/assets/government-uniforms/female-khaki-operational.png","preview":"/assets/uniform-quick-previews/government-uniforms--female-khaki-operational.webp"},
 {"id":"female-khaki-academic","name":"สีกากี ปฏิบัติการ","level":"khaki-academic","img":"/assets/government-uniforms/female-khaki-academic.png","preview":"/assets/uniform-quick-previews/government-uniforms--female-khaki-academic.webp"},
 {"id":"female-khaki-senior","name":"สีกากี ชำนาญการ / อาวุโส","level":"khaki-senior","img":"/assets/government-uniforms/female-khaki-senior.png","preview":"/assets/uniform-quick-previews/government-uniforms--female-khaki-senior.webp"},
 {"id":"female-khaki-employee","name":"สีกากี ลูกจ้าง","level":"khaki-employee","img":"/assets/government-uniforms/female-khaki-employee.png","preview":"/assets/uniform-quick-previews/government-uniforms--female-khaki-employee.webp"},
];
const UNIFORM_GROUPS=outfitsForLanguage([
 {id:'job',name:'สมัครงาน',items:JOB_UNIFORMS.map(item=>({...item,name:item.title,preview:item.img,template:item.template}))},
 {id:'government-female',name:'ข้าราชการหญิง',items:FEMALE_GOVERNMENT_UNIFORMS.map(item=>({...item,title:item.name,template:item.img,cat:'government',gender:'female'}))},
 {id:'government-male',name:'ข้าราชการชาย',items:INTERIOR_UNIFORMS.map(item=>({...item,title:item.name,preview:item.preview,template:item.img,cat:'government',gender:'male'}))},
 {id:'gown',name:'ชุดครุย',items:GOWN_UNIFORMS.map(item=>({...item,name:item.title,preview:item.img}))},
 {id:'student',name:'นักศึกษา',items:STUDENT_UNIFORMS.map(item=>({...item,name:item.title,preview:item.img,template:item.template}))},
]);
const FREE_TEMPLATE_PATHS=UNIFORM_GROUPS.flatMap(group=>{
 if(group.id==='job')return [THAI_FREE_FEMALE_SUIT_PATHS[0],THAI_FREE_MALE_SUIT_PATHS[0]];
 const seen=new Set();return group.items.filter(item=>{const key=(item.cat||group.id)+'/'+item.gender;if(seen.has(key))return false;seen.add(key);return true}).map(item=>item.template);
});
function analyticsUniformSelection(template,surface='process'){try{const option=UNIFORM_GROUPS.flatMap(group=>group.items).find(item=>item.template===template);if(option)analyticsSelection({kind:'uniform',id:option.id,name:option.title||option.name,gender:option.gender,category:option.cat,provider:'uniform',stage:'select',mode:'new',surface})}catch{}}
function normalizedRights(data){return {...(Number.isFinite(Number(data.thaiAutoRemaining))?{thaiAutoRemaining:Number(data.thaiAutoRemaining)}:{}),freeGeneration:data.freeGeneration===true,canSave:data.canSave===true,ownerAccess:data.ownerAccess===true,unlimitedDownloads:data.ownerAccess===true&&data.unlimitedDownloads===true,allFeatures:data.ownerAccess===true&&data.allFeatures===true,downloadRemaining:Math.max(0,Math.floor(Number(data.processRemaining??data.generationRemaining??data.downloadRemaining)||0))+Math.max(0,Math.floor(Number(data.premiumDownloadRemaining)||0)),premiumDownloadRemaining:Math.max(0,Math.floor(Number(data.premiumDownloadRemaining)||0)),...(Number.isFinite(Number(data.trialRemaining))?{trialRemaining:Number(data.trialRemaining)}:{}),...(typeof data.hasPurchased==='boolean'?{hasPurchased:data.hasPurchased}:{}),...(typeof data.trialAvailable==='boolean'?{trialAvailable:data.trialAvailable}:{}),generationRemaining:Number(data.processRemaining??data.generationRemaining??0),hairRemaining:Number(data.processRemaining??data.hairRemaining??0),...(Array.isArray(data.unlockedJobIds)?{unlockedJobIds:data.unlockedJobIds}:{}),...(Array.isArray(data.editableJobIds)?{editableJobIds:data.editableJobIds}:{})}}
const GOVERNMENT_FINANCE_TEMPLATE=FEMALE_GOVERNMENT_UNIFORMS[0].img;

function HeadAdjustGlyph({type}){
 const common={viewBox:'0 0 32 32','aria-hidden':'true'};
 if(type==='scale')return <svg {...common}><path d="M13 5H5v8M19 5h8v8M13 27H5v-8M19 27h8v-8"/><path d="M5 5l8 8M27 5l-8 8M5 27l8-8M27 27l-8-8"/></svg>;
 if(type==='horizontal')return <svg {...common}><path d="M5 16h22M5 16l6-6M5 16l6 6M27 16l-6-6M27 16l-6 6"/></svg>;
 if(type==='vertical')return <svg {...common}><path d="M16 5v22M16 5l-6 6M16 5l6 6M16 27l-6-6M16 27l6-6"/></svg>;
 return <svg {...common}><path d="M8 11V7h4M24 11V7h-4M8 21v4h4M24 21v4h-4"/><circle cx="16" cy="16" r="5"/><path d="M20.5 12.5A6 6 0 0 1 22 16"/></svg>;
}

function ResetGlyph(){return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 10V5m0 0H3m5 0-3.5 3.5A11 11 0 1 0 8 6"/></svg>}

function firstFitHeadAdjust(lock,gender='female'){
 const desiredFaceRatio=gender==='male'?.40:.445;
 const desiredFaceW=(lock.shoulderSpan||lock.W*.79)*desiredFaceRatio;
 const faceScale=desiredFaceW/Math.max(1,lock.placedFaceW||lock.W*.26);
 const chinCanvasY=lock.hY+lock.chinY*lock.scale;
 const crownDistance=Math.max(1,(lock.chinY-(lock.opaqueHeadTop||0))*lock.scale);
 const maxByTop=(chinCanvasY-lock.H*.065)/crownDistance;
 const maxByWidth=lock.W*.92/Math.max(1,lock.opaqueHeadW||lock.W*.32);
 const scale=Math.max(.75,Math.min(1.75,faceScale,maxByTop,maxByWidth));
 // renderAdjustedFinal scales around the head-master centre. Counter-shift Y so
 // the chin/collar anchor from composePortrait remains unchanged after auto-fit.
 const y=((lock.chinY-lock.headH/2)*lock.scale*(1-scale))/lock.H;
 return {scale,x:0,y,rotation:0};
}

// V292: entirely local, non-generative skin/lip adjustment of the FINAL composite.
// If face detection or segmentation is unavailable, leave the original pixels intact.
const DEFAULT_BEAUTY={brightness:0,smooth:0,pink:0,lip:0,lipColor:'#c46d76'};
const localBeautyMaskCache=new WeakMap();
async function applyLocalBeauty(blob,settings){
 const {brightness,smooth,pink,lip,lipColor}=settings;
 if(!brightness&&!smooth&&!pink&&!lip)return blob;
 const url=URL.createObjectURL(blob);
 try{
  let prepared=localBeautyMaskCache.get(blob);
  if(!prepared){
   const preparation=(async()=>{
    const im=await loadImage(url),W=im.naturalWidth,H=im.naturalHeight;
    const factor=Math.min(1,480/Math.max(W,H));
    const sw=Math.max(1,Math.round(W*factor)),sh=Math.max(1,Math.round(H*factor));
    const small=canvasFor(sw,sh),sc=small.getContext('2d');sc.drawImage(im,0,0,sw,sh);
    const face=(await getLandmarker()).detect(small).faceLandmarks?.[0];
    if(!face)return null;
    const skin=await semanticClassMask(small,sw,sh,[2,3]);if(!skin)return null;
    const maskCanvas=canvasFor(W,H),mc=maskCanvas.getContext('2d',{willReadFrequently:true});
    mc.imageSmoothingEnabled=true;mc.drawImage(skin,0,0,W,H);
    const blurred=canvasFor(W,H),bc=blurred.getContext('2d',{willReadFrequently:true});
    bc.filter='blur(2.2px)';bc.drawImage(im,0,0);bc.filter='none';
    const lipMask=canvasFor(W,H),lc=lipMask.getContext('2d');
    const outer=[61,40,37,0,267,270,291,321,314,17,84,91];
    const inner=[78,81,13,311,308,402,14,178];
    const path=ids=>{lc.beginPath();ids.forEach((n,i)=>{const q=face[n];if(!q)return;i?lc.lineTo(q.x*W,q.y*H):lc.moveTo(q.x*W,q.y*H)});lc.closePath()};
    path(outer);lc.fillStyle='#fff';lc.fill();lc.globalCompositeOperation='destination-out';path(inner);lc.fill();
    return {im,W,H,mask:mc.getImageData(0,0,W,H).data,soft:bc.getImageData(0,0,W,H).data,lips:lc.getImageData(0,0,W,H).data};
   })();
   localBeautyMaskCache.set(blob,preparation);
   prepared=preparation;
  }
  prepared=await prepared;
  if(!prepared)return blob;
  const {im,W,H,mask,soft}=prepared;
  const canvas=canvasFor(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
  const src=ctx.getImageData(0,0,W,H),pixels=src.data;
  const lips=lip?prepared.lips:null;
  const rgb=lipColor.match(/[a-f\d]{2}/gi)?.map(h=>parseInt(h,16))||[196,109,118];
  // Yield between scanline batches so touch, tabs and paint stay responsive.
  for(let i=0;i<pixels.length;i+=4){
   if(i && i%(W*4*24)===0)await new Promise(resolve=>setTimeout(resolve,0));
   const a=pixels[i+3]/255;if(!a)continue;
   const skinA=mask[i+3]/255;
   const lipA=lips?lips[i+3]/255:0;
   // Segmentation sometimes includes lips: exclude them from skin effects.
   const weight=skinA*(1-lipA);
   if(weight){
    for(let ch=0;ch<3;ch++){
     const base=pixels[i+ch];
     let value=base+(soft[i+ch]-base)*(smooth/100)*.28;
     value+=brightness/100*42;
     if(ch===0)value+=pink/100*5;
     if(ch===1)value-=pink/100*1;
     if(ch===2)value+=pink/100*3;
     pixels[i+ch]=Math.max(0,Math.min(255,base+(value-base)*weight));
    }
   }
   if(lipA){const strength=lip/100*.48*lipA;for(let ch=0;ch<3;ch++)pixels[i+ch]=pixels[i+ch]*(1-strength)+rgb[ch]*strength}
  }
  ctx.putImageData(src,0,0);
  return await new Promise(resolve=>canvas.toBlob(b=>resolve(b||blob),'image/png'));
 }catch(e){console.warn('Local beauty unavailable; preserving original image',e);return blob}
 finally{URL.revokeObjectURL(url)}
}
function App(){
 const playAlpha=isPlayAlpha();
 useEffect(()=>{try{return configureDownloadAudit({session:()=>({token:authToken(),walletId:currentWalletId(),savedWorkId:activeSavedDownloadWork})})}catch{}},[]);
 const [featureSession,setFeatureSession]=useState(false),[freeFeatureSession,setFreeFeatureSession]=useState(false);
 const [purchaseEditing,setPurchaseEditing]=useState(false),[sessionEditJob,setSessionEditJob]=useState('');
 const [outputJobId,setOutputJobId]=useState(''),[restoredSourcePhoto,setRestoredSourcePhoto]=useState(null);const currentOutputJobRef=useRef(''),currentOutputTrialRef=useRef(false),paymentStudioRef=useRef(null);
 const singlePhotoCheckoutScopeRef=useRef(null);
 // Retained pixels may outlive logout; their job must keep its original owner.
 const currentOutputOwnerRef=useRef({jobId:'',walletId:''});
 if(currentOutputOwnerRef.current.jobId!==currentOutputJobRef.current)currentOutputOwnerRef.current={jobId:currentOutputJobRef.current,walletId:currentWalletId()};
 useEffect(()=>{const onJob=e=>{if(studioPhotoTransactionRef.current)return;if(e.detail.isTrial)setFreeFeatureSession(true);if(e.detail.fullEdit){setPurchaseEditing(true);setSessionEditJob(e.detail.jobId)}currentOutputJobRef.current=e.detail.jobId;setPackageCodeSourcePending(false);currentOutputTrialRef.current=e.detail.isTrial;studioTrialRef.current=e.detail.isTrial;setTrialPreview(e.detail.isTrial);setOutputJobId(e.detail.jobId)};window.addEventListener('idprom-output-job',onJob);return()=>window.removeEventListener('idprom-output-job',onJob)},[]);

 const [qrPayment,renderQrPayment]=useState(null);const qrPaymentRef=useRef(null),qrSettlementRef=useRef(new Map()),checkoutBusyRef=useRef(false),checkoutReturnRef=useRef(null);
 const [checkoutRecovery,setCheckoutRecovery]=useState(null),[checkoutRecoveryBusy,setCheckoutRecoveryBusy]=useState(false),[checkoutRecoveryMessage,setCheckoutRecoveryMessage]=useState('');const checkoutRecoveryBusyRef=useRef(false),checkoutReturnCheckRef=useRef(null);
 const setQrPayment=payment=>{
  if(payment?.directCheckout&&/^es_[a-f0-9]{36}$/.test(payment.sessionId||'')){
   payment={...payment,paymentIntentId:payment.sessionId,accountScope:walletScope(authToken(),currentWalletId())};
   if(payment.walletId===currentWalletId())try{
    const {sessionId,paymentIntentId,walletId,jobId,packageKey,packageId,amount,status,expired,legacyPaymentReview}=payment;
    appStorage.setItem('idprom_pending_qr_v1',JSON.stringify({sessionId,paymentIntentId,walletId,jobId,packageKey,packageId,amount,directCheckout:true,status:status||'requires_action',expired,legacyPaymentReview,qrImage:null}));
   }catch{}
  }
  qrPaymentRef.current=payment;renderQrPayment(payment);
 };
 const [rightsOpen,setRightsOpen]=useState(false);
 const[rights,setRights]=useState({generationRemaining:0,hairRemaining:0,unlockedJobIds:[],editableJobIds:[]}),[buyOpen,setBuyOpen]=useState(false),[payBusy,setPayBusy]=useState(false),[payMsg,setPayMsg]=useState('');
 const[authOpen,setAuthOpen]=useState(false),[authMode,setAuthMode]=useState('register'),[authEmail,setAuthEmail]=useState(''),[authPassword,setAuthPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[authBusy,setAuthBusy]=useState(false),[authMsg,setAuthMsg]=useState(''),[pendingPackage,setPendingPackage]=useState(null);
 const[accountMenuOpen,setAccountMenuOpen]=useState(false),[accountEmail,setAccountEmail]=useState(()=>{try{return appStorage.getItem('idprom_account_email')||''}catch{return ''}});
 const [checkoutPreview,setCheckoutPreview]=useState(null);
 const [receivePhoto,setReceivePhoto]=useState(null),[purchasedPhotosOpen,setPurchasedPhotosOpen]=useState(false);
 const [purchasedOpening,setPurchasedOpening]=useState(null);
 const purchasedOpeningRequestRef=useRef(0),purchasedOpeningPreviewRef=useRef(null);
 const freePurchasedOpeningPreview=()=>{
  if(purchasedOpeningPreviewRef.current){URL.revokeObjectURL(purchasedOpeningPreviewRef.current);purchasedOpeningPreviewRef.current=null}
 };
 const cancelPurchasedOpening=()=>{
  ++purchasedOpeningRequestRef.current;
  ++savedWorkOpenRequestRef.current;
  freePurchasedOpeningPreview();
  setPurchasedOpening(null);
 };
 const finishPurchasedOpening=()=>{
  if(purchasedOpening?.phase!=='hydrating'||purchasedOpening.ticket!==purchasedOpeningRequestRef.current)return;
  freePurchasedOpeningPreview();
  setPurchasedOpening(current=>current?.ticket===purchasedOpening.ticket?null:current);
 };
 const failPurchasedOpening=error=>{
  if(purchasedOpening?.phase!=='hydrating'||purchasedOpening.ticket!==purchasedOpeningRequestRef.current)return;
  setPurchasedOpening(current=>current?.ticket===purchasedOpening.ticket?{...current,phase:'error',error:error?.message||'เปิดรูปเพื่อแก้ไขไม่ได้ กรุณาลองใหม่ ไม่ต้องชำระซ้ำ'}:current);
 };
 const backFromPurchasedOpening=()=>{
  const previousScreen=purchasedOpening?.previousScreen||'home';
  cancelPurchasedOpening();
  setScreen(previousScreen);
  setPurchasedPhotosOpen(true);
 };
 // A purchase always opens the full Studio, regardless of the previous page.
 const [purchasedFullStudioRevision,setPurchasedFullStudioRevision]=useState(0);
 const openPurchasedFullStudio=()=>{
  studioOriginRef.current={...studioOriginRef.current,starter:false,easy:false,downloadFirst:false,downloadChoice:null};
  restoredCheckoutRef.current=null;
  setBuyOpen(false);setDownloadUnlockSignal(null);setStudioEasyMode(false);
  setPurchasedFullStudioRevision(value=>value+1);
 };
 const receiveSequence=useRef(0),receivePhotoRef=useRef(null),archiveBusyRef=useRef(null);
 // Capture the editable layers with the first delivery for each archive.
 const activePurchasedPhotoRef=useRef(null),purchasedEditorQueueRef=useRef(Promise.resolve()),purchaseSourcePickerRef=useRef(null);
 const persistPurchasedEditor=(target,snapshot)=>{
  const task=async()=>{
   if(!target?.id||!snapshot?.layers?.length||target.scope!==walletScope(authToken(),currentWalletId()))return false;
   const source=snapshot.sourcePhoto||firstUploadedPhotoRef.current;
   if(!source)return false;
   const heads=snapshot.layers.filter(l=>l.kind==='head'||l.kind==='source-photo'||l.name==='หัว · คอ · ผม');
   if(!heads.length||heads.some(l=>!l.jobId))return false;
   const project=await makeSavedProject({...snapshot,sourcePhoto:source});
   if(target.scope!==walletScope(authToken(),currentWalletId()))return false;
   const form=new FormData();form.append('project',new Blob([JSON.stringify(packSavedProjectTransfer(project))],{type:'application/json'}),'editor.json');
   const response=await portraitFetch('/api/purchased-photos/'+encodeURIComponent(target.id)+'/editor',{method:'POST',headers:walletHeaders(),body:form},90000);
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(result.message||'บันทึกข้อมูลแก้ไขในรูปที่ซื้อแล้วไม่สำเร็จ');
   // A server-approved and versioned local copy accelerates returning to the
   // same purchased photo. The paid server remains the authority.
   if(result.stored===true&&target.expiresAt&&result.updatedAt&&target.scope===walletScope(authToken(),currentWalletId()))
    void writePurchasedEditorCache({walletId:currentWalletId(),photoId:target.id,project,updatedAt:result.updatedAt,expiresAt:target.expiresAt});
   return true;
  };
  const waiting=purchasedEditorQueueRef.current.catch(()=>{}).then(task);
  purchasedEditorQueueRef.current=waiting.catch(()=>{});
  return waiting;
 };
 const paidPhotoDownloadRef=useRef(null);if(!paidPhotoDownloadRef.current)paidPhotoDownloadRef.current=createPaidPhotoAutoDownload({allowPdf:true});
 const preparedPhotoDownloadRef=useRef(null);if(!preparedPhotoDownloadRef.current)preparedPhotoDownloadRef.current=createPaidPhotoAutoDownload({allowPdf:true,request:deliverImage});
 const closeReceivePhoto=()=>{receiveSequence.current++;receivePhotoRef.current=null;setReceivePhoto(null)};
 const openPurchasedPhotos=()=>{if(!authToken()){setPendingPackage('purchased-photos');setAuthMode('login');setAuthMsg('');setAuthOpen(true);return}setPurchasedPhotosOpen(true)};
 const archiveReceivedPhoto=async entry=>{
  if(archiveBusyRef.current===entry.id)return;archiveBusyRef.current=entry.id;
  const active=()=>receiveSequence.current===entry.id&&entry.scope===walletScope(authToken(),currentWalletId());
  try{
   if(!authToken())throw Error('เข้าสู่ระบบเพื่อเก็บลิงก์รับรูป ขณะนี้ยังบันทึกไฟล์ด้านบนได้');
   // Archive from the lossless source so reopening can encode a JPG once.
   const image=entry.blob.type==='image/png'?entry.blob:
    await cropPhotoForDownload(entry.sourceBlob,entry.crop,{pixelScale:entry.pixelScale,type:'image/png'});
   if(entry.scope!==walletScope(authToken(),currentWalletId())||(entry.blob.type==='application/pdf'&&!active()))return;
   const body=new FormData();body.append('image',image,'photo.png');body.append('jobIds',JSON.stringify(entry.jobIds));
   if(entry.directPaymentId)body.append('paymentId',entry.directPaymentId);
   const response=await portraitFetch('/api/purchased-photos',{method:'POST',headers:walletHeaders(),body},30000),archive=await response.json();
   if(entry.scope!==walletScope(authToken(),currentWalletId()))return;if(!response.ok||!archive?.id||!/^\/receive\/[a-f0-9]{64}$/.test(archive.receiveUrl||''))throw Error(archive.message||'ยังเก็บลิงก์รับรูปไม่ได้ ยังดาวน์โหลดไฟล์ด้านบนได้');
   entry={...entry,archive,archiving:false,error:''};if(active())setDownloadNotice(notice=>notice?.archiveId===entry.id?null:notice);if(active()){receivePhotoRef.current=entry;if(!entry.silent)setReceivePhoto(entry)}
   finishArchivedCheckout(entry.jobIds,entry.directPaymentId);
   const target={id:archive.id,scope:entry.scope,expiresAt:archive.expiresAt};
   if(active())activePurchasedPhotoRef.current=archive.photoOnly?null:target;
   const snapshot=entry.editorSnapshot;
   if(snapshot&&!archive.photoOnly){
    try{await persistPurchasedEditor(target,snapshot)}
    catch(error){
     console.warn('Purchased-photo editable archive unavailable',error?.message);
     if(active()){entry={...entry,editorError:'เก็บรูปที่ซื้อแล้วสำเร็จ แต่ข้อมูลแก้ไขยังไม่ครบ: '+(error.message||'กรุณาลองอีกครั้ง')};receivePhotoRef.current=entry;if(!entry.silent)setReceivePhoto(entry)}
    }
   }
  }catch(e){if(active()){
   entry={...entry,archiving:false,error:e.message||'ยังเก็บลิงก์รับรูปไม่ได้ ยังบันทึกไฟล์ด้านบนได้'};receivePhotoRef.current=entry;
   if(!entry.silent)setReceivePhoto(entry);
   // A prepared download closes its size dialog. Its archive failure must not
   // disappear silently: retry the frozen, authorized photo without a new charge.
   setDownloadNotice({state:'error',archiveId:entry.id,title:'ยังเก็บรูปที่ซื้อแล้วในประวัติไม่สำเร็จ',message:'รูปเดิมยังอยู่ในหน้านี้ ลองเก็บประวัติอีกครั้งได้โดยไม่ต้องชำระเงินซ้ำ',onRetry:async()=>{
    if(!active()){setDownloadNotice(notice=>notice?.archiveId===entry.id?null:notice);return}
    entry={...entry,archiving:true,error:''};receivePhotoRef.current=entry;
    setDownloadNotice({state:'working',archiveId:entry.id,title:'กำลังเก็บรูปที่ซื้อแล้ว',message:'กำลังบันทึกไฟล์เดิมเข้าประวัติ ไม่สร้างรูปหรือชำระเงินใหม่'});
    await archiveReceivedPhoto(entry);
   }});
  }}
  finally{if(archiveBusyRef.current===entry.id)archiveBusyRef.current=null}
 };
 const receivePurchasedImage=async(blob,context={})=>{
  const scope=walletScope(authToken(),currentWalletId()),id=++receiveSequence.current;
  const jobIds=context.jobIds||[currentOutputJobRef.current];
  const signal=context.paymentId?{id:context.paymentId,jobId:jobIds[0]}:downloadUnlockSignal;
  const autoDownloadKey=paidPhotoDownloadKey(signal,{automatic:context.automatic,walletId:currentWalletId(),jobIds});
  const directPaymentId=autoDownloadKey&&isDirectPhotoPaymentId(signal.id)?signal.id:null;
  const editorSnapshot=!context.archive&&!context.serverResult&&studioData&&paymentStudioRef.current?paymentStudioRef.current():null;
  const sourceBlob=context.sourceBlob||blob;
  const imageName=(context.name||'IDPROM-photo').replace(/\.(?:jpe?g|png|webp)$/i,'')+'.jpg';
  const automaticSource=context.preparedDownload?blob:sourceBlob;
  const deviceBlob=autoDownloadKey&&automaticSource.type.startsWith('image/')?await withDeadline(
   ()=>cropPhotoForDownload(automaticSource,DEFAULT_PHOTO_CROP,{type:'image/jpeg'}),{timeoutMs:30000,message:'เตรียมไฟล์ JPG ไม่สำเร็จ กรุณาลองอีกครั้ง'}
  ):blob;
  if(receiveSequence.current!==id||scope!==walletScope(authToken(),currentWalletId()))return;
  const deviceName=deviceBlob.type==='application/pdf'?context.name:imageName;
  const entry={...context,editorSnapshot,id,receiptKey:id,scope,blob,sourceBlob,sourceName:imageName,crop:context.crop||{...DEFAULT_PHOTO_CROP},pixelScale:context.pixelScale||2,jobIds,paid:Boolean(autoDownloadKey),autoDownloadKey,autoDownloadBlob:autoDownloadKey?deviceBlob:null,autoDownloadName:deviceName,archiving:!context.archive&&!context.serverResult,error:''};
  entry.directPaymentId=directPaymentId;
  entry.deviceFile=directPaymentId?{blob:deviceBlob,name:deviceName}:null;
  entry.codeReceipt=Boolean(autoDownloadKey&&signal?.codeReceipt);
  entry.workEditCount=context.workEditCount||(autoDownloadKey?signal?.workEditCount:0)||0;
  entry.showWorkAi10Notice=context.showWorkAi10Notice===true||Boolean(entry.workEditCount||autoDownloadKey&&signal?.showWorkAi10Notice);
  receivePhotoRef.current=entry;
  if(context.preparedDownload){
   entry.silent=!autoDownloadKey&&!entry.showWorkAi10Notice&&!entry.codeReceipt;
   const isCurrent=()=>receivePhotoRef.current?.receiptKey===entry.receiptKey&&entry.scope===walletScope(authToken(),currentWalletId());
   const request=directPaymentId?paidPhotoDownloadRef.current:preparedPhotoDownloadRef.current;
   const delivery=autoDownloadKey?request({key:autoDownloadKey,blob:deviceBlob,name:deviceName,isCurrent,onEvent:context.audit?.delivery}):deliverImage(blob,deviceName,{onEvent:context.audit?.delivery});
   if(!entry.silent){
    // The prepared download was already requested above.
    entry.autoDownloadKey=null;
    setReceivePhoto(entry);
   }
   if(!context.archive&&!context.serverResult)void archiveReceivedPhoto(entry);return {delivery};
  }
  setReceivePhoto(entry);if(!context.archive&&!context.serverResult)void archiveReceivedPhoto(entry);
 };
 const requestPaidPhotoDownload=(entry,container)=>paidPhotoDownloadRef.current({
  key:entry.autoDownloadKey,blob:entry.autoDownloadBlob,name:entry.autoDownloadName,container,
  isCurrent:()=>Boolean(container?.isConnected&&receivePhotoRef.current?.receiptKey===entry.receiptKey&&entry.scope===walletScope(authToken(),currentWalletId())),
  onEvent:(type,details)=>entry.audit?.delivery?.(type,details)
 });
 // Resize the frozen, already-authorized image. Clear its displayed old link
 // until ready, and prevent stale encoding/uploads from replacing the current file.
 const prepareReceivedPhoto=async crop=>{
  const current=receivePhotoRef.current;if(!current||current.scope!==walletScope(authToken(),currentWalletId()))return;
  const entry={...current,id:++receiveSequence.current,preparing:true,targetCrop:{...crop},prepareError:'',archive:null,archiving:false,error:''};
  receivePhotoRef.current=entry;setReceivePhoto(entry);
  const active=()=>receiveSequence.current===entry.id&&entry.scope===walletScope(authToken(),currentWalletId());
  try{
   const blob=await withDeadline(()=>cropPhotoForDownload(entry.sourceBlob,crop,{pixelScale:entry.pixelScale,type:'image/jpeg'}),{timeoutMs:30000,message:'เตรียมขนาดรูปไม่สำเร็จ กรุณาลองอีกครั้ง',code:'RECEIPT_CROP_TIMEOUT'});
   if(!active())return;
   const name=crop.sizeId==='original'?entry.sourceName:'IDPROM-'+crop.sizeId+'.jpg';
   const next={...entry,blob,name,crop:{...crop},preparing:false,archiving:!entry.serverResult};
   try{entry.audit?.emit('file_prepared',{sizeId:crop.sizeId,fileType:blob.type,byteSize:blob.size})}catch{}
   receivePhotoRef.current=next;setReceivePhoto(next);if(!next.serverResult)void archiveReceivedPhoto(next);
  }catch(e){if(active()){const next={...entry,preparing:false,prepareError:e.message||'เตรียมขนาดรูปไม่สำเร็จ กรุณาลองอีกครั้ง'};receivePhotoRef.current=next;setReceivePhoto(next)}}
 };
 const [packageCodeOpen,setPackageCodeOpen]=useState(false),[packageCodeInput,setPackageCodeInput]=useState(''),[packageCodeBusy,setPackageCodeBusy]=useState(false),[packageCodeMessage,setPackageCodeMessage]=useState(''),[packageCodeResult,setPackageCodeResult]=useState(null),[packageCodeSourcePending,setPackageCodeSourcePending]=useState(false);
 const packageCodeBusyRef=useRef(false),packageCodeContextRef=useRef(null);
 const [packageCodeRecovery,setPackageCodeRecovery]=useState(null),[packageCodeRecoveryBusy,setPackageCodeRecoveryBusy]=useState(false),[packageCodeRecoveryMessage,setPackageCodeRecoveryMessage]=useState('');
 const packageCodeRecoveryBusyRef=useRef(false);
 useEffect(()=>{
  if(!accountMenuOpen)return;
  const dismissOutside=event=>{if(!event.target.closest?.('.idprom-member-menu'))setAccountMenuOpen(false)};
  const dismissOnEscape=event=>{
   if(event.key!=='Escape')return;
   const menu=event.target?.closest?.('.idprom-member-menu');
   setAccountMenuOpen(false);
   menu?.querySelector('.idprom-member-trigger')?.focus({preventScroll:true});
  };
  document.addEventListener('pointerdown',dismissOutside,true);
  document.addEventListener('keydown',dismissOnEscape);
  return()=>{document.removeEventListener('pointerdown',dismissOutside,true);document.removeEventListener('keydown',dismissOnEscape)};
 },[accountMenuOpen]);
 const [walletBalance,setWalletBalance]=useState({scope:'',data:null,error:''});
 const walletRefreshRef=useRef(null),authClaimRef=useRef(null);
 if(!walletRefreshRef.current)walletRefreshRef.current=createWalletRefresh({
  session:()=>({token:authToken(),walletId:currentWalletId()}),headers:walletHeaders,request:portraitFetch,
  writeWallet:id=>id?appStorage.setItem(WALLET_KEY,id):appStorage.removeItem(WALLET_KEY),
  onLoading:scope=>setWalletBalance(previous=>previous.scope===scope?{...previous,error:''}:{scope,data:null,error:''}),
  onData:(data,scope)=>{setWalletBalance(previous=>walletScope(authToken(),currentWalletId())===scope?{scope,data,error:''}:previous);setRights(previous=>walletScope(authToken(),currentWalletId())===scope?{...previous,...normalizedRights(data)}:previous)},
  onError:(error,scope)=>setWalletBalance(previous=>walletScope(authToken(),currentWalletId())===scope?{scope,data:previous.scope===scope?previous.data:null,error:error.message}:previous),
  onUnauthorized:()=>{setPackageCodeRecovery(null);setPackageCodeRecoveryMessage('');setPackageCodeInput('');setPackageCodeResult(null);setPackageCodeMessage('');setPackageCodeOpen(false);appStorage.removeItem(PRIVATE_TRIAL_KEY);appStorage.removeItem(AUTH_TOKEN_KEY);try{refreshDownloadAuditSession()}catch{}appStorage.removeItem(WALLET_KEY);appStorage.removeItem('idprom_account_email');setQrPayment(null);setPurchaseEditing(false);setAccountEmail('');setFeatureSession(false);setFreeFeatureSession(false);setPrivateTrialActive(false);setRights({generationRemaining:0,hairRemaining:0,unlockedJobIds:[],editableJobIds:[]});setWalletBalance({scope:walletScope(),data:null,error:'กรุณาเข้าสู่ระบบด้วยบัญชีเดิมเพื่อตรวจสอบเครดิต'})}
 });
 const knownWalletData=walletBalance.scope===walletScope(authToken(),currentWalletId())&&hasWalletBalance(walletBalance.data)?{...walletBalance.data,...rights,processRemaining:rights.generationRemaining}:null;
 const [thaiEditBalance,setThaiEditBalance]=useState(null);
 const [creditTopUpNotice,setCreditTopUpNotice]=useState(null);
 const currentCreditTopUpNotice=creditTopUpNotice?.scope===walletScope(authToken(),currentWalletId())?creditTopUpNotice:null;
 useEffect(()=>{
  if(!creditTopUpNotice)return;
  const timeout=setTimeout(()=>setCreditTopUpNotice(null),7000);
  return ()=>clearTimeout(timeout);
 },[creditTopUpNotice]);
 const notifyCreditTopUp=data=>{
  setThaiEditBalance(null);
  if(Number.isSafeInteger(data.thaiAutoRemaining)&&data.thaiAutoRemaining>=0){
   setCreditTopUpNotice({scope:walletScope(authToken(),currentWalletId()),remaining:data.thaiAutoRemaining,savedPhoto:Boolean(data.savedPhotoJobId)});
  }
 };
 const activeThaiEditBalance=thaiEditBalance&&thaiEditBalance.jobId===outputJobId&&thaiEditBalance.accountScope===walletScope(authToken(),currentWalletId())?thaiEditBalance:null;
 const activeThaiWorkBalance=activeThaiEditBalance?.error==='thai_work_ai_exhausted'?activeThaiEditBalance:null;
 const knownThaiAutoBalance=knownWalletData&&(knownWalletData.hasThaiAutoCredits||knownWalletData.thaiAutoRemaining>0);
 const thaiAutoRemaining=activeThaiEditBalance?.key==='account'?activeThaiEditBalance.remaining:knownThaiAutoBalance?knownWalletData.thaiAutoRemaining:undefined;
 const thaiAutoLabel=Number.isInteger(thaiAutoRemaining)?`เครดิตตัดต่ออัตโนมัติในบัญชี ${thaiAutoRemaining} ครั้ง`:'';
 const ownerAccess=Boolean(authToken()&&knownWalletData?.ownerAccess===true&&knownWalletData?.unlimitedDownloads===true);
 const premiumHairCreditAvailable=Boolean(authToken()&&knownWalletData&&(englishPreviewEnabled()?englishStudioDiamondActive(knownWalletData):rights.premiumDownloadRemaining>0));
 const walletBalanceLabel=englishPreviewEnabled()?
  (knownWalletData?.usdPremiumPurchased?('AI generations '+(knownWalletData.usdPremiumRemaining||0)+'/20'+(knownWalletData.usdPremiumActive?'':' · Premium expired')):knownWalletData?'Choose a plan':walletBalance.error?'Could not check plan':'Checking plan…'):
  (activeThaiWorkBalance?`ตัดต่ออัตโนมัติรูปนี้คงเหลือ ${activeThaiWorkBalance.remaining} ครั้ง`:ownerAccess?'ดาวน์โหลดไม่จำกัด':thaiAutoLabel||(knownWalletData?`ดาวน์โหลดคงเหลือ ${rights.downloadRemaining||0} สิทธิ์`:walletBalance.error?'ยังตรวจสอบเครดิตไม่ได้':'กำลังตรวจสอบเครดิต…'));
 const acceptWalletRights=data=>{
  if(data?.walletId&&data.walletId!==currentWalletId())return;
  const scope=walletScope(authToken(),currentWalletId());walletRefreshRef.current.invalidate();
  setWalletBalance(previous=>walletScope(authToken(),currentWalletId())===scope&&hasWalletBalance(data)?{scope,data:{...(previous.scope===scope?previous.data:{}),...data},error:''}:previous);
  setRights(previous=>walletScope(authToken(),currentWalletId())===scope?{...previous,...normalizedRights({...previous,downloadRemaining:previous.generationRemaining,...data})}:previous);
 };


 const authSubmitBusyRef=useRef(false);
 const submitAuth=async(requestedMode)=>{
  const mode=requestedMode==='login'||requestedMode==='register'?requestedMode:authMode;
  if(authSubmitBusyRef.current)return;
  const email=(document.getElementById("idprom-auth-email")?.value??authEmail).trim();
  const password=document.getElementById("idprom-auth-password")?.value??authPassword;
  if(!/^\S+@\S+\.\S+$/.test(email)||!password){setAuthMsg(englishPreviewEnabled()?"Enter a valid email and password.":"กรุณากรอกอีเมลและรหัสผ่านให้ถูกต้อง");return;}if(mode==='register'&&password.length<8){setAuthMsg(englishPreviewEnabled()?"Password must contain at least 8 characters.":"รหัสผ่านสำหรับสมัครสมาชิกต้องมีอย่างน้อย 8 ตัวอักษร");return;}authSubmitBusyRef.current=true;setAuthMode(mode);
  setAuthBusy(true);setAuthMsg('');let authenticated=false,nextPackage=null;
  try{
   if(mode==='register'&&!currentWalletId())await withDeadline(()=>refreshWallet({throwOnError:true}),{timeoutMs:15000,message:'เตรียมบัญชีใช้เวลานาน กรุณาตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง',code:'AUTH_WALLET_TIMEOUT'});
   const sourceWalletId=currentWalletId(),guestWallet=!authToken()&&sourceWalletId,loginHeaders={...walletHeaders(),'Content-Type':'application/json'};
   const sourceJobId=currentOutputJobRef.current,sourceOwner=currentOutputOwnerRef.current;
   const activeGuestOutput=!authToken()&&Boolean(sourceWalletId)&&currentOutputTrialRef.current&&sourceJobId&&sourceOwner.jobId===sourceJobId&&sourceOwner.walletId===sourceWalletId&&((Boolean(studioData)&&!packageCodeSourcePending)||(screen==='process'&&Boolean(editCache.current)));
   delete loginHeaders.Authorization;delete loginHeaders.authorization;
   const {r,data}=await withDeadline(async()=>{const r=await portraitFetch(`/api/auth/${mode}`,{method:'POST',headers:loginHeaders,body:JSON.stringify({email,password,...(mode==='login'?{sessionOnly:true}:{})})},15000);return {r,data:await r.json()}},{timeoutMs:18000,message:'ยืนยันบัญชีใช้เวลานาน กรุณาลองอีกครั้ง หากสมัครแล้วให้ลองเข้าสู่ระบบด้วยอีเมลเดิม',code:'AUTH_REQUEST_TIMEOUT'});
   if(!r.ok)throw Error(data.message||'ดำเนินการไม่สำเร็จ');
   if(typeof data.token!=='string'||!data.token||typeof data.walletId!=='string'||!data.walletId)throw Error('เข้าสู่ระบบไม่สมบูรณ์ กรุณาลองใหม่');
   walletRefreshRef.current.invalidate();
   if(guestWallet&&guestWallet!==data.walletId){
    try{appStorage.setItem(TOP_UP_TRIAL_WALLET_KEY,JSON.stringify({walletId:data.walletId,sourceWalletId:guestWallet}))}catch{}
   }
   appStorage.setItem(AUTH_TOKEN_KEY,data.token);appStorage.setItem(WALLET_KEY,data.walletId);try{refreshDownloadAuditSession()}catch{}appStorage.setItem('idprom_account_email',email);setAccountEmail(email);
   const scope=walletScope(data.token,data.walletId);
   setWalletBalance({scope,data:hasWalletBalance(data)?data:null,error:''});
   setRights(hasWalletBalance(data)?normalizedRights(data):{generationRemaining:0,hairRemaining:0,unlockedJobIds:[],editableJobIds:[]});
   if(sourceWalletId!==data.walletId){appStorage.removeItem('idprom-private-trial-active');setQrPayment(null);setPurchaseEditing(false);setPrivateTrialActive(false);setFeatureSession(false);setFreeFeatureSession(false)}
   authClaimRef.current=null;
   if(activeGuestOutput&&sourceJobId===currentOutputJobRef.current&&sourceWalletId!==data.walletId)authClaimRef.current={sourceWalletId,jobId:sourceJobId,token:data.token,walletId:data.walletId,pending:null};
   if(sourceWalletId!==data.walletId)activeSavedDownloadWork='';
   authenticated=true;if(['99','89','119','159',THAI_ACCOUNT_AUTO5_PACKAGE,'usd_single_690_v2','usd_premium_1490_v2'].includes(pendingPackage))setPayBusy(true);setAuthOpen(false);
   // Keep the current page and the editor's Easy/Studio state after sign-in.
   // Authentication is complete. Balance reads and trial-image transfer must
   // not hold the login form open. Transfer still precedes any purchase.
   void refreshWallet().then(activatePrivateTrial);
   nextPackage=pendingPackage;setPendingPackage(null);
   const targetJobId=currentOutputJobRef.current;await claimAccountOutput();
   if(authToken()!==data.token||currentWalletId()!==data.walletId||targetJobId!==currentOutputJobRef.current)throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาเลือกแพ็กเกจอีกครั้ง');
   if(nextPackage==='purchased-photos'){setPurchasedPhotosOpen(true)}else if(nextPackage==='download-recovery'){setBuyOpen(false)}else if(nextPackage==='download-flow'||nextPackage==='download-offer'){
    const latest=await refreshWallet();
    if(authToken()!==data.token||currentWalletId()!==data.walletId||targetJobId!==currentOutputJobRef.current)throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาเปิดงานเดิมแล้วลองอีกครั้ง');
    if(latest?.walletId===data.walletId&&latest.ownerAccess===true&&latest.unlimitedDownloads===true){
     setQrPayment(null);setBuyOpen(false);
     if(!targetJobId)setPayMsg('บัญชีนี้ดาวน์โหลดได้ไม่จำกัด กรุณาสร้างรูปก่อนดาวน์โหลด');
     else if(!await savePaidCheckout('owner:'+targetJobId,{jobId:targetJobId}))setAccountSaveNotice({state:'error',title:'ยังยืนยันสิทธิ์รูปนี้ไม่ได้',message:'กรุณาเปิดงานของบัญชีนี้แล้วตรวจสอบสิทธิ์อีกครั้ง ไม่ต้องชำระเงิน'});
    }else{setPayMsg('');setBuyOpen(true)}
   }else if(nextPackage?.startsWith('promo:'))await redeemFreeLink(nextPackage.slice(6));else if(nextPackage)await startCheckout(nextPackage,true);
  }catch(e){
   if(!authenticated)setAuthMsg(e.message);
   else{const message=e.message||'เข้าสู่ระบบแล้ว แต่ยังเตรียมรูปไม่สำเร็จ กรุณาลองอีกครั้ง';setPayMsg(message);if(nextPackage)setBuyOpen(true);else setAccountSaveNotice({state:'error',title:'เข้าสู่ระบบแล้ว แต่ยังเตรียมรูปไม่สำเร็จ',message})}
  }finally{authSubmitBusyRef.current=false;setAuthBusy(false);setPayBusy(false)}
 };
 useEffect(()=>{if(playAlpha)return;const code=new URLSearchParams(location.search).get('free199');if(!code)return;let cancelled=false;(async()=>{try{await refreshWallet();const r=await fetch('/api/promo/free199',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({code})});const data=await r.json();if(!r.ok)throw Error(data.message||'ใช้โค้ดไม่ได้');if(!cancelled){acceptWalletRights(data);setPayMsg('รับเครดิตแพ็กเกจ 199 บาทฟรีเรียบร้อยแล้ว');setBuyOpen(true)}history.replaceState({},'',location.pathname)}catch(e){if(!cancelled){setPayMsg(e.message);setBuyOpen(true)}}})();return()=>{cancelled=true}},[]);
 const[trialPreview,setTrialPreview]=useState(false);
 const[privateTrialActive,setPrivateTrialActive]=useState(false);
 const privateTrialResultRef=useRef(false);
 const privateTrialActivationRef=useRef(0);
 const[privateTrialChecking,setPrivateTrialChecking]=useState(()=>!playAlpha&&(privateTrialRequested()||new URLSearchParams(location.hash.slice(1)).has('privateTrial')));
 const activatePrivateTrial=async()=>{
  if(playAlpha)return;
  const request=++privateTrialActivationRef.current,scope=walletScope(authToken(),currentWalletId());
  const current=()=>request===privateTrialActivationRef.current&&scope===walletScope(authToken(),currentWalletId());
  const token=new URLSearchParams(location.hash.slice(1)).get('privateTrial');
  const explicitlyRequested=Boolean(token||privateTrialRequested());
  setPrivateTrialChecking(true);
  if(token)history.replaceState({},'',location.pathname+location.search);
  try{
   const r=await fetch('/api/private-trial',token?{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({key:token})}:{headers:walletHeaders(),cache:'no-store'});
   const data=await r.json();
   if(!current())return;
   if(!explicitlyRequested&&data.ownerAccess!==true){setPrivateTrialActive(false);return}
   if(!r.ok||!data.active){appStorage.removeItem(PRIVATE_TRIAL_KEY);setPrivateTrialActive(false);if(explicitlyRequested)throw Error(data.message||'โหมดทดสอบยังไม่เปิดใช้งาน กรุณาเปิดลิงก์ส่วนตัวอีกครั้ง');return;}
   appStorage.setItem(PRIVATE_TRIAL_KEY,'1');setPrivateTrialActive(true);
  }catch(e){if(!current())return;appStorage.removeItem(PRIVATE_TRIAL_KEY);setPrivateTrialActive(false);if(explicitlyRequested)window.alert('เปิดโหมดใช้เองไม่สำเร็จ\n'+(e.message||'กรุณาลองเปิดลิงก์ส่วนตัวอีกครั้ง'))}
  finally{if(request===privateTrialActivationRef.current)setPrivateTrialChecking(false)}
 };
 useEffect(()=>{const onPrivateTrialLink=()=>{if(new URLSearchParams(location.hash.slice(1)).has('privateTrial'))refreshWallet().then(activatePrivateTrial)};window.addEventListener('hashchange',onPrivateTrialLink);return()=>window.removeEventListener('hashchange',onPrivateTrialLink)},[]);
 const leavePrivateTrial=()=>{appStorage.removeItem(PRIVATE_TRIAL_KEY);setPrivateTrialActive(false)};
 useEffect(()=>{if(rights.generationRemaining>0)setFeatureSession(true)},[rights.generationRemaining]);
 const allOptionsAvailable=true;
 const refreshWallet=async({throwOnError=false}={})=>{
  try{return await walletRefreshRef.current.load()}
  catch(error){if(throwOnError)throw error;return null}
 };
 const claimAccountOutput=async()=>{
  const transfer=authClaimRef.current;if(!transfer)return;
  const ensureCurrent=()=>{if(authToken()!==transfer.token||currentWalletId()!==transfer.walletId)throw Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดงานเดิมแล้วลองอีกครั้ง')};
  ensureCurrent();
  if(transfer.jobId!==currentOutputJobRef.current){if(authClaimRef.current===transfer)authClaimRef.current=null;return}
  if(transfer.pending)return transfer.pending;
  const pending=(async()=>{
   const response=await portraitFetch('/api/images/'+encodeURIComponent(transfer.jobId)+'/claim',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({sourceWalletId:transfer.sourceWalletId})});
   ensureCurrent();
   if(transfer.jobId!==currentOutputJobRef.current)throw Error('รูปเปลี่ยนแล้ว กรุณาเลือกแพ็กเกจสำหรับรูปปัจจุบันอีกครั้ง');
   if(!response.ok){const data=await response.json().catch(()=>null);throw Object.assign(Error('ย้ายรูปทดลองยังไม่สำเร็จ กรุณาลองอีกครั้ง'),{status:response.status,code:data?.error})}
   currentOutputOwnerRef.current={jobId:transfer.jobId,walletId:transfer.walletId};
   if(authClaimRef.current===transfer)authClaimRef.current=null;
  })();
  transfer.pending=pending;
  try{return await pending}finally{if(transfer.pending===pending)transfer.pending=null}
 };

 const redeemFreeLink=async code=>{try{
  await claimAccountOutput();await refreshWallet();const r=await portraitFetch('/api/promo/redeem',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({code,jobId:currentOutputTrialRef.current?currentOutputJobRef.current:''})});
  const data=await r.json();if(!r.ok)throw Error(data.message||'รับเครดิตไม่สำเร็จ');
  acceptWalletRights(data);setPurchaseEditing(true);
  if(data.unlockedJobIds?.includes(currentOutputJobRef.current)){currentOutputTrialRef.current=false;studioTrialRef.current=false;setTrialPreview(false)}
  const message=data.alreadyRedeemed?(data.processRemaining>0?'คุณรับเครดิตจากลิงก์นี้แล้ว · ยังใช้เครดิตคงเหลือได้อีก '+data.processRemaining+' ครั้ง':'คุณรับเครดิตจากลิงก์นี้แล้ว · เครดิตหมดแล้ว แต่รูปที่รับเครดิตไว้ยังบันทึกและดาวน์โหลดได้'):'รับเครดิตแพ็ก '+data.packagePrice+' บาทฟรีแล้ว · เครดิตคงเหลือ '+data.processRemaining+' ครั้ง · ไม่ต้องชำระเงินเพิ่มสำหรับรูปที่รับเครดิตแล้ว';
  setPayMsg(message);setMsg(message);setBuyOpen(false);setAccountSaveNotice({state:'success',title:data.alreadyRedeemed?'เครดิตในบัญชีของคุณ':'รับเครดิตสำเร็จ',message});history.replaceState({},'',location.pathname);
 }catch(e){const message=e.message||'ยังรับเครดิตไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่';setPayMsg(message);setMsg(message);setBuyOpen(false);setAccountSaveNotice({state:'error',title:'รับเครดิตไม่สำเร็จ',message})}};
 const requireOutputAccess=async()=>{
  const result=outputAccessResult([await verifyOutputRights(currentOutputJobRef.current)]);
  if(result.allowed)return true;
  setMsg(result.message);setPayMsg(result.message);
  if(result.purchase){setTrialPreview(true);setBuyOpen(true)}
  return false;
 };

 useEffect(()=>{if(playAlpha)return;const code=new URLSearchParams(location.search).get('free');if(!code)return;let cancelled=false;refreshWallet().then(()=>{if(cancelled)return;if(authToken())redeemFreeLink(code);else{setPendingPackage('promo:'+code);setAuthMode('register');setAuthMsg('');setAuthOpen(true)}}).catch(e=>{if(!cancelled){setPayMsg(e.message);setBuyOpen(true)}});return()=>{cancelled=true}},[]);
 const [savedWorksOpen,setSavedWorksOpen]=useState(false),[savedWorkUnlocked,setSavedWorkUnlocked]=useState(false),[savedWorkRevision,setSavedWorkRevision]=useState(0);const savedWorkIdRef=useRef('');
 const workSaveQueueRef=useRef(Promise.resolve()),[accountSaveNotice,setAccountSaveNotice]=useState(null);
 const saveAccountWork=(project,options={})=>{
  const wallet=currentWalletId(),scope=options.workScope??savedWorkOpenRequestRef.current;
  const task=workSaveQueueRef.current.catch(()=>{}).then(async()=>{
  if(wallet!==currentWalletId()||scope!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาบันทึกงานปัจจุบันอีกครั้ง');
  const targetId=options.workId||savedWorkIdRef.current;
  const transfer=packSavedProjectTransfer(project);
  const bodyFor=id=>{
   if(transfer?.format==='idprom-project-transfer')getSavedWorkRequestSize(id,transfer);
   const payload=JSON.stringify({id,project:transfer});
   if(new Blob([payload]).size>64*1024*1024)throw Error('งานนี้มีขนาดเกิน 64 MB กรุณาลบเลเยอร์ที่ไม่ใช้แล้วบันทึกใหม่');
   return payload;
  };
  const body=bodyFor(options.createCopy?'':targetId);
  const send=async payload=>{
   const encoded=await encodeSavedWorkRequest(payload);
   if(wallet!==currentWalletId()||scope!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาบันทึกงานปัจจุบันอีกครั้ง');
   return portraitFetch('/api/saved-work',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json',...encoded.headers},body:encoded.body},90000);
  };
  let r=await send(body);
  let d=await r.json().catch(()=>({message:r.status===413?'งานมีขนาดใหญ่เกินไป กรุณาลดจำนวนเลเยอร์':'บันทึกงานไม่สำเร็จ กรุณาลองใหม่'}));
  // A cancelled DELETE may already have completed on the server. Only a
  // confirmed missing target permits saving a replacement; never retry an
  // unknown write outcome or change accounts/work scopes to do so.
  if(r.status===404&&targetId&&!options.createCopy){
   if(wallet!==currentWalletId()||scope!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาบันทึกงานปัจจุบันอีกครั้ง');
   r=await send(bodyFor(''));
   d=await r.json().catch(()=>({message:r.status===413?'งานมีขนาดใหญ่เกินไป กรุณาลดจำนวนเลเยอร์':'บันทึกงานไม่สำเร็จ กรุณาลองใหม่'}));
  }
  if(!r.ok){if(d?.error==='saved_work_limit'&&!options.auto)setSavedWorksOpen(true);throw Object.assign(Error(d?.message||'บันทึกงานไม่สำเร็จ'),{code:d?.error,limit:d?.limit})}
  if(typeof d?.id!=='string'||!d.id.trim())throw Error('เซิร์ฟเวอร์ยังไม่ยืนยันการบันทึกงาน กรุณากดบันทึกอีกครั้ง');
  if(currentWalletId()===wallet&&scope===savedWorkOpenRequestRef.current&&savedWorkIdRef.current===targetId)savedWorkIdRef.current=d.id;
  return d;
  });workSaveQueueRef.current=task;return task;
 };
 saveAccountWork.currentWorkId=()=>savedWorkIdRef.current;
 saveAccountWork.currentScope=()=>savedWorkOpenRequestRef.current;
 const savedWorkOpenRequestRef=useRef(0);
 const savedWorkLoadRequestRef=useRef(0);
 const openAccountWork=async(work,{signal,accountScope,purchasedPhoto=false,preparedWork=null,openingPurchase=null}={})=>{
  const request=++savedWorkLoadRequestRef.current,workScope=savedWorkOpenRequestRef.current,token=authToken();let wallet=purchasedPhoto?currentWalletId():undefined;
  const ensureCurrent=()=>{
   if(signal?.aborted)throw Object.assign(Error('ยกเลิกการเปิดงานแล้ว'),{name:'AbortError'});
   if(openingPurchase&&openingPurchase.ticket!==purchasedOpeningRequestRef.current)throw Error('ยกเลิกการเปิดรูปแล้ว');
   const headers=walletHeaders(),currentScope=JSON.stringify([headers.Authorization||'',headers['X-Wallet-Id']||'']);
   if(request!==savedWorkLoadRequestRef.current||workScope!==savedWorkOpenRequestRef.current||token!==authToken()||(wallet!==undefined&&wallet!==currentWalletId())||(accountScope!==undefined&&accountScope!==currentScope))throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานอีกครั้ง');
  };
  ensureCurrent();
  const editorReady=loadStudioEditor();
  void editorReady.catch(()=>{});
  // If purchase-history prepared this exact server revision in advance, its
  // validated source and decoded head already exist. Do not prepare them again.
  let restored=preparedWork;
  if(!restored){
   const preparation=new AbortController(),cancelPreparation=()=>preparation.abort();
   signal?.addEventListener('abort',cancelPreparation,{once:true});
   try{
    const refreshing=purchasedPhoto?Promise.resolve():Promise.resolve(refreshWallet()).then(()=>{ensureCurrent();wallet=currentWalletId()});
    const preparing=prepareSavedProject(work.project,{decode:decodedStudioImage,signal:preparation.signal,fastOpen:purchasedPhoto});
    [,restored]=await Promise.all([refreshing,preparing]);
   }catch(error){preparation.abort();throw error}finally{signal?.removeEventListener('abort',cancelPreparation)}
  }
  await editorReady;ensureCurrent();
  // Commit only after the project AND editing tools are ready. Network failure
  // leaves the current photo intact and uses the existing opening error screen.
  ++savedWorkOpenRequestRef.current;
  activeSavedDownloadWork=work.legacyDownload===true?(work.id||''):'';
  firstUploadedPhotoRef.current=restored.source;editCache.current=restored.editCache;
  initialFemaleMakeupRef.current=restored.source&&restored.editCache?.master&&restored.head?.portraitMode==='female'&&portraitFinishChoice(restored.head.initialFemaleEyeStyle,restored.head.femaleEyeStyle)==='makeup'?femaleFinishAnchor(restored.source,restored.editCache.master,restored.head):null;
  initialProcessedMasterRef.current=restored.editCache?.master||null;
  hairResultCacheRef.current.clear();preparedHairBaseRef.current=null;lastHairDonorRef.current=null;
  cleanHairBaseRef.current=null;initialStyledHairRef.current=null;
  liveAdjustRef.current={scale:1,x:0,y:0,rotation:0};liveCollarWarpRef.current=0;liveCollarHeightRef.current=0;liveNeckAdjustRef.current={width:0,length:0};
  currentOutputJobRef.current=restored.head?.jobId||restored.project.layers.find(l=>l.kind==='source-photo')?.jobId||'';currentOutputTrialRef.current=false;studioTrialRef.current=false;
  rememberRestoredHairResult(restored.head);
  setOutputJobId(restored.head?.jobId||'');setTrialPreview(false);setHairId(restored.head?.hairId||'');
  setF(restored.source);setRestoredSourcePhoto(restored.source);setAccountSaveNotice(null);
  studioOriginRef.current={starter:!purchasedPhoto,easy:false,placement:restored.project.placement};savedWorkIdRef.current=purchasedPhoto?'':work.id||'';
  setSavedWorkUnlocked(work.unlocked===true);setPurchaseEditing(work.unlocked===true);setSessionEditJob('');
  if(openingPurchase){
   const {ticket,...target}=openingPurchase;
   activePurchasedPhotoRef.current=target;
   setPurchasedOpening(current=>current?.ticket===ticket?{...current,phase:'hydrating'}:current);
   closeReceivePhoto();
  }
  setStudioData(restored.project.layers);setSavedWorkRevision(v=>v+1);if(purchasedPhoto){openPurchasedFullStudio();void refreshWallet().catch(()=>{})}setScreen('studio');
 };
 const [downloadUnlockSignal,setDownloadUnlockSignal]=useState(null);
 const restoredCheckoutRef=useRef(null);
 const cleanOutputCacheRef=useRef(new Map());
 const downloadClaimRef=useRef(claimAccountOutput);
 downloadClaimRef.current=claimAccountOutput;
 const verifyDownloadOutput=React.useCallback(async (jobId,options)=>{
  const scope=walletScope(authToken(),currentWalletId());
  if(authClaimRef.current?.jobId===jobId&&currentOutputJobRef.current===jobId){
   try{await downloadClaimRef.current()}catch(error){return downloadRightsFailure(error.status,error.code)}
  }
  const right=await verifyOutputRights(jobId,options);
  if(scope!==walletScope(authToken(),currentWalletId()))return downloadRightsFailure(401);
  return right;
 },[]);
 const loadCleanOutput=async(jobId,finish='',projection=null)=>{
  const scope=walletScope(authToken(),currentWalletId()),key=JSON.stringify([scope,jobId,finish,projection]),cache=cleanOutputCacheRef.current;
  const existing=cache.get(key);if(existing)return existing;
  const pending=(async()=>{
   const query=new URLSearchParams({clean:'1'});if(finish)query.set('finish',finish);
   const read=async()=>{
    const r=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(jobId)+'/result?'+query,{headers:walletHeaders(),cache:'no-store'},10000);
    if(!r.ok||r.status===202||r.headers.get('X-IDPROM-Trial')==='1'||r.headers.get('X-IDPROM-Protected-Preview')){
     const data=await r.json().catch(()=>null),status=r.ok&&r.status!==202?403:r.status;
     const failure=downloadRightsFailure(status,data?.error||((status===403&&r.ok)?'photo_not_unlocked':''));
     throw Object.assign(Error(failure.message),{code:failure.code,status});
    }
    return r.blob();
   };
   let blob;
   try{blob=await read()}catch(error){
    if(!downloadReadCanRetry(error.status))throw error;
    await new Promise(resolve=>setTimeout(resolve,250));
    if(scope!==walletScope(authToken(),currentWalletId()))throw Object.assign(Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดงานเดิมอีกครั้ง'),{code:'auth_required'});
    blob=await read();
   }
   if(scope!==walletScope(authToken(),currentWalletId()))throw Object.assign(Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดงานเดิมอีกครั้ง'),{code:'auth_required'});
   if(projection){
    const im=await decodedPortraitImage(blob),c=canvasFor(projection.width,projection.height),x=c.getContext('2d');
    try{x.translate(c.width/2,c.height/2);x.rotate(projection.angle);x.drawImage(im,-(im.naturalWidth||im.width)/2,-(im.naturalHeight||im.height)/2);blob=await canvasPng(c)}finally{c.width=1;c.height=1}
   }
   return blobDataURL(blob);
  })();cache.set(key,pending);while(cache.size>4)cache.delete(cache.keys().next().value);
  try{return await pending}catch(error){if(cache.get(key)===pending)cache.delete(key);throw error}
 };
 const savePaidCheckout=async(paymentId,options={})=>{
  const jobId=options.jobId??currentOutputJobRef.current;if(!jobId)return false;
  const scope=walletScope(authToken(),currentWalletId()),workScope=savedWorkOpenRequestRef.current;
  const right=options.verifiedRight||await verifyDownloadOutput(jobId);
  if(scope!==walletScope(authToken(),currentWalletId()))throw Error('บัญชีเปลี่ยนแล้ว กรุณาเข้าสู่ระบบบัญชีที่ชำระเงินไว้ ไม่ต้องชำระซ้ำ');
  if(right.checked===false||!right.unlocked||(options.premiumHair===true&&right.premiumHair!==true)){setPayMsg('ยังยืนยันสิทธิ์ไม่ได้ กรุณาตรวจสอบอีกครั้ง ไม่ต้องชำระซ้ำ');return false}
  if(jobId===currentOutputJobRef.current&&workScope===savedWorkOpenRequestRef.current){
   setTrialPreview(false);setAccountSaveNotice(null);
   if(options.autoDownload!==false)setDownloadUnlockSignal({id:paymentId||jobId,jobId,...(options.showWorkAi10Notice?{showWorkAi10Notice:true}:{}),workEditCount:options.workEditCount||0,...(options.codeReceipt?{codeReceipt:true}:{})});
  }
  return true;
 };
 const useStudioModeChange=React.useCallback(({easy})=>setStudioEasyMode(easy),[]);
 const requestDownloadUnlock=(context=null)=>{
  if(playAlpha){setBuyOpen(true);return}
  // Diamond hair uses the very same purchase modal as Download.
  // The Studio supplies a fresh preview of the on-screen composition, rather
  // than reusing the last download's photo or App's older processed master.
  if(!englishPreviewEnabled()&&context?.reason==='account-credit-limit'){
   // An account top-up never sells the currently displayed photo again.
   setCheckoutPreview({kind:'account-credit-limit',jobId:'',preview:null});
  }else if(!englishPreviewEnabled()&&['photo-download','trial-limit'].includes(context?.reason)){
   const matches=Boolean(context.jobId&&context.jobId===currentOutputJobRef.current&&context.preview);
   setCheckoutPreview(matches
    ?{kind:context.reason,jobId:context.jobId,preview:context.preview,receive:context.receive,latestPhoto:context.latestPhoto}
    :{kind:context.reason,jobId:'',preview:null});
  }else if(['diamond-hair','diamond-suit'].includes(context?.reason)){
   setCheckoutPreview({kind:'diamond-hair',jobId:context.jobId||'',preview:context.preview||null,latestPhoto:context.latestPhoto});
  }else{
   setCheckoutPreview(previous=>!englishPreviewEnabled()||previous?.kind==='diamond-hair'?null:previous);
  }
  singlePhotoCheckoutScopeRef.current=null;
  if(qrPaymentRef.current&&(qrPaymentRef.current.walletId!==currentWalletId()||qrPaymentRef.current.jobId!==(context?.reason==='account-credit-limit'?'':currentOutputJobRef.current)))setQrPayment(null);
  setPayMsg(context?.reason==='account-credit-limit'?'':context?.reason==='diamond-suit'?'ตัดต่ออัตโนมัติ 5 ครั้ง สำหรับรูปนี้':context?.reason==='diamond-hair'
   ?(englishPreviewEnabled()?'Choose Premium to unlock this Diamond hairstyle.':'ตัดต่ออัตโนมัติ 5 ครั้ง สำหรับรูปนี้')
   :(englishPreviewEnabled()?'Choose a 30-day plan to unlock Diamond hairstyles and premium editing.':'สร้างและปรับแต่งฟรี ปลดล็อกงานนี้เพื่อดาวน์โหลดไม่มีลายน้ำ'));
  setBuyOpen(true);
 };
 const checkoutImagePreview=(fallback=false)=>{
  if(!englishPreviewEnabled()&&fallback)return thaiCheckoutPhoto()?.preview;
  // An intentional diamond-click preview is bound to the visible Studio
  // snapshot, even for an uploaded image without a completed AI job ID.
  if(checkoutPreview?.kind==='diamond-hair')return checkoutPreview.preview||undefined;
  return checkoutPreview?.jobId===outputJobId?checkoutPreview.preview:(fallback?b||undefined:undefined);
 };
 const thaiCheckoutPhoto=()=>{
  const {kind,jobId,preview}=checkoutPreview||{};
  return ['photo-download','trial-limit','diamond-hair','premium-checkout'].includes(kind)&&jobId&&jobId===outputJobId&&jobId===currentOutputJobRef.current&&preview&&!outputChangePending()?checkoutPreview:null;
 };
 const receiveTrialCheckoutPhoto=()=>{
  const photo=thaiCheckoutPhoto();
  if(photo?.kind!=='trial-limit'||!photo.receive)return;
  setBuyOpen(false);
  photo.receive();
 };
 const useDownloadCredit=async(options={})=>{
  if(outputChangePending()){setPayMsg('กรุณารอให้รูปและทรงผมใหม่พร้อมก่อนปลดล็อก');return false}

  const premium=options?.premium===true;
  if(!authToken()){setPendingPackage('download-flow');setAuthMode('login');setAuthOpen(true);return}
  if(checkoutReturnRef.current){setPayMsg('กำลังตรวจสอบรายการที่ชำระแล้ว ไม่ต้องชำระเงินซ้ำ');return}
  if(checkoutBusyRef.current)return;checkoutBusyRef.current=true;setPayBusy(true);
  const scope=walletScope(authToken(),currentWalletId()),jobId=currentOutputJobRef.current,workScope=savedWorkOpenRequestRef.current;
  const ensureCurrent=()=>{if(scope!==walletScope(authToken(),currentWalletId())||jobId!==currentOutputJobRef.current||workScope!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานด้วยบัญชีเดิม ไม่ต้องชำระซ้ำ')};
  try{await claimAccountOutput();ensureCurrent();
   const response=await portraitFetch('/api/images/'+encodeURIComponent(jobId)+'/unlock',premium?{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({premium:true})}:{method:'POST',headers:walletHeaders()},15000),data=await response.json();
   ensureCurrent();
   if(!response.ok)throw Error(data.message||(response.status===402?'สิทธิ์ดาวน์โหลดหมดแล้ว กรุณาชำระเงินเพื่อปลดล็อกงานนี้':'ยังปลดล็อกไม่ได้ กรุณาลองใหม่'));
   acceptWalletRights(data);await refreshWallet();ensureCurrent();if(await savePaidCheckout('credit:'+jobId,{jobId,premiumHair:premium,autoDownload:options.autoDownload!==false})){setBuyOpen(false);return true}return false;
  }catch(e){if(scope===walletScope(authToken(),currentWalletId()))setPayMsg(e.message);return false}finally{checkoutBusyRef.current=false;setPayBusy(false)}
 };
 const unlockOutputWithCredit=async jobId=>{
  if(outputChangePending())return {available:true,unlocked:false,message:'กรุณารอให้รูปและทรงผมใหม่พร้อมก่อนปลดล็อก'};

  if(!authToken())return {available:false,unlocked:false};
  const scope=walletScope(authToken(),currentWalletId()),workScope=savedWorkOpenRequestRef.current;
  const ensureCurrent=()=>{if(!jobId||jobId!==currentOutputJobRef.current||scope!==walletScope(authToken(),currentWalletId())||workScope!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมแล้วดาวน์โหลดอีกครั้ง')};
  try{
   ensureCurrent();
   if(checkoutReturnRef.current||checkoutBusyRef.current)throw Error('กำลังตรวจสอบสิทธิ์ดาวน์โหลด กรุณารอสักครู่แล้วลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   const latest=await refreshWallet({throwOnError:true});ensureCurrent();
   if(!latest||latest.walletId!==currentWalletId()||!hasWalletBalance(latest))throw Error('ยังตรวจสอบสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   const counts=[latest.premiumDownloadRemaining??0,latest.processRemaining??latest.generationRemaining??0];
   if(!counts.every(n=>(typeof n==='number'||typeof n==='string'&&n.trim()!=='')&&Number.isSafeInteger(Number(n))&&Number(n)>=0))throw Error('ยังตรวจสอบสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   const [premium,legacy]=counts.map(Number);
   if(premium+legacy===0){
    // Another device may have unlocked this work while the balance was read.
    const right=await verifyOutputRights(jobId);ensureCurrent();
    if(right?.checked===false||typeof right?.unlocked!=='boolean')throw Error('ยังยืนยันสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
    return {available:right.unlocked===true,unlocked:right.unlocked===true};
   }
   const unlocked=await useDownloadCredit({premium:premium>0,autoDownload:false});ensureCurrent();
   return {available:true,unlocked:unlocked===true,message:unlocked?'':'ยังยืนยันสิทธิ์ดาวน์โหลดไม่สำเร็จ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ'};
  }catch(e){return {available:true,unlocked:false,message:e.message||'ยังตรวจสอบสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ'}}
 };

 const packageCodeJob=()=>{
  const context=packageCodeContextRef.current,id=currentOutputJobRef.current;
  if(!id||!context||context.jobId!==id||context.sourcePending||!context.editor)return '';
  if(context.studio){
   const project=paymentStudioRef.current?.();
   if(!project||!Array.isArray(project.layers)||project.layers.some(layer=>layer.kind==='source-photo'))return '';
   const heads=project.layers.filter(layer=>layer.kind==='head'||layer.name==='หัว · คอ · ผม'||layer.kind==='source-photo');
   if(!heads.length||heads.some(layer=>layer.jobId!==id))return '';
  }else if(!editCache.current)return '';
  return id;
 };
 const openPackageCode=()=>{if(playAlpha||packageCodeBusyRef.current)return;setAccountMenuOpen(false);setRightsOpen(false);setPackageCodeMessage('');setPackageCodeResult(null);setPackageCodeOpen(true)};
 const submitPackageCode=async()=>{
  const code=packageCodeInput.trim(),creditPromo=isAccountCreditCode(code);
  if(!creditPromo&&outputChangePending()){setPackageCodeMessage('กรุณารอให้รูปและทรงผมใหม่พร้อมก่อนปลดล็อก');return}

  if(packageCodeBusyRef.current)return;
  if(!authToken()){setPackageCodeMessage('กรุณาเข้าสู่ระบบก่อนใช้โค้ด');return}
  const jobId=creditPromo?'':packageCodeJob();
  if(!code){setPackageCodeMessage('กรุณากรอกโค้ด');return}
  if(checkoutBusyRef.current||checkoutReturnRef.current){setPackageCodeMessage('กำลังตรวจสอบสิทธิ์งานนี้ กรุณารอสักครู่แล้วลองอีกครั้ง');return}
  const scope=walletScope(authToken(),currentWalletId()),workScope=savedWorkOpenRequestRef.current;
  const current=()=>scope===walletScope(authToken(),currentWalletId())&&(creditPromo||(workScope===savedWorkOpenRequestRef.current&&(!jobId||jobId===currentOutputJobRef.current)&&packageCodeJob()===jobId));
  const ensureCurrent=()=>{if(!current())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดรูปเดิมแล้วใช้โค้ดอีกครั้ง')};
  packageCodeBusyRef.current=true;checkoutBusyRef.current=true;setPackageCodeBusy(true);setPackageCodeMessage('');setPackageCodeResult(null);
  try{
   if(jobId){
    await claimAccountOutput();ensureCurrent();
    // Back up the selected photo before committing a one-use code.
    try{
     const snapshot=paymentStudioRef.current?.()||null;
     const backup=await savePurchaseDraft({walletId:currentWalletId(),jobId,isTrial:currentOutputTrialRef.current,workId:savedWorkIdRef.current,studio:snapshot,originalFile:firstUploadedPhotoRef.current,canonicalInput:firstUploadedPhotoRef.current?.idpromCanonicalInput||null,downloadWorkId:firstUploadedPhotoRef.current?.idpromDownloadWorkId||null,template:activeUniformTemplate,hairId,classicMaster:editCache.current?.master||null,classicProtectedOutput:protectedPreviewMetadata(editCache.current?.master),classicLock:editCache.current?.lock||null,classicFemaleFinish:femaleFinishMetadata(editCache.current?.master),unlockSource:'package-code'});
     if(backup?.persistent!==true)throw Error('draft_not_persistent');
    }catch{throw Error('ยังใช้โค้ดไม่ได้ เพราะสำรองรูปไม่สำเร็จ กรุณาเก็บหน้านี้ไว้แล้วลองอีกครั้ง โค้ดยังไม่ถูกใช้')}
    ensureCurrent();setPackageCodeRecovery({scope,walletId:currentWalletId(),jobId});
   }
   const {response,data}=await withDeadline(async()=>{const response=await portraitFetch('/api/package-codes/redeem',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({code,jobId})},15000);return {response,data:await response.json()}},{timeoutMs:18000,message:'ยังตรวจสอบโค้ดไม่สำเร็จ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ',code:'PACKAGE_CODE_TIMEOUT'});
   ensureCurrent();
   if(!response.ok)throw Error(data?.message||'ใช้โค้ดไม่สำเร็จ กรุณาลองอีกครั้ง');
   if(data?.ok!==true||data.jobId!==jobId)throw Error('ยังยืนยันสิทธิ์จากโค้ดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   if(!jobId){
    const credits=creditPromo?data.accountCredits:THAI_AUTO5_CREDITS;
    const validOffer=creditPromo?data.packageId===ACCOUNT_CREDIT_CODE_PACKAGE:data.packageId==='159'&&data.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE;
    if(!validOffer||!Number.isSafeInteger(credits)||credits<=0||!Number.isSafeInteger(data.thaiAutoRemaining)||data.thaiAutoRemaining<0)throw Error('ยังยืนยันเครดิตจากโค้ดไม่ได้ กรุณาลองอีกครั้ง');
    await refreshWallet({throwOnError:true});ensureCurrent();
    setPackageCodeInput('');setBuyOpen(false);
    setPackageCodeResult({packageId:data.packageId,accountTopUp:true,reused:data.reused===true,credits,remaining:data.thaiAutoRemaining});
    return;
   }
   if(!['99','89','159'].includes(data.packageId))throw Error('ยังยืนยันสิทธิ์จากโค้ดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   const photoOnly=data.packageKey===THAI_PHOTO_ONLY_PACKAGE;
   const currentPackage=photoOnly||data.packageKey===THAI_WORK_AUTO5_PACKAGE;
   const right=await verifyOutputRights(jobId);ensureCurrent();
   if(right.checked===false||right.unlocked!==true||(!photoOnly&&right.fullEdit!==true)||(data.packageId==='159'&&right.premiumHair!==true))throw Error('รับโค้ดแล้ว แต่ยังยืนยันสิทธิ์รูปนี้ไม่สำเร็จ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   await refreshWallet({throwOnError:true});ensureCurrent();
   setPackageCodeInput('');setBuyOpen(false);
   if(currentPackage){
    setPackageCodeOpen(false);setPurchaseEditing(right.fullEdit===true);
    await savePaidCheckout('promo_'+data.packageId+'_'+jobId,{jobId,verifiedRight:right,workEditCount:thaiWorkEditQuantity(data.packageKey),codeReceipt:true});
   }else{
    setTrialPreview(false);setAccountSaveNotice(null);
    setPackageCodeResult({packageId:data.packageId,workAi10:data.workAi10===true});
   }

  }catch(error){if(scope===walletScope(authToken(),currentWalletId()))setPackageCodeMessage(error.message||'ใช้โค้ดไม่สำเร็จ กรุณาลองอีกครั้ง')}
  finally{packageCodeBusyRef.current=false;checkoutBusyRef.current=false;setPackageCodeBusy(false)}
 };
 useEffect(()=>{
  let cancelled=false;const scope=walletScope(authToken(),currentWalletId()),wallet=currentWalletId();
  setPackageCodeRecovery(null);setPackageCodeRecoveryMessage('');
  if(!authToken())return;
  loadPurchaseDraft().then(draft=>{
   if(cancelled||scope!==walletScope(authToken(),currentWalletId()))return;
   if(draft?.unlockSource==='package-code'&&draft.walletId===wallet&&typeof draft.jobId==='string'&&draft.jobId&&(draft.studio?.layers?.length||(draft.classicMaster&&draft.classicLock)))setPackageCodeRecovery({scope,walletId:wallet,jobId:draft.jobId});
  }).catch(()=>{});
  return()=>{cancelled=true};
 },[walletScope(authToken(),currentWalletId())]);
 const resumePackageCodeWork=async()=>{
  if(packageCodeRecoveryBusyRef.current||checkoutBusyRef.current)return;
  const record=packageCodeRecovery,scope=walletScope(authToken(),currentWalletId()),jobBefore=currentOutputJobRef.current,workBefore=savedWorkOpenRequestRef.current,sourceBefore=firstUploadedPhotoRef.current;
  const sceneKey=()=>{const c=packageCodeContextRef.current;return JSON.stringify(c?[c.jobId,c.editor,c.studio,c.sourcePending]:null)};
  const sceneBefore=sceneKey();
  const accountCurrent=()=>Boolean(record&&authToken()&&record.scope===scope&&record.walletId===currentWalletId()&&scope===walletScope(authToken(),currentWalletId()));
  const ensureBefore=()=>{if(!accountCurrent()||jobBefore!==currentOutputJobRef.current||workBefore!==savedWorkOpenRequestRef.current||sourceBefore!==firstUploadedPhotoRef.current||sceneBefore!==sceneKey())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดรูปด้วยบัญชีเดิมอีกครั้ง')};
  let restored=false,restoredCurrent=()=>false;
  packageCodeRecoveryBusyRef.current=true;checkoutBusyRef.current=true;setPackageCodeRecoveryBusy(true);setPackageCodeRecoveryMessage('');
  try{
   ensureBefore();
   const draft=await loadPurchaseDraft();ensureBefore();
   if(draft?.unlockSource!=='package-code'||draft.walletId!==record.walletId||draft.jobId!==record.jobId||!(draft.studio?.layers?.length||(draft.classicMaster&&draft.classicLock)))throw Error('ไม่พบรูปสำรองของโค้ดนี้ในเบราว์เซอร์ กรุณาเปิดจากอุปกรณ์เดิม');
   if((jobBefore&&jobBefore!==record.jobId)||(!jobBefore&&firstUploadedPhotoRef.current))if(!window.confirm('เปิดรูปที่ใช้โค้ดแทนงานปัจจุบัน? กรุณาดาวน์โหลดหรือบันทึกงานปัจจุบันก่อน หากยังต้องการเก็บงานนี้'))return;
   ensureBefore();
   const approvedSource=firstUploadedPhotoRef.current,approvedScene=sceneKey();
   const canCommit=()=>accountCurrent()&&jobBefore===currentOutputJobRef.current&&approvedSource===firstUploadedPhotoRef.current&&approvedScene===sceneKey();
   const snapshot=await restorePurchaseDraft({jobId:record.jobId,canCommit});
   if(!accountCurrent()||!snapshot||snapshot.jobId!==record.jobId||currentOutputJobRef.current!==record.jobId)throw Error('ยังเปิดรูปเดิมไม่สำเร็จ กรุณาลองอีกครั้ง');
   restored=true;const restoredWork=savedWorkOpenRequestRef.current,restoredSource=firstUploadedPhotoRef.current;
   const restoredScene={jobId:record.jobId,editor:true,studio:true,sourcePending:false};
   packageCodeContextRef.current=restoredScene;setPackageCodeSourcePending(false);
   const restoredSceneKey=sceneKey();
   restoredCurrent=()=>accountCurrent()&&record.jobId===currentOutputJobRef.current&&restoredWork===savedWorkOpenRequestRef.current&&restoredSource===firstUploadedPhotoRef.current&&restoredSceneKey===sceneKey();
   const ensureRestored=()=>{if(!restoredCurrent())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดรูปเดิมอีกครั้ง')};
   const right=await verifyOutputRights(record.jobId);ensureRestored();
   if(right.checked===false||typeof right.unlocked!=='boolean')throw Error('เปิดรูปเดิมแล้ว แต่ยังยืนยันสิทธิ์ไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
   await refreshWallet({throwOnError:true});ensureRestored();
   if(!right.unlocked)throw Error('เปิดรูปสำรองแล้ว กรุณาใส่โค้ดเดิมอีกครั้งเพื่อยืนยันสิทธิ์ โค้ดจะไม่ปลดล็อกงานอื่นซ้ำ');
   setTrialPreview(false);setAccountSaveNotice(null);setBuyOpen(false);
  }catch(error){if(accountCurrent()){
   const message=error.message||'ยังเปิดรูปเดิมไม่สำเร็จ กรุณาลองอีกครั้ง';setPackageCodeRecoveryMessage(message);
   if(restored&&restoredCurrent()){setPackageCodeResult(null);setPackageCodeMessage(message);setPackageCodeOpen(true)}
  }}finally{packageCodeRecoveryBusyRef.current=false;checkoutBusyRef.current=false;setPackageCodeRecoveryBusy(false)}
 };
 const PackageCodeRecoveryUI=()=>packageCodeRecovery&&packageCodeRecovery.scope===walletScope(authToken(),currentWalletId())&&<section className="checkout-recovery package-code-recovery" aria-label="รูปที่ใช้โค้ดล่าสุด" aria-busy={packageCodeRecoveryBusy}><div><strong>รูปที่ใช้โค้ดล่าสุด</strong><p>เปิดรูปสำรองในเบราว์เซอร์นี้ แล้วตรวจสอบสิทธิ์ก่อนดาวน์โหลด</p>{packageCodeRecoveryMessage&&<p className="checkout-recovery-error" role="status">{packageCodeRecoveryMessage}</p>}</div><button type="button" disabled={packageCodeRecoveryBusy} onClick={resumePackageCodeWork}>{packageCodeRecoveryBusy?'กำลังเปิดรูป…':'เปิดรูปที่ใช้โค้ดล่าสุด'}</button></section>;
 const PackageCodeUI=()=>packageCodeOpen&&<PackageCodeDialog code={packageCodeInput} onCode={value=>{setPackageCodeInput(value);setPackageCodeMessage('')}} onSubmit={submitPackageCode} onClose={()=>{if(!packageCodeBusyRef.current){setPackageCodeOpen(false);setPackageCodeResult(null)}}} onSignIn={()=>{setPendingPackage(null);setAuthMode('login');setAuthMsg('');setAuthOpen(true)}} isAuthenticated={Boolean(authToken())} hasOutput={Boolean(packageCodeContextRef.current?.editor&&outputJobId&&!packageCodeSourcePending)&&!outputChangePending()} busy={packageCodeBusy} message={packageCodeMessage} result={packageCodeResult}/>;
 const [trialChoice,setTrialChoice]=useState(null);const trialChoiceResolve=useRef(null);
 const chooseTrial=accept=>{acceptedPaidTrial=accept;trialChoiceResolve.current?.(accept);trialChoiceResolve.current=null;setTrialChoice(null)};
 const readProcessResultBalance=async()=>{
  const token=authToken(),wallet=currentWalletId(),scope=walletScope(token,wallet);
  if(!wallet)throw Error('ยังตรวจสอบเครดิตคงเหลือไม่ได้');
  const ensureCurrent=()=>{if(walletScope(authToken(),currentWalletId())!==scope)throw Error('บัญชีเปลี่ยนแล้ว กรุณาตรวจสอบเครดิตอีกครั้ง')};
  const response=await portraitFetch('/api/wallet/balance',{headers:walletHeaders(),cache:'no-store'},8000);ensureCurrent();
  const data=await response.json();ensureCurrent();
  if(!response.ok||data.walletId!==wallet||!hasWalletBalance(data)||!Number.isInteger(Number(data.processRemaining??data.generationRemaining))||!hasWalletBalance({processRemaining:data.trialRemaining})||!Number.isInteger(Number(data.trialRemaining)))throw Error('ยังตรวจสอบเครดิตคงเหลือไม่ได้');
  // This read belongs only to the delivered-image receipt. It never mutates
  // the wallet, permissions, delivery settlement, or the shared refresh state.
  return {processRemaining:Number(data.processRemaining??data.generationRemaining),trialRemaining:Number(data.trialRemaining)};
 };
 const beforeProcess=async()=>{if(!currentWalletId())await refreshWallet({throwOnError:true});return Boolean(currentWalletId())};
 const TrialChoiceUI=()=>trialChoice&&<div className="idprom-credit-notice-overlay" onKeyDown={e=>{if(e.key==='Escape')chooseTrial(false)}}><section className="idprom-credit-notice" role="dialog" aria-modal="true" aria-labelledby="credit-notice-title" aria-describedby="credit-notice-description">
 <button className="idprom-credit-notice-close" aria-label="ปิด" onClick={()=>chooseTrial(false)}>×</button>
 <div className="idprom-credit-notice-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18M7 14h3m5 1h2M7 5V3h10v2"/></svg></div>
 <span className="idprom-credit-notice-brand">IDพร้อม Studio</span>
 <h2 id="credit-notice-title">{trialChoice.purchased?'เครดิตของคุณหมดแล้ว':'เครดิตทดลองวันนี้หมดแล้ว'}</h2>
 {trialChoice.remaining>0&&<button className="idprom-credit-notice-trial idprom-credit-notice-trial-primary" onClick={()=>chooseTrial(true)}>ทดลองใช้งานฟรี (มีลายน้ำ)</button>}
 <p id="credit-notice-description" className="idprom-credit-notice-intro">{trialChoice.remaining>0?`เหลือเครดิตทดลอง ${trialChoice.remaining} ครั้ง`:'เริ่มทดลองใหม่ได้วันถัดไป'}</p>
 {!playAlpha&&trialChoice.remaining>0&&<p className="idprom-credit-notice-warning">หากต้องการเก็บรูปที่ซื้อไว้แก้ไขต่อ สามารถเปิดจากเมนูรูปที่ซื้อแล้วภายใน 7 วัน</p>}
 {trialChoice.purchased&&<p className="idprom-credit-notice-saved-compact">รูปที่ซื้อแล้วกลับมาเปิดแก้ไขต่อได้จากเมนูรูปที่ซื้อแล้ว</p>}
 <div className="idprom-credit-notice-actions"><button autoFocus className="idprom-credit-notice-save" onClick={()=>chooseTrial(false)}>{trialChoice.purchased?'กลับไปดูรูปเดิม':'กลับไปดูรูปเดิม'}</button>{!playAlpha&&<button className="idprom-credit-notice-buy" onClick={()=>{chooseTrial(false);setBuyOpen(true)}}>ซื้อเครดิตเพิ่ม <span aria-hidden="true">→</span></button>}</div>
 </section></div>;
 const openDownloadSignIn=(destination='download-recovery')=>{
  setDownloadNotice(null);setBuyOpen(false);setPendingPackage(destination);setAuthMode('login');setAuthMsg('');setAuthOpen(true);
 };
 const showDownloadProblem=(failure,{retry}={})=>{
  const en=englishPreviewEnabled();
  const localized={auth_required:'Sign in with the account you used to pay or redeem the code.',output_not_found:'Open Purchased Photos in the account you used to pay or redeem the code.',photo_expired:'This photo is past the seven-day storage period.',paid_output_pending:'Check your original payment before downloading again.',rights_unavailable:'Download access could not be verified. Try again without making another payment.'};
  const owner=currentOutputOwnerRef.current;
  const differentOwner=failure?.code==='output_not_found'&&owner.jobId===currentOutputJobRef.current&&Boolean(owner.walletId)&&owner.walletId!==currentWalletId();
  const signIn=failure?.code==='auth_required'||differentOwner;
  const history=['output_not_found','photo_expired','paid_export_failed'].includes(failure?.code);
  setDownloadNotice({state:'error',title:en?'Could not download the photo':'ยังดาวน์โหลดรูปไม่ได้',message:differentOwner?(en?'This photo belongs to the previous account. Sign in with that account and select Download again.':'รูปนี้สร้างจากบัญชีเดิม กรุณาเข้าสู่ระบบด้วยบัญชีเดิม แล้วกดดาวน์โหลดอีกครั้ง หากยังไม่ได้ซื้อ ระบบจะแสดงแพ็กเกจให้เลือก'):(en&&localized[failure?.code])||failure?.message||downloadRightsFailure().message,
   ...(signIn?{action:()=>openDownloadSignIn(),actionLabel:en?'Sign in':'เข้าสู่ระบบ'}:history?{action:()=>{setDownloadNotice(null);openPurchasedPhotos()},actionLabel:en?'Open Purchased Photos':'เปิดรูปที่ซื้อแล้ว'}:retry?{action:()=>{setDownloadNotice(null);void retry()},actionLabel:en?'Retry download':'ลองดาวน์โหลดอีกครั้ง'}:{})});
 };
 const DownloadNoticeUI=()=>{
  if(!downloadNotice||downloadNotice.archiveId&&receivePhoto?.id===downloadNotice.archiveId)return null;
  const isError=downloadNotice.state==='error',close=()=>setDownloadNotice(null),action=downloadNotice.action||downloadNotice.onRetry,en=englishPreviewEnabled();
  const card=<section className="idprom-download-notice" data-state={isError?'error':'progress'} role={isError?'alertdialog':'dialog'} aria-modal="true" aria-labelledby="preview-download-title" aria-describedby="preview-download-description" aria-busy={!isError}>
   {isError&&<button type="button" className="idprom-download-notice-close" aria-label={en?'Close':'ปิด'} onClick={close}>×</button>}
   <div className="idprom-download-notice-icon" aria-hidden="true">{isError?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>:<span className="idprom-download-notice-spinner"/>}</div>
   <h2 id="preview-download-title">{downloadNotice.title}</h2>
   <p id="preview-download-description" role={!isError?'status':undefined} aria-live="polite">{downloadNotice.message}</p>
   {isError&&<div className="idprom-download-notice-actions">{action&&<button type="button" className="idprom-download-notice-primary" autoFocus onClick={action}>{downloadNotice.actionLabel||(en?'Retry saving':'ลองเก็บประวัติอีกครั้ง')}<span aria-hidden="true">→</span></button>}<button type="button" className="idprom-download-notice-secondary" autoFocus={!action} onClick={close}>{en?'Close':'ปิด'}</button></div>}
  </section>;
  const overlay=<div className="idprom-download-notice-overlay">{card}</div>;
  return isError?<AccountFlowDialog label={downloadNotice.title} onClose={close}>{overlay}</AccountFlowDialog>:overlay;
 };
 // Pre-load purchased editable projects before the Edit button is pressed.
 // Work is warmed under the current signed-in account and the exact server
 // revision, never as a separate saved-project history.
 const restoreNativePurchasedEditor=async(work,item)=>{
  if(work.reconstructed!==true)return work;
  const scope=walletScope(authToken(),currentWalletId());
  const ensureCurrent=()=>{if(scope!==walletScope(authToken(),currentWalletId()))throw Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดรูปอีกครั้ง')};
  let data=work.nativeContext;
  if(!data){
   const response=await portraitFetch('/api/purchased-photos/'+encodeURIComponent(item.id)+'/edit',{headers:walletHeaders(),cache:'no-store'},30000);data=await response.json();ensureCurrent();
   if(!response.ok)throw Error(data.message||'ยังเปิดงานเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
  }
  ensureCurrent();const context=preparePurchasedWorkContext(data);
  const project=await restorePurchasedWorkProject(context,{composePortrait,renderAdjustedFinal,loadImage,canvasFor,backgroundSource:defaultPortraitBackground().src,englishBodyVersion:ENGLISH_BODY_PORTRAIT_VERSION,ensureCurrent});
  ensureCurrent();const restoredWork={...work,project,reconstructed:false};delete restoredWork.nativeContext;return restoredWork;
 };
 const startPurchasedEditorPrefetch=item=>prefetchPurchasedEditor({
  item,scope:walletScope(authToken(),currentWalletId()),walletId:currentWalletId(),
  request:portraitFetch,headers:walletHeaders,
  transformWork:restoreNativePurchasedEditor,currentScope:()=>walletScope(authToken(),currentWalletId())
 });
 const preloadPurchasedHistory=items=>{
  if(!Array.isArray(items))return;
  const scope=walletScope(authToken(),currentWalletId());
  // Limit large image downloads and memory use on mobile. The most recent
  // paid photos are prepared first while the history thumbnails are visible.
  void (async()=>{
   for(const item of items.filter(item=>!item.serverResult&&!item.photoOnly).slice(0,2)){
    if(scope!==walletScope(authToken(),currentWalletId()))return;
    try{await startPurchasedEditorPrefetch(item)}catch(error){console.debug('Purchased editor prefetch skipped',error?.message)}
   }
  })();
 };
 // Start preparing the latest paid photo soon after login, before the
 // customer even opens purchased-photo history. This is the critical path for
 // an Edit click that does not need to wait for a network download.
 useEffect(()=>{
  if(!accountEmail||!authToken()||!currentWalletId())return;
  const scope=walletScope(authToken(),currentWalletId());
  let cancelled=false;
  const timer=setTimeout(()=>{
   void (async()=>{
    try{
     const response=await portraitFetch('/api/purchased-photos',{headers:walletHeaders(),cache:'no-store'},18000);
     if(!response.ok||cancelled||scope!==walletScope(authToken(),currentWalletId()))return;
     const data=await response.json();
     if(cancelled||scope!==walletScope(authToken(),currentWalletId()))return;
     preloadPurchasedHistory(Array.isArray(data.items)?data.items:[]);
    }catch{}
   })();
  },650);
  return()=>{cancelled=true;clearTimeout(timer)};
 },[accountEmail]);
 const PurchaseDeliveryUI=()=> <>{receivePhoto&&receivePhoto.scope===walletScope(authToken(),currentWalletId())&&<PurchaseReceipt key={receivePhoto.receiptKey} receipt={receivePhoto} onPrepareSize={prepareReceivedPhoto} onAutomaticDownload={requestPaidPhotoDownload} onClose={closeReceivePhoto} onNewPhoto={()=>{const entry=receivePhotoRef.current;if(!entry?.archive?.id||entry.archiving||entry.preparing)return;closeReceivePhoto();if(studioData&&entry.archive.replaceSource&&purchaseSourcePickerRef.current){purchaseSourcePickerRef.current(entry.jobIds[0]);return}setRestoredSourcePhoto(null);setStudioData(null);setScreen('home')}} onRetry={()=>{const retry=downloadNotice?.onRetry;if(retry){void retry();return}const entry=receivePhotoRef.current;if(entry){const next={...entry,archiving:true,error:''};receivePhotoRef.current=next;setReceivePhoto(next);void archiveReceivedPhoto(next)}}} onHistory={()=>{closeReceivePhoto();openPurchasedPhotos()}}/>}{purchasedPhotosOpen&&<PurchasedPhotos key={walletScope(authToken(),currentWalletId())} request={portraitFetch} headers={walletHeaders} onClose={()=>setPurchasedPhotosOpen(false)} onSignIn={()=>{setPurchasedPhotosOpen(false);openDownloadSignIn('purchased-photos')}} onPreload={preloadPurchasedHistory} onPreloadItem={item=>{void startPurchasedEditorPrefetch(item).catch(()=>{})}} onEdit={(item,previewBlob)=>{
    const photoJobs=Array.isArray(item.jobIds)?item.jobIds:[];
    // Navigate on the same click. The underlying editor loads asynchronously
    // while the purchased thumbnail is already visible in the Studio shell.
    const ticket=++purchasedOpeningRequestRef.current,scope=walletScope(authToken(),currentWalletId()),previousScreen=screen;
    freePurchasedOpeningPreview();
    let preview=null;
    if(previewBlob instanceof Blob){preview=URL.createObjectURL(previewBlob);purchasedOpeningPreviewRef.current=preview}
    setPurchasedOpening({ticket,scope,id:item.id,previousScreen,preview,item,phase:'loading',error:''});
    setPurchasedPhotosOpen(false);
    setStudioBusy(false);
    if(!preview){
     void portraitFetch(item.previewUrl,{headers:walletHeaders(),cache:'no-store'},10000)
      .then(response=>response.ok?response.blob():null)
      .then(blob=>{
       if(!blob||ticket!==purchasedOpeningRequestRef.current||scope!==walletScope(authToken(),currentWalletId()))return;
       const url=URL.createObjectURL(blob);freePurchasedOpeningPreview();purchasedOpeningPreviewRef.current=url;
       setPurchasedOpening(current=>current?.ticket===ticket?{...current,preview:url}:current);
      }).catch(()=>{});
    }
    const run=async()=>{

    if(!photoJobs.length)throw Error('ไม่พบรหัสงานของรูปที่ซื้อ');
    const ownerScope=scope,openingPurchase={ticket,id:item.id,scope,expiresAt:item.expiresAt};
    const ensureSame=()=>{if(ticket!==purchasedOpeningRequestRef.current)throw Error('ยกเลิกการเปิดรูปแล้ว');if(ownerScope!==walletScope(authToken(),currentWalletId()))throw Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดรูปอีกครั้ง')};
    const headers=walletHeaders();
    const options={accountScope:JSON.stringify([headers.Authorization||'',headers['X-Wallet-Id']||'']),purchasedPhoto:true,openingPurchase};
    if(item.id&&item.updatedAt){
     try{
      const prepared=await startPurchasedEditorPrefetch(item);
      ensureSame();
      if(prepared?.restored){
       await openAccountWork(prepared.work,{...options,preparedWork:prepared.restored});
       return;
      }
     }catch(error){
      ensureSame();
      console.warn('Purchased editor preload unavailable; opening from server',error?.message);
     }
    }
    // Purchased history is the single editable source: never detour through
    // a separate saved-project screen.
    const path='/api/purchased-photos/'+encodeURIComponent(item.id)+'/editor';
    // The server-verified purchased-photo list includes the revision and expiry.
    // Reopen its matching local editable snapshot instead of downloading large
    // full-resolution layer images for every return visit.
    const cached=await readPurchasedEditorCache({walletId:currentWalletId(),photoId:item.id,updatedAt:item.updatedAt,expiresAt:item.expiresAt});
    ensureSame();
    if(cached){
     try{
      await openAccountWork({project:cached,unlocked:true},options);
      return;
     }catch(error){
      void deletePurchasedEditorCache(currentWalletId(),item.id);
      ensureSame();
      console.warn('Purchased editor cache invalid; reading server copy',error?.message);
     }
    }
    const r=await portraitFetch(path,{headers:{...walletHeaders(),'X-IDPROM-Project-Transfer':'images-v1','X-IDPROM-Native-Recovery':'1'},cache:'no-store'},90000);
    let work=await r.json();ensureSame();
    if(!r.ok)throw Error(work.message||'เปิดรูปเพื่อแก้ไขไม่ได้ ไม่ต้องชำระซ้ำ');
    if(work?.project?.format==='idprom-project-transfer')work.project=unpackSavedProjectTransfer(work.project);
    work=await restoreNativePurchasedEditor(work,item);ensureSame();
    // Populate the cache asynchronously; the first online open proceeds as
    // soon as its project is available, without waiting for IndexedDB writes.
    void writePurchasedEditorCache({walletId:currentWalletId(),photoId:item.id,project:work.project,updatedAt:work.updatedAt||item.updatedAt,expiresAt:item.expiresAt});
    await openAccountWork(work,options);
   
    };
    void run().catch(error=>{
     if(ticket!==purchasedOpeningRequestRef.current||scope!==walletScope(authToken(),currentWalletId()))return;
     setPurchasedOpening(current=>current?.ticket===ticket?{...current,phase:'error',error:error?.message||'เปิดรูปเพื่อแก้ไขไม่ได้ กรุณาลองใหม่ ไม่ต้องชำระซ้ำ'}:current);
    });
   }} onOpen={(blob,item)=>{setPurchasedPhotosOpen(false);return receivePurchasedImage(blob,{...(item.serverResult?{serverResult:true}:{archive:item}),jobIds:item.jobIds,name:'IDPROM-'+(item.serverResult?'result':item.id)+(blob.type==='image/jpeg'?'.jpg':blob.type==='image/webp'?'.webp':'.png')})}}/>}</>;
 const downloadPurchasedOpening=async()=>{
  const opening=purchasedOpening;if(!opening?.item||opening.downloading)return;
  const current=()=>opening.ticket===purchasedOpeningRequestRef.current&&opening.scope===walletScope(authToken(),currentWalletId());
  setPurchasedOpening(value=>value?.ticket===opening.ticket?{...value,downloading:true}:value);
  try{
   const response=await portraitFetch('/api/purchased-photos/'+encodeURIComponent(opening.item.id)+'/image',{headers:walletHeaders(),cache:'no-store'},45000);
   if(!current())return;
   if(!response.ok)throw Error('ยังรับรูปที่ซื้อไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
   const blob=await response.blob();if(!current())return;
   await receivePurchasedImage(blob,{archive:opening.item,jobIds:opening.item.jobIds,name:'IDPROM-'+opening.item.id+'.png'});
   if(!current())return;
   freePurchasedOpeningPreview();setPurchasedOpening(null);setScreen(opening.previousScreen||'home');
  }catch(error){if(current())setPurchasedOpening(value=>({...value,downloading:false,error:error.message}))}
 };
 const SavedWorkUI=()=> <>{PurchaseDeliveryUI()}{PackageCodeUI()}<TrialChoiceUI/>{DownloadNoticeUI()}{currentCreditTopUpNotice&&<aside className="idprom-credit-success"><span className="idprom-credit-success-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4 10-9"/></svg></span><div role="status"><strong>เติมเครดิตสำเร็จ</strong><p>คงเหลือ {currentCreditTopUpNotice.remaining} ครั้ง</p>{currentCreditTopUpNotice.savedPhoto&&<p>เปิดรูปล่าสุดได้ในเมนูรูปที่ซื้อแล้ว</p>}</div><button type="button" onClick={()=>setCreditTopUpNotice(null)} aria-label="ปิดแจ้งเตือนเติมเครดิต">×</button></aside>}{!studioData&&accountSaveNotice?.state==='error'&&<div className="studio-processing-overlay" style={{zIndex:31000}}><section className="studio-processing-card" role="alertdialog" aria-modal="true" aria-labelledby="account-save-recovery-title"><h2 id="account-save-recovery-title">{accountSaveNotice.title||'ยังบันทึกงานไม่สำเร็จ'}</h2><p>{accountSaveNotice.message}</p><button autoFocus style={{marginTop:20}} onClick={()=>setAccountSaveNotice(null)}>ตกลง</button></section></div>}{rightsOpen&&<StudioRightsDialog key={walletScope(authToken(),currentWalletId())} request={portraitFetch} headers={walletHeaders} initialData={knownWalletData} accountScope={walletScope(authToken(),currentWalletId())} unlimited={privateTrialActive} onRights={data=>acceptWalletRights(data)} onClose={()=>setRightsOpen(false)} onPackages={()=>{setRightsOpen(false);requestDownloadUnlock()}} onCode={openPackageCode}/>}</>;
 const isSinglePhotoOffer=id=>id==='99'||id==='89'||id==='119'||id==='usd_single_690_v2';
 const pinSinglePhotoCheckout=packageId=>{
  if(!isSinglePhotoOffer(packageId))return;
  const jobId=currentOutputJobRef.current;
  if(jobId&&jobId===outputJobId)singlePhotoCheckoutScopeRef.current={jobId,account:walletScope(authToken(),currentWalletId())};
 };
 // Returning before payment only closes checkout. It never switches the current photo,
 // creates a job, reuses another photo's rights, or changes a pending payment.
 const returnToSinglePhoto=packageId=>{
  if(!isSinglePhotoOffer(packageId)||payBusy||authBusy||checkoutBusyRef.current||checkoutReturnRef.current||outputChangePending())return;
  const jobId=currentOutputJobRef.current,scope=singlePhotoCheckoutScopeRef.current;
  if(!jobId||jobId!==outputJobId||rights.unlockedJobIds?.includes(jobId))return;
  if(scope&&(scope.jobId!==jobId||scope.account!==walletScope(authToken(),currentWalletId())))return;
  setBuyOpen(false);setAuthOpen(false);setPendingPackage(null);setAuthMsg('');setPayMsg('');singlePhotoCheckoutScopeRef.current=null;
 };
 const rememberDirectCheckout=payment=>{
  const receipt={walletId:payment.walletId,jobId:payment.jobId,packageKey:payment.packageKey,packageId:payment.packageId,
   amount:payment.amount,directCheckout:true,sessionId:payment.sessionId,paymentIntentId:payment.sessionId,status:'requires_action',qrImage:null};
  try{appStorage.setItem('idprom_pending_qr_v1',JSON.stringify(receipt))}catch{}
  setCheckoutRecovery(receipt);
  setQrPayment(payment);
 };
 const startCheckout=async(packageId,authenticated=false,paymentMethod)=>{
  if(playAlpha)return;
  const checkoutMethod='direct';
  if(outputChangePending()){setPayMsg(englishPreviewEnabled()?'Finish processing your photo before checkout.':'กรุณารอให้รูปและทรงผมใหม่พร้อมก่อนปลดล็อก');return}
  if(packageId==='usd_single_690_v2'||packageId==='usd_premium_1490_v2'){setPayMsg('ขณะนี้ให้บริการเฉพาะเว็บภาษาไทย');return}

  // New basic purchases use the current price; frozen QR/Checkout receipts
  // retain their original amount when resumed below.
  if(['89','119'].includes(packageId))packageId='99';
  const topUp=packageId===THAI_ACCOUNT_AUTO5_PACKAGE;
  const checkoutPhoto=thaiCheckoutPhoto();
  if(!topUp&&!checkoutPhoto&&['99','159'].includes(packageId)){setPayMsg('กรุณาเปิดหน้าดาวน์โหลดของรูปที่สร้างสำเร็จก่อน');return}
  if(packageId==='99'&&checkoutPhoto?.kind!=='photo-download'){setPayMsg('กรุณากดดาวน์โหลดรูปที่ต้องการรับก่อน');return}
  if(packageId==='159'&&checkoutPhoto?.latestPhoto){
   if(authBusy||checkoutBusyRef.current||checkoutReturnRef.current||qrPaymentRef.current)return;
   const latest=checkoutPhoto.latestPhoto;
   if(!latest.open()||currentOutputJobRef.current!==latest.jobId){
    setPayMsg('ยังเปิดรูปล่าสุดไม่ได้ กรุณาปิดหน้าชำระเงินแล้วเปิดดาวน์โหลดอีกครั้ง');
    return;
   }
   setCheckoutPreview({kind:'premium-checkout',jobId:latest.jobId,preview:latest.preview});
  }

  pinSinglePhotoCheckout(packageId);
  analyticsEvent('idprom_checkout_click',{package_id:packageId});
  if(!authenticated&&!authToken()){setPendingPackage(packageId);setAuthMode('login');setAuthMsg('');setBuyOpen(true);setAuthOpen(true);return}
  if(checkoutReturnRef.current){setPayMsg('กำลังตรวจสอบรายการที่ชำระแล้ว ไม่ต้องชำระเงินซ้ำ');return}
  if(checkoutBusyRef.current)return;checkoutBusyRef.current=true;
  setPayBusy(true);setPayMsg('กำลังเตรียมรายการชำระเงิน…');let stage='refresh_wallet',httpStatus=0;
  let attemptId=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const accountScope=walletScope(authToken(),currentWalletId()),checkoutWallet=currentWalletId(),checkoutJobId=topUp?'':currentOutputJobRef.current,checkoutTrial=currentOutputTrialRef.current,checkoutScope=savedWorkOpenRequestRef.current;
  const ensureCurrent=()=>{if(accountScope!==walletScope(authToken(),currentWalletId())||checkoutScope!==savedWorkOpenRequestRef.current||!topUp&&checkoutJobId!==currentOutputJobRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมแล้วลองอีกครั้ง')};
  const attemptScope=JSON.stringify([checkoutWallet,packageId,checkoutJobId]);
  const exactPhoto=Boolean(checkoutJobId);
  const completeAlreadyPaid=async()=>{
   const unlocked=await savePaidCheckout('existing:'+checkoutJobId,{jobId:checkoutJobId,premiumHair:packageId==='159'});ensureCurrent();
   if(!unlocked)return;
   if(qrPaymentRef.current?.walletId===checkoutWallet&&qrPaymentRef.current.jobId===checkoutJobId)setQrPayment(null);
   try{
    const attempt=JSON.parse(appStorage.getItem('idprom_qr_attempt_v1')||'null');if(attempt?.scope===attemptScope)appStorage.removeItem('idprom_qr_attempt_v1');
   }catch{}
   setPurchaseEditing(true);setBuyOpen(false);setPayMsg('ปลดล็อกดาวน์โหลดงานที่ชำระแล้ว');
  };
  try{
   await claimAccountOutput();ensureCurrent();const latestWallet=await refreshWallet();ensureCurrent();
   if(!authToken()){setPendingPackage(packageId);setAuthMode('login');setAuthMsg('กรุณาเข้าสู่ระบบใหม่เพื่อชำระเงิน');setAuthOpen(true);return}
   if(latestWallet?.walletId===checkoutWallet&&latestWallet.ownerAccess===true&&latestWallet.unlimitedDownloads===true){
    setQrPayment(null);setBuyOpen(false);
    if(!checkoutJobId)setPayMsg('บัญชีนี้ดาวน์โหลดได้ไม่จำกัด กรุณาสร้างรูปก่อนดาวน์โหลด');
    else if(!await savePaidCheckout('owner:'+checkoutJobId,{jobId:checkoutJobId}))setAccountSaveNotice({state:'error',title:'ยังยืนยันสิทธิ์รูปนี้ไม่ได้',message:'กรุณาเปิดงานของบัญชีนี้แล้วตรวจสอบสิทธิ์อีกครั้ง ไม่ต้องชำระเงิน'});
    ensureCurrent();return;
   }
   if(!topUp&&!checkoutJobId)throw Error('กรุณาสร้างรูปให้สำเร็จก่อนปลดล็อกดาวน์โหลด');
   // New purchases are always reserved by the server in the direct channel.
   // The separate recovery action handles already-paid or unverified receipts.
   let serverPhotoReady=false;
   if(!topUp){
    const existingRight=await verifyOutputRights(checkoutJobId,{prepareCheckout:true});ensureCurrent();
    if(existingRight.checked===false)throw Error(existingRight.message||'ยังตรวจสอบสิทธิ์ไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
    if(packageId!=='159'&&existingRight.unlocked===true){await completeAlreadyPaid();return}
    if(existingRight.photoAvailable===false)throw Object.assign(Error('รูปที่เลือกไม่พร้อมส่ง กรุณาปิดหน้านี้แล้วกดดาวน์โหลดอีกครั้ง หากรูป AI หมดอายุให้สร้างรูปใหม่'),{code:'photo_expired'});
    serverPhotoReady=existingRight.photoAvailable===true;
   }
   stage='save_draft';
   try{const pending=JSON.parse(appStorage.getItem('idprom_direct_attempt_v2')||'null');if((pending?.scope===attemptScope||(packageId==='99'&&['89','119'].some(id=>pending?.scope===JSON.stringify([checkoutWallet,id,checkoutJobId]))))&&typeof pending.id==='string'&&pending.id&&Date.now()-pending.at<3600000)attemptId=pending.id;else appStorage.setItem('idprom_direct_attempt_v2',JSON.stringify({scope:attemptScope,id:attemptId,at:Date.now()}))}catch{appStorage.setItem('idprom_direct_attempt_v2',JSON.stringify({scope:attemptScope,id:attemptId,at:Date.now()}))}
   let checkoutSnapshot,sessionOnlyDraft=false;
   if(!topUp)try{checkoutSnapshot=paymentStudioRef.current?.()||null;
    if(studioData&&exactPhoto&&(!checkoutSnapshot?.layers?.some(l=>l.jobId===checkoutJobId)||checkoutSnapshot.layers.some(l=>l.jobId&&l.jobId!==checkoutJobId)))throw Object.assign(Error('กรุณาปิดหน้าชำระเงินแล้วเลือกรูปที่ต้องการอีกครั้ง'),{code:'checkout_photo_changed'});
    const classicMaster=checkoutSnapshot?null:editCache.current?.master;
    const backup=await savePurchaseDraft({walletId:checkoutWallet,jobId:checkoutJobId,isTrial:checkoutTrial,workId:savedWorkIdRef.current,studio:checkoutSnapshot,originalFile:firstUploadedPhotoRef.current,canonicalInput:firstUploadedPhotoRef.current?.idpromCanonicalInput||null,downloadWorkId:firstUploadedPhotoRef.current?.idpromDownloadWorkId||null,template:activeUniformTemplate,hairId,...(classicMaster?{classicMaster,classicProtectedOutput:protectedPreviewMetadata(classicMaster),classicLock:editCache.current.lock,classicFemaleFinish:femaleFinishMetadata(classicMaster)}:{})},{allowMemoryFallback:serverPhotoReady});
    sessionOnlyDraft=backup?.storage==='memory';
    if(sessionOnlyDraft)void fetch('/api/payments/checkout-diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId,stage,code:'memory_backup',packageId,primaryCode:backup.primaryCode,backupCode:backup.backupCode}),keepalive:true}).catch(()=>{});
   }
   catch(error){if(error?.code==='checkout_photo_changed')throw error;throw Object.assign(Error('ยังเปิดหน้าชำระเงินไม่ได้ เพราะสำรองงานไม่สำเร็จ กรุณาเก็บหน้านี้ไว้ เพิ่มพื้นที่ว่างหรือใช้ Safari / Chrome แบบปกติ แล้วลองอีกครั้ง'),{code:error?.name||'draft_save_failed',primaryCode:error?.primaryCode,backupCode:error?.backupCode})}
   ensureCurrent();
   if(!topUp)restoredCheckoutRef.current=checkoutSnapshot;
   stage='create_session';
   let sourceWalletId;
   if(topUp){
    try{const trial=JSON.parse(appStorage.getItem(TOP_UP_TRIAL_WALLET_KEY)||'null');if(trial?.walletId===checkoutWallet)sourceWalletId=trial.sourceWalletId}catch{}
   }
   const openPayment=(extra={})=>requestPromptpay('/api/payments/checkout',{method:'POST',headers:{...walletHeaders(),...authHeaders(),'Content-Type':'application/json','X-Checkout-Attempt':attemptId},body:JSON.stringify({packageId,jobId:checkoutJobId,exactPhoto,paymentMethod:checkoutMethod,sourceWalletId,...extra})});
   let {response:r,data}=await openPayment();
   ensureCurrent();
   if((r.status===409&&data?.error==='payment_expired')||(topUp&&r.ok&&data?.ok===true&&data.status==='succeeded'&&data.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE&&data.thaiAutoRemaining===0)){
    // A stale legacy attempt must not be replayed; retry once with a fresh ID.
    attemptId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
    try{appStorage.setItem('idprom_direct_attempt_v2',JSON.stringify({scope:attemptScope,id:attemptId,at:Date.now()}))}catch{}
    ({response:r,data}=await openPayment());
    ensureCurrent();
   }
   if(r.status===409&&['direct_package_switch_required','direct_qr_renewal_required'].includes(data?.error)){
    const old=data.previousOrder,renewal=data.error==='direct_qr_renewal_required';
    if(!old?.directCheckout||!/^es_[a-f0-9]{36}$/.test(old.sessionId||'')||old.jobId!==checkoutJobId)throw Error('ยังตรวจสอบรายการเดิมไม่ได้ กรุณาติดต่อทีมงาน');
    const change=renewal?'เปิด QR ใหม่':'เปลี่ยนเป็น '+(topUp?'159':packageId)+' บาท';
    if(!window.confirm('มีรายการพร้อมเพย์ '+old.amount+' บาทเดิม\n\nกด ตกลง หากยังไม่ได้โอน เพื่อ'+change+'\nกด ยกเลิก หากโอนแล้ว เพื่อแนบสลิปของรายการเดิม')){
     rememberDirectCheckout({...old,walletId:checkoutWallet,accountScope,sessionOnlyDraft});setPayMsg('');setBuyOpen(true);return;
    }
    ensureCurrent();
    attemptId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
    try{appStorage.setItem('idprom_direct_attempt_v2',JSON.stringify({scope:attemptScope,id:attemptId,at:Date.now()}))}catch{}
    ({response:r,data}=await openPayment({switchDirectId:old.sessionId,confirmUnpaid:true}));
    ensureCurrent();
   }
   httpStatus=r.status;stage='read_response';
   if(r.status===409&&data?.error==='already_unlocked'){stage='verify_paid_output';await completeAlreadyPaid();return}
   if(r.status===409&&data?.error==='payment_expired')try{appStorage.removeItem('idprom_direct_attempt_v2')}catch{}
   if(r.status===401){appStorage.removeItem(AUTH_TOKEN_KEY);try{refreshDownloadAuditSession()}catch{}setPendingPackage(packageId);setAuthMode('login');setAuthMsg(data?.message||'กรุณาเข้าสู่ระบบใหม่');setAuthOpen(true)}
   if(!r.ok){stage='create_session';const failure=Error(data?.message||data?.error||'สร้างรายการชำระเงินไม่สำเร็จ');failure.code=data?.error;throw failure}
   if(topUp&&data?.packageKey!==THAI_ACCOUNT_AUTO5_PACKAGE)throw Error('รายการเติมเครดิตไม่ตรง กรุณาตรวจสอบรายการเดิม');
   if(exactPhoto&&data?.jobId!==checkoutJobId)throw Object.assign(Error('รายการชำระเงินเป็นของรูปอื่น กรุณากลับไปตรวจสอบรายการเดิม'),{code:'checkout_photo_mismatch'});
   if(data?.ok===true&&data.status==='succeeded'&&/^es_[a-f0-9]{36}$/.test(data.sessionId||'')){await recoverCheckoutReturn(data.sessionId,{confirmed:data,walletId:checkoutWallet});return}
   stage='redirect';
   if(data?.directCheckout===true){
    if(!/^es_[a-f0-9]{36}$/.test(data.sessionId||'')||data.amount!==Number(topUp?'159':packageId)||(!data.expired&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data.qrImage||'')))throw Error('ยังเปิด QR พร้อมเพย์ไม่ได้ กรุณาลองรายการเดิมอีกครั้ง');
    analyticsCheckout(packageId,data.sessionId);
    rememberDirectCheckout({...data,directCheckout:true,walletId:checkoutWallet,accountScope,jobId:checkoutJobId,packageId:data.packageId||packageId,sessionOnlyDraft});
    setPayMsg('');setBuyOpen(true);return;
   }
   throw Error('ยังเปิดพร้อมเพย์ไม่ได้ กรุณาลองอีกครั้ง หากโอนแล้วไม่ต้องโอนซ้ำ');
  }catch(e){
   const code=String(e.code||e.name||'checkout_failed').slice(0,80);
   analyticsEvent('idprom_checkout_error',{error_stage:stage,error_code:code,http_status:httpStatus,package_id:packageId,attempt_id:attemptId});
   void fetch('/api/payments/checkout-diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId,stage,code,httpStatus,packageId,primaryCode:e.primaryCode,backupCode:e.backupCode}),keepalive:true}).catch(()=>{});
   if(accountScope===walletScope(authToken(),currentWalletId()))setPayMsg(e.message||'เปิดหน้าชำระเงินไม่สำเร็จ กรุณาลองอีกครั้ง');
  }finally{checkoutBusyRef.current=false;setPayBusy(false)}
 };
 const receivePaidServerResult=async(jobId,{paymentId,workEditCount=0,showWorkAi10Notice=false,ensureCurrent}={})=>{
  const response=await portraitFetch('/api/purchased-photos/result/'+encodeURIComponent(jobId),{headers:walletHeaders(),cache:'no-store'},45000);ensureCurrent?.();
  if(!response.ok)return false;
  const blob=await response.blob();ensureCurrent?.();
  if(!blob.size||!/^image\/(png|jpeg|webp)$/.test(blob.type))return false;
  await receivePurchasedImage(blob,{jobIds:[jobId],serverResult:true,name:'IDPROM-result.'+(blob.type==='image/jpeg'?'jpg':blob.type==='image/webp'?'webp':'png'),automatic:Boolean(paymentId),paymentId,workEditCount,showWorkAi10Notice});
  return true;
 };
 const recoverDirectDownload=async signal=>{
  if(!isDirectPhotoPaymentId(signal?.id)||signal.jobId!==currentOutputJobRef.current||!authToken())return false;
  const scope=walletScope(authToken(),currentWalletId()),work=savedWorkOpenRequestRef.current;
  const ensureCurrent=()=>{if(scope!==walletScope(authToken(),currentWalletId())||work!==savedWorkOpenRequestRef.current||signal.jobId!==currentOutputJobRef.current)throw Error('งานหรือบัญชีเปลี่ยนแล้ว')};
  try{
   const received=await receivePaidServerResult(signal.jobId,{paymentId:signal.id,workEditCount:signal.workEditCount,ensureCurrent});
   if(received)setDownloadNotice(null);
   return received;
  }catch{return false}
 };
 // Prefer the exact local edits. If the draft is missing or cannot fit in
 // mobile memory, reopen the paid server result without generating or paying.
 const restorePaidCheckoutWork=async(jobId,{showWorkAi10Notice=false,workEditCount=0,paymentId}={})=>{
  const scope=walletScope(authToken(),currentWalletId()),jobBefore=currentOutputJobRef.current,workBefore=savedWorkOpenRequestRef.current;
  const ensureSame=()=>{if(scope!==walletScope(authToken(),currentWalletId())||jobBefore!==currentOutputJobRef.current||workBefore!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดรูปเดิมอีกครั้ง ไม่ต้องชำระซ้ำ')};
  try{const restored=await restorePurchaseDraft({jobId});if(restored?.jobId===jobId)return restored}catch(error){ensureSame();if(error?.name==='AbortError')throw error}
  ensureSame();
  // If a finished delivery exists, keep the exact purchased composition and
  // offer it immediately; opening editable layers is an independent action.
  const listed=await portraitFetch('/api/purchased-photos',{headers:walletHeaders(),cache:'no-store'},20000).catch(()=>null);ensureSame();
  if(listed?.ok){
   const data=await listed.json().catch(()=>null);ensureSame();
   const matching=data?.items?.filter(item=>item.jobIds?.includes(jobId))||[];
   const item=matching.find(item=>!item.serverResult)||matching[0];
   if(item){
    const response=await portraitFetch(item.imageUrl,{headers:walletHeaders(),cache:'no-store'},45000).catch(()=>null);ensureSame();
    const blob=response?.ok?await response.blob().catch(()=>null):null;ensureSame();
    if(blob?.size&&/^image\/(png|jpeg|webp)$/.test(blob.type)){
     const type=blob.type==='image/jpeg'?'jpg':blob.type==='image/webp'?'webp':'png';
     await receivePurchasedImage(blob,{...(item.serverResult?{serverResult:true}:{archive:item}),jobIds:item.jobIds,name:'IDPROM-'+(item.serverResult?'result':item.id)+'.'+type,showWorkAi10Notice,workEditCount,automatic:Boolean(paymentId),paymentId});
     return {jobId,delivered:true};
    }
   }
  }
  if(paymentId&&await receivePaidServerResult(jobId,{paymentId,workEditCount,showWorkAi10Notice,ensureCurrent:ensureSame}))return {jobId,delivered:true};
  const response=await portraitFetch('/api/purchased-photos/recover-work/'+encodeURIComponent(jobId),{headers:walletHeaders(),cache:'no-store'},45000);
  const data=await response.json();ensureSame();
  if(!response.ok)throw Error(data.message||'ยังเรียกรูปที่ชำระแล้วไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
  let work;
  try{work=await restoreNativePurchasedEditor(data,{})}catch(error){
   ensureSame();
   if(error?.name==='AbortError')throw error;
   if(paymentId||!await receivePaidServerResult(jobId,{workEditCount,showWorkAi10Notice,ensureCurrent:ensureSame}))throw error;
   return {jobId,delivered:true};
  }
  ensureSame();await openAccountWork(work,{purchasedPhoto:true});
  return {jobId,recoveredFromServer:true};
 };
 const recoverCheckoutReturn=async(sessionId,options={})=>{
  if(!sessionId)throw Object.assign(Error('ไม่พบรหัสรายการชำระเงิน กรุณาเปิดรายการเดิมหรือติดต่อเจ้าหน้าที่ ไม่ต้องชำระซ้ำ'),{retryable:false});
  const scope=walletScope(authToken(),currentWalletId());
  const ensureCurrent=()=>{if((options.walletId&&options.walletId!==currentWalletId())||scope!==walletScope(authToken(),currentWalletId()))throw Object.assign(Error('กรุณาเข้าสู่ระบบด้วยบัญชีที่ชำระเงินไว้ ไม่ต้องชำระซ้ำ'),{retryable:false})};
  ensureCurrent();
  const confirmed=options.confirmed;
  const initial=confirmed?.ok===true&&confirmed.status==='succeeded'&&confirmed.directCheckout===true&&confirmed.sessionId===sessionId&&confirmed.paymentIntentId===sessionId;
  const {response:r,data}=initial?{response:{ok:true},data:confirmed}:await requestPromptpay('/api/payments/confirm',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({sessionId}),signal:options.signal});
  ensureCurrent();
  if(!r.ok||data?.ok!==true)throw Object.assign(Error(data?.message||'กำลังรอการยืนยันการชำระเงิน ไม่ต้องชำระซ้ำ'),{retryable:![400,401,403,404].includes(r.status)});
  acceptWalletRights(data);
  const accountTopUp=data.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE;
  if(accountTopUp)notifyCreditTopUp(data);
  const jobId=accountTopUp?'':typeof data.jobId==='string'?data.jobId:currentOutputJobRef.current;
  const workEditCount=data.paidElsewhere||data.overlap?0:thaiWorkEditQuantity(data.packageKey);
  if(jobId&&currentOutputJobRef.current&&currentOutputJobRef.current!==jobId)throw Object.assign(Error('รายการนี้ชำระสำหรับรูปอื่น ปิดงานที่เปิดอยู่ก่อน แล้วเปิดลิงก์รายการเดิมอีกครั้ง'),{retryable:false});
  let recovered=null;
  if(jobId&&!currentOutputJobRef.current){
   recovered=await restorePaidCheckoutWork(jobId,{workEditCount,...(data.directCheckout===true?{paymentId:sessionId}:{})});ensureCurrent();
   if(!recovered||recovered.jobId!==jobId)throw Error('ชำระเงินแล้ว แต่เปิดงานเดิมยังไม่สำเร็จ กรุณาตรวจสอบอีกครั้ง ไม่ต้องชำระซ้ำ');
  }
  if(jobId&&!recovered?.delivered&&!(await savePaidCheckout(sessionId,{jobId,workEditCount})))throw Error('ชำระเงินแล้ว กำลังตรวจสอบสิทธิ์ ไม่ต้องชำระซ้ำ');
  ensureCurrent();
  if(jobId&&jobId===currentOutputJobRef.current)setPurchaseEditing(data.packageKey!==THAI_PHOTO_ONLY_PACKAGE);
  analyticsPurchase(sessionId);
  try{appStorage.removeItem('idprom_usd_checkout_attempt_v1');appStorage.removeItem('idprom_card_attempt_v1');appStorage.removeItem('idprom_direct_attempt_v2')}catch{}
  try{
   const stored=JSON.parse(appStorage.getItem('idprom_pending_qr_v1')||'null');
   if(stored?.walletId===currentWalletId()&&stored.paymentIntentId===sessionId){appStorage.removeItem('idprom_pending_qr_v1');setCheckoutRecovery(previous=>previous?.paymentIntentId===sessionId?null:previous)}
  }catch{}
  setPayMsg(jobId?(englishPreviewEnabled()?'Your photo is unlocked and ready to download.':'ปลดล็อกดาวน์โหลดงานที่ชำระแล้ว'):'เพิ่มเครดิตในบัญชีแล้ว');setBuyOpen(false);
  history.replaceState({},'',location.pathname+(englishPreviewEnabled()?'?lang=en':''));return true;
 };
 useEffect(()=>{
  refreshWallet().then(activatePrivateTrial);const onRights=e=>acceptWalletRights(e.detail||{}),onBuy=()=>{if(!englishPreviewEnabled())setCheckoutPreview(null);setBuyOpen(true)};
  window.addEventListener('idprom-rights',onRights);window.addEventListener('idprom-buy',onBuy);
  const q=new URLSearchParams(playAlpha?'':location.search),controller=new AbortController();let stopped=false,active=false,timer,tries=0,context=null;
  const run=async()=>{
   if(stopped||active||!context)return;active=true;clearTimeout(timer);
   try{
    await refreshWallet();if(stopped)return;
    await recoverCheckoutReturn(context.sessionId,{signal:controller.signal});
    if(!stopped&&checkoutReturnRef.current===context){checkoutReturnRef.current=null;context=null}
   }catch(error){if(!stopped){setPayMsg(error.message||'กำลังรอการยืนยันการชำระเงิน ไม่ต้องชำระซ้ำ');if(!context?.sessionId){checkoutReturnRef.current=null;context=null}else if(error.retryable!==false&&++tries<12)timer=setTimeout(run,5000)}}
   finally{active=false}
  };
  const resume=()=>{if(document.visibilityState==='visible')void run()};
  if(q.get('payment')==='success'){
   context={sessionId:q.get('session_id')};checkoutReturnRef.current=context;
   checkoutReturnCheckRef.current=()=>{tries=0;void run()};
   setPayMsg('กำลังตรวจสอบรายการที่ชำระแล้ว ไม่ต้องชำระซ้ำ');setBuyOpen(true);void run();
   window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);
  }else if(q.get('payment')==='cancelled'){
   void restorePurchaseDraft().catch(error=>{if(!stopped)setPayMsg(error.message||'ยังเปิดงานเดิมไม่ได้ กรุณาลองอีกครั้ง')});analyticsEvent('idprom_checkout_cancel');
   try{appStorage.removeItem('idprom_usd_checkout_attempt_v1')}catch{}
   setPayMsg(englishPreviewEnabled()?'Payment cancelled. No charge was made.':'ยกเลิกการชำระเงินแล้ว');history.replaceState({},'',location.pathname+(englishPreviewEnabled()?'?lang=en':''));
  }
  return()=>{stopped=true;controller.abort();clearTimeout(timer);checkoutReturnCheckRef.current=null;if(checkoutReturnRef.current===context)checkoutReturnRef.current=null;window.removeEventListener('idprom-rights',onRights);window.removeEventListener('idprom-buy',onBuy);window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',resume)};
 },[walletScope(authToken(),currentWalletId())]);
 useEffect(()=>{if(outputJobId&&rights.unlockedJobIds.includes(outputJobId)){currentOutputTrialRef.current=false;studioTrialRef.current=false;setTrialPreview(false)}},[outputJobId,rights.unlockedJobIds]);

 const AuthUI=({embedded=false}={})=>{
  const checkoutAuth=buyOpen&&['99','89','119','159',THAI_ACCOUNT_AUTO5_PACKAGE,'usd_single_690_v2','usd_premium_1490_v2'].includes(pendingPackage);
  if(!authOpen||(checkoutAuth&&!embedded))return null;
  const content=<section className="idprom-auth-form" style={{width:embedded?'100%':'min(420px,calc(100vw - 28px))',background:'#fff',borderRadius:24,padding:embedded?0:26,boxShadow:embedded?'none':'0 24px 70px rgba(15,35,65,.24)',position:'relative'}}>{!embedded&&<button type="button" disabled={authBusy} className="credit-modal-close" aria-label="ปิดเข้าสู่ระบบหรือสมัครสมาชิก" onClick={()=>{setAuthOpen(false);setPendingPackage(null)}}>×</button>}<div style={{fontWeight:900,fontSize:20,color:'#1769c8',marginBottom:6}}>IDพร้อม</div><h2 style={{margin:'0 0 6px',fontSize:26,color:'#12233f'}}>{authMode==='register'?'สมัครสมาชิก':'เข้าสู่ระบบ'}</h2><label htmlFor="idprom-auth-email" style={{display:'block',fontWeight:700,fontSize:13,marginBottom:6}}>อีเมล</label><input id="idprom-auth-email" type="email" disabled={authBusy} autoCapitalize="none" autoCorrect="off" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} autoComplete="email" placeholder="example@email.com" style={{width:'100%',boxSizing:'border-box',padding:'12px 14px',border:'1px solid #d8e1ed',borderRadius:12,fontSize:16,marginBottom:14}}/><label htmlFor="idprom-auth-password" style={{display:'block',fontWeight:700,fontSize:13,marginBottom:6}}>รหัสผ่าน</label><div style={{position:'relative'}}><input id="idprom-auth-password" disabled={authBusy} type={showPassword?'text':'password'} value={authPassword} onChange={e=>setAuthPassword(e.target.value)} autoComplete={authMode==='register'?'new-password':'current-password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="อย่างน้อย 8 ตัวอักษร" onKeyDown={e=>{if(e.key==='Enter'&&!authBusy)submitAuth()}} style={{width:'100%',boxSizing:'border-box',padding:'12px 46px 12px 14px',border:'1px solid #d8e1ed',borderRadius:12,fontSize:16}}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน'} title={showPassword?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน'} style={{position:'absolute',right:8,top:'50%',transform:'translateY(-50%)',width:36,height:36,border:0,background:'transparent',padding:0,cursor:'pointer',display:'grid',placeItems:'center',color:'#53657d'}}>{showPassword?<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 4.2A10.5 10.5 0 0112 4c5.5 0 9.5 5.2 9.5 5.2a15.6 15.6 0 01-3.1 3.6"/><path d="M6.6 6.6C4 8.3 2.5 10.2 2.5 10.2S6.5 16 12 16c1 0 2-.2 2.9-.5"/></svg>:<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/></svg>}</button></div>{authMode==='login'&&<button type="button" disabled={authBusy} onClick={()=>window.dispatchEvent(new Event('idprom-forgot-password'))} style={{display:'block',margin:'10px 0 0 auto',border:0,background:'transparent',color:'#1769c8',fontSize:13,cursor:'pointer'}}>ลืมรหัสผ่าน?</button>}{authMsg&&<p style={{color:'#c62828',fontSize:13,margin:'10px 0 0'}}>{authMsg}</p>}{embedded&&checkoutAuth?<div className="idprom-auth-actions" style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:10,marginTop:18}}>{['login','register'].map(mode=><button key={mode} type="button" className={'idprom-auth-action idprom-auth-action-'+mode} disabled={authBusy} onClick={()=>submitAuth(mode)} style={{width:'100%',minHeight:48,border:'1px solid #7044ed',borderRadius:13,padding:'12px 8px',background:mode==='login'?'#7044ed':'#fff',color:mode==='login'?'#fff':'#7044ed',fontWeight:800,fontSize:15,cursor:authBusy?'default':'pointer',opacity:authBusy?.6:1}}>{authBusy&&authMode===mode?(englishPreviewEnabled()?'Please wait…':'กำลังดำเนินการ…'):mode==='login'?(englishPreviewEnabled()?'Sign in':'เข้าสู่ระบบ'):(englishPreviewEnabled()?'Sign up':'สมัครสมาชิก')}</button>)}</div>:<><button type="button" className="idprom-auth-submit" disabled={authBusy} onClick={()=>submitAuth()} style={{width:'100%',border:0,borderRadius:13,padding:'13px 16px',background:'#176fd2',color:'#fff',fontWeight:800,fontSize:15,marginTop:18,cursor:'pointer',opacity:authBusy?.6:1}}>{authBusy?'กำลังดำเนินการ…':pendingPackage?.startsWith('promo:')?(authMode==='register'?'สมัครสมาชิกและรับเครดิตฟรี':'เข้าสู่ระบบและรับเครดิตฟรี'):checkoutAuth?(authMode==='register'?'สมัครสมาชิกและชำระเงิน':'เข้าสู่ระบบและชำระเงิน'):authMode==='register'?'สมัครสมาชิก':'เข้าสู่ระบบ'}</button><button type="button" disabled={authBusy} onClick={()=>{setAuthMode(authMode==='register'?'login':'register');setAuthMsg('')}} style={{width:'100%',border:0,background:'transparent',padding:'13px 0 0',color:'#1769c8',fontWeight:700,cursor:'pointer'}}>{authMode==='register'?'มีบัญชีแล้ว? เข้าสู่ระบบ':'ยังไม่มีบัญชี? สมัครสมาชิก'}</button></>}</section>;
  return embedded?content:<AccountFlowDialog label={authMode==='register'?'สมัครสมาชิก IDพร้อม':'เข้าสู่ระบบ IDพร้อม'} busy={authBusy} initialFocus="#idprom-auth-email" onClose={()=>{if(authSubmitBusyRef.current)return;setAuthOpen(false);setPendingPackage(null)}}><div className="credit-modal-backdrop idprom-auth-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&!authSubmitBusyRef.current){setAuthOpen(false);setPendingPackage(null)}}}>{content}</div></AccountFlowDialog>;
 };
 const logout=()=>{clearPurchasedEditorPrefetch();cancelPurchasedOpening();activePurchasedPhotoRef.current=null;if(activeProcessOperation&&!activeProcessOperation.finished&&!activeProcessOperation.settled)cancelProgress();closeReceivePhoto();setPurchasedPhotosOpen(false);setCheckoutPreview(null);setPackageCodeRecovery(null);setPackageCodeRecoveryMessage('');setPackageCodeInput('');setPackageCodeResult(null);setPackageCodeMessage('');setPackageCodeOpen(false);appStorage.removeItem(PRIVATE_TRIAL_KEY);setPrivateTrialActive(false);activeSavedDownloadWork='';walletRefreshRef.current.invalidate();authClaimRef.current=null;setQrPayment(null);setCheckoutRecovery(null);setCheckoutRecoveryMessage('');setPurchaseEditing(false);setWalletBalance({scope:'',data:null,error:''});setFeatureSession(false);setFreeFeatureSession(false);appStorage.removeItem(AUTH_TOKEN_KEY);try{refreshDownloadAuditSession()}catch{}appStorage.removeItem('idprom_account_email');appStorage.removeItem(TOP_UP_TRIAL_WALLET_KEY);appStorage.removeItem(WALLET_KEY);setRights({generationRemaining:0,hairRemaining:0,unlockedJobIds:[],editableJobIds:[]});setAccountEmail('');setAccountMenuOpen(false);refreshWallet()};
 const logoutFromMemberMenu=()=>{
  // Signing out creates a fresh anonymous wallet. Never leave an old account's
  // processed output selectable for checkout in that new wallet.
  if(currentOutputJobRef.current||studioData||firstUploadedPhotoRef.current){
   if(!window.confirm('ออกจากระบบและกลับหน้าแรก? รูปที่ยังไม่ได้บันทึกในหน้านี้อาจหายไป'))return;
   logout();
   ++savedWorkOpenRequestRef.current;
   currentOutputJobRef.current='';currentOutputTrialRef.current=false;studioTrialRef.current=false;
   currentOutputOwnerRef.current={jobId:'',walletId:''};
   setOutputJobId('');setTrialPreview(false);setDownloadUnlockSignal(null);setDownloadNotice(null);
   setBuyOpen(false);setAuthOpen(false);setPendingPackage(null);
   setStudioData(null);setScreen('home');
   firstUploadedPhotoRef.current=null;editCache.current=null;setF(null);setA(undefined);setB(undefined);
   setCheckoutPreview(null);savedWorkIdRef.current='';restoredCheckoutRef.current=null;
   studioDraftRef.current=null;paymentStudioRef.current=null;
   return;
  }
  logout();
 };
 const AccountUI=()=>{
  const loggedIn=Boolean(authToken());
  const english=englishPreviewEnabled();
  let balance={label:'เครดิตคงเหลือ',value:walletBalanceLabel};
  if(!english){
   if(activeThaiWorkBalance)balance={label:'ตัดต่ออัตโนมัติสำหรับรูปนี้',amount:activeThaiWorkBalance.remaining,unit:'ครั้ง',value:walletBalanceLabel};
   else if(ownerAccess)balance={label:'สิทธิ์ดาวน์โหลด',value:'ไม่จำกัด'};
   else if(Number.isInteger(thaiAutoRemaining))balance={label:'เครดิตตัดต่ออัตโนมัติในบัญชี',amount:thaiAutoRemaining,unit:'ครั้ง'};
   else if(knownWalletData)balance={label:'สิทธิ์ดาวน์โหลดคงเหลือ',amount:rights.downloadRemaining||0,unit:'สิทธิ์'};
  }
  const openAuth=()=>{setAccountMenuOpen(false);setAuthMode('login');setAuthMsg('');setAuthOpen(true)};
  return <MemberMenu open={accountMenuOpen} onToggle={()=>{setAccountMenuOpen(!accountMenuOpen);if(!accountMenuOpen&&loggedIn)void refreshWallet()}}
   loggedIn={loggedIn} email={accountEmail} balance={playAlpha?null:balance} secondaryBalance={activeThaiWorkBalance&&thaiAutoLabel}
   onBalance={()=>{setAccountMenuOpen(false);requestDownloadUnlock()}}
   onLeavePrivateTrial={privateTrialActive&&!ownerAccess?leavePrivateTrial:null} onLogout={loggedIn?logoutFromMemberMenu:null}>
   {loggedIn?<MemberMenuAction kind="photos" onClick={()=>{setAccountMenuOpen(false);openPurchasedPhotos()}}>รูปที่ซื้อแล้ว</MemberMenuAction>:<MemberMenuAction kind="login" onClick={openAuth}>เข้าสู่ระบบ / สมัครสมาชิก</MemberMenuAction>}
   {loggedIn&&!english&&!playAlpha&&<MemberMenuAction kind="credits" onClick={()=>{setAccountMenuOpen(false);requestDownloadUnlock();setPayMsg('')}}>เติมเครดิตตัดต่ออัตโนมัติ</MemberMenuAction>}
   {loggedIn&&!playAlpha&&checkoutRecovery?.walletId===currentWalletId()&&<MemberMenuAction kind="receipt" onClick={()=>{setAccountMenuOpen(false);void resumeStoredCheckout()}}>ตรวจสอบรายการชำระเงินเดิม</MemberMenuAction>}
   {!playAlpha&&<MemberMenuAction kind="code" className="idprom-package-code-open" onClick={openPackageCode}>ใส่โค้ด</MemberMenuAction>}
   {playAlpha&&<MemberMenuAction kind="profile" onClick={()=>window.open('/privacy-policy.html#delete-account','_blank','noopener,noreferrer')}>ขอลบบัญชี</MemberMenuAction>}
  </MemberMenu>;
 };
 const finishArchivedCheckout=(jobIds,paymentId)=>{
  try{
   const stored=JSON.parse(appStorage.getItem('idprom_pending_qr_v1')||'null');
   if(!stored||stored.walletId!==currentWalletId()||!jobIds.includes(stored.jobId)||!['succeeded','work_unlocked'].includes(stored.status))return;
   if(stored.directCheckout&&stored.paymentIntentId!==paymentId)return;
   appStorage.removeItem('idprom_pending_qr_v1');
   setCheckoutRecovery(previous=>previous?.paymentIntentId===stored.paymentIntentId?null:previous);
  }catch{}
 };
 const clearQrPayment=paymentId=>{if(paymentId&&qrPaymentRef.current?.paymentIntentId!==paymentId)return;setQrPayment(null);setCheckoutRecovery(previous=>!paymentId||previous?.paymentIntentId===paymentId?null:previous);setCheckoutRecoveryMessage('');try{const stored=JSON.parse(appStorage.getItem('idprom_pending_qr_v1')||'null');if(!paymentId||stored?.paymentIntentId===paymentId){appStorage.removeItem('idprom_pending_qr_v1');appStorage.removeItem('idprom_qr_attempt_v1')}}catch{}};
 const expireQrPayment=async(expectedPayment=qrPaymentRef.current)=>{
  const payment=expectedPayment,scope=walletScope(authToken(),currentWalletId());
  const ensureCurrent=()=>{if(!payment||payment.walletId!==currentWalletId()||scope!==walletScope(authToken(),currentWalletId())||qrPaymentRef.current?.paymentIntentId!==payment.paymentIntentId)throw Error('บัญชีหรือรายการเปลี่ยนแล้ว กรุณาเปิดรายการด้วยบัญชีเดิม ไม่ต้องชำระซ้ำ')};
  ensureCurrent();const headers={...walletHeaders(),...authHeaders()},url='/api/payments/promptpay/'+encodeURIComponent(payment.paymentIntentId);
  const {response:statusResponse,data:status}=await requestPromptpay(url,{headers});
  ensureCurrent();
  if(!statusResponse.ok)throw Error(status?.message||'ยังตรวจสอบรายการเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
  if(status?.ok===true&&['succeeded','work_unlocked'].includes(status?.status)){await finishQrPayment(status,payment);return}
  if(statusResponse.ok&&['canceled','expired'].includes(status?.status)){clearQrPayment(payment.paymentIntentId);return}
  throw Error('รายการเดิมยังรอยืนยัน กรุณาตรวจสอบการชำระเงินอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
 };
 const paidWorkEditCount=data=>data.status==='succeeded'&&!data.paidElsewhere&&!data.overlap?thaiWorkEditQuantity(data.packageKey):0;
 const finishQrPayment=async(data,expectedPayment=qrPaymentRef.current)=>{
  const payment=expectedPayment&&{...expectedPayment,jobId:data?.jobId||expectedPayment.jobId},scope=walletScope(authToken(),currentWalletId());
  const ensureCurrent=()=>{if(!payment||payment.walletId!==currentWalletId()||scope!==walletScope(authToken(),currentWalletId())||qrPaymentRef.current?.paymentIntentId!==payment.paymentIntentId)throw Error('บัญชีหรือรายการเปลี่ยนแล้ว กรุณาเปิดรายการด้วยบัญชีเดิม ไม่ต้องชำระซ้ำ')};
  ensureCurrent();
  if(data?.ok!==true||!['succeeded','work_unlocked'].includes(data.status)||data.paymentIntentId!==payment.paymentIntentId)throw Error('ยังไม่พบการยืนยันการชำระเงิน กรุณาตรวจสอบอีกครั้ง ไม่ต้องชำระซ้ำ');
  const key=JSON.stringify([scope,payment.paymentIntentId]);
  if(qrSettlementRef.current.has(key))return qrSettlementRef.current.get(key);
  const pending=(async()=>{
   acceptWalletRights(data);
   const settledPayment={...payment,status:data.status,qrImage:null};
   if(payment.jobId){
    try{appStorage.setItem('idprom_pending_qr_v1',JSON.stringify(settledPayment))}catch{}
    setCheckoutRecovery(settledPayment);
   }
   ensureCurrent();let recoveredSnapshot=null;
   if(payment.jobId&&currentOutputJobRef.current&&payment.jobId!==currentOutputJobRef.current&&!payment.recoveryDelivered){
    setQrPayment(null);setBuyOpen(false);setCheckoutRecoveryMessage('ยืนยันยอดแล้ว เปิดรูปที่ชำระจากรายการเดิมในเมนูสมาชิกได้');return;
   }
   const workEditCount=paidWorkEditCount(data);
   if(payment.recovered&&!payment.recoveryDelivered&&payment.jobId&&!currentOutputJobRef.current){recoveredSnapshot=await restorePaidCheckoutWork(payment.jobId,{workEditCount,...(data.directCheckout===true?{paymentId:payment.paymentIntentId}:{})});ensureCurrent();if(!recoveredSnapshot)throw Error('ชำระเงินแล้ว แต่ยังเรียกรูปเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ')}
   // Historic credit-only payments have no output to unlock.
   const archiveDelivered=payment.recoveryDelivered||recoveredSnapshot?.delivered;
   const unlocked=!payment.jobId||archiveDelivered||await savePaidCheckout(data.paymentIntentId,{jobId:payment.jobId,workEditCount});
   ensureCurrent();
   if(!unlocked)throw Error('ชำระเงินแล้ว กำลังตรวจสอบสิทธิ์ กรุณากดตรวจสอบการชำระเงินอีกครั้ง ไม่ต้องชำระซ้ำ');
   if(payment.jobId&&payment.jobId===currentOutputJobRef.current)setPurchaseEditing(data.packageKey!==THAI_PHOTO_ONLY_PACKAGE);
   analyticsPurchase(data.paymentIntentId);
   if(payment.jobId){setQrPayment(null);if(archiveDelivered)finishArchivedCheckout([payment.jobId],payment.paymentIntentId)}
   else {clearQrPayment(payment.paymentIntentId);if(data.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE){notifyCreditTopUp(data);try{const attempt=JSON.parse(appStorage.getItem('idprom_card_attempt_v1')||'null');if(attempt?.scope===JSON.stringify([payment.walletId,THAI_ACCOUNT_AUTO5_PACKAGE,'']))appStorage.removeItem('idprom_card_attempt_v1');const directAttempt=JSON.parse(appStorage.getItem('idprom_direct_attempt_v2')||'null');if(directAttempt?.scope===JSON.stringify([payment.walletId,THAI_ACCOUNT_AUTO5_PACKAGE,'']))appStorage.removeItem('idprom_direct_attempt_v2')}catch{}}}
   setBuyOpen(false);setPayMsg(payment.jobId?'ปลดล็อกดาวน์โหลดงานที่ชำระแล้ว':'เพิ่มเครดิตในบัญชีแล้ว');
  })();
  qrSettlementRef.current.set(key,pending);
  try{return await pending}finally{if(qrSettlementRef.current.get(key)===pending)qrSettlementRef.current.delete(key)}
 };
 const resumeStoredCheckout=async()=>{
  if(checkoutRecoveryBusyRef.current||checkoutBusyRef.current)return;
  const candidate=checkoutRecovery,scope=walletScope(authToken(),currentWalletId()),workScope=savedWorkOpenRequestRef.current,currentJob=currentOutputJobRef.current;
  const ensureCurrent=()=>{if(!candidate||!authToken()||candidate.walletId!==currentWalletId()||scope!==walletScope(authToken(),currentWalletId())||workScope!==savedWorkOpenRequestRef.current||currentJob!==currentOutputJobRef.current)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานด้วยบัญชีที่ชำระเงินไว้ ไม่ต้องชำระซ้ำ')};
  try{ensureCurrent()}catch(error){setCheckoutRecoveryMessage(error.message);return}
  const currentLayers=studioData||studioDraftRef.current?.layers;
  const reuseCurrent=currentJob===candidate.jobId&&Array.isArray(currentLayers)&&currentLayers.some(layer=>(layer.kind==='head'||layer.name==='หัว · คอ · ผม'||layer.kind==='source-photo')&&layer.jobId===candidate.jobId);
  if(candidate.jobId&&!reuseCurrent&&(currentJob||firstUploadedPhotoRef.current||currentLayers?.length)&&!window.confirm('เปิดงานที่ชำระเงินไว้แทนงานปัจจุบัน? กรุณาดาวน์โหลดหรือบันทึกงานปัจจุบันก่อน หากยังต้องการเก็บงานนี้'))return;
  checkoutRecoveryBusyRef.current=true;checkoutBusyRef.current=true;setCheckoutRecoveryBusy(true);setCheckoutRecoveryMessage('');setPayBusy(true);setQrPayment(null);setBuyOpen(true);
  try{
   const stored=JSON.parse(appStorage.getItem('idprom_pending_qr_v1')||'null');
   if(!stored||stored.paymentIntentId!==candidate.paymentIntentId||stored.walletId!==candidate.walletId||stored.jobId!==candidate.jobId)throw Error('รายการเดิมเปลี่ยนแล้ว กรุณาโหลดหน้าใหม่เพื่อตรวจสอบ ไม่ต้องชำระซ้ำ');
   const {response,data}=await requestPromptpay('/api/payments/promptpay/'+encodeURIComponent(stored.paymentIntentId),{headers:{...walletHeaders(),...authHeaders()}});ensureCurrent();
   if(!response.ok)throw Error(data?.message||'ยังตรวจสอบรายการเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
   if(data?.paymentIntentId!==stored.paymentIntentId||(data.jobId&&data.jobId!==stored.jobId))throw Error('รายการชำระเงินไม่ตรงกับรูปที่เลือก กรุณาตรวจสอบรายการเดิม');
   const settled=data?.ok===true&&['succeeded','work_unlocked'].includes(data.status),expired=['canceled','expired'].includes(data?.status);
   if(!settled&&!expired&&!data.directCheckout)throw Error('รายการจากช่องทางเดิมอยู่ระหว่างตรวจสอบ หากชำระแล้วกรุณาติดต่อทีมงาน ไม่ต้องโอนซ้ำ');
   if(!settled&&!expired&&data.paymentProcessing!==true&&!['requires_action','processing'].includes(data?.status))throw Error('ยังตรวจสอบสถานะรายการเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
   if(!stored.jobId&&stored.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE){
    if(data.packageKey!==THAI_ACCOUNT_AUTO5_PACKAGE||data.jobId)throw Error('รายการเติมเครดิตไม่ตรง กรุณาตรวจสอบรายการเดิม');
    const payment={...stored,...data,walletId:stored.walletId,accountScope:scope,jobId:'',recovered:true};setQrPayment(payment);
    if(settled)await finishQrPayment(data,payment);
    else if(expired){clearQrPayment(payment.paymentIntentId);setPayMsg('รายการเติมเครดิตเดิมสิ้นสุดแล้ว กรุณาเลือกแพ็กเกจเมื่อต้องการชำระเงิน');setBuyOpen(true)}
    else{setPayMsg('');setBuyOpen(true)}
    return;
   }
   let recoveredDelivery=false,sessionOnlyDraft=false;
   const jobId=settled?(data.jobId||stored.jobId):stored.jobId;
   if(reuseCurrent&&jobId===currentJob){setStudioData(currentLayers);setScreen('studio')}
   else if(settled){const restored=await restorePaidCheckoutWork(jobId,{workEditCount:paidWorkEditCount(data),...(data.directCheckout===true?{paymentId:stored.paymentIntentId}:{})});if(restored?.jobId!==jobId)throw Error('เปิดรูปเดิมยังไม่สำเร็จ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');recoveredDelivery=restored.delivered===true}
   else{
    let restored=null;try{restored=await restorePurchaseDraft({jobId:stored.jobId,canCommit:()=>scope===walletScope(authToken(),currentWalletId())&&workScope===savedWorkOpenRequestRef.current&&currentJob===currentOutputJobRef.current})}catch{ensureCurrent()}
    if(restored?.jobId!==jobId){
     ensureCurrent();
     if(expired)throw Error('QR เดิมสิ้นสุดแล้ว ให้เปิดรูปที่ต้องการแล้วเลือกแพ็กเกจใหม่');
     sessionOnlyDraft=true;
    }
   }
   if(scope!==walletScope(authToken(),currentWalletId())||(!recoveredDelivery&&!sessionOnlyDraft&&currentOutputJobRef.current!==jobId))throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานด้วยบัญชีที่ชำระเงินไว้ ไม่ต้องชำระซ้ำ');
   const payment={...stored,...data,walletId:stored.walletId,accountScope:scope,jobId,recovered:true,recoveryDelivered:recoveredDelivery,sessionOnlyDraft};setQrPayment(payment);
   if(settled)await finishQrPayment(data,payment);
   else if(expired){clearQrPayment(payment.paymentIntentId);setPayMsg('QR รายการเดิมหมดอายุหรือยกเลิกแล้ว เปิดรูปเดิมให้แล้ว กรุณาเลือกแพ็กเกจเมื่อต้องการชำระเงิน');setBuyOpen(true)}
   else{setPayMsg('');setBuyOpen(true)}
  }catch(error){if(scope===walletScope(authToken(),currentWalletId())){const message=error.message||'ยังเปิดงานเดิมไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ';setCheckoutRecoveryMessage(message);setPayMsg(message);setBuyOpen(qrPaymentRef.current?.paymentIntentId===candidate.paymentIntentId)}}
  finally{checkoutRecoveryBusyRef.current=false;checkoutBusyRef.current=false;setCheckoutRecoveryBusy(false);setPayBusy(false)}
 };
 // Check stored PromptPay in the background only. Never open a dialog, change
 // the editor or cancel a payment as a side effect of entering the website.
 useEffect(()=>{
  if(playAlpha)return;
  let cancelled=false,checking=false,terminalRaw=null,nextDiscoveryAt=0;
  const controller=new AbortController(),storageKey='idprom_pending_qr_v1';
  const read=()=>appStorage.getItem(storageKey);
  setCheckoutRecovery(null);setCheckoutRecoveryMessage('');
  const check=async()=>{
   if(cancelled||checking||!authToken()||qrPaymentRef.current||checkoutBusyRef.current||authSubmitBusyRef.current||checkoutReturnRef.current||document.visibilityState==='hidden')return;
   checking=true;
   try{
    let raw=read();if(raw&&raw===terminalRaw)return;
    const scope=walletScope(authToken(),currentWalletId());
    const current=()=>!cancelled&&scope===walletScope(authToken(),currentWalletId())&&read()===raw&&!qrPaymentRef.current&&!checkoutBusyRef.current&&!authSubmitBusyRef.current&&!checkoutReturnRef.current;
    if(!raw){
     if(Date.now()<nextDiscoveryAt)return;nextDiscoveryAt=Date.now()+60000;
     const found=await requestPromptpay('/api/payments/promptpay/recovery',{headers:{...walletHeaders(),...authHeaders()},signal:controller.signal});
     const receipt=found.data?.payment;
     if(!current()||!found.response.ok||receipt?.walletId!==currentWalletId()||(!receipt?.jobId&&receipt?.packageKey!==THAI_ACCOUNT_AUTO5_PACKAGE)||!/^(?:pi_[A-Za-z0-9]+|es_[a-f0-9]{36})$/.test(receipt.paymentIntentId||''))return;
     raw=JSON.stringify(receipt);appStorage.setItem(storageKey,raw);
    }
    const stored=JSON.parse(raw);
    if(!stored?.walletId||!/^(?:pi_[A-Za-z0-9]+|es_[a-f0-9]{36})$/.test(stored.paymentIntentId||'')||stored.walletId!==currentWalletId())return;
    const {response,data:latest}=await requestPromptpay('/api/payments/promptpay/'+encodeURIComponent(stored.paymentIntentId)+'?observe=1',{headers:{...walletHeaders(),...authHeaders()},signal:controller.signal});
    if(!current()||!response.ok||latest?.paymentIntentId!==stored.paymentIntentId||(latest.jobId&&latest.jobId!==stored.jobId))return;
    const removeStored=()=>{if(!current())return;setCheckoutRecovery(null);try{appStorage.removeItem(storageKey);appStorage.removeItem('idprom_qr_attempt_v1')}catch{}};
    if(latest.ok===true&&['succeeded','work_unlocked'].includes(latest.status)){
     acceptWalletRights(latest);
     if(stored.jobId){const paid={...stored,...latest,walletId:stored.walletId,qrImage:null};setCheckoutRecovery(paid);try{appStorage.setItem(storageKey,JSON.stringify(paid));terminalRaw=read()}catch{terminalRaw=raw}}
     else {removeStored();if(latest.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE){setThaiEditBalance(null);try{const attempt=JSON.parse(appStorage.getItem('idprom_direct_attempt_v2')||'null');if(attempt?.scope===JSON.stringify([stored.walletId,THAI_ACCOUNT_AUTO5_PACKAGE,'']))appStorage.removeItem('idprom_direct_attempt_v2')}catch{}}}
     return;
    }
    if(['canceled','expired'].includes(latest.status)){
     let draft=null;if(stored.jobId)try{draft=await loadPurchaseDraft()}catch{}
     if(!current())return;
     const hasDraft=draft?.walletId===stored.walletId&&draft.jobId===stored.jobId&&Boolean(draft.studio?.layers?.length||(draft.classicMaster&&draft.classicLock));
     if(hasDraft){const closed={...stored,status:'canceled',qrImage:null};setCheckoutRecovery(closed);try{appStorage.setItem(storageKey,JSON.stringify(closed));terminalRaw=read()}catch{terminalRaw=raw}}
     else removeStored();
     return;
    }
    if(['requires_action','processing'].includes(latest.status)||latest.paymentProcessing===true){
     // Keep the receipt for a deliberate resume. Do not cache/display its QR
     // as part of the landing page, even for account-only credit purchases.
     setCheckoutRecovery({...stored,...latest,walletId:stored.walletId,qrImage:null});
    }
    // Unknown or failed provider reads retain the record for the next check.
   }catch{}finally{checking=false}
  };
  const resume=()=>{if(document.visibilityState==='visible')void check()};
  void check();const timer=setInterval(resume,30000);
  window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);
  return()=>{cancelled=true;controller.abort();clearInterval(timer);window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',resume)};
 },[walletScope(authToken(),currentWalletId())]);
 // Closing the modal dismisses the visible QR only. The stored receipt and
 // server-side payment remain intact and can be checked without reopening it.
 const closeCreditDialog=()=>{if(payBusy||authSubmitBusyRef.current)return;const pending=qrPaymentRef.current;if(pending?.directCheckout&&pending.walletId===currentWalletId())setCheckoutRecovery({...pending,qrImage:null,status:pending.status||'requires_action'});setBuyOpen(false);setQrPayment(null);if(authOpen){setAuthOpen(false);setPendingPackage(null)}};
 const CreditUI=({showBalance=true}={})=>{
  if(playAlpha)return buyOpen&&<AccountFlowDialog label="รุ่นทดสอบ IDพร้อม" onClose={closeCreditDialog}>
   <div className="credit-modal-backdrop"><section className="credit-modal package-pro-modal">
    <h2>รุ่นทดสอบสร้างรูป</h2>
    <p>ลองอัปโหลดรูป เปลี่ยนชุดและทรงผม แล้วดูผลลัพธ์ได้ การซื้อและดาวน์โหลดรูปพร้อมใช้งานจะเปิดในรุ่นถัดไป</p>
    <button type="button" autoFocus onClick={closeCreditDialog}>กลับไปแต่งรูป</button>
   </section></div>
  </AccountFlowDialog>;
  return <>{privateTrialActive&&!ownerAccess&&<button type="button" onClick={leavePrivateTrial} disabled={busy||hairBusy} title="กลับไปใช้เครดิตตามปกติ">ทดสอบส่วนตัว · ออกจากโหมด</button>}{showBalance&&<button type="button" className="credit-wallet-pill" onClick={()=>requestDownloadUnlock()} aria-label={walletBalanceLabel} style={{display:'inline-flex',alignItems:'center',gap:0,padding:'7px 12px',borderRadius:14,background:'#fff',border:'1px solid #e1e8f2',boxShadow:'0 2px 8px rgba(24,74,130,.06)',color:'#24364f',fontWeight:700}}><span style={{whiteSpace:'nowrap',fontSize:13}}>{englishPreviewEnabled()?walletBalanceLabel:knownWalletData?ownerAccess?'ดาวน์โหลดไม่จำกัด':<>ดาวน์โหลด <strong style={{color:'#1269c7',fontSize:15}}>{rights.downloadRemaining||0}</strong> สิทธิ์</>:walletBalanceLabel}</span></button>}{(buyOpen||qrPayment)&&<AccountFlowDialog open={buyOpen} label={qrPayment?.directCheckout&&!authOpen?'ชำระเงินผ่านพร้อมเพย์':'แพ็กเกจ IDพร้อม'} initialFocus={authOpen?'#idprom-auth-email':undefined} busy={payBusy||authBusy} onClose={closeCreditDialog}><div className="credit-modal-backdrop" style={buyOpen?undefined:{display:'none'}} onMouseDown={e=>{if(e.target===e.currentTarget)closeCreditDialog()}}><section className={"credit-modal package-pro-modal"+(qrPayment?" idprom-qr-modal":"")+(!authOpen&&!qrPayment&&!payBusy?" package-choice-modal":"")}><style>{`
.checkout-flow-steps{display:flex;justify-content:center;align-items:center;gap:9px;padding:4px 22px 22px;color:#8390a4;font-size:12px;flex-wrap:wrap}.checkout-flow-steps [data-active=true]{color:#1769c8;font-weight:750}.checkout-flow-auth{width:min(420px,100%);margin:auto}.checkout-flow-total{padding:12px 14px;background:#f0f6ff;border-radius:12px;color:#405674;margin:0 0 20px;display:flex;justify-content:space-between}.checkout-flow-total strong{color:#1769c8}.checkout-flow-back{display:block;margin:14px auto 0;background:transparent;border:0;color:#64748b;padding:8px;cursor:pointer}.checkout-flow-loading{text-align:center;padding:28px 12px 36px}.checkout-flow-loading h2{font-size:20px;color:#183759}.checkout-flow-loading p{font-size:13px;color:#64748b;line-height:1.6}.checkout-flow-spinner{display:inline-block;width:30px;height:30px;border:3px solid #e1ebfa;border-top-color:#1769c8;border-radius:50%;animation:checkout-flow-spin 1s linear infinite}@keyframes checkout-flow-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.checkout-flow-spinner{animation:none}}@media(max-width:640px){.checkout-flow-steps{font-size:11px;gap:6px;padding:8px 16px 20px}.checkout-flow-auth h2{font-size:24px!important}}
.package-pro-modal{width:min(760px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;padding:28px;border-radius:28px;background:#fff;box-shadow:0 24px 70px rgba(15,35,65,.24);box-sizing:border-box}.package-pro-modal .credit-modal-close{top:18px;right:20px}.package-pro-head{padding:0 4px 20px}.package-pro-brand{font-size:18px;font-weight:800;color:#1769c8;margin-bottom:5px}.package-pro-title{font-size:30px!important;line-height:1.15!important;margin:0 0 7px!important;color:#12233f}.package-pro-sub{margin:0;color:#728097;font-size:15px}.package-pro-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.package-card{position:relative;display:flex;flex-direction:column;min-width:0;padding:24px;border:1px solid #d9e7fb;border-radius:22px;background:linear-gradient(180deg,#f8fbff 0%,#fff 100%)}.package-card.popular{border-color:#f3dfe5;background:linear-gradient(180deg,#fffaf7 0%,#fff 100%)}.package-badge{position:absolute;right:16px;top:16px;padding:6px 10px;border-radius:999px;background:#e91e63;color:#fff;font-size:12px;font-weight:800}.package-name{font-size:18px;font-weight:800;color:#172a47;margin:0}.package-price{font-size:38px;line-height:1.1;font-weight:900;color:#146bd1;margin:8px 0 20px}.package-card.popular .package-price{color:#d91d62}.package-price small{font-size:18px;font-weight:800}.package-features{list-style:none!important;padding:0!important;margin:0 0 22px!important;display:grid;gap:14px;flex:1}.package-features li{display:flex;gap:11px;align-items:flex-start;color:#243650;font-size:14px;line-height:1.35}.package-feature-icon{width:8px;height:8px;border-radius:50%;background:#17365f;display:block;flex:0 0 8px;margin:7px 13px 0 5px;font-size:0;line-height:0;color:transparent;overflow:hidden}.package-card.popular .package-feature-icon{background:#b31954}.package-feature-text strong{display:block;font-size:14px;color:#172a47;margin-bottom:1px}.package-feature-text span{color:#718097}.package-select-btn{width:100%;border:0;border-radius:14px;padding:14px 16px;background:#176fd2;color:#fff;font-size:15px;font-weight:800;cursor:pointer}.package-card.popular .package-select-btn{background:#dd2164}.package-select-btn:disabled{opacity:.6;cursor:default}.package-secure{margin-top:18px;padding:13px 16px;border-radius:16px;background:#f7f9fc;text-align:center;color:#66758c;font-size:12px}.package-pro-modal .credit-pay-msg{text-align:center;margin:14px 0 0}.package-pro-modal>small{display:none}@media(max-width:640px){.package-pro-modal{padding:22px 16px;border-radius:24px}.package-pro-title{font-size:25px!important}.package-pro-sub{font-size:13px}.package-pro-grid{grid-template-columns:1fr;gap:14px}.package-card{padding:20px}.package-price{font-size:34px;margin-bottom:16px}.package-badge{top:14px;right:14px}}
`}</style><button className="credit-modal-close" aria-label={qrPayment?.directCheckout&&!authOpen?'ปิดหน้าชำระเงิน':'ปิดแพ็กเกจ'} disabled={payBusy||authBusy} onClick={closeCreditDialog}>×</button><nav aria-label="ขั้นตอนการชำระเงิน" className="checkout-flow-steps"><span data-active={!authOpen&&!qrPayment&&!payBusy}>เลือกแพ็กเกจ</span><span aria-hidden="true">›</span><span data-active={authOpen}>บัญชีสมาชิก</span><span aria-hidden="true">›</span><span data-active={!!qrPayment||payBusy}>ชำระเงิน</span></nav>{authOpen&&['99','89','119','159',THAI_ACCOUNT_AUTO5_PACKAGE,'usd_single_690_v2','usd_premium_1490_v2'].includes(pendingPackage)?<div className="checkout-flow-auth">{String(pendingPackage).startsWith('usd_')?<p className="en-checkout-auth-summary">{pendingPackage==='usd_premium_1490_v2'?'Premium · $14.90':'Single Image · $6.90'} · One-time payment</p>:<PurchaseSummary preview={pendingPackage===THAI_ACCOUNT_AUTO5_PACKAGE?null:checkoutImagePreview()} price={pendingPackage===THAI_ACCOUNT_AUTO5_PACKAGE?'159':pendingPackage} creditTopUp={pendingPackage===THAI_ACCOUNT_AUTO5_PACKAGE}/>} {AuthUI({embedded:true})}<button type="button" className="checkout-flow-back" disabled={authBusy} onClick={()=>{setAuthOpen(false);setPendingPackage(null);setAuthMsg('')}}>‹ เปลี่ยนแพ็กเกจ</button>{isSinglePhotoOffer(pendingPackage)&&<button type="button" className="checkout-flow-back single-photo-back" disabled={authBusy||payBusy} onClick={()=>returnToSinglePhoto(pendingPackage)}>{englishPreviewEnabled()?'← Back to this photo':'← ย้อนกลับไปแก้ไขรูปนี้'}</button>}</div>:qrPayment?<>{!qrPayment.directCheckout&&<PurchaseSummary preview={qrPayment.jobId?checkoutImagePreview():null} price={String(qrPayment.amount)} creditTopUp={qrPayment.packageKey===THAI_ACCOUNT_AUTO5_PACKAGE}/>}{qrPayment.directCheckout?<DirectCheckoutPanel key={qrPayment.sessionId} payment={qrPayment} preview={qrPayment.jobId?checkoutImagePreview():null} onChangePackage={()=>{setQrPayment(null);setPayMsg('');setBuyOpen(true)}} onPreviousOrder={old=>{if(old?.jobId===qrPayment.jobId&&/^es_[a-f0-9]{36}$/.test(old.sessionId||''))rememberDirectCheckout({...old,walletId:qrPayment.walletId,accountScope:qrPayment.accountScope,sessionOnlyDraft:qrPayment.sessionOnlyDraft,previousOrders:qrPayment.previousOrders})}} headers={()=>({...walletHeaders(),...authHeaders()})} onComplete={async confirmed=>{
    if(qrPayment.accountScope!==walletScope(authToken(),currentWalletId())||qrPaymentRef.current?.sessionId!==qrPayment.sessionId)throw Error('บัญชีเปลี่ยนแล้ว กรุณาเข้าสู่ระบบบัญชีเดิม ไม่ต้องโอนซ้ำ');
    if(confirmed.jobId!==qrPayment.jobId||confirmed.packageKey!==qrPayment.packageKey)throw Error('รายการที่ยืนยันไม่ตรงกับรูปหรือแพ็กเกจ กรุณาตรวจสอบรายการเดิม');
    await recoverCheckoutReturn(qrPayment.sessionId,{confirmed,walletId:qrPayment.walletId});
    if(qrPaymentRef.current?.sessionId===qrPayment.sessionId)setQrPayment(null);
   }}/>:<div className="checkout-legacy-resume" role="status"><p>หากเคยชำระรายการเดิมแล้ว กรุณาติดต่อทีมงานพร้อมหลักฐาน ไม่ต้องโอนซ้ำ</p></div>}{!qrPayment.directCheckout&&isSinglePhotoOffer(qrPayment.packageId)&&<button type="button" className="checkout-flow-back single-photo-back" disabled={payBusy||authBusy||checkoutBusyRef.current} onClick={()=>returnToSinglePhoto(qrPayment.packageId)}>{englishPreviewEnabled()?"← Back to this photo":"← ย้อนกลับไปแก้ไขรูปนี้"}</button>}</>:payBusy?<div className="checkout-flow-loading" role="status"><span className="checkout-flow-spinner" aria-hidden="true"/><h2>{englishPreviewEnabled()?'Preparing secure checkout':'กำลังเตรียมรายการชำระเงิน'}</h2><p>{englishPreviewEnabled()?'Verifying your photo and saving your work.':'กำลังตรวจบัญชีและสำรองรูปของคุณ กรุณารอสักครู่'}</p></div>:checkoutReturnRef.current?<div className="checkout-legacy-resume" role="status"><p>{payMsg||'กำลังตรวจสอบรายการที่ชำระแล้ว ไม่ต้องชำระซ้ำ'}</p>{authToken()?<button type="button" onClick={()=>checkoutReturnCheckRef.current?.()}>ตรวจสอบรายการเดิมอีกครั้ง</button>:<button type="button" onClick={()=>openDownloadSignIn()}>เข้าสู่ระบบด้วยบัญชีที่ใช้ชำระเงิน</button>}</div>:<><PackageOffers latestPreview={thaiCheckoutPhoto()?.latestPhoto?.preview} trialLimit={checkoutPreview?.kind==='trial-limit'} accountCreditLimit={checkoutPreview?.kind==='account-credit-limit'} onReceiveTrialPhoto={thaiCheckoutPhoto()?.receive?receiveTrialCheckoutPhoto:undefined} showSinglePhoto={thaiCheckoutPhoto()?.kind==='photo-download'} preview={checkoutImagePreview(true)} diamondHairOffer={checkoutPreview?.kind==='diamond-hair'} isAuthenticated={Boolean(authToken())} payBusy={payBusy} payMsg={payMsg} hasTrial={Boolean(outputJobId)&&!outputChangePending()} creditBalance={rights.generationRemaining} premiumCreditBalance={rights.premiumDownloadRemaining||0} premiumState={knownWalletData||{}} onUseCredit={useDownloadCredit} startCheckout={startCheckout} onBackToPhoto={returnToSinglePhoto} onOpenCode={()=>{setBuyOpen(false);openPackageCode()}}/></>}</section></div></AccountFlowDialog>}</>;
 };
 const[f,setF]=useState(),[a,setA]=useState(),[b,setB]=useState(),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[hairId,setHairId]=useState(null);
 const[studioEasyMode,setStudioEasyMode]=useState(true);
 const[studioData,setStudioData]=useState(null),[studioBusy,setStudioBusy]=useState(false),[studioEntryFailed,setStudioEntryFailed]=useState(false);
 // Start downloading editing tools while the selected photo is being prepared.
 useEffect(()=>{if(f)void loadStudioEditor().catch(()=>{})},[f]);
 const studioDraftRef=useRef(null),studioOriginRef=useRef(null),studioHairOriginRef=useRef(null),studioTrialRef=useRef(false);
 const[photoGuideOpen,setPhotoGuideOpen]=useState(false);
 const[safetyBlocked,setSafetyBlocked]=useState(false);
 const[selectedJobTemplate,setSelectedJobTemplate]=useState(()=>JOB_UNIFORMS.find(item=>item.id==='female-job-navy-notch-white-shirt')?.template||JOB_UNIFORMS[0].template||JOB_UNIFORMS[0].img);
 const[selectedStudentTemplate,setSelectedStudentTemplate]=useState(STUDENT_UNIFORMS[0].template);
 const[selectedGownTemplate,setSelectedGownTemplate]=useState(GOWN_UNIFORMS[0].template);
 const[selectedInteriorTemplate,setSelectedInteriorTemplate]=useState(INTERIOR_UNIFORMS[0].img);
 const[homeInfoOpen,setHomeInfoOpen]=useState(false),[homeShowGender,setHomeShowGender]=useState('all');
 const[uniformCategory,setUniformCategory]=useState('job'),[homeFilter,setHomeFilter]=useState('all'),[screen,setScreen]=useState('home'),[selectedStyle,setSelectedStyle]=useState(''),[gender,setGender]=useState('female'),[level,setLevel]=useState('operational');
 // Landing-page sex selection travels with this exact uploaded photo to English Studio.
 useEffect(()=>{if(englishPreviewEnabled()&&f)f.idpromPortraitMode=gender},[f,gender]);
 const homeResultsRef=useRef(null);
 const selectedFemaleGovernmentTemplate=FEMALE_GOVERNMENT_UNIFORMS.find(t=>t.level===level)?.img||GOVERNMENT_FINANCE_TEMPLATE;
 const selectedGovernmentTemplate=gender==='male'?selectedInteriorTemplate:selectedFemaleGovernmentTemplate;
 const selectGovernmentGender=next=>{
  const choices=next==='male'?INTERIOR_UNIFORMS:FEMALE_GOVERNMENT_UNIFORMS;
  const selected=choices.find(t=>t.level===level)||choices[0];
  setGender(next);setLevel(selected.level);
  if(next==='male')setSelectedInteriorTemplate(selected.img);
 };
 const activeUniformTemplate=uniformCategory==='job'?selectedJobTemplate:uniformCategory==='student'?selectedStudentTemplate:uniformCategory==='government'?selectedGovernmentTemplate:uniformCategory==='gown'?selectedGownTemplate:GOVERNMENT_FINANCE_TEMPLATE;
 // Analytics observes committed selections; it never changes editor state.
 useEffect(()=>{analyticsContext({category:screen==='process'?uniformCategory:'unselected',template:screen==='process'?activeUniformTemplate:'',gender:screen==='process'?gender:'',level});if(screen==='process'){analyticsEvent('idprom_uniform_select');analyticsUniformSelection(activeUniformTemplate)}},[screen,uniformCategory,activeUniformTemplate,gender,level]);
 useEffect(()=>{if(buyOpen&&!playAlpha)analyticsEvent('idprom_package_view')},[buyOpen]);
 const[headAdjust,setHeadAdjust]=useState({scale:1,x:0,y:0,rotation:0});
 const[collarWarp,setCollarWarp]=useState(0);
 const[collarHeight,setCollarHeight]=useState(0);
 const[neckAdjust,setNeckAdjust]=useState({width:0,length:0});
 const[placementLocked,setPlacementLocked]=useState(false);
 const[hairBusy,setHairBusy]=useState(false);
 const[uniformChanging,setUniformChanging]=useState(false);
 const[uniformPickerTab,setUniformPickerTab]=useState('job');
 const[uniformSearch,setUniformSearch]=useState('');
 const[processProgress,setProcessProgress]=useState({active:false,value:0,label:'',cancelling:false});
 const progressTimerRef=useRef(null);
 const progressStartedAtRef=useRef(0);
 const progressValueRef=useRef(1);
 const progressLabelFor=photoEditingStage;
 const beginProgress=()=>{
  clearInterval(progressTimerRef.current);
  activeProcessOperation=createPortraitOperation({scope:portraitOperationScope(),headers:walletHeaders()});
  progressStartedAtRef.current=Date.now();progressValueRef.current=1;
  setProcessProgress({active:true,value:1,label:progressLabelFor(1),cancelling:false});
  progressTimerRef.current=setInterval(()=>setProcessProgress(current=>{
   if(!current.active||current.cancelling||current.value>=100)return current;
   const elapsed=Math.max(0,Date.now()-progressStartedAtRef.current);
   // Estimated display progress approaches 99% smoothly; it is not a server measurement.
   // Keep 100% for a hydrated, ready image.

   const target=Math.min(99,1+98*(1-Math.exp(-elapsed/48000)));
   const nextValue=Math.min(99,Math.max(current.value,target));
   progressValueRef.current=nextValue;return {...current,value:nextValue,label:progressLabelFor(nextValue)};
  }),350);
 };
 // Real pipeline stages must never make the visible percentage jump or change copy rapidly.
 // The timer owns the display progress; 100% is reserved for actual completion only.
 const setProgressStage=()=>{};
 const cancellationStillUnwinding=()=>Boolean(activeProcessOperation?.cancelled&&!activeProcessOperation.finished);
 const pendingCancelMessage=()=>englishPreviewEnabled()?'The previous AI job is still being cancelled. Please try again shortly.':'กำลังยกเลิกงาน AI ก่อนหน้า กรุณาลองอีกครั้งเมื่อยกเลิกเสร็จ';
 const finishProgress=async(success,render)=>{
  const operation=activeProcessOperation;
  try{
   if(!success&&operation?.cancellation)await operation.cancellation;
   if(success){
    assertProcessActive(operation);clearInterval(progressTimerRef.current);
    const from=progressValueRef.current;
    for(let step=1;step<=4;step++){
     if(activeProcessOperation!==operation)return;
     assertProcessActive(operation);
     const value=from+(99.4-from)*(step/4);progressValueRef.current=value;
     setProcessProgress({active:true,value,label:'ภาพพร้อมแล้ว'});
     await new Promise(resolve=>setTimeout(resolve,20));
    }
    if(activeProcessOperation!==operation)return;
    assertProcessActive(operation);
    setProcessProgress({active:true,value:100,label:'ภาพพร้อมแล้ว'});
    // The image is hydrated. Set 100% before settling delivery; until this
    // boundary the close button can cancel delivery.
    if(operation)operation.finishing=true;
    if(!operation?.settled){
     let body;
     if(operation?.jobId&&render&&authToken()&&!englishPreviewEnabled()){
      const jobId=encodeURIComponent(operation.jobId);
      const access=await retryExistingAiJobRead(operation.jobId,'verify_rights',async()=>{
       const check=await portraitFetch('/api/thai-outfit-ai/access?automaticOutput=1&jobId='+jobId,{headers:operation.headers||walletHeaders(),cache:'no-store',signal:operation.readController?.signal},8000);
       if(!check.ok)throw Object.assign(Error('ยังยืนยันสิทธิ์รูปไม่ได้ กรุณาลองอีกครั้ง'),{status:check.status});
       return check.json();
      },operation);
      if(access.automaticOutput){
       body=new FormData();
       body.append('image',await render(),'IDPROM-photo.png');
      }
     }
     assertProcessActive(operation);
     if(operation?.jobId)await retryExistingAiJobRead(operation.jobId,'confirm_result',()=>settleProcessOperation(operation,'confirm',body),operation);
    }
    // Only after Studio has accepted/confirmed the result can a new click
    // intentionally request another generation with fresh billing identity.
    pendingPortraitSubmission=null;
    assertProcessActive(operation);
    // Only delivered results may be selected again without another AI job.
    if(operation?.jobId&&!operation.cancelled)for(const entry of hairResultCacheRef.current.values())if(entry.jobId===operation.jobId)entry.confirmed=true;
   }
   else if(operation?.jobId&&!operation.settled){
    if((operation.serverCompleted||operation.awaitingResult)&&!operation.cancelled&&!operation.qualityRejected){
     // Keep the owned job available for the same submission after a status
     // or rendering interruption.
     console.warn('Preserving AI job after delivery was interrupted',operation.jobId);
     portraitResultCache.clear();
     setMsg(operation.serverCompleted?'ตัดต่อภาพเสร็จแล้ว กดรับผลเดิมเพื่อเปิดรูป':'ระบบยังเก็บงานนี้ไว้ กดตรวจงานเดิมเพื่อรับผล');
    }else{
     operation.cancelled=true;portraitResultCache.clear();
     // A rejected result cannot be retried via its old idempotency nonce.
     // Settle the attempt before allowing another request.
     if(operation.qualityRejected)pendingPortraitSubmission=null;
     await settleProcessOperation(operation,'cancel');
     for(const [key,entry] of hairResultCacheRef.current)if(entry.jobId===operation.jobId)hairResultCacheRef.current.delete(key);
    }
   }
   if(activeProcessOperation===operation){
    clearInterval(progressTimerRef.current);progressTimerRef.current=null;
    if(success){setProcessProgress({active:true,value:100,label:'ภาพพร้อมแล้ว'});await new Promise(resolve=>setTimeout(resolve,80));}
   }
   walletRefreshRef.current.invalidate();
   void refreshWallet();
  }catch(e){if(activeProcessOperation===operation){if(operation)operation.finishing=false;setMsg(e.message)}throw e}
  finally{
   // A failed delivery confirmation/cancellation must not leave the editor
   // disabled after its waiting overlay has closed. Keep settlement intact.
   if(activeProcessOperation===operation){if(operation){operation.cancelling=false;operation.finished=true;if(operation.settled||!operation.jobId)operation.headers=null}clearInterval(progressTimerRef.current);progressTimerRef.current=null;setProcessProgress({active:false,value:0,label:'',cancelling:false})}
  }
 };
 const cancelProgress=()=>{
  const operation=activeProcessOperation;
  if(!operation||operation.finishing||operation.cancelling)return;
  // Hide the blocking overlay as soon as the user requests cancellation.
  // An upload can still be in flight with no job ID; keep its cancellation
  // promise alive so the late server job is cancelled and credits are refunded.
  operation.cancelled=true;operation.cancelling=true;
  portraitResultCache.clear();
  clearInterval(progressTimerRef.current);progressTimerRef.current=null;
  setProcessProgress({active:false,value:0,label:'',cancelling:false});
  setBusy(false);
  setMsg(englishPreviewEnabled()?'Cancellation requested. Your previous photo is kept.':'รับคำขอยกเลิกแล้ว เก็บรูปเดิมไว้');
  void cancelPortraitJob(operation,()=>settleProcessOperation(operation,'cancel'))
   .then(()=>{
    for(const [key,entry] of hairResultCacheRef.current)if(entry.jobId===operation.jobId)hairResultCacheRef.current.delete(key);
    if(activeProcessOperation===operation&&(operation.scope===undefined||operation.scope===portraitOperationScope())){setMsg(englishPreviewEnabled()?'AI job cancelled. Your previous photo is unchanged.':'ยกเลิกงาน AI แล้ว รูปเดิมยังอยู่');void refreshWallet()}
   })
   .catch(error=>{
    // Never mark the cancelled generation active again: a late result must
    // not replace the original photo, even when server cancellation fails.
    if(activeProcessOperation===operation&&(operation.scope===undefined||operation.scope===portraitOperationScope()))setMsg(error?.message||'Could not verify cancellation. Please check your credits before retrying.');
   })
   .finally(()=>{operation.cancelling=false});
 };
 useEffect(()=>()=>{clearInterval(progressTimerRef.current);clearTimeout(gestureRef.current?.holdTimer)},[]);
 const lockedPlacementRef=useRef(null);
 const lockedMasterRef=useRef(null);
 const initialProcessedMasterRef=useRef(null);
 // Immutable upload reference: hairstyle changes must never use an AI result as input.
 const firstUploadedPhotoRef=useRef(null);
 const initialFemaleMakeupRef=useRef(null);
 const hairResultCacheRef=useRef(new Map()),processedStudioHistoryRef=useRef(new Map()),hairRequestRef=useRef(false);
 const fullPortraitHairHistoryRef=useRef(createStudioPortraitHairHistory());
 const [hairGenerating,setHairGenerating]=useState(false);
 const preparedHairBaseRef=useRef(null),lastHairDonorRef=useRef(null),cleanHairBaseRef=useRef(null),initialStyledHairRef=useRef(null);
 const[optionTool,setOptionTool]=useState(null);
 const [desktopSelectorActive,setDesktopSelectorActive]=useState('uniform');  const[beautyPanelTab,setBeautyPanelTab]=useState('skin');  const[beauty,setBeauty]=useState(DEFAULT_BEAUTY);const beautyRef=useRef(DEFAULT_BEAUTY);
 const beautyRenderRef=useRef(0);
 const beautyBaseRef=useRef(null);
 const beautyPreviewBaseRef=useRef(null);
 const beautyWorkingRef=useRef(false);
 const[downloadBusy,setDownloadBusy]=useState(false),[downloadNotice,setDownloadNotice]=useState(null);const downloadBusyRef=useRef(false);
 const[photoCrop,setPhotoCrop]=useState({...DEFAULT_PHOTO_CROP});
 const[photoSizeBlob,setPhotoSizeBlob]=useState(null),[photoSizeBusy,setPhotoSizeBusy]=useState(false);
 const[backgroundId,setBackgroundId]=useState(()=>defaultPortraitBackground().id);const backgroundRef=useRef(defaultPortraitBackground().src);
 const[ribbonId,setRibbonId]=useState('');const ribbonRef=useRef(null);
 const[ribbonAdjust,setRibbonAdjust]=useState({x:0,y:0,scale:1});const ribbonAdjustRef=useRef({x:0,y:0,scale:1});
 const[collarPinId,setCollarPinId]=useState('');const collarPinRef=useRef(null);
 const[collarPinAdjust,setCollarPinAdjust]=useState({left:{x:0,y:0},right:{x:0,y:0},scale:1});const collarPinAdjustRef=useRef({left:{x:0,y:0},right:{x:0,y:0},scale:1});
 const[pinAdjustTab,setPinAdjustTab]=useState('left');
 const[pinPanelTab,setPinPanelTab]=useState('select');  const[pinKindTab,setPinKindTab]=useState('collar');
 const[chestPinId,setChestPinId]=useState('');const chestPinRef=useRef(null);
 const[chestPinAdjust,setChestPinAdjust]=useState({x:0,y:0,scale:1});const chestPinAdjustRef=useRef({x:0,y:0,scale:1});
 const[chestPinPanelTab,setChestPinPanelTab]=useState('select');
 const[ribbonPanelTab,setRibbonPanelTab]=useState('select');
 const ribbonDragRef=useRef(null);
 const renderWithRibbon=async(...args)=>{
  const base=await renderAdjustedFinal(...args,ribbonRef.current,ribbonAdjustRef.current,collarPinRef.current,collarPinAdjustRef.current,false,null,liveCollarHeightRef.current,chestPinRef.current,chestPinAdjustRef.current);
  beautyBaseRef.current=base;beautyPreviewBaseRef.current=null;
  return applyLocalBeauty(base,beautyRef.current);
 };
 const renderQuickPreview=(...args)=>renderAdjustedFinal(...args,ribbonRef.current,ribbonAdjustRef.current,collarPinRef.current,collarPinAdjustRef.current,true,null,liveCollarHeightRef.current,chestPinRef.current,chestPinAdjustRef.current);
 const[resultTool,setResultTool]=useState('head');
 const[previewZoom,setPreviewZoom]=useState(1);
 const[previewPan,setPreviewPan]=useState({x:0,y:0});
 const[comparePreview,setComparePreview]=useState(false);
 const[headMasterPreview,setHeadMasterPreview]=useState(null);
 const[headPreviewLock,setHeadPreviewLock]=useState(null);
 const headLayerRef=useRef(null);
 const liveCanvasRef=useRef(null);
 const [liveCanvasVisible,setLiveCanvasVisible]=useState(false);
 const previewStageRef=useRef(null);
 const fileInputRef=useRef(null);
 useEffect(()=>{
  if(screen!=='process')return;
  const stage=previewStageRef.current,workspace=stage?.closest('.editor-workspace'),root=stage?.closest('.adaptive-editor');
  if(!workspace||!root)return;
  let frame=0;
  const measure=()=>{
   cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
    if(!window.matchMedia('(max-width:1099px)').matches){workspace.style.removeProperty('--workspace-height');return;}
    const viewport=window.visualViewport,height=viewport?.height||window.innerHeight;
    const dock=root.querySelector('.editor-tool-dock'),panel=dock?.querySelector(':scope > .tool-choice-sheet');
    const top=workspace.getBoundingClientRect().top;
    if(panel)panel.style.setProperty('max-height',Math.max(60,Math.min(height*.36,300,height-Math.max(0,top)-(dock?.getBoundingClientRect().height||0)-88))+'px','important');
    const bottom=dock?.getBoundingClientRect().top??height;
    workspace.style.setProperty('--workspace-height',Math.max(80,Math.min(height,bottom)-Math.max(0,top)-8)+'px');
   });
  };
  const observer=new ResizeObserver(measure);
  for(const el of root.querySelectorAll('.process-mobile-topbar,.editor-mobile-actions,.editor-mobile-help,.tool-rail-wrap,.tool-choice-sheet'))observer.observe(el);
  window.addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);measure();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',measure);window.visualViewport?.removeEventListener('resize',measure)};
 },[screen,optionTool,a,b]);

 const showSafetyBlock=message=>{
  setSafetyBlocked(true);
  console.warn('Image request was blocked; original preview retained.',message||'');
  setMsg('');
 };
 const suppressUiError=(error,context)=>{console.warn(context,error);setMsg('')};
 const liveAdjustRef=useRef(headAdjust);
 const liveCollarWarpRef=useRef(collarWarp);
 const liveCollarHeightRef=useRef(collarHeight);
 const liveNeckAdjustRef=useRef(neckAdjust);
 const initialHeadAdjustRef=useRef({scale:1,x:0,y:0,rotation:0});
 const rafRef=useRef(0);
 const toolBarRef=useRef(null);
 const choiceRailRef=useRef(null);
 const toggleOptionTool=(name,beforeOpen)=>{setOptionTool(current=>{const next=current===name?null:name;if(next&&beforeOpen)beforeOpen();return next})};
 const guideToHair=()=>{const next=gender==='male'?'male-hair':'female-hair';setOptionTool(next);const bar=toolBarRef.current;if(bar){const target=bar.querySelector(`[data-hair-guide="${next}"]`);target?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});}};
 const scrollToolBar=direction=>{const el=toolBarRef.current;if(!el)return;el.scrollBy({left:direction*Math.max(180,el.clientWidth*.55),behavior:'smooth'})};
 const scrollChoiceRail=direction=>{const el=choiceRailRef.current;if(!el)return;el.scrollBy({left:direction*Math.max(180,el.clientWidth*.72),behavior:'smooth'})};
 const gestureRef=useRef({pointers:new Map(),drag:false,pending:false,holdTimer:null,primary:null,x:0,y:0,downX:0,downY:0,startAdjust:null,pinch:false,distance:0,zoom:1,midX:0,midY:0,startPan:{x:0,y:0}});
 const viewGestureRef=useRef({pointers:new Map(),drag:false,pinch:false,x:0,y:0,distance:0,startZoom:1,startPan:{x:0,y:0},midX:0,midY:0});
 useEffect(()=>{if(b&&toolBarRef.current)toolBarRef.current.scrollLeft=0},[b]);
 useEffect(()=>{if(typeof window==='undefined'||!window.matchMedia('(min-width:1100px)').matches||screen!=='process'||!uniformCategory||!gender)return;setDesktopSelectorActive('uniform');setOptionTool('uniform');setUniformPickerTab(uniformCategory==='government'?`government-${gender}`:uniformCategory)},[screen,uniformCategory]);
 useEffect(()=>{if(!optionTool)return;const dismiss=e=>{const t=e.target;if(t?.closest?.('.tool-choice-sheet,.process-option-bar,.tool-rail-arrow,.direct-edit-preview,.desktop-accessory-adjust,.desktop-adjust-only-rail,.preview-desktop-actions,.photo-size-overlay,.photo-size-trigger'))return;setOptionTool(null)};document.addEventListener('pointerdown',dismiss,true);return()=>document.removeEventListener('pointerdown',dismiss,true)},[optionTool]);
 const renderTimer=useRef(null);
 const beautyTimerRef=useRef(null);
 const adjustRenderBusyRef=useRef(false);
 const pendingAdjustRef=useRef(null);
 const transparentCache=useRef({key:'',blob:null}), editCache=useRef(null), resultUrl=useRef('');
 const showBlob=blob=>{if(resultUrl.current)URL.revokeObjectURL(resultUrl.current);resultUrl.current=URL.createObjectURL(blob);setB(resultUrl.current)};
 const photoPickSequenceRef=useRef(0),photoPreparingRef=useRef(false);
 const [photoPreparing,setPhotoPreparing]=useState(false);
 const mobileLandingUploadRef=useRef(false);const landingPhotoPendingRef=useRef(false);
 // Loss warnings belong to the current output and verified account, not the
 // wallet's remaining credit count or an owner/private preview exemption.
 const [legacyPaidRights,setLegacyPaidRights]=useState({scope:'',jobs:{}});
 const [legacyPaidWarning,setLegacyPaidWarning]=useState(null);
 const legacyUploadConsentRef=useRef(null),legacyPickerOpeningRef=useRef(false),legacyWarningContextRef=useRef(null),legacyPaidVerificationRef=useRef(null);
 const legacyWarningAccountScope=walletScope(authToken(),currentWalletId());
 const legacyWarningScope=legacyWarningAccountScope+'|'+outputJobId+'|'+savedWorkOpenRequestRef.current;
 const legacyPaidIds=knownWalletData?rights.unlockedJobIds||[]:[];
 const legacyWarningRightsStamp=legacyWarningScope+'|'+(legacyPaidIds.includes(outputJobId)?'grant':'none')+'|'+(downloadUnlockSignal?.jobId===outputJobId?downloadUnlockSignal.id:'');
 const legacyVerifiedJobs=legacyPaidRights.scope===legacyWarningScope&&legacyPaidRights.stamp===legacyWarningRightsStamp?legacyPaidRights.jobs:{};
 const legacyHasPaidWork=!studioData&&Boolean(b)&&hasPaidDownloadForJobs([outputJobId],legacyVerifiedJobs,legacyPaidIds);
 const legacyCurrentRight=legacyVerifiedJobs[outputJobId];
 const legacyWarningRightsKnown=!b||!outputJobId||legacyPaidIds.includes(outputJobId)||legacyCurrentRight?.code==='output_not_found'||(legacyCurrentRight?.checked===true&&(typeof legacyCurrentRight.paidDownload==='boolean'||legacyCurrentRight.unlocked===false));
 legacyWarningContextRef.current={scope:legacyWarningScope,stamp:legacyWarningRightsStamp,paid:legacyHasPaidWork,known:legacyWarningRightsKnown,preview:b};
 const liveLegacyWarningScope=()=>walletScope(authToken(),currentWalletId())+'|'+currentOutputJobRef.current+'|'+savedWorkOpenRequestRef.current;
 const hasCurrentPaidLegacyWork=()=>legacyWarningContextRef.current?.paid===true&&legacyWarningContextRef.current.scope===liveLegacyWarningScope();
 const currentLegacyRightsKnown=()=>legacyWarningContextRef.current?.scope===liveLegacyWarningScope()&&legacyWarningContextRef.current.known===true;
 const readLegacyWarningRights=()=>{
  const scope=liveLegacyWarningScope(),jobId=currentOutputJobRef.current,stamp=legacyWarningContextRef.current?.stamp;
  if(!jobId||legacyWarningContextRef.current?.scope!==scope)return Promise.resolve(null);
  const active=legacyPaidVerificationRef.current;if(active?.scope===scope&&active.stamp===stamp&&active.promise)return active.promise;
  const request={scope,stamp,promise:null};legacyPaidVerificationRef.current=request;
  request.promise=(async()=>{
   try{
    const right=await verifyOutputRights(jobId);
    if(legacyPaidVerificationRef.current!==request||legacyWarningContextRef.current?.scope!==scope||legacyWarningContextRef.current?.stamp!==stamp||liveLegacyWarningScope()!==scope)return null;
    setLegacyPaidRights(previous=>{
     if(legacyWarningContextRef.current?.scope!==scope||legacyWarningContextRef.current?.stamp!==stamp||liveLegacyWarningScope()!==scope)return previous;
     const prior=previous.scope===scope&&previous.stamp===stamp?previous.jobs[jobId]:null;
     return {scope,stamp,jobs:{[jobId]:right?.checked===false&&right.code==='rights_unavailable'&&typeof prior?.paidDownload==='boolean'?prior:right}};
    });
    return right;
   }catch{return null}finally{if(legacyPaidVerificationRef.current===request)request.promise=null}
  })();
  return request.promise;
 };
 const deferLegacyPhotoLoss=()=>{
  const scope=liveLegacyWarningScope();setMsg('กำลังตรวจสอบสิทธิ์รูปเดิม กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
  void readLegacyWarningRights().then(right=>{
   if(legacyWarningContextRef.current?.scope!==scope||liveLegacyWarningScope()!==scope)return;
   setMsg(right?.code==='output_not_found'||right?.checked===true&&(typeof right.paidDownload==='boolean'||right.unlocked===false)?'ตรวจสอบสิทธิ์แล้ว กรุณากดอีกครั้ง':'ยังตรวจสอบสิทธิ์รูปเดิมไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
  });
 };
 useEffect(()=>{
  if(studioData||!b||!outputJobId)return;
  void readLegacyWarningRights();
 },[legacyWarningScope,Boolean(b),Boolean(studioData),legacyPaidIds.join('|'),downloadUnlockSignal?.id]);
 useEffect(()=>{legacyUploadConsentRef.current=null;setLegacyPaidWarning(null)},[legacyWarningScope]);
 useEffect(()=>attachPaidBeforeUnload(legacyHasPaidWork&&screen==='process'),[legacyHasPaidWork,screen]);
 const cancelLegacyPaidWarning=()=>{setLegacyPaidWarning(null);legacyUploadConsentRef.current=null;mobileLandingUploadRef.current=false};
 const openLegacyPhotoPicker=(landing=false)=>{
  const input=fileInputRef.current;if(!input)return;
  mobileLandingUploadRef.current=landing;input.value='';legacyPickerOpeningRef.current=true;
  try{input.click()}finally{legacyPickerOpeningRef.current=false}
 };
 const requestLegacyPhotoUpload=(event,{landing=false}={})=>{
  event?.preventDefault();if(busy||hairBusy||photoPreparing||downloadBusy||uniformChanging||photoSizeBusy)return;
  legacyUploadConsentRef.current=null;
  if(!currentLegacyRightsKnown()){deferLegacyPhotoLoss();return}
  if(hasCurrentPaidLegacyWork()){setLegacyPaidWarning({kind:'replace',scope:liveLegacyWarningScope(),landing,preview:b});return}
  openLegacyPhotoPicker(landing);
 };
 const guardLegacyPhotoInputClick=event=>{
  if(!legacyPickerOpeningRef.current&&(hasCurrentPaidLegacyWork()||!currentLegacyRightsKnown()))requestLegacyPhotoUpload(event,{landing:screen==='home'});
 };
 const requestLegacyExit=()=>{
  if(busy||hairBusy||photoPreparing||downloadBusy||uniformChanging)return;
  if(!currentLegacyRightsKnown()){deferLegacyPhotoLoss();return}
  if(hasCurrentPaidLegacyWork()){setLegacyPaidWarning({kind:'exit',scope:liveLegacyWarningScope(),preview:b});return}
  setScreen('home');setHomeFilter(uniformCategory==='government'?'government':uniformCategory);
 };
 const pick=async (e,{confirmedScope}={})=>{const file=e.target.files?.[0];if(!file||busy||hairBusy)return;
  const consent=confirmedScope||legacyUploadConsentRef.current;legacyUploadConsentRef.current=null;
  if(!currentLegacyRightsKnown()){e.target.value='';deferLegacyPhotoLoss();return}
  if(hasCurrentPaidLegacyWork()&&consent!==liveLegacyWarningScope()){
   e.target.value='';setLegacyPaidWarning({kind:'replace',scope:liveLegacyWarningScope(),file,landing:mobileLandingUploadRef.current,preview:b});return;
  }
const selectionScope=liveLegacyWarningScope(),sequence=++photoPickSequenceRef.current;photoPreparingRef.current=true;setPhotoPreparing(true);try{const v=await preparePhotoInput(file);if(englishPreviewEnabled())v.idpromPortraitMode=gender;if(sequence!==photoPickSequenceRef.current||selectionScope!==liveLegacyWarningScope())return;if(!currentLegacyRightsKnown()){deferLegacyPhotoLoss();return}if(hasCurrentPaidLegacyWork()&&consent!==selectionScope){setLegacyPaidWarning({kind:'replace',scope:selectionScope,file,landing:mobileLandingUploadRef.current,preview:b});return}{currentOutputJobRef.current='';currentOutputTrialRef.current=false;setOutputJobId('');analyticsEvent('idprom_photo_add');setPhotoCrop({...DEFAULT_PHOTO_CROP});setPhotoSizeBlob(null);setTrialPreview(false);undoStackRef.current=[];redoStackRef.current=[];historyRefresh();firstUploadedPhotoRef.current=v;initialFemaleMakeupRef.current=null;setSafetyBlocked(false);ribbonRef.current=null;setRibbonId('');ribbonAdjustRef.current={x:0,y:0,scale:1};setRibbonAdjust(ribbonAdjustRef.current);collarPinAdjustRef.current={left:{x:0,y:0},right:{x:0,y:0},scale:1};setCollarPinAdjust(collarPinAdjustRef.current);chestPinRef.current=null;setChestPinId('');chestPinAdjustRef.current={x:0,y:0,scale:1};setChestPinAdjust(chestPinAdjustRef.current);backgroundRef.current=defaultPortraitBackground().src;setBackgroundId(defaultPortraitBackground().id);if(headMasterPreview)URL.revokeObjectURL(headMasterPreview);setHeadMasterPreview(null);setHeadPreviewLock(null);transparentCache.current={key:'',blob:null};editCache.current=null;setLiveCanvasVisible(false);initialHeadAdjustRef.current={scale:1,x:0,y:0,rotation:0};setHeadAdjust(initialHeadAdjustRef.current);liveAdjustRef.current={...initialHeadAdjustRef.current};setPlacementLocked(false);lockedPlacementRef.current=null;lockedMasterRef.current=null;initialProcessedMasterRef.current=null;hairResultCacheRef.current.clear();preparedHairBaseRef.current=null;lastHairDonorRef.current=null;cleanHairBaseRef.current=null;initialStyledHairRef.current=null;setCollarWarp(0);liveCollarWarpRef.current=0;setCollarHeight(0);liveCollarHeightRef.current=0;setNeckAdjust({width:0,length:0});liveNeckAdjustRef.current={width:0,length:0};setPlacementLocked(false);lockedPlacementRef.current=null;setPreviewZoom(1);setPreviewPan({x:0,y:0});setComparePreview(false);setHairId(null);setF(v);
    // Start SAME face model preflight while the English user chooses hair and
    // an outfit. The actual paid submit still awaits this shared model promise.
    // This reduces click-to-AI time without moving validation after payment.
    if(englishPreviewEnabled())void warmPortraitResources(v,null,{requiresSegmentation:false,english:true}).catch(()=>{});
    setA(URL.createObjectURL(v));setB();setMsg('');if(mobileLandingUploadRef.current){mobileLandingUploadRef.current=false;studioOriginRef.current={starter:true};setRestoredSourcePhoto(v);landingPhotoPendingRef.current=true;setStudioData(null);setScreen(englishPreviewEnabled()?'studio':'home')}}}catch(error){if(sequence===photoPickSequenceRef.current)setMsg(error.message||'เปิดรูปนี้ไม่ได้ กรุณาเลือก JPG หรือ PNG แล้วลองอีกครั้ง')}finally{if(sequence===photoPickSequenceRef.current){photoPreparingRef.current=false;setPhotoPreparing(false)}}};
 const applyAdjust=next=>{if(placementLocked)return;paintHeadTransform(next)};
 const nudge=(k,d)=>{const v={...headAdjust,[k]:headAdjust[k]+d};if(k==='scale')v.scale=Math.max(.20,Math.min(2.00,v.scale));applyAdjust(v)};
 const applyCollarWarp=amount=>{if(placementLocked)return;const v=Math.max(-2,Math.min(2,amount));liveCollarWarpRef.current=v;setCollarWarp(v);if(editCache.current){drawLivePreview();commitAdjust()}};
 const applyCollarHeight=amount=>{if(placementLocked)return;const v=Math.max(-2,Math.min(2,amount));liveCollarHeightRef.current=v;setCollarHeight(v);if(editCache.current){drawLivePreview();commitAdjust()}};
 const autoFitCollar=()=>{const target=Math.max(-.35,Math.min(.35,(headAdjust.scale-1)*.9));applyCollarWarp(target)};
 const applyNeckAdjust=async next=>{if(placementLocked)return;const v={width:Math.max(-1,Math.min(1,next.width||0)),length:Math.max(-1,Math.min(1,next.length||0))};liveNeckAdjustRef.current=v;setNeckAdjust(v);if(!editCache.current)return;drawLivePreview();commitAdjust()};
 const headTransformCss=(adj=liveAdjustRef.current)=>{
  const lock=headPreviewLock;if(!lock)return '';
  const s=adj.scale||1,rot=adj.rotation||0,stage=previewStageRef.current;
  const dx=(adj.x||0)*(stage?.clientWidth||0),dy=(adj.y||0)*(stage?.clientHeight||0);
  return `translate3d(${dx}px,${dy}px,0) rotate(${rot}deg) scale(${s})`;
 };
 const renderSeqRef=useRef(0);
 // V225: draw straight into a persistent canvas. No image encoding or React
 // image-src replacement while moving a slider, finger or mouse.
 const finishTimer=useRef(null);
 // Keep the canvas visible throughout a range-pointer gesture. Switching to
 // the encoded image mid-drag caused the preview to jump between two frames.
 const activeSliderPointersRef=useRef(new Set());
 const finishSliderRef=useRef(null);
 useEffect(()=>{
  const finish=e=>{
   if(!activeSliderPointersRef.current.delete(e.pointerId))return;
   if(activeSliderPointersRef.current.size===0)finishSliderRef.current?.();
  };
  document.addEventListener('pointerup',finish,true);
  document.addEventListener('pointercancel',finish,true);
  return()=>{document.removeEventListener('pointerup',finish,true);document.removeEventListener('pointercancel',finish,true)};
 },[]);
 // V243: one history entry per pointer gesture (not one per slider animation frame).
 const undoStackRef=useRef([]),redoStackRef=useRef([]);
 const[historyCounts,setHistoryCounts]=useState({undo:0,redo:0});
 const historySnapshot=()=>({
  master:editCache.current?.master,lock:editCache.current?.lock,
  adjust:{...liveAdjustRef.current},warp:liveCollarWarpRef.current,height:liveCollarHeightRef.current,
  neck:{...liveNeckAdjustRef.current},ribbon:ribbonRef.current,ribbonId,
  ribbonAdjust:{...ribbonAdjustRef.current},pins:collarPinRef.current,pinId:collarPinId,
  pinAdjust:{left:{...collarPinAdjustRef.current.left},right:{...collarPinAdjustRef.current.right},scale:collarPinAdjustRef.current.scale||1},
  chestPin:chestPinRef.current,chestPinId,chestPinAdjust:{...chestPinAdjustRef.current},
  background:backgroundRef.current,backgroundId,hairId,placementLocked,
  category:uniformCategory,gender,level,style:selectedStyle,
  job:selectedJobTemplate,student:selectedStudentTemplate,gown:selectedGownTemplate,interior:selectedInteriorTemplate
 });
 const historySignature=s=>JSON.stringify({...s,master:undefined,lock:undefined});
 const historyRefresh=()=>setHistoryCounts({undo:undoStackRef.current.length,redo:redoStackRef.current.length});
 const rememberEdit=()=>{
  if(!editCache.current||busy||hairBusy||uniformChanging||downloadBusy)return;
  const snap=historySnapshot(),stack=undoStackRef.current;
  if(stack.length&&stack[stack.length-1].master===snap.master&&stack[stack.length-1].lock===snap.lock&&historySignature(stack[stack.length-1])===historySignature(snap))return;
  stack.push(snap);if(stack.length>60)stack.shift();redoStackRef.current=[];historyRefresh();
 };
 const restoreHistory=async(direction)=>{
  if(busy||hairBusy||uniformChanging||downloadBusy||!editCache.current)return;
  const from=direction==='undo'?undoStackRef.current:redoStackRef.current;
  const to=direction==='undo'?redoStackRef.current:undoStackRef.current;
  // Skip clicks that did not actually modify the editor.
  let snap;
  const current=historySnapshot();
  while(from.length){const candidate=from.pop();if(candidate.master!==current.master||candidate.lock!==current.lock||historySignature(candidate)!==historySignature(current)){snap=candidate;break;}}
  if(!snap){historyRefresh();return;}
  to.push(current);if(to.length>60)to.shift();historyRefresh();
  beginOptionRender();editCache.current={...editCache.current,master:snap.master,lock:snap.lock};
  liveAdjustRef.current={...snap.adjust};setHeadAdjust({...snap.adjust});
  liveCollarWarpRef.current=snap.warp;setCollarWarp(snap.warp);
  liveCollarHeightRef.current=snap.height;setCollarHeight(snap.height);
  liveNeckAdjustRef.current={...snap.neck};setNeckAdjust({...snap.neck});
  ribbonRef.current=snap.ribbon;setRibbonId(snap.ribbonId);
  ribbonAdjustRef.current={...snap.ribbonAdjust};setRibbonAdjust({...snap.ribbonAdjust});
  collarPinRef.current=snap.pins;setCollarPinId(snap.pinId);
  collarPinAdjustRef.current={left:{...snap.pinAdjust.left},right:{...snap.pinAdjust.right},scale:snap.pinAdjust.scale||1};setCollarPinAdjust(collarPinAdjustRef.current);
  chestPinRef.current=snap.chestPin;setChestPinId(snap.chestPinId);chestPinAdjustRef.current={...snap.chestPinAdjust};setChestPinAdjust(chestPinAdjustRef.current);
  backgroundRef.current=snap.background;setBackgroundId(snap.backgroundId);setHairId(snap.hairId);
  setPlacementLocked(snap.placementLocked);setUniformCategory(snap.category);setGender(snap.gender);
  setLevel(snap.level);setSelectedStyle(snap.style);setSelectedJobTemplate(snap.job);
  setSelectedStudentTemplate(snap.student);if(snap.gown)setSelectedGownTemplate(snap.gown);setSelectedInteriorTemplate(snap.interior);
  setHeadPreviewLock(snap.lock);
  if(headMasterPreview)URL.revokeObjectURL(headMasterPreview);
  setHeadMasterPreview(URL.createObjectURL(snap.master));
  try{const seq=renderSeqRef.current;
   const out=await renderWithRibbon(snap.master,snap.lock,snap.adjust,snap.warp,snap.neck,snap.background);
   if(seq===renderSeqRef.current)showBlob(out);
  }catch(e){suppressUiError(e,'ย้อนกลับ/คืนค่าไม่สำเร็จ')}
 };
 const captureSliderPointer=e=>{
  if(e.target?.matches?.('input[type="range"]'))activeSliderPointersRef.current.add(e.pointerId);
  if(e.target?.closest?.('.head-adjust-row,.ribbon-option,.collar-pin-option,.background-swatch,.hair-card,.placement-lock-btn,.uniform-option,.uniform-card')||(e.target?.closest?.('.hero-preview')&&!e.target?.closest?.('button,input')&&!comparePreview)||e.target?.closest?.('.preview-floating-actions button[aria-label="รีเซ็ต"]'))rememberEdit();
 };

 const previewFrame=useRef(null);
 const previewDrawingRef=useRef(false);
 const previewDirtyRef=useRef(false);
 const previewEpochRef=useRef(0);
 // An option click replaces the displayed composite; do not leave the old live canvas over it.
 const beginOptionRender=()=>{
  clearTimeout(renderTimer.current);clearTimeout(finishTimer.current);
  previewEpochRef.current++;previewDirtyRef.current=false;
  if(previewFrame.current){cancelAnimationFrame(previewFrame.current);previewFrame.current=null}
  setLiveCanvasVisible(false);
  return ++renderSeqRef.current;
 };
 // V297: one preview frame at a time. Never queue a while-loop of stale
 // full composites behind pointer events; a released finger must remain responsive.
 const drawLivePreview=()=>{
  if(!editCache.current||!liveCanvasRef.current)return;
  previewDirtyRef.current=true;
  if(previewFrame.current||previewDrawingRef.current)return;
  previewFrame.current=requestAnimationFrame(async()=>{
   previewFrame.current=null;
   if(previewDrawingRef.current||!previewDirtyRef.current)return;
   previewDirtyRef.current=false;
   previewDrawingRef.current=true;
   const current=editCache.current,epoch=previewEpochRef.current;
   const canvas=liveCanvasRef.current;
   canvas.__editorGeneration=epoch;
   try{
    await renderAdjustedFinal(current.master,current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,{...liveNeckAdjustRef.current},backgroundRef.current,ribbonRef.current,{...ribbonAdjustRef.current},collarPinRef.current,{...collarPinAdjustRef.current},true,canvas,liveCollarHeightRef.current,chestPinRef.current,chestPinAdjustRef.current);
    if(epoch===previewEpochRef.current)setLiveCanvasVisible(true);
   }catch(e){suppressUiError(e,'แสดงภาพขณะลากไม่สำเร็จ')}
   finally{
    previewDrawingRef.current=false;
    if(previewDirtyRef.current)drawLivePreview();
   }
  });
 };
 const commitAdjust=()=>{
  if(placementLocked||!editCache.current)return;
  clearTimeout(finishTimer.current);
  if(activeSliderPointersRef.current.size)return;
  const seq=++renderSeqRef.current;
  finishTimer.current=setTimeout(async()=>{
   if(seq!==renderSeqRef.current||!editCache.current)return;
   const current=editCache.current;
   try{
    const out=await renderWithRibbon(current.master,current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,{...liveNeckAdjustRef.current},backgroundRef.current);
    // Invalidate old preview work rather than waiting on a render queue.
    if(seq===renderSeqRef.current){
     previewEpochRef.current++;previewDirtyRef.current=false;
     if(previewFrame.current){cancelAnimationFrame(previewFrame.current);previewFrame.current=null}
     if(liveCanvasRef.current)liveCanvasRef.current.__editorGeneration=previewEpochRef.current;
    }
    if(seq===renderSeqRef.current&&!activeSliderPointersRef.current.size){
     // Keep one visible rendering surface: switching canvas <-> img changes
     // rasterisation/scale and makes the portrait appear to zoom back and forth.
     showBlob(out);
     setLiveCanvasVisible(false);
    }
   }catch(e){if(seq===renderSeqRef.current)suppressUiError(e,'ปรับภาพไม่สำเร็จ')}
  },180);
 };
 finishSliderRef.current=commitAdjust;
 const paintHeadTransform=next=>{
  if(placementLocked)return;
  liveAdjustRef.current=next;setHeadAdjust(next);
  ++renderSeqRef.current;clearTimeout(finishTimer.current);
  drawLivePreview();
  // During a held pointer, commit once on release, not after every move.
  if(!gestureRef.current.drag)commitAdjust();
 };
 const scheduleAdjust=next=>paintHeadTransform(next);
 const sliderAdjust=next=>paintHeadTransform(next);
 const stepRangeValue=(value,delta,min,max)=>Math.max(min,Math.min(max,Math.round((Number(value)+delta)*1000)/1000));
 const stepHeadSlider=(key,delta,min,max)=>{const current=key==='scale'?headAdjust.scale*100:key==='x'?headAdjust.x*100:key==='y'?-headAdjust.y*100:(headAdjust.rotation||0);const next=Math.max(min,Math.min(max,Math.round((current+delta)*1000)/1000));sliderAdjust({...headAdjust,[key]:key==='scale'||key==='x'?next/100:key==='y'?-next/100:next});};
 const clampPreviewPan=(pan,zoom=previewZoom)=>{const stage=previewStageRef.current;const maxX=(stage?.clientWidth||0)*Math.abs(zoom-1)/2,maxY=(stage?.clientHeight||0)*Math.abs(zoom-1)/2;return{x:Math.max(-maxX,Math.min(maxX,pan.x)),y:Math.max(-maxY,Math.min(maxY,pan.y))}};
 const setPreviewViewZoom=next=>{const zoom=Math.max(.2,Math.min(2,next));setPreviewZoom(zoom);setPreviewPan(current=>clampPreviewPan(current,zoom))};
 const previewCanvasPoint=e=>{const rect=e.currentTarget.getBoundingClientRect(),lock=editCache.current?.lock;return !lock?null:{rect,lock,x:(e.clientX-rect.left)/rect.width*lock.W,y:(e.clientY-rect.top)/rect.height*lock.H}};
 const isHeadTouch=e=>{if(!b||comparePreview||placementLocked||optionTool!=='head')return false;const p=previewCanvasPoint(e);if(!p)return false;const {lock,x,y}=p,adj=liveAdjustRef.current,s=adj.scale||1,baseW=lock.headW*lock.scale,baseH=lock.headH*lock.scale,cx=lock.hX+baseW/2+(adj.x||0)*lock.W,cy=lock.hY+baseH/2+(adj.y||0)*lock.H;return x>=cx-baseW*s*.52&&x<=cx+baseW*s*.52&&y>=cy-baseH*s*.52&&y<=cy+baseH*s*.38};
 const beginViewGesture=e=>{e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture?.(e.pointerId);const v=viewGestureRef.current;if(!v.pointers)v.pointers=new Map();v.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(v.pointers.size===1){v.drag=true;v.pinch=false;v.x=e.clientX;v.y=e.clientY;v.startPan={...previewPan}}else{const pts=[...v.pointers.values()].slice(0,2);v.drag=false;v.pinch=true;v.distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);v.startZoom=previewZoom;v.startPan={...previewPan};v.midX=(pts[0].x+pts[1].x)/2;v.midY=(pts[0].y+pts[1].y)/2}};
 // V271: tap an existing image layer to open its own adjustment tab.
 // Use the same final-composite geometry as renderAdjustedFinal; do not change layer positions.
 const selectPreviewLayer=e=>{
  if(!b||comparePreview||busy||hairBusy||uniformChanging||downloadBusy||e.pointerType==='touch'&&!e.isPrimary)return false;
  const p=previewCanvasPoint(e);if(!p)return false;
  const {lock,x,y}=p;
  if(!/\/government-uniforms\//.test(lock.templatePath||'')){
   // The head tool is also available for non-government outfits.
   return selectPreviewHead(p);
  }
  const inside=(cx,cy,w,h)=>x>=cx-w/2&&x<=cx+w/2&&y>=cy-h/2&&y<=cy+h/2;
  const pins=collarPinRef.current,cp=collarPinAdjustRef.current;
  if(pins){
   const female=/\/government-uniforms\/female-/.test(lock.templatePath||'');
   const khaki=isKhakiUniform(lock.templatePath);
   const left=cp.left||{x:0,y:0},right=cp.right||{x:0,y:0};
   const anchors=khaki?khakiCollarPlacement(lock.templatePath):{left:female?.315:.455,right:female?.685:.545,y:.245,width:female?.078:.068};
   const w=lock.uW*anchors.width*(cp.scale||1),h=w*1.6;
   const yy=lock.uY+lock.uH*anchors.y;
   if(inside(lock.uX+lock.uW*(anchors.left+(left.x||0)),yy+lock.uH*(left.y||0),w*1.45,h*1.4)||
      inside(lock.uX+lock.uW*(anchors.right+(right.x||0)),yy+lock.uH*(right.y||0),w*1.45,h*1.4)){
    setOptionTool('pins');setPinKindTab('collar');setPinPanelTab('adjust');return true;
   }
  }
  if(chestPinRef.current){
   const khaki=isKhakiUniform(lock.templatePath);
   const anchor=khaki?khakiChestCenter(khakiCollarPlacement(lock.templatePath),{w:lock.uW,h:lock.uH}):{x:.28,y:.405};
   const v=chestPinAdjustRef.current,w=lock.uW*.073*(khaki?KHAKI_CHEST_SIZE_SCALE:1)*legacyChestRibbonScale(lock.templatePath)*(v.scale||1);
   if(inside(lock.uX+lock.uW*(anchor.x+(v.x||0)),lock.uY+lock.uH*(anchor.y+(v.y||0)),w*1.6,w*2.3)){
    setOptionTool('pins');setPinKindTab('chest');setPinPanelTab('adjust');return true;
   }
  }
  if(ribbonRef.current){
   const v=ribbonAdjustRef.current,w=lock.uW*.205*legacyChestRibbonScale(lock.templatePath)*(v.scale||1);
   const anchor=isKhakiUniform(lock.templatePath)?classicKhakiRibbonCenter(lock):{x:.73,centerY:.495+w/7/lock.uH};
   if(inside(lock.uX+lock.uW*(anchor.x+(v.x||0)),lock.uY+lock.uH*(anchor.centerY+(v.y||0)),w*1.2,w*.65)){
    if(optionTool==='ribbon')return false; // preserve the existing direct ribbon drag
    setOptionTool('ribbon');setRibbonPanelTab('adjust');return true;
   }
  }
  return selectPreviewHead(p);
 };
 const selectPreviewHead=({lock,x,y})=>{
  if(placementLocked)return false;
  const adj=liveAdjustRef.current,s=adj.scale||1,w=lock.headW*lock.scale*s,h=lock.headH*lock.scale*s;
  const cx=lock.hX+lock.headW*lock.scale/2+(adj.x||0)*lock.W;
  const cy=lock.hY+lock.headH*lock.scale/2+(adj.y||0)*lock.H;
  if(x<cx-w*.52||x>cx+w*.52||y<cy-h*.52||y>cy+h*.38)return false;
  if(optionTool==='head')return false; // keep existing hold-to-drag behavior once selected
  setOptionTool('head');return true;
 };
 const previewTapRef=useRef(null);
 // All touch pointers share one viewport pinch, regardless of the layer under either finger.
 const startPreviewPinch=e=>{
  const v=viewGestureRef.current,g=gestureRef.current,drag=ribbonDragRef.current;
  const points=new Map(v.pointers||[]);
  for(const [id,point] of g.pointers||[])points.set(id,point);
  if(drag)points.set(drag.id,{x:drag.lastX??drag.x,y:drag.lastY??drag.y});
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size<2)return false;
  e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture?.(e.pointerId);
  clearTimeout(g.holdTimer);g.holdTimer=null;g.pending=false;g.drag=false;g.pinch=false;
  g.pointers.clear();ribbonDragRef.current=null;previewTapRef.current=null;
  v.pointers=points;v.drag=false;v.pinch=true;v.wasPinch=true;
  const pts=[...points.values()].slice(0,2);
  v.distance=Math.max(1,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y));
  v.startZoom=previewZoom;v.startPan={...previewPan};
  v.midX=(pts[0].x+pts[1].x)/2;v.midY=(pts[0].y+pts[1].y)/2;
  return true;
 };
 const previewPointerDown=e=>{
  if(e.pointerType==='touch'){
   if(startPreviewPinch(e))return;
   previewTapRef.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  }
  if(e.pointerType!=='touch'&&selectPreviewLayer(e)){e.preventDefault();e.stopPropagation();return;}
  if(optionTool==='ribbon'&&ribbonRef.current&&b&&!comparePreview){
   const rect=e.currentTarget.getBoundingClientRect();
   const lock=editCache.current?.lock;
   if(!lock)return;
   const px=(e.clientX-rect.left)/rect.width*lock.W,py=(e.clientY-rect.top)/rect.height*lock.H;
   const v=ribbonAdjustRef.current,w=lock.uW*.205*legacyChestRibbonScale(lock.templatePath)*v.scale,h=w*(2/7);
   const anchor=isKhakiUniform(lock.templatePath)?classicKhakiRibbonCenter(lock):{x:.73,centerY:.495+h/2/lock.uH};
   const cx=lock.uX+lock.uW*(anchor.x+v.x),top=lock.uY+lock.uH*(anchor.centerY+v.y)-h/2;
   if(px<cx-w*.8||px>cx+w*.8||py<top-h||py>top+h*2){beginViewGesture(e);return}
   e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture?.(e.pointerId);
   ribbonDragRef.current={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,start:{...v}};return;
  }
  if(!isHeadTouch(e)){if(a||b)beginViewGesture(e);return}
  e.preventDefault();e.stopPropagation();
  e.currentTarget.setPointerCapture?.(e.pointerId);
  const g=gestureRef.current;
  if(!g.pointers)g.pointers=new Map();g.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(g.pointers.size===1){
   clearTimeout(g.holdTimer);g.drag=false;g.pending=true;g.primary=e.pointerId;
   g.x=g.downX=e.clientX;g.y=g.downY=e.clientY;g.startAdjust={...liveAdjustRef.current};g.pinch=false;
   g.holdTimer=setTimeout(()=>{
    const point=g.pointers?.get(g.primary);
    if(!g.pending||g.pinch||g.pointers?.size!==1||!point)return;
    g.pending=false;g.drag=true;g.x=point.x;g.y=point.y;g.startAdjust={...liveAdjustRef.current};
    navigator.vibrate?.(10);
   },320);
  }
 };
 const previewPointerMove=e=>{
  const v=viewGestureRef.current;
  if(previewTapRef.current?.id===e.pointerId&&Math.hypot(e.clientX-previewTapRef.current.x,e.clientY-previewTapRef.current.y)>8)previewTapRef.current.moved=true;
  if(v.pointers?.has(e.pointerId)){
   e.preventDefault();v.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(v.pointers.size>=2&&v.pinch){const pts=[...v.pointers.values()].slice(0,2),distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),midX=(pts[0].x+pts[1].x)/2,midY=(pts[0].y+pts[1].y)/2,zoom=Math.max(.2,Math.min(2,v.startZoom*distance/Math.max(1,v.distance)));setPreviewZoom(zoom);setPreviewPan(clampPreviewPan({x:v.startPan.x+(midX-v.midX),y:v.startPan.y+(midY-v.midY)},zoom))}
   else if(v.drag&&v.pointers.size===1){setPreviewPan(clampPreviewPan({x:v.startPan.x+(e.clientX-v.x),y:v.startPan.y+(e.clientY-v.y)},previewZoom))}
   return;
  }
  const drag=ribbonDragRef.current;
  if(drag&&drag.id===e.pointerId){drag.lastX=e.clientX;drag.lastY=e.clientY;e.preventDefault();const rect=e.currentTarget.getBoundingClientRect();const lock=editCache.current?.lock;if(lock)applyRibbonAdjust({...drag.start,x:drag.start.x+(e.clientX-drag.x)/rect.width*lock.W/lock.uW,y:drag.start.y+(e.clientY-drag.y)/rect.height*lock.H/lock.uH});return;}
  const g=gestureRef.current;if(!g.pointers?.has(e.pointerId)||(optionTool&&optionTool!=='head'))return;
  e.preventDefault();g.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const rect=e.currentTarget.getBoundingClientRect();
  if(g.pending&&e.pointerId===g.primary){if(Math.hypot(e.clientX-g.downX,e.clientY-g.downY)>10){clearTimeout(g.holdTimer);g.pending=false}return}
  else if(g.drag&&e.pointerId===g.primary){const next={...g.startAdjust,x:g.startAdjust.x+(e.clientX-g.x)/rect.width,y:g.startAdjust.y+(e.clientY-g.y)/rect.height};paintHeadTransform(next)}
 };
 const previewPointerUp=e=>{
  const tap=previewTapRef.current;
  if(tap?.id===e.pointerId){previewTapRef.current=null;if(!tap.moved&&e.type!=='pointercancel'&&!viewGestureRef.current.wasPinch){selectPreviewLayer(e)}}
  const v=viewGestureRef.current;
  if(v.pointers?.has(e.pointerId)){
   e.preventDefault();v.pointers.delete(e.pointerId);
   if(v.pointers.size===0){v.drag=false;v.pinch=false;v.wasPinch=false}
   else if(v.wasPinch){v.drag=false;v.pinch=false} // Lift remaining finger before starting a new gesture.
   else if(v.pointers.size===1){const [,point]=[...v.pointers.entries()][0];v.drag=true;v.pinch=false;v.x=point.x;v.y=point.y;v.startPan={...previewPan}}
   return;
  }
  if(ribbonDragRef.current?.id===e.pointerId){e.preventDefault();ribbonDragRef.current=null;commitAdjust();return;}
  const g=gestureRef.current;if(!g.pointers?.has(e.pointerId))return;
  e.preventDefault();clearTimeout(g.holdTimer);g.holdTimer=null;g.pointers.delete(e.pointerId);
  if(g.pointers.size===0){const changed=g.drag||g.pinch;g.drag=false;g.pending=false;g.pinch=false;if(changed)commitAdjust()}
  else if(g.pointers.size===1){g.drag=false;g.pending=false;g.pinch=false;g.primary=[...g.pointers.keys()][0]}
 };
 // V298: the empty area surrounding the portrait participates in the same
 // two-finger gesture. Controls keep their own pointer handling untouched.
 const isPreviewControl=e=>!!e.target?.closest?.('button,input,select,textarea,a,[role="button"],.tool-choice-sheet,.process-option-bar,.preview-floating-actions,.image-progress-overlay');
 const previewAreaPointerDown=e=>{
  if(!a&&!b||e.pointerType!=='touch'||e.target?.closest?.('.hero-preview')||isPreviewControl(e))return;
  if(startPreviewPinch(e))return;
  // Track the first finger outside the frame, so the next finger (even inside)
  // can immediately convert the gesture into a pinch.
  beginViewGesture(e);
 };
 const previewAreaPointerMove=e=>{
  if(e.target?.closest?.('.hero-preview')||!viewGestureRef.current.pointers?.has(e.pointerId))return;
  previewPointerMove(e);
 };
 const previewAreaPointerUp=e=>{
  if(e.target?.closest?.('.hero-preview')||!viewGestureRef.current.pointers?.has(e.pointerId))return;
  previewPointerUp(e);
 };
 const previewWheel=e=>{if(a||b){e.preventDefault();setPreviewViewZoom(previewZoom*Math.exp(-e.deltaY*.0015))}};
 // Kept only for compatibility with the hidden legacy row in this build.
 const lockPlacement=()=>{};
 const unlockPlacement=()=>{};
 const hairResultMode=(id,portraitMode)=>PRODUCTION_HAIR_CATALOG.find(h=>h.id===id)?.gender||portraitMode||firstUploadedPhotoRef.current?.idpromPortraitMode||(/female|woman|women/i.test(editCache.current?.lock?.templatePath||activeUniformTemplate)?'female':/male|man|men/i.test(editCache.current?.lock?.templatePath||activeUniformTemplate)?'male':'female');
 const hairResultKey=(id,portraitMode,femaleEyeStyle,outfitReferencePath)=>{
  const source=firstUploadedPhotoRef.current,mode=hairResultMode(id,portraitMode);
  const finishStyle=mode==='female'?portraitFinishChoice(femaleEyeStyle,source?.idpromFemaleEyeStyle):'natural';
  const makeupKey=mode==='female'&&finishStyle==='makeup'?'upload-adaptive-korean-v1':'';
  return JSON.stringify([...thaiFemaleGuideCacheRevision(!englishPreviewEnabled(),mode,outfitReferencePath??editCache.current?.lock?.templatePath??activeUniformTemplate),...maleLabCacheRevision(true,mode),...(mode==='male'?academicUniformDetailsRevision(outfitReferencePath??editCache.current?.lock?.templatePath??activeUniformTemplate):[]),...(!englishPreviewEnabled()&&mode==='female'?[FEMALE_EXACT_PROMPT_VERSION]:[]),...(!englishPreviewEnabled()&&mode==='female'?[THAI_FEMALE_HEAD_SIZE_VERSION]:[]),mode==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(id),mode,id||'original',...(mode==='female'&&finishStyle==='makeup'?[MAKEUP_STUDIO_RETOUCH_VERSION]:[]),finishStyle==='makeup'?'makeup-source-eye-lock-v32-no-local-tone':finishStyle==='soft-rosy-v1'?'soft-rosy-v1-soft-radiance-korean-brows-v7':finishStyle,mode==='male'?'shave-v19-measured-roll':'unchanged',makeupKey?'female-makeup-reference-v1:'+makeupKey:'no-makeup-reference',...(mode==='male'||['korean-rosy-v1','soft-rosy-v1'].includes(finishStyle)?[outfitReferencePath??editCache.current?.lock?.templatePath??activeUniformTemplate??'']:[]),...(mode==='female'&&finishStyle==='natural'?[NATURAL_STUDIO_SKIN_VERSION]:[]),...(mode==='female'?[ORIGINAL_PORTRAIT_AI_VERSION]:[])]);
 };
 const hairResultScope=()=>JSON.stringify([currentResultCacheScope(),privateTrialRequested()]);
 const rememberHairResult=(id,master,portraitMode,femaleEyeStyle,outfitReferencePath)=>{
  const key=hairResultKey(id,portraitMode,femaleEyeStyle,outfitReferencePath),previous=hairResultCacheRef.current.get(key),scope=hairResultScope();
  const entry={master,lock:editCache.current?.lock,sourcePhoto:firstUploadedPhotoRef.current,scope,jobId:currentOutputJobRef.current,isTrial:currentOutputTrialRef.current,studioTrial:studioTrialRef.current,confirmed:Boolean(previous?.confirmed&&previous.master===master&&previous.sourcePhoto===firstUploadedPhotoRef.current&&previous.scope===scope&&previous.jobId===currentOutputJobRef.current)};
  if(!englishPreviewEnabled()&&hairResultMode(id,portraitMode)==='female')return entry;
  hairResultCacheRef.current.set(key,entry);
  // Exact processed-result history is keyed by AI job, not by hairstyle.
  // Several distinct jobs can legitimately share hair/finish choices; the
  // native Undo/Redo buttons must restore EACH accepted image's own pixels.
  if(entry.jobId&&entry.master&&entry.lock){
   processedStudioHistoryRef.current.delete(entry.jobId);
   processedStudioHistoryRef.current.set(entry.jobId,entry);
   while(processedStudioHistoryRef.current.size>25)processedStudioHistoryRef.current.delete(processedStudioHistoryRef.current.keys().next().value);
  }
  return entry;
 };
 const rememberRestoredHairResult=head=>{
  const source=firstUploadedPhotoRef.current;let master=editCache.current?.master;
  if(!source||!head)return;
  const localHair=head.freeHairBaseOriginal===true||isFreeFemaleHair(head.hairId),id=localHair?'':head.hairId;
  const mode=hairResultMode(id,head.portraitMode);
  const finishStyle=mode==='female'?portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle):'natural';
  source.idpromPortraitMode=mode;source.idpromFemaleEyeStyle=finishStyle;
  if(!englishPreviewEnabled()&&mode==='female')return;
  if(mode==='female'&&!englishPreviewEnabled()&&isThaiOutfitPath(editCache.current?.lock?.templatePath)&&head.hairReferenceContractVersion!==FEMALE_EXACT_PROMPT_VERSION)return;
  // Keep older work visible, but do not label old hair/neck pixels as a newly
  // repaired cached result when the user selects that hairstyle again.
  if(mode==='female'&&head.hairPolicyVersion!==HAIR_DESIGN_VERSION+'-female-reference-v1')return;
  if(mode==='male'&&id&&id!=='original'&&head.hairPolicyVersion!==maleHairPolicyVersion(id))return;
  // Older saved soft-rosy heads remain visible, but are not the revised finish.
  if(finishStyle==='soft-rosy-v1'&&head.softRosyFinishVersion!=='soft-radiance-korean-brows-v7')return;
  // Keep older natural work visible without treating it as the revised skin finish.
  if(mode==='female'&&finishStyle==='natural'&&head.naturalStudioSkinVersion!==NATURAL_STUDIO_SKIN_VERSION)return;
  if(mode==='female'&&!hasOriginalPortraitAiFinish(head,finishStyle))return;
  if(!master||!head.jobId||head.jobId!==currentOutputJobRef.current)return;
  // A free PNG style stores a cleaned head separately from its untouched AI
  // base. Cache that base so a later local refit keeps ears and inner hair.
  if(head.freeHairBaseOriginal===true||localHair){
   const original=head.hairOriginalSource;
   if(typeof original!=='string'||original.length>32*1024*1024)return;
   const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(original);
   if(!match)return;
   try{const binary=atob(match[2]);if(!binary.length)return;const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);master=new Blob([bytes],{type:'image/'+match[1]})}catch{return}
  }
  // Only the recorded current natural finish can carry its marker into a restored
  // processed master. Never attach processed-finish metadata to the original upload.
  if(mode==='female'&&finishStyle==='natural'&&head.naturalStudioSkinVersion===NATURAL_STUDIO_SKIN_VERSION){if(master===source)master=master.slice(0,master.size,master.type);master.idpromNaturalStudioSkinVersion=NATURAL_STUDIO_SKIN_VERSION;}
  if(mode==='female'&&(hasCurrentStudioSkin(head,finishStyle)||hasOriginalPortraitAiFinish(head,finishStyle))){if(master===source)master=master.slice(0,master.size,master.type);master.idpromStudioSkinVersion=head.studioSkinVersion;if(head.studioCosmeticsVersion)master.idpromStudioCosmeticsVersion=head.studioCosmeticsVersion;delete master.idpromStudioMakeupVersion;if(head.studioMakeupVersion)master.idpromStudioMakeupVersion=head.studioMakeupVersion;if(sharedStudioSkinSource(head)){master.idpromStudioSkinBaseSource=head.studioSkinBaseSource;if(head.aiMakeupSource)master.idpromAiMakeupSource=head.aiMakeupSource;if(head.sharedPortraitBaseVersion)master.idpromSharedPortraitBaseVersion=head.sharedPortraitBaseVersion;if(head.studioSkinGeometry)master.idpromStudioSkinGeometry=head.studioSkinGeometry;}}
  // Reopened work already has an accepted visible result. Remember that exact
  // current variant so switching back to it does not submit the upload again.
  const entry=rememberHairResult(id,master,mode,finishStyle);entry.confirmed=true;
  if(head.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
   const template=head.generatedOutfitTemplate||editCache.current?.lock?.templatePath;
   if(template)fullPortraitHairHistoryRef.current.remember({source,scope:hairResultScope(),template,mode,hair:id||'',finish:finishStyle,version:JSON.stringify([hairResultKey(id,mode,finishStyle,template),THAI_COLLARLESS_VERSION,'complete-garment-rear-hair-v2']),master,lock:editCache.current.lock,jobId:head.jobId,isTrial:entry.isTrial,femaleFinishSingleVersion:head.femaleFinishSingleVersion,qualityReviewNeeded:head.qualityReviewNeeded});
  }

 };
 const restoreHairResultRights=async cached=>{
  const verified=await verifyOutputRights(cached.jobId);
  if(verified.checked===false)throw Error(verified.message);
  const isTrial=!verified.unlocked;
  currentOutputJobRef.current=cached.jobId;currentOutputTrialRef.current=isTrial;
  studioTrialRef.current=isTrial;setOutputJobId(cached.jobId);setTrialPreview(isTrial);
 };
 const cachedHairResult=(id,portraitMode,femaleEyeStyle,outfitReferencePath)=>{
  if(!englishPreviewEnabled()&&hairResultMode(id,portraitMode)==='female')return null;
  let entry=hairResultCacheRef.current.get(hairResultKey(id,portraitMode,femaleEyeStyle,outfitReferencePath));
  // Do not substitute the older Natural-only browser renderer for requested AI Makeup.
  const requestedFinish=portraitFinishChoice(femaleEyeStyle,firstUploadedPhotoRef.current?.idpromFemaleEyeStyle);
  if(requestedFinish==='makeup'&&entry&&sharedStudioSkinSource(entry.master)&&!entry.master.idpromAiMakeupSource&&!entry.master.idpromMakeupPolicyVersion)entry=null;
  if(!entry&&hairResultMode(id,portraitMode)==='female'&&requestedFinish!=='makeup'){
   for(const style of ['natural','makeup','korean-rosy-v1','soft-rosy-v1']){const candidate=hairResultCacheRef.current.get(hairResultKey(id,portraitMode,style,outfitReferencePath));if(candidate?.confirmed&&sharedStudioSkinSource(candidate.master)){entry=candidate;break}}
  }
  return entry?.confirmed&&(hairResultMode(id,portraitMode)!=='female'||(sharedStudioSkinSource(entry.master)||hasOriginalPortraitAiFinish(entry.master,portraitFinishChoice(femaleEyeStyle,firstUploadedPhotoRef.current?.idpromFemaleEyeStyle))))&&entry.sourcePhoto===firstUploadedPhotoRef.current&&entry.scope===hairResultScope()&&!(activeProcessOperation?.cancelled&&entry.jobId===activeProcessOperation.jobId)?entry:null;
 };
 const cachedFullPortraitResult=(id,portraitMode,femaleEyeStyle,template)=>{
  const source=firstUploadedPhotoRef.current,mode=hairResultMode(id,portraitMode);
  if(!englishPreviewEnabled()&&mode==='female')return null;
  const finish=mode==='female'?portraitFinishChoice(femaleEyeStyle,source?.idpromFemaleEyeStyle):'natural';
  const saved=fullPortraitHairHistoryRef.current.find({
   source,scope:hairResultScope(),template:template||editCache.current?.lock?.templatePath||activeUniformTemplate||'',
   mode,hair:id||'',finish,version:JSON.stringify([hairResultKey(id,mode,finish,template),THAI_COLLARLESS_VERSION,'complete-garment-rear-hair-v2'])
  });
  if(saved&&mode==='female'&&!englishPreviewEnabled()&&isThaiOutfitPath(template||editCache.current?.lock?.templatePath)&&(saved.master?.idpromMakeupPolicyVersion!==FEMALE_EXACT_PROMPT_VERSION||saved.master?.idpromFemalePromptCacheKey!==femalePromptCacheKeyForOutfit(template||editCache.current?.lock?.templatePath)))return null;
  return saved;
 };
 const canReuseHair=(id,portraitMode,femaleEyeStyle,template)=>{
  // A baked-in outfit must reuse the EXACT old outfit+hair+finish, not a
  // head-only hairstyle with a similar name or a different uniform.
  const full=editCache.current?.master?.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION;
  return Boolean(cachedFullPortraitResult(id,portraitMode,femaleEyeStyle,template)||
   (!full&&cachedHairResult(id,portraitMode,femaleEyeStyle,template)));
 };
 const changeHair=async id=>changeHairForStudio(id);
 const fitChangedHairMaster=async(master,previous,template)=>{
  if(master.idpromMaleLabProcessVersion===MALE_LAB_PROCESS_VERSION||['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(master.idpromEnglishFramingVersion)&&master.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION)return (await composePortrait(master,{scale:1,x:0,y:0},template,{placementOnly:true})).lock;
  const base=sharedStudioSkinSource(master);if(base&&base===sharedStudioSkinSource(previous.master))return previous.lock;
  if(master.idpromStudioSkinVersion===ORIGINAL_PORTRAIT_AI_VERSION&&previous.lock.femaleHeadFitVersion!=='female-collar-v1'){return (await composePortrait(master,{scale:1,x:0,y:0},template,{placementOnly:true})).lock;}
  const oldBase=portraitGeometryBases.get(previous.master)||previous.master,newBase=portraitGeometryBases.get(master)||master;
  const [oldImage,newImage]=await Promise.all([decodedPortraitImage(oldBase),decodedPortraitImage(newBase)]);
  const [oldFace,newFace]=await Promise.all([portraitFaceLandmarks(oldBase,oldImage),portraitFaceLandmarks(newBase,newImage)]);
  return fitHairMasterFrame(previous.lock,{width:oldImage.naturalWidth,height:oldImage.naturalHeight,face:oldFace},{width:newImage.naturalWidth,height:newImage.naturalHeight,face:newFace});
 };
 const changeHairForStudio=async (id,portraitMode,{studioOnly=false,femaleEyeStyle,sourceJobId,outfitReferencePath,restoreOnly=false}={})=>{
  const mayRestore=englishPreviewEnabled()||restoreOnly;
  if(cancellationStillUnwinding()&&!(mayRestore&&cachedHairResult(id,portraitMode,femaleEyeStyle,outfitReferencePath))){setMsg(pendingCancelMessage());return}
  if(hairRequestRef.current||hairBusy||busy)return;
  if(!editCache.current)return;
  const firstUploadedPhoto=firstUploadedPhotoRef.current,requestScope=hairResultScope();
  if(!firstUploadedPhoto){setMsg('ไม่พบรูปที่อัปโหลดครั้งแรก กรุณาเพิ่มรูปใหม่');return;}
  // Re-run the SAME first-processing pipeline from the untouched uploaded File.
  // Never send the previously AI-generated head or the completed uniform portrait
  // to the hairstyle-only endpoint: it can alter identity and leave old hair behind.
  // Resolve the requested finish before lookup; the source's selected finish
  // changes only after the exact new layer has been delivered successfully.
  const finishStyle=hairResultMode(id,portraitMode)==='female'?portraitFinishChoice(femaleEyeStyle,firstUploadedPhoto.idpromFemaleEyeStyle):'natural';
  const freeOppositeFinish=Boolean(portraitMode==='female'&&sourceJobId&&id===hairId&&editCache.current?.master?.idpromFemaleFinishSingleVersion===FEMALE_SINGLE_FINISH_VERSION&&finishStyle!==portraitFinishChoice(firstUploadedPhoto.idpromFemaleEyeStyle));
  const cached=mayRestore?cachedHairResult(id,portraitMode,finishStyle,outfitReferencePath):null;
  const template=outfitReferencePath||editCache.current.lock.templatePath||activeUniformTemplate;
  if(cached)activeProcessOperation=createPortraitOperation({scope:portraitOperationScope(),settled:true});
  const snap={adjust:{...liveAdjustRef.current},collarWarp:liveCollarWarpRef.current,collarHeight:liveCollarHeightRef.current,neckAdjust:{...liveNeckAdjustRef.current}};
  hairRequestRef.current=true;setHairGenerating(!cached);setHairBusy(true);if(!cached)beginProgress('กำลังประมวลผลทรงผมใหม่');setMsg(cached?'กำลังเปลี่ยนเป็นทรงที่เคยสร้างไว้…':'กำลังสร้างทรงผมจากรูปต้นฉบับ…');
  let completed=false,failureStage='prepare_input';
  try{
   let nextMaster,generatedResult=null;
   if(cached){nextMaster=cached.master;if(nextMaster.idpromEnglishFramingVersion!=='seedream-lab-preframed-v1'&&sharedStudioSkinSource(nextMaster)&&(!hasOriginalPortraitAiFinish(nextMaster,finishStyle)||portraitMakeupNeedsUpdate(nextMaster))){const base=nextMaster;nextMaster=await finishSharedStudioSkin(base,{style:finishStyle,prepare:prepareSharedPortraitMakeup,toBlob:canvasPng,signal:{get aborted(){return Boolean(activeProcessOperation?.cancelled)}}});portraitGeometryBases.set(nextMaster,portraitGeometryBases.get(base)||base)}}else{
     // Only the untouched first upload is submitted for the new hairstyle.
     const aiHeadNeck=await aiFinishPortrait(firstUploadedPhoto,id||'',{portraitMode,femaleEyeStyle:finishStyle,maleHairReplacement:/^manhair-\d{2}$/.test(id||''),creditKind:'hairstyle',sourceJobId,freeOppositeFinish,templatePath:template,onJobStatus:(status,stage)=>{if(status==='queued')setProgressStage(18,'กำลังรอคิว');else if(stage==='matting')setProgressStage(65,'กำลังแยกพื้นหลัง');else if(stage==='edges')setProgressStage(78,'กำลังเก็บขอบ');else if(stage==='makeup')setProgressStage(85,'กำลังเตรียมภาพแต่งหน้า');else if(status==='processing')setProgressStage(42,'กำลังปรับทรงผมและผิว')}});
     generatedResult=aiHeadNeck;
     if(!studioOnly&&aiHeadNeck?.idpromTrial){studioTrialRef.current=true;setTrialPreview(true);}
     setProgressStage(60,'กำลังรับภาพพื้นหลังโปร่งใส');
     const transparent=aiHeadNeck;
     setProgressStage(76,'กำลังเตรียมภาพที่ประมวลผลแล้ว');
     failureStage='prepare_result';nextMaster=await finishFirstPortraitMaster(transparent);
     // Match the female hairstyle pipeline: use one coherent AI output layer.
     // Do not paste a second face over the new male hairline: the overlapping
     // face stencil produced the visible forehead patch / mask-shaped seam.
     assertProcessActive();if(!studioOnly)rememberHairResult(id,nextMaster,portraitMode,finishStyle,outfitReferencePath);
   }
   if(!cached)setProgressStage(88,'กำลังประกอบกับชุดเดิม');
   const current=editCache.current;
   if(!current)throw Error('ไม่พบภาพที่กำลังแก้ไข');
   failureStage='fit_hair';const nextLock=await fitChangedHairMaster(nextMaster,current,template);
   if(studioOnly){
    // Do not replace App's master or populate reusable results until Studio has
    // decoded/hydrated the exact selected result and delivery is confirmed.
    const operation=activeProcessOperation,jobId=cached?.jobId||generatedResult?.idpromJobId;
    if(!jobId)throw Error('ไม่ได้รับหมายเลขผลลัพธ์ทรงผม');
    const cachedRights=cached?await verifyOutputRights(jobId):null;
    if(cachedRights?.checked===false)throw Error(cachedRights.message);
    const isTrial=cached?!cachedRights.unlocked:Boolean(generatedResult.idpromTrial);
    assertProcessActive(operation);
    let committed=false;
    const commit=()=>{
     if(committed)return;
     if(activeProcessOperation!==operation||firstUploadedPhotoRef.current!==firstUploadedPhoto||hairResultScope()!==requestScope)throw Error('บัญชี รูปต้นฉบับ หรืองานเปลี่ยนแล้ว กรุณาเลือกใหม่');
     assertProcessActive(operation);
     beginOptionRender();editCache.current={...current,master:nextMaster,lock:nextLock};
     currentOutputJobRef.current=jobId;currentOutputOwnerRef.current={jobId,walletId:currentWalletId()};currentOutputTrialRef.current=isTrial;studioTrialRef.current=isTrial;
     setOutputJobId(jobId);setTrialPreview(isTrial);setHairId(id||'');
     if(hairResultMode(id,portraitMode)==='female')firstUploadedPhoto.idpromFemaleEyeStyle=finishStyle;
     const entry=rememberHairResult(id,nextMaster,portraitMode,finishStyle,outfitReferencePath);entry.confirmed=true;
     committed=true;
    };
    completed=true;
    return {reused:Boolean(cached||generatedResult?.idpromReused),master:nextMaster,lock:nextLock,jobId,isTrial,fullEdit:cached?Boolean(cachedRights.fullEdit):Boolean(generatedResult.idpromFullEdit),hairId:id||'',commit};
   }
   const out=studioOnly?null:await renderWithRibbon(nextMaster,nextLock,snap.adjust,snap.collarWarp,snap.neckAdjust,backgroundRef.current);
   if(!cached)assertProcessActive();
   // The old editor canvas may otherwise cover the newly generated PNG.
   beginOptionRender();
   editCache.current={...current,master:nextMaster,lock:nextLock};
   liveAdjustRef.current={...snap.adjust};setHeadAdjust({...snap.adjust});
   liveCollarWarpRef.current=snap.collarWarp;setCollarWarp(snap.collarWarp);liveCollarHeightRef.current=snap.collarHeight;setCollarHeight(snap.collarHeight);
   liveNeckAdjustRef.current={...snap.neckAdjust};setNeckAdjust({...snap.neckAdjust});
   if(!studioOnly){if(headMasterPreview)URL.revokeObjectURL(headMasterPreview);setHeadMasterPreview(URL.createObjectURL(nextMaster));setHeadPreviewLock(nextLock);}
   if(cached)await restoreHairResultRights(cached);
   else setProgressStage(97,'กำลังแสดงผลทรงผมใหม่');
   if(hairResultMode(id,portraitMode)==='female')firstUploadedPhoto.idpromFemaleEyeStyle=finishStyle;
   if(out)showBlob(out);setHairId(id);setMsg(cached?'เปลี่ยนเป็นทรงที่เคยสร้างไว้แล้ว · ไม่ใช้เครดิต':'เปลี่ยนทรงผมจากภาพต้นฉบับแล้ว');completed=true;
  }catch(e){if(e.code!=='USER_CANCELLED'&&!e.idpromProcessStage)e.idpromProcessStage=e.stage||failureStage;setMsg(PROCESS_FAILURE_MESSAGE);if(studioOnly)throw e}
  finally{try{if(!cached){if(!completed)await finishProgress(false);else if(!studioOnly)await finishProgress(true);}}finally{hairRequestRef.current=false;setHairGenerating(false);setHairBusy(false)}}
  return completed?{reused:Boolean(cached)}:false;
 };
 const downloadHairDonor=async()=>{
  if(!await requireOutputAccess())return;
  const blob=lastHairDonorRef.current;
  if(!blob){setMsg('ยังไม่มีภาพทรงผมจาก AI ให้ตรวจ');return;}
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='selected-hair-ai-v100.png';document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 const downloadCleanHead=async()=>{
  if(!await requireOutputAccess())return;
  const prepared=preparedHairBaseRef.current;
  if(!prepared?.blob){setMsg('ยังไม่มีภาพฐาน Clean Head — ล็อกตำแหน่งและลองเลือกทรงผมก่อน');return;}
  const url=URL.createObjectURL(prepared.blob),link=document.createElement('a');
  link.href=url;link.download='clean-head-master-v100.png';document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 const applyRibbonAdjust=next=>{
  const v={x:Math.max(-.35,Math.min(.35,next.x)),y:Math.max(-.35,Math.min(.35,next.y)),scale:Math.max(.45,Math.min(2,next.scale))};
  ribbonAdjustRef.current=v;setRibbonAdjust(v);drawLivePreview();
  if(!ribbonDragRef.current)commitAdjust();
 };
 const selectRibbon=async option=>{
  if(busy||hairBusy||downloadBusy)return;
  const previous=ribbonRef.current,previousId=ribbonId,previousAdjust=ribbonAdjustRef.current;
  ribbonRef.current=option?.src||null;setRibbonId(option?.id||'');
  if(!editCache.current)return;
  if(option&&isKhakiUniform(editCache.current.lock.templatePath)){
   ribbonAdjustRef.current={x:0,y:0,scale:previousAdjust.scale};
   setRibbonAdjust(ribbonAdjustRef.current);
  }
  const seq=beginOptionRender();
  // Keep the sharp composite visible until the full-resolution ribbon render is ready.
  try{
   const out=await renderWithRibbon(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,liveNeckAdjustRef.current,backgroundRef.current);
   finishPinRender(seq,out);
  }catch(e){if(seq===renderSeqRef.current){ribbonRef.current=previous;setRibbonId(previousId);ribbonAdjustRef.current=previousAdjust;setRibbonAdjust(previousAdjust);suppressUiError(e,'เปลี่ยนแพรแถบไม่สำเร็จ')}}
 };
 // Pin selection keeps the current sharp image until the full composite is ready.
 // Invalidate pending previews so an older low-resolution frame cannot cover it.
 const finishPinRender=(seq,out)=>{
  if(seq!==renderSeqRef.current)return false;
  previewEpochRef.current++;previewDirtyRef.current=false;
  if(previewFrame.current){cancelAnimationFrame(previewFrame.current);previewFrame.current=null}
  if(liveCanvasRef.current)liveCanvasRef.current.__editorGeneration=previewEpochRef.current;
  showBlob(out);setLiveCanvasVisible(false);
  return true;
 };
 const classicCollarPins=collarPinsForUniform(editCache.current?.lock?.templatePath||activeUniformTemplate,COLLAR_PIN_OPTIONS);
 const clearIncompatibleCollarPins=template=>{
  if(collarPinRef.current&&!collarPinPairForUniform(template,collarPinRef.current)){collarPinRef.current=null;setCollarPinId('')}
 };
 const selectCollarPins=async option=>{
  if(busy||hairBusy||downloadBusy||uniformChanging||option&&!classicCollarPins.some(pin=>pin.id===option.id))return;
  const previous=collarPinRef.current,previousId=collarPinId;
  collarPinRef.current=option?{left:option.left,right:option.right}:null;setCollarPinId(option?.id||'');
  if(!editCache.current){setMsg('');return;}
  const seq=beginOptionRender();
  try{
   const out=await renderWithRibbon(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,liveNeckAdjustRef.current,backgroundRef.current);
   if(finishPinRender(seq,out))setMsg('');
  }catch(e){if(seq===renderSeqRef.current){collarPinRef.current=previous;setCollarPinId(previousId);suppressUiError(e,'วางเข็มไม่สำเร็จ')}}
 };
 const applyCollarPinAdjust=next=>{
  const clampSide=side=>({x:Math.max(-.2,Math.min(.2,side?.x||0)),y:Math.max(-.2,Math.min(.2,side?.y||0))});
  const v={left:clampSide(next.left),right:clampSide(next.right),scale:Math.max(.5,Math.min(2,next.scale||1))};
  collarPinAdjustRef.current=v;setCollarPinAdjust(v);drawLivePreview();commitAdjust();
 };
 const selectChestPin=async option=>{
  if(busy||hairBusy||downloadBusy)return;
  rememberEdit();const previous=chestPinRef.current,previousId=chestPinId;
  chestPinRef.current=option?.src||null;setChestPinId(option?.id||'');
  if(!editCache.current)return;
  const seq=beginOptionRender();
  try{const out=await renderWithRibbon(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,liveNeckAdjustRef.current,backgroundRef.current);
   finishPinRender(seq,out);
  }catch(e){if(seq===renderSeqRef.current){chestPinRef.current=previous;setChestPinId(previousId);suppressUiError(e,'วางเข็มติดอกไม่สำเร็จ')}}
 };
 const applyChestPinAdjust=next=>{
  const v={x:Math.max(-.35,Math.min(.35,next.x)),y:Math.max(-.35,Math.min(.35,next.y)),scale:Math.max(.45,Math.min(2,next.scale))};
  chestPinAdjustRef.current=v;setChestPinAdjust(v);drawLivePreview();commitAdjust();
 };
 const pinSlider=(label,value,min,max,step,change)=> <div className="head-adjust-row pin-control">
  <div className="pin-control-title"><span>{label}</span><output>{value>0&&min<0?'+':''}{Math.round(value)}%</output></div>
  <div className="pin-control-track"><button type="button" className="pin-step" aria-label={`ลด${label}`} onClick={()=>change(Number(stepRangeValue(value,-step,min,max)))}>−</button><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>change(Number(e.target.value))}/><button type="button" className="pin-step" aria-label={`เพิ่ม${label}`} onClick={()=>change(Number(stepRangeValue(value,step,min,max)))}>+</button></div>
 </div>;
 const chestPinControls=()=> <div className="pin-controls" role="group" aria-label="ปรับเข็มติดอก">{!chestPinId?<div className="ribbon-adjust-empty">เลือกเข็มติดอกก่อนปรับตำแหน่ง</div>:<>
  {pinSlider('ซ้าย–ขวา',chestPinAdjust.x*100,-35,35,.5,v=>applyChestPinAdjust({...chestPinAdjust,x:v/100}))}
  {pinSlider('ขึ้น–ลง',-chestPinAdjust.y*100,-35,35,.5,v=>applyChestPinAdjust({...chestPinAdjust,y:-v/100}))}
  {pinSlider('ขนาด',chestPinAdjust.scale*100,45,200,1,v=>applyChestPinAdjust({...chestPinAdjust,scale:v/100}))}
  <button type="button" className="pin-reset" onClick={()=>{rememberEdit();applyChestPinAdjust({x:0,y:0,scale:1})}}>คืนค่าเข็มติดอก</button>
 </>}</div>;
 const collarPinControls=()=>{if(!collarPinId)return <div className="ribbon-adjust-empty">เลือกเข็มก่อนปรับตำแหน่ง</div>;const side=pinAdjustTab==='right'?'right':'left',value=collarPinAdjust[side];return <div className="pin-controls" role="group" aria-label="ปรับเข็มปกคอ">
  <div className="pin-adjust-tabs" role="group" aria-label="ส่วนที่ต้องการปรับ">{[['left','เข็มซ้าย'],['right','เข็มขวา'],['scale','ขนาดคู่']].map(([id,label])=><button type="button" key={id} aria-pressed={pinAdjustTab===id} className={pinAdjustTab===id?'active':''} onClick={()=>setPinAdjustTab(id)}>{label}</button>)}</div>
  {pinAdjustTab==='scale'?pinSlider('ขนาดเข็มทั้งสองข้าง',(collarPinAdjust.scale||1)*100,50,200,1,v=>applyCollarPinAdjust({...collarPinAdjust,scale:v/100})):<>
   {pinSlider('ซ้าย–ขวา',value.x*100,-20,20,.5,v=>applyCollarPinAdjust({...collarPinAdjust,[side]:{...value,x:v/100}}))}
   {pinSlider('ขึ้น–ลง',-value.y*100,-20,20,.5,v=>applyCollarPinAdjust({...collarPinAdjust,[side]:{...value,y:-v/100}}))}
  </>}
  <button type="button" className="pin-reset" onClick={()=>{rememberEdit();applyCollarPinAdjust(pinAdjustTab==='scale'?{...collarPinAdjust,scale:1}:{...collarPinAdjust,[side]:{x:0,y:0}})}}>คืนค่า{pinAdjustTab==='scale'?'ขนาดคู่':side==='left'?'เข็มซ้าย':'เข็มขวา'}</button>
 </div>};
 const selectBackground=async option=>{
  if(busy||hairBusy||downloadBusy)return;
  const previousPath=backgroundRef.current,previousId=backgroundId;
  backgroundRef.current=option.src;setBackgroundId(option.id);
  if(!editCache.current)return;
  const seq=beginOptionRender();
  try{
   const out=await renderWithRibbon(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,liveNeckAdjustRef.current,option.src);
   if(seq===renderSeqRef.current)showBlob(out);
  }catch(e){if(seq===renderSeqRef.current){backgroundRef.current=previousPath;setBackgroundId(previousId);drawLivePreview();suppressUiError(e,'เปลี่ยนพื้นหลังไม่สำเร็จ')}}
 };
 const commitUniformSelection=option=>{
  if(option.cat==='job')setSelectedJobTemplate(option.template);
  if(option.cat==='student')setSelectedStudentTemplate(option.template);
  if(option.cat==='gown')setSelectedGownTemplate(option.template);
  if(option.cat==='government'&&option.gender==='male')setSelectedInteriorTemplate(option.template);
  setUniformCategory(option.cat);if(option.gender)setGender(option.gender);if(option.level)setLevel(option.level);setSelectedStyle(option.title||option.name);
 };
 const selectProcessedUniform=async option=>{
  if(cancellationStillUnwinding()){setMsg(pendingCancelMessage());return}
  if(!allowTemplate(option.template))return;
  if(busy||hairBusy||downloadBusy||uniformChanging)return;
  if(!editCache.current){
   clearIncompatibleCollarPins(option.template);
   commitUniformSelection(option);
   setMsg('');
   return;
  }
  const previousLock=editCache.current.lock;
  setUniformChanging(true);beginProgress('กำลังเปลี่ยนชุด');setMsg('');
  let completed=false;
  try{
   clearTimeout(renderTimer.current);const seq=++renderSeqRef.current;
   const composed=await composePortrait(editCache.current.master,{scale:1,x:0,y:0},option.template);
   if(previousLock?.maleInitialNeckSpacingVersion===MALE_INITIAL_NECK_SPACING_VERSION)composed.lock=applyInitialMaleNeckSpacing(composed.lock);
   setProgressStage(76,'กำลังจัดตำแหน่งชุด');
   const out=await renderWithRibbon(editCache.current.master,composed.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,liveNeckAdjustRef.current,backgroundRef.current);
   if(seq!==renderSeqRef.current)return;
   editCache.current={...editCache.current,lock:composed.lock};
   clearIncompatibleCollarPins(option.template);
   commitUniformSelection(option);
   // V232: V231 keeps the live canvas visible after editing. Updating only the
   // hidden PNG made a successful uniform change look like it did nothing.
   // Redraw that same visible surface using the NEW template lock, without
   // changing the slider renderer or the face/hair/skin pipeline.
   setProgressStage(97,'กำลังแสดงผล');showBlob(out);
   if(liveCanvasVisible){
    previewDirtyRef.current=true;
    drawLivePreview();
   }
   setMsg('');completed=true;
  }catch(e){editCache.current={...editCache.current,lock:previousLock};suppressUiError(e,'เปลี่ยนชุดไม่สำเร็จ')}
  finally{try{await finishProgress(completed)}finally{setUniformChanging(false)}}
 };
 const updateBeauty=next=>{
  beautyRef.current=next;setBeauty(next);
  if(!editCache.current||!beautyBaseRef.current)return;
  ++beautyRenderRef.current;
  clearTimeout(beautyTimerRef.current);
  // Keep the original full-resolution composite on screen while processing.
  // Only one beauty job runs at a time; coalesce rapid slider updates.
  const processLatest=async()=>{
   if(beautyWorkingRef.current)return;
   beautyWorkingRef.current=true;
   try{
    while(editCache.current&&beautyBaseRef.current){
     const seq=beautyRenderRef.current;
     const base=beautyBaseRef.current;
     const values={...beautyRef.current};
     const out=await applyLocalBeauty(base,values);
     if(seq===beautyRenderRef.current&&base===beautyBaseRef.current){
      setLiveCanvasVisible(false);showBlob(out);
      break;
     }
     // Discard obsolete results instead of displaying a blurry intermediate frame.
     await new Promise(resolve=>setTimeout(resolve,0));
    }
   }catch(e){suppressUiError(e,'ปรับผิวไม่สำเร็จ')}
   finally{beautyWorkingRef.current=false}
  };
  beautyTimerRef.current=setTimeout(processLatest,0);
 };
 const openPhotoSize=async()=>{
  if(!editCache.current||busy||hairBusy||uniformChanging||downloadBusy||photoSizeBusy)return;
  setPhotoSizeBusy(true);
  try{
   const base=await renderAdjustedFinal(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,{...liveNeckAdjustRef.current},backgroundRef.current,ribbonRef.current,{...ribbonAdjustRef.current},collarPinRef.current,{...collarPinAdjustRef.current},false,null,liveCollarHeightRef.current,chestPinRef.current,{...chestPinAdjustRef.current});
   const out=await applyLocalBeauty(base,{...beautyRef.current});
   setPhotoSizeBlob(out);
  }catch(e){suppressUiError(e,'เปิดเลือกขนาดรูปไม่สำเร็จ')}finally{setPhotoSizeBusy(false)}
 };
 const openStudio=async({downloadFirst=false,manualPreview=false}={})=>{
  if(!editCache.current||studioBusy||busy||hairBusy||uniformChanging||downloadBusy)return;
  if(!downloadFirst&&!manualPreview&&!await requireOutputAccess())return;
  const origin={master:editCache.current.master,key:JSON.stringify([editCache.current.lock,liveAdjustRef.current,liveCollarWarpRef.current,liveCollarHeightRef.current,liveNeckAdjustRef.current,backgroundRef.current,ribbonRef.current,ribbonAdjustRef.current,collarPinRef.current,collarPinAdjustRef.current,chestPinRef.current,chestPinAdjustRef.current,beautyRef.current])};
  studioOriginRef.current={...origin,downloadFirst,downloadChoice:downloadFirst?rememberDownloadChoice(photoCrop,[currentOutputJobRef.current]):null};
  if(studioDraftRef.current?.master===origin.master&&studioDraftRef.current?.key===origin.key){setStudioData(studioDraftRef.current.layers);return;}
  setStudioBusy(true);
  try{const layers=[];await renderAdjustedFinal(editCache.current.master,editCache.current.lock,{...liveAdjustRef.current},liveCollarWarpRef.current,{...liveNeckAdjustRef.current},backgroundRef.current,ribbonRef.current,{...ribbonAdjustRef.current},collarPinRef.current,{...collarPinAdjustRef.current},false,null,liveCollarHeightRef.current,chestPinRef.current,{...chestPinAdjustRef.current},layers);
   for(const layer of layers.filter(l=>l.name==='หัว · คอ · ผม')){Object.assign(layer,{jobId:currentOutputJobRef.current,restrictedTrial:trialPreview,outputUnlocked:!trialPreview,...femaleFinishHeadMetadata(editCache.current?.master),...femaleHairContractMetadata(editCache.current?.master)});const blob=await (await fetch(layer.source)).blob();const adjusted=await applyLocalBeauty(blob,{...beautyRef.current});layer.source=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(adjusted)})}
   setStudioData(layers);
  }catch(e){suppressUiError(e,'เปิด Studio ไม่สำเร็จ')}finally{setStudioBusy(false)}
 };
 const downloadCurrentFinal=async({original=false,automatic=false}={})=>{
  if(playAlpha){setBuyOpen(true);return}
  if(!editCache.current||downloadBusyRef.current||downloadBusy||hairBusy||busy||uniformChanging||photoSizeBusy)return;
  if(!automatic)return openStudio({downloadFirst:true});
  if(editCache.current?.master?.idpromProtectedPreview){
   if(await recoverDirectDownload(downloadUnlockSignal))return;
   return openStudio({downloadFirst:true});
  }
  downloadBusyRef.current=true;setDownloadBusy(true);setMsg('');
  setDownloadNotice({state:'working',title:'กำลังเตรียมดาวน์โหลด',message:'กำลังตรวจสอบเครดิตในรูปนี้…'});
  const jobId=currentOutputJobRef.current,wallet=currentWalletId(),token=authToken(),workScope=savedWorkOpenRequestRef.current;
  const {master,lock}=editCache.current,crop=original?{...DEFAULT_PHOTO_CROP}:{...photoCrop};
  let audit,stage='rights';const observe=(event,details)=>{try{audit?.emit(event,details)}catch{}};
  try{audit=beginDownloadAudit({jobIds:[jobId],mode:'classic',initiator:automatic?'automatic_after_unlock':'user',sizeId:crop.sizeId});if(!automatic)observe('download_clicked')}catch{}
  const ensureCurrent=()=>{if(jobId!==currentOutputJobRef.current||wallet!==currentWalletId()||token!==authToken()||workScope!==savedWorkOpenRequestRef.current||master!==editCache.current?.master||lock!==editCache.current?.lock)throw Object.assign(Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมแล้วดาวน์โหลดอีกครั้ง'),{auditCode:wallet!==currentWalletId()||token!==authToken()?'account_changed':'output_changed'})};
  analyticsEvent('idprom_download_click',{is_trial:trialPreview});
  try{
   let verified=await withDeadline(()=>verifyDownloadOutput(jobId),{timeoutMs:30000,message:'ยังตรวจสอบเครดิตไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง ไม่จำเป็นต้องชำระเงินซ้ำ',code:'DOWNLOAD_RIGHTS_TIMEOUT'});
   ensureCurrent();
   const accessOptions={purchaseAllowed:!automatic&&downloadUnlockSignal?.jobId!==jobId};
   let access=outputAccessResult([verified],accessOptions);
   if(access.purchase){
    const credit=await unlockOutputWithCredit(jobId);ensureCurrent();
    if(credit.available){
     if(!credit.unlocked)throw Error(credit.message||'ยังยืนยันสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
     verified=await withDeadline(()=>verifyDownloadOutput(jobId),{timeoutMs:30000,message:'ยังยืนยันสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ',code:'DOWNLOAD_RIGHTS_TIMEOUT'});ensureCurrent();
     access=outputAccessResult([verified],accessOptions);
     if(!access.allowed)throw Error('ยังยืนยันสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ');
    }
   }
   if(!access.allowed){
    if(!access.purchase)throw Object.assign(Error(access.message),{code:access.code});
    observe('rights_blocked',{errorStage:'rights',errorCode:'rights_required'});
    setMsg(access.message);setPayMsg(access.message);setTrialPreview(true);setBuyOpen(true);setDownloadNotice(null);return;
   }
   stage='render';
   setDownloadNotice({state:'working',title:'กำลังเตรียมดาวน์โหลด',message:'กำลังสร้างไฟล์ภาพ…'});
   clearTimeout(beautyTimerRef.current);++beautyRenderRef.current;
   clearTimeout(renderTimer.current);
   ++renderSeqRef.current;
   const renderArgs=[master,lock,{...liveAdjustRef.current},liveCollarWarpRef.current,{...liveNeckAdjustRef.current},backgroundRef.current,ribbonRef.current,{...ribbonAdjustRef.current},collarPinRef.current,{...collarPinAdjustRef.current,left:{...collarPinAdjustRef.current.left},right:{...collarPinAdjustRef.current.right}},false,null,liveCollarHeightRef.current,chestPinRef.current,{...chestPinAdjustRef.current}],beautySettings={...beautyRef.current};
   const {base,out}=await withDeadline(async()=>{
    const base=await renderAdjustedFinal(...renderArgs);ensureCurrent();
    return {base,out:await applyLocalBeauty(base,beautySettings)};
   },{timeoutMs:60000,message:'สร้างไฟล์ภาพใช้เวลานานเกินไป กรุณาลองดาวน์โหลดอีกครั้ง',code:'DOWNLOAD_RENDER_TIMEOUT'});
   ensureCurrent();
   stage='crop';const downloadBlob=await withDeadline(()=>cropPhotoForDownload(out,crop,{type:'image/jpeg'}),{timeoutMs:30000,message:'เตรียมขนาดภาพใช้เวลานานเกินไป กรุณาลองดาวน์โหลดอีกครั้ง',code:'DOWNLOAD_CROP_TIMEOUT'});
   ensureCurrent();
   beautyBaseRef.current=base;beautyPreviewBaseRef.current=null;showBlob(out);
   observe('file_prepared',{sizeId:crop.sizeId,fileType:downloadBlob.type,byteSize:downloadBlob.size});stage='delivery';
   await receivePurchasedImage(downloadBlob,{jobIds:[jobId],name:crop.sizeId==='original'?'photo-ready.jpg':`photo-ready-${crop.sizeId}.jpg`,sourceBlob:out,crop,pixelScale:1,automatic,audit});const delivery='receipt';analyticsEvent('idprom_download_requested',{size_id:crop.sizeId,delivery});
   setDownloadNotice(null);
  }catch(e){observe('download_failed',{errorStage:e?.auditCode?'account':stage,errorCode:e?.auditCode||(/TIMEOUT/.test(e?.code||'')?'timeout':stage==='rights'?'rights_unavailable':stage==='delivery'?'delivery_failed':stage==='crop'?'crop_failed':'render_failed')});if(automatic&&!e?.auditCode&&await recoverDirectDownload(downloadUnlockSignal))return;const message=e?.message||'ดาวน์โหลดภาพไม่สำเร็จ กรุณาลองอีกครั้ง';analyticsEvent('idprom_download_error',{error_stage:'download'});setMsg(message);showDownloadProblem(e,{retry:()=>downloadCurrentFinal({original,automatic})})}finally{downloadBusyRef.current=false;setDownloadBusy(false)}
 };
 const classicAutoDownloadRef=useRef(new Set());
 useEffect(()=>{const signal=downloadUnlockSignal;if(studioData||!signal||classicAutoDownloadRef.current.has(signal.id)||currentOutputJobRef.current!==signal.jobId||!editCache.current||downloadBusy||busy)return;classicAutoDownloadRef.current.add(signal.id);void downloadCurrentFinal({original:true,automatic:true})},[downloadUnlockSignal,studioData,downloadBusy,busy]);
 const applyFinishedAiPortrait=async(aiHeadNeck,originalFile,uniformTemplate,processedHair=hairId,portraitMode)=>{
  setProgressStage(60,'กำลังเตรียมภาพบุคคล');
  const headNeckTransparent=await finishFirstPortraitMaster(aiHeadNeck,originalFile,{portraitMode});
  setProgressStage(78,'กำลังประกอบกับชุด');
  const composed=await composePortrait(headNeckTransparent,{scale:1,x:0,y:0},uniformTemplate);
  
  setProgressStage(88,'กำลังจัดตำแหน่งภาพ');
  assertProcessActive();
  initialProcessedMasterRef.current=headNeckTransparent;
  initialFemaleMakeupRef.current=(portraitMode||originalFile?.idpromPortraitMode||gender)==='female'&&originalFile?.idpromFemaleEyeStyle==='makeup'?femaleFinishAnchor(originalFile,headNeckTransparent):null;
  editCache.current={master:headNeckTransparent,lock:composed.lock};setLiveCanvasVisible(false);
  if([FEMALE_EXACT_PROMPT_VERSION,FEMALE_LAB_PROCESS_VERSION,FEMALE_NANO_PROCESS_VERSION,FEMALE_MUSE_FLASH_PROCESS_VERSION].includes(headNeckTransparent.idpromMakeupPolicyVersion)){beautyRef.current={...DEFAULT_BEAUTY};setBeauty({...DEFAULT_BEAUTY});}
  if(headMasterPreview)URL.revokeObjectURL(headMasterPreview);
  const masterPreviewURL=URL.createObjectURL(headNeckTransparent);setHeadMasterPreview(masterPreviewURL);setHeadPreviewLock(composed.lock);
  setHeadAdjust({scale:1,x:0,y:0,rotation:0});liveAdjustRef.current={scale:1,x:0,y:0,rotation:0};setPlacementLocked(false);lockedPlacementRef.current=null;lockedMasterRef.current=null;hairResultCacheRef.current.clear();preparedHairBaseRef.current=null;lastHairDonorRef.current=null;setCollarWarp(0);liveCollarWarpRef.current=0;setCollarHeight(0);liveCollarHeightRef.current=0;setNeckAdjust({width:0,length:0});liveNeckAdjustRef.current={width:0,length:0};
  const firstHair=rememberHairResult(processedHair,headNeckTransparent,portraitMode);
  firstHair.isTrial=Boolean(aiHeadNeck?.idpromTrial);firstHair.studioTrial=firstHair.isTrial;
  const finished=await renderWithRibbon(headNeckTransparent,composed.lock,{scale:1,x:0,y:0},0,{width:0,length:0},backgroundRef.current);
  setProgressStage(97,'กำลังแสดงผล');showBlob(finished);
 };
 const go=async()=>{if(cancellationStillUnwinding()){setMsg(pendingCancelMessage());return}if(busy||hairBusy||photoPreparingRef.current)return;try{if(!await beforeProcess())return}catch(e){setMsg(e.message);return}let analyticsStage='prepare_or_submit';const analyticsStart=Date.now(),analyticsMode=rights.generationRemaining>0?'paid':'trial';analyticsEvent('idprom_process_start',{usage_mode:analyticsMode});++renderSeqRef.current;clearTimeout(renderTimer.current);setBusy(true);beginProgress(PHOTO_EDITING_TITLE);setMsg('');let completed=false;try{
  const jobContext={uniformTemplate:activeUniformTemplate,uniformCategory,gender,level,selectedStyle,selectedJobTemplate,selectedStudentTemplate,selectedGownTemplate,selectedInteriorTemplate};
  const aiHeadNeck=await aiFinishPortrait(f,'',{jobContext,portraitMode:gender,onJobStatus:status=>{analyticsStage='poll_job';if(status==='queued')setProgressStage(18,'กำลังรอประมวลผล');else if(status==='processing')setProgressStage(42,'กำลังปรับภาพและเก็บรายละเอียด…')}});
  analyticsStage='compose';await applyFinishedAiPortrait(aiHeadNeck,f,activeUniformTemplate);analyticsStage='cleanup';setHairId('');
  const isTrial=Boolean(aiHeadNeck?.idpromTrial);privateTrialResultRef.current=isTrial&&privateTrialActive;setTrialPreview(isTrial);
  if(!isTrial)clearActiveAiJob(currentOutputJobRef.current);await refreshWallet();completed=true;analyticsEvent('idprom_process_success',{usage_mode:isTrial?'trial':'paid',duration_ms:Date.now()-analyticsStart});
 }catch(e){analyticsProcessFailure(e,analyticsStage,{usage_mode:analyticsMode,duration_ms:Date.now()-analyticsStart});setMsg(PROCESS_FAILURE_MESSAGE);const pending=readActiveAiJob();if(pending){try{const r=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(pending.jobId),{headers:walletHeaders(),cache:'no-store'});if(r.ok){const j=await r.json();if(j.status==='failed')clearActiveAiJob(pending.jobId)}}catch{}}}finally{try{await refreshWallet();await finishProgress(completed)}finally{setBusy(false)}}};
 const goForStudio=async(sourceFile,template,selectedHair,portraitMode)=>{if(cancellationStillUnwinding()){setMsg(pendingCancelMessage());return}if(busy||hairBusy||photoPreparingRef.current)return;let analyticsStage='prepare_or_submit';const analyticsStart=Date.now(),analyticsMode=rights.generationRemaining>0?'paid':'trial';analyticsEvent('idprom_process_start',{usage_mode:analyticsMode});++renderSeqRef.current;clearTimeout(renderTimer.current);setBusy(true);beginProgress(PHOTO_EDITING_TITLE);setMsg('');let completed=false;try{
  const jobContext={uniformTemplate:template,uniformCategory,gender,level,selectedStyle,selectedJobTemplate,selectedStudentTemplate,selectedGownTemplate,selectedInteriorTemplate};
  const aiHeadNeck=await aiFinishPortrait(sourceFile,selectedHair||'',{jobContext,portraitMode,onJobStatus:status=>{analyticsStage='poll_job';if(status==='queued')setProgressStage(18,'กำลังรอประมวลผล');else if(status==='processing')setProgressStage(42,'กำลังปรับภาพและเก็บรายละเอียด…')}});
  analyticsStage='compose';await applyFinishedAiPortrait(aiHeadNeck,sourceFile,template,selectedHair,portraitMode);analyticsStage='cleanup';
  const isTrial=Boolean(aiHeadNeck?.idpromTrial);studioTrialRef.current=isTrial;privateTrialResultRef.current=isTrial&&privateTrialActive;setTrialPreview(isTrial);
  if(!isTrial)clearActiveAiJob(currentOutputJobRef.current);await refreshWallet();completed=true;analyticsEvent('idprom_process_success',{usage_mode:isTrial?'trial':'paid',duration_ms:Date.now()-analyticsStart});
 }catch(e){analyticsProcessFailure(e,analyticsStage,{usage_mode:analyticsMode,duration_ms:Date.now()-analyticsStart});setMsg(PROCESS_FAILURE_MESSAGE);const pending=readActiveAiJob();if(pending){try{const r=await portraitFetch('/api/ai-jobs/'+encodeURIComponent(pending.jobId),{headers:walletHeaders(),cache:'no-store'});if(r.ok){const j=await r.json();if(j.status==='failed')clearActiveAiJob(pending.jobId)}}catch{}}throw e;}finally{try{await refreshWallet();if(!completed)await finishProgress(false)}finally{setBusy(false)}}return completed};
 // Do not auto-resume a previous browser AI job on a fresh page load.
 // A new visit stays idle without erasing an in-flight job owned by another tab.
 useEffect(()=>{
  void clearAiJobFile();
 },[]);
 useEffect(()=>{
  if(purchasedOpening||(screen!=='studio'&&!landingPhotoPendingRef.current)||studioData)return;
  const entryEasy=studioOriginRef.current?.easy??Boolean(studioOriginRef.current?.starter);
  const group=UNIFORM_GROUPS.find(g=>g.items.some(i=>i.template===activeUniformTemplate));
  const starterTemplate=allOptionsAvailable||FREE_TEMPLATE_PATHS.includes(activeUniformTemplate)?activeUniformTemplate:(group?.items.find(item=>FREE_TEMPLATE_PATHS.includes(item.template))?.template||FREE_TEMPLATE_PATHS[0]);
  let cancelled=false;const preparation=new AbortController(),purchaseTicket=purchasedOpeningRequestRef.current;
  const canCommit=()=>!cancelled&&purchaseTicket===purchasedOpeningRequestRef.current;
  setStudioBusy(true);setStudioEntryFailed(false);setMsg('');
  (async()=>{try{
   const backdrop=defaultPortraitBackground();
   const plan=studioStarterPlan(starterTemplate,backdrop)||(entryEasy?{
    background:backdrop.src,backgroundId:backdrop.id,
    placement:{W:900,H:1200,uX:0,uY:0,uW:900,uH:1200,templatePath:starterTemplate}
   }:null);
   if(plan){
    const [,starter]=await Promise.all([loadStudioEditor(),prepareStudioStarter(plan,{signal:preparation.signal,includeSuitPreview:!entryEasy})]);
    if(canCommit()){
     studioOriginRef.current={starter:true,easy:entryEasy,placement:starter.placement};setStudioData(starter.layers);
     analyticsUniformSelection(starterTemplate,'studio');landingPhotoPendingRef.current=false;setScreen('studio');
    }
    return;
   }
   const [uniform,bg]=await Promise.all([loadImage(starterTemplate),loadImage(defaultPortraitBackground().src),loadStudioEditor()]);const ub=await alphaBounds(uniform),W=bg.naturalWidth,H=bg.naturalHeight;
   const uc=canvasFor(uniform.naturalWidth,uniform.naturalHeight),ux=uc.getContext('2d',{willReadFrequently:true});ux.drawImage(uniform,0,0);const ud=ux.getImageData(0,0,uc.width,uc.height).data;
   const cx0=Math.floor(uc.width*.46),cx1=Math.ceil(uc.width*.54);let socketY=ub.t;
   outer:for(let y=ub.t;y<=ub.b;y++){let opaque=0;for(let x=cx0;x<=cx1;x++)if(ud[(y*uc.width+x)*4+3]>48)opaque++;if(opaque>=(cx1-cx0+1)*.12){socketY=y;break outer}}
   const uScale=(W+4)/Math.max(1,ub.w),uW=uniform.naturalWidth*uScale,uH=uniform.naturalHeight*uScale,uX=-2-ub.l*uScale,uY=H*.425+socketY*(W*.94/uniform.naturalWidth)-socketY*uScale;
   const placement={W,H,uX,uY,uW,uH,templatePath:starterTemplate};
   const background=canvasFor(bg.naturalWidth,bg.naturalHeight),suit=canvasFor(uniform.naturalWidth,uniform.naturalHeight);background.getContext('2d').drawImage(bg,0,0);suit.getContext('2d').drawImage(uniform,0,0);
   if(canCommit()){studioOriginRef.current={starter:true,easy:entryEasy,placement};setStudioData([{name:'พื้นหลัง',...(englishPreviewEnabled()?{assetId:'white'}:{}),source:background.toDataURL(),sourceFrame:{x:0,y:0,w:900,h:1200}},{name:'ชุด',kind:'suit',templatePath:starterTemplate,source:suit.toDataURL(),sourceFrame:{x:uX/W*900,y:uY/H*1200,w:uW/W*900,h:uH/H*1200}}]);analyticsUniformSelection(starterTemplate,'studio');if(landingPhotoPendingRef.current){landingPhotoPendingRef.current=false;setScreen('studio')}}
  }catch(e){preparation.abort();if(canCommit()){landingPhotoPendingRef.current=false;setStudioEntryFailed(true);setScreen('home');setMsg('เปิด Studio ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง')}}finally{if(canCommit())setStudioBusy(false)}})();
  return()=>{cancelled=true;preparation.abort()};
 },[screen,activeUniformTemplate,studioData,restoredSourcePhoto,Boolean(purchasedOpening)]);
 const restorePurchaseDraft=async(options={})=>{
  const canCommit=()=>typeof options.canCommit!=='function'||options.canCommit()===true;
  const wallet=currentWalletId(),token=authToken(),workScope=savedWorkOpenRequestRef.current;
  const draft=await loadPurchaseDraft();
  if(workScope!==savedWorkOpenRequestRef.current||wallet!==currentWalletId()||token!==authToken()||!canCommit())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมอีกครั้ง');
  if(!draft||draft.walletId!==wallet||(options.jobId!==undefined&&draft.jobId!==options.jobId))return null;
  if(!canCommit())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมอีกครั้ง');
  const workBefore=savedWorkOpenRequestRef.current;
  let snapshot=draft.studio?{...draft.studio,sourcePhoto:draft.studio.sourcePhoto||draft.originalFile||null}:null;
  if(draft.classicMaster&&draft.classicProtectedOutput?.protectedOutput){const proof=draft.classicProtectedOutput.protectedOutput;Object.assign(draft.classicMaster,{idpromProtectedPreview:true,idpromJobId:draft.jobId,idpromSelectedFinish:proof.finish,idpromPreviewProjection:proof.projection,idpromPortraitComposition:proof.composition,idpromEnglishFramingVersion:proof.framingVersion,idpromProtectedEdits:draft.classicProtectedOutput.protectedEdits})}
  if(!snapshot&&draft.classicMaster&&draft.classicLock){const layers=[];await renderAdjustedFinal(draft.classicMaster,draft.classicLock,{scale:1,x:0,y:0,rotation:0},0,{width:0,length:0},backgroundRef.current,null,{},null,{},false,null,0,null,{},layers);for(const layer of layers.filter(l=>l.name==='หัว · คอ · ผม'))Object.assign(layer,{jobId:draft.jobId,restrictedTrial:draft.isTrial,outputUnlocked:!draft.isTrial,...femaleFinishHeadMetadata(draft.classicMaster,draft.classicFemaleFinish||{}),...femaleHairContractMetadata(draft.classicMaster)});snapshot={layers,placement:draft.classicLock,sourcePhoto:draft.originalFile||null}}
  if(!snapshot)return null;
  const layers=snapshot.layers.map(l=>({x:0,y:0,scale:1,rotation:0,opacity:1,visible:true,locked:false,...l}));
  const project=await makeSavedProject({...snapshot,layers});
  snapshot={...snapshot,layers:project.layers,placement:project.placement,compareSource:project.compareSource,jobId:draft.jobId||project.layers.find(l=>l.kind==='head'||l.name==='หัว · คอ · ผม')?.jobId||''};
  if(workBefore!==savedWorkOpenRequestRef.current||wallet!==currentWalletId()||token!==authToken()||!canCommit())throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิมอีกครั้ง');
  ++savedWorkOpenRequestRef.current;
  const source=snapshot.sourcePhoto||null;
  if(source&&draft.downloadWorkId)source.idpromDownloadWorkId=draft.downloadWorkId;if(source&&draft.canonicalInput instanceof Blob)source.idpromCanonicalInput=draft.canonicalInput;firstUploadedPhotoRef.current=source;setF(source);setA(source?URL.createObjectURL(source):undefined);
  editCache.current=draft.classicMaster&&draft.classicLock?{master:draft.classicMaster,lock:draft.classicLock}:null;initialProcessedMasterRef.current=editCache.current?.master||null;
  const restoredHead=snapshot.layers.find(l=>l.kind==='head'||l.name==='หัว · คอ · ผม');
  if(source&&restoredHead?.portraitMode==='female'&&portraitFinishChoice(restoredHead.femaleEyeStyle,restoredHead.initialFemaleEyeStyle)==='makeup'){source.idpromPortraitMode='female';source.idpromFemaleEyeStyle='makeup'}
  initialFemaleMakeupRef.current=source&&editCache.current?.master&&restoredHead?.portraitMode==='female'&&portraitFinishChoice(restoredHead.femaleEyeStyle,restoredHead.initialFemaleEyeStyle)==='makeup'?femaleFinishAnchor(source,editCache.current.master,restoredHead):null;
  hairResultCacheRef.current.clear();preparedHairBaseRef.current=null;lastHairDonorRef.current=null;cleanHairBaseRef.current=null;initialStyledHairRef.current=null;
  currentOutputJobRef.current=snapshot.jobId;currentOutputTrialRef.current=Boolean(draft.isTrial);studioTrialRef.current=Boolean(draft.isTrial);
  rememberRestoredHairResult(restoredHead);
  setOutputJobId(snapshot.jobId);setTrialPreview(Boolean(draft.isTrial));setHairId(draft.hairId||'');
  savedWorkIdRef.current=draft.workId||'';paymentStudioRef.current=null;restoredCheckoutRef.current=snapshot;
  setSavedWorkUnlocked(false);setSessionEditJob('');setRestoredSourcePhoto(source);studioOriginRef.current={starter:true,placement:snapshot.placement};
  setStudioData(snapshot.layers);setSavedWorkRevision(v=>v+1);setScreen('studio');
  return snapshot;
 };
 const fullCatalog=true||Boolean(outputJobId&&(purchaseEditing&&(rights.editableJobIds.includes(outputJobId)||sessionEditJob===outputJobId)));
 const allowTemplate=(template,existing=true)=>{if(allOptionsAvailable||(existing&&outputJobId&&(purchaseEditing&&(rights.editableJobIds.includes(outputJobId)||sessionEditJob===outputJobId)))||FREE_TEMPLATE_PATHS.includes(template))return true;setPayMsg('กรุณาตรวจสอบสิทธิ์ก่อนเลือกชุดนี้');setBuyOpen(true);return false};
 const prepareStudioSourceDownload=async(file,{isCurrent=()=>true}={})=>{
  const scope=walletScope(authToken(),currentWalletId()),work=savedWorkOpenRequestRef.current;
  const ensureCurrent=()=>{if(!isCurrent()||scope!==walletScope(authToken(),currentWalletId())||work!==savedWorkOpenRequestRef.current)throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาดาวน์โหลดรูปปัจจุบันอีกครั้ง')};
  file.idpromSourceDownloadKey ||= crypto.randomUUID();
  const originalInput=file.idpromOriginalAiInput||file;
  const body=new FormData();body.append('image',originalInput);
  const submit=()=>portraitFetch('/api/source-downloads',{method:'POST',headers:{...walletHeaders(),'X-IDPROM-Source-Key':file.idpromSourceDownloadKey},body},30000);
  let r=await submit(),data=await r.json();
  ensureCurrent();
  if(r.status===410&&data.error==='photo_expired'){
   file.idpromSourceDownloadKey=crypto.randomUUID();
   r=await submit();data=await r.json();ensureCurrent();
  }
  if(!r.ok||!data.jobId||!data.downloadWorkId)throw Error(data.message||'ยังเตรียมรูปดาวน์โหลดไม่สำเร็จ กรุณาลองใหม่');
  if(!file.idpromReplacementAnchor||file.idpromDownloadWorkId){file.idpromDownloadWorkId=data.downloadWorkId;file.idpromOriginalAiInput=originalInput}
  firstUploadedPhotoRef.current=file;setF(file);
  currentOutputJobRef.current=data.jobId;currentOutputTrialRef.current=true;studioTrialRef.current=true;
  setOutputJobId(data.jobId);setTrialPreview(true);setPackageCodeSourcePending(false);
  return data;
 };
 const studioPhotoTransactionRef=useRef(false);
 const studioSkinGeometryRef=useRef(null);
 const outputChangePending=()=>Boolean(studioPhotoTransactionRef.current||hairRequestRef.current||busy||hairBusy||hairGenerating||processProgress.active);
 const processStudioPhoto=async(file,template,selectedHair='',portraitMode,requestedFinish,generationOptions={})=>{
   portraitMode=portraitMode||file.idpromPortraitMode;
   if(!['female','male'].includes(portraitMode))throw Error('กรุณาเลือกหญิงหรือชายก่อนสร้างภาพ');
   if(!englishPreviewEnabled()&&portraitMode==='female'&&generationOptions.creditKind==='hairstyle'&&file!==firstUploadedPhotoRef.current)throw Error('รูปต้นฉบับเปลี่ยนแล้ว กรุณาเพิ่มรูปใหม่');
   if(!englishPreviewEnabled()&&isThaiOutfitPath(template))generationOptions={...generationOptions,manualOutfitFallback:false,bodyReferenceBlob:null,thaiBodyReference:null,...(portraitMode==='female'?{freeOppositeFinish:false}:{})};
  const acceptedCached=(generationOptions.restoreOnly||englishPreviewEnabled()&&!generationOptions.recoverExistingJob)&&generationOptions.creditKind==='hairstyle'&&file===firstUploadedPhotoRef.current
   ?cachedFullPortraitResult(selectedHair,portraitMode,portraitMode==='female'?(portraitFinishChoice(requestedFinish,file.idpromFemaleEyeStyle)==='natural'?'natural':'makeup'):'natural',template):null;
  if(generationOptions.restoreOnly&&!acceptedCached)throw Error('ยังไม่มีภาพทรงนี้ที่สร้างสำเร็จ กรุณาเลือกสร้างรูปทรงนี้');
  if(!acceptedCached&&cancellationStillUnwinding())throw Error(pendingCancelMessage());
  if(busy||hairBusy||studioPhotoTransactionRef.current)throw Error('กรุณารอการทำงานก่อนหน้าให้เสร็จ');
  studioPhotoTransactionRef.current=true;
  if(acceptedCached)activeProcessOperation=createPortraitOperation({scope:portraitOperationScope(),headers:walletHeaders(),settled:true});
  else {setBusy(true);beginProgress()}
  const operation=activeProcessOperation;let delivered=false,failureStage='prepare_input';const processingStarted=Date.now();
  const rollback=()=>{if(delivered)return;studioPhotoTransactionRef.current=false};
  try{
   const selectedFinish=portraitFinishChoice(requestedFinish,file.idpromFemaleEyeStyle);
   const femaleEyeStyle=portraitMode==='male'?'natural':selectedFinish!=='natural'?'makeup':selectedFinish;
   // Only an already accepted SAME-upload/SAME-outfit/SAME-hair/SAME-finish
   // may bypass AI. Never apply an older customer's face or an unconfirmed job.
   const cached=acceptedCached;
   let cachedRights=null,aiHead,master;
   if(cached){
    failureStage='verify_rights';
    cachedRights=await verifyOutputRights(cached.jobId);
    if(cachedRights.checked===false)throw Error(cachedRights.message||'ตรวจสอบสิทธิ์รูปเดิมไม่สำเร็จ');
    aiHead={idpromJobId:cached.jobId,idpromTrial:!cachedRights.unlocked,
     idpromFullEdit:Boolean(cachedRights.fullEdit),
     idpromFemaleFinishSingleVersion:cached.femaleFinishSingleVersion,
     idpromQualityReviewNeeded:cached.qualityReviewNeeded,idpromReused:true};
    master=cached.master;
   }else{
    const generate=(recoverExistingJob=generationOptions.recoverExistingJob)=>aiFinishPortrait(file,selectedHair||'',{...generationOptions,recoverExistingJob,portraitMode,femaleEyeStyle,templatePath:template,onJobStatus:(status,stage)=>{if(stage==='makeup')setProgressStage(85,'กำลังเตรียมภาพแต่งหน้า');else if(status==='processing'&&['skin-prepare','skin-finish'].includes(stage))setProgressStage(64,'กำลังเก็บผิวและปรับแสง…')}});
    try{aiHead=await generate()}
    catch(error){
     // Recover the same server job only when AI finished successfully.
     const transient=Boolean(operation?.serverCompleted&&!operation.qualityRejected&&!operation.cancelled);
     if(!transient)throw error;
     console.warn('AI output was already generated; automatically recovering the same job',operation.jobId);
     portraitResultCache.clear();
     await waitForPortraitOperation(700,operation);
     aiHead=await generate(true);
    }
    failureStage='local_finish';
    master=await finishFirstPortraitMaster(aiHead);
   }
   failureStage='compose';
   const nativeLabFrame=['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(master.idpromEnglishFramingVersion)||portraitMode==='female'&&!englishPreviewEnabled()&&master.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION;
   const prepareLayers=async()=>{
    const composed=cached&&!nativeLabFrame?{lock:cached.lock}:await composePortrait(master,{scale:1,x:0,y:0},template,{placementOnly:true});
    const layers=[];layers.headOnly=true;
    await renderAdjustedFinal(master,composed.lock,{scale:1,x:0,y:0,rotation:0},0,{width:0,length:0},backgroundRef.current,null,{},null,{},false,null,0,null,{},layers);
    return {composed,layers};
   };
   let prepared;
   try{prepared=await prepareLayers()}
   catch(error){
    assertProcessActive(operation);
    if(!cached&&!operation?.serverCompleted)throw error;
    await waitForPortraitOperation(180,operation);
    prepared=await prepareLayers();
   }
   const {composed,layers}=prepared;
   assertProcessActive();
   const head=layers.find(l=>l.name==='หัว · คอ · ผม');
   if(!head)throw Error('ไม่ได้รับเลเยอร์ภาพใหม่');
   const jobId=aiHead.idpromJobId,isTrial=Boolean(aiHead.idpromTrial);
   Object.assign(head,{jobId,qualityReviewNeeded:Boolean(aiHead.idpromQualityReviewNeeded),restrictedTrial:isTrial,outputUnlocked:!isTrial,hairId:selectedHair||'',hairPolicyVersion:portraitMode==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(selectedHair),portraitMode,femaleEyeStyle,initialFemaleEyeStyle:femaleEyeStyle,...(master.idpromMaleLabProcessVersion===MALE_LAB_PROCESS_VERSION?{maleLabProcessVersion:master.idpromMaleLabProcessVersion}:{}),...(aiHead.idpromFemaleFinishSingleVersion?{femaleFinishSingleVersion:aiHead.idpromFemaleFinishSingleVersion}:{}),...(femaleEyeStyle==='soft-rosy-v1'?{softRosyFinishVersion:'soft-radiance-korean-brows-v7'}:{}),...femaleFinishMetadata(master),...femaleHairContractMetadata(master)});
   const commit=()=>{
    if(delivered)return;assertProcessActive(operation);delivered=true;
    file.idpromPortraitMode=portraitMode;file.idpromFemaleEyeStyle=femaleEyeStyle;firstUploadedPhotoRef.current=file;setF(file);
    initialFemaleMakeupRef.current=portraitMode==='female'&&femaleEyeStyle==='makeup'?femaleFinishAnchor(file,master):null;
    editCache.current={master,lock:composed.lock};initialProcessedMasterRef.current=master;
    currentOutputJobRef.current=jobId;currentOutputOwnerRef.current={jobId,walletId:currentWalletId()};currentOutputTrialRef.current=isTrial;studioTrialRef.current=isTrial;
    setOutputJobId(jobId);setTrialPreview(isTrial);setLiveCanvasVisible(false);
    liveAdjustRef.current={scale:1,x:0,y:0,rotation:0};setHeadAdjust({...liveAdjustRef.current});
    liveCollarWarpRef.current=0;setCollarWarp(0);liveCollarHeightRef.current=0;setCollarHeight(0);
    liveNeckAdjustRef.current={width:0,length:0};setNeckAdjust({...liveNeckAdjustRef.current});
    setPlacementLocked(false);lockedPlacementRef.current=null;lockedMasterRef.current=null;
    // Preserve older confirmed results from this upload for native Undo/Redo
    // and exact-selection reuse. Cache entries already carry source, scope,
    // hair and finish identities; new uploads cannot reuse stale entries.
    preparedHairBaseRef.current=null;lastHairDonorRef.current=null;
    cleanHairBaseRef.current=null;initialStyledHairRef.current=null;
    studioHairOriginRef.current=selectedHair||'';setHairId(selectedHair||'');
    if(!englishPreviewEnabled()&&portraitMode==='female'){
     portraitResultCache.clear();hairResultCacheRef.current.clear();processedStudioHistoryRef.current.clear();fullPortraitHairHistoryRef.current.clear();
    }else{
    const entry=rememberHairResult(selectedHair,master,portraitMode,femaleEyeStyle,template);entry.confirmed=true;
    // Store ONLY after successful hydration + commit, including the real job
    // identity. New photos/accounts/outfits cannot match this cache entry.
    fullPortraitHairHistoryRef.current.remember({
     source:file,scope:hairResultScope(),template,mode:portraitMode,
     hair:selectedHair||'',finish:femaleEyeStyle,
     version:JSON.stringify([hairResultKey(selectedHair,portraitMode,femaleEyeStyle,template),THAI_COLLARLESS_VERSION,'complete-garment-rear-hair-v2']),
     master,lock:composed.lock,jobId,isTrial,
     fullEdit:Boolean(aiHead.idpromFullEdit),
     femaleFinishSingleVersion:aiHead.idpromFemaleFinishSingleVersion,
     qualityReviewNeeded:Boolean(aiHead.idpromQualityReviewNeeded)
    });
    }
    studioPhotoTransactionRef.current=false;
    window.dispatchEvent(new CustomEvent('idprom-output-job',{detail:{jobId,isTrial,fullEdit:aiHead.idpromFullEdit}}));
   };
   return {layer:head,placement:composed.lock,reused:Boolean(cached||aiHead.idpromReused),commit,rollback};
  }catch(error){if(error.code!=='USER_CANCELLED'){
   error.idpromProcessStage=error.idpromProcessStage||error.stage||(operation?.serverCompleted&&failureStage==='prepare_input'&&!operation.qualityRejected?'local_finish':failureStage);
   if(operation?.serverCompleted&&!operation.settled&&!operation.qualityRejected)error.idpromRecoverableJob=true;
   console.error('Studio portrait failed',{jobId:activeProcessOperation?.jobId||null,stage:error.idpromProcessStage,code:error.code||error.name,message:error.message});analyticsProcessFailure(error,error.idpromProcessStage,{usage_mode:'studio',duration_ms:Date.now()-processingStarted})}rollback();throw error}finally{setBusy(false)}
 };
 const applyStudioMakeup=async(source,styles,options={})=>{
  return requestStudioMakeup(source,styles,options);
 };
 const captureTrialPhotoOutput=(jobId,selectedHair)=>{
  const source=firstUploadedPhotoRef.current,edit=editCache.current;
  if(jobId!==currentOutputJobRef.current||studioPhotoTransactionRef.current)return null;
  const isTrial=currentOutputTrialRef.current;
  const scope=walletScope(authToken(),currentWalletId()),downloadWorkId=source?.idpromDownloadWorkId;
  const {idpromCanonicalInput:canonicalInput,idpromOriginalAiInput:originalInput,idpromFemaleEyeStyle:finish,idpromPortraitMode:mode}=source||{};
  const makeupAnchor=initialFemaleMakeupRef.current,initialMaster=initialProcessedMasterRef.current;
  const canRestore=({allowSourceChange=false}={})=>scope===walletScope(authToken(),currentWalletId())&&(allowSourceChange||source===firstUploadedPhotoRef.current)&&!studioPhotoTransactionRef.current&&!checkoutBusyRef.current&&!qrPaymentRef.current&&!checkoutReturnRef.current;
  return {canRestore,restore({allowSourceChange=false}={}){
   if(allowSourceChange&&source!==firstUploadedPhotoRef.current){firstUploadedPhotoRef.current=source;setF(source)}
   if(source)Object.assign(source,{idpromDownloadWorkId:downloadWorkId,idpromCanonicalInput:canonicalInput,idpromOriginalAiInput:originalInput,idpromFemaleEyeStyle:finish,idpromPortraitMode:mode});
   editCache.current=edit;initialFemaleMakeupRef.current=makeupAnchor;initialProcessedMasterRef.current=initialMaster;
   currentOutputJobRef.current=jobId;currentOutputTrialRef.current=isTrial;studioTrialRef.current=isTrial;currentOutputOwnerRef.current={jobId,walletId:currentWalletId()};
   setOutputJobId(jobId);setTrialPreview(isTrial);setHairId(selectedHair||'');
   setCheckoutPreview(null);setPackageCodeSourcePending(false);restoredCheckoutRef.current=null;
   preparedHairBaseRef.current=null;cleanHairBaseRef.current=null;initialStyledHairRef.current=null;lastHairDonorRef.current=null;
  }};
 };
 // History restores accepted pixels and their finish together. Never seed a
 // hairstyle cache with the previous finish under the newly selected label.
 const syncStudioPortraitFinish=(head,preparedMaster)=>{
  if(!editCache.current||!firstUploadedPhotoRef.current||!head?.jobId)return false;
  if(head.jobId!==currentOutputJobRef.current){
   // Undo/Redo can cross different completed AI jobs in the SAME Studio work.
   // Recover the accepted master and fitting frame locally; never call AI.
   const original=firstUploadedPhotoRef.current,scope=hairResultScope();
   const remembered=processedStudioHistoryRef.current.get(head.jobId);
   const cached=remembered?.sourcePhoto===original&&remembered.scope===scope&&remembered.master&&remembered.lock
    ?remembered:[...hairResultCacheRef.current.values()].find(entry=>
      entry?.confirmed&&entry.jobId===head.jobId&&entry.sourcePhoto===original&&
      entry.scope===scope&&entry.master&&entry.lock);
   if(!cached)return false;
   editCache.current={...editCache.current,master:cached.master,lock:cached.lock};
   currentOutputJobRef.current=head.jobId;
   currentOutputTrialRef.current=Boolean(cached.isTrial);
   studioTrialRef.current=Boolean(cached.studioTrial);
   setOutputJobId(head.jobId);setTrialPreview(Boolean(cached.studioTrial));
   const finish=portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle);
   original.idpromFemaleEyeStyle=finish;
   original.idpromPortraitMode=head.portraitMode||'female';
   setHairId(head.hairId||'');
   return true;
  }
  if(!sharedStudioSkinSource(head))return false;
  const finish=portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle);
  if(!hasCurrentStudioSkin(head,finish)&&!hasOriginalPortraitAiFinish(head,finish))return false;
  const geometry=isStudioSkinGeometry(head.studioSkinGeometry)?head.studioSkinGeometry:studioSkinGeometryRef.current?.source===head.studioSkinBaseSource?studioSkinGeometryRef.current.geometry:null;
  const lock=studioSkinMasterFrame(head,editCache.current.lock,geometry);if(!lock)return false;
  const master=preparedMaster||studioSkinBlobFromSource(head.freeHairBaseOriginal?head.hairOriginalSource:head.source);
  copyStudioSkinBlobMetadata(editCache.current.master,master,{bare:true});
  Object.assign(master,{idpromJobId:head.jobId,idpromProtectedPreview:Boolean(head.protectedOutput),idpromSelectedFinish:head.protectedOutput?.finish||finish,idpromPreviewProjection:head.protectedOutput?.projection||null,idpromProtectedEdits:head.protectedEdits||null});
  master.idpromStudioSkinVersion=head.studioSkinVersion;
  master.idpromStudioSkinBaseSource=head.studioSkinBaseSource;if(head.aiMakeupSource)master.idpromAiMakeupSource=head.aiMakeupSource;
  if(head.sharedPortraitBaseVersion)master.idpromSharedPortraitBaseVersion=head.sharedPortraitBaseVersion;
  if(head.studioSkinGeometry)master.idpromStudioSkinGeometry=head.studioSkinGeometry;
  master.idpromFemaleEyeStyle=finish;
  if([ENGLISH_BODY_PORTRAIT_VERSION,ENGLISH_HEAD_PORTRAIT_VERSION].includes(head.portraitComposition)){master.idpromPortraitComposition=head.portraitComposition;master.idpromEnglishFramingVersion=head.portraitFramingVersion;delete master.idpromEnglishStudioFinishVersion;if(head.englishStudioFinishVersion)master.idpromEnglishStudioFinishVersion=head.englishStudioFinishVersion;for(const [field,key]of [['thaiPortraitPolishVersion','idpromThaiPortraitPolishVersion'],['thaiFemaleHeadSizeVersion','idpromThaiFemaleHeadSizeVersion'],['thaiRealFaceVersion','idpromThaiRealFaceVersion'],['englishHeadBalanceVersion','idpromEnglishHeadBalanceVersion'],['englishHeadBalance','idpromEnglishHeadBalance']]){delete master[key];if(head[field])master[key]=head[field]}}
  delete master.idpromStudioCosmeticsVersion;delete master.idpromStudioMakeupVersion;delete master.idpromNaturalStudioSkinVersion;
  if(head.studioCosmeticsVersion)master.idpromStudioCosmeticsVersion=head.studioCosmeticsVersion;if(head.studioMakeupVersion)master.idpromStudioMakeupVersion=head.studioMakeupVersion;
  if(finish==='natural')master.idpromNaturalStudioSkinVersion=NATURAL_STUDIO_SKIN_VERSION;
  editCache.current={...editCache.current,master,lock};
  liveAdjustRef.current={scale:1,x:0,y:0,rotation:0};setHeadAdjust({...liveAdjustRef.current});
  liveNeckAdjustRef.current={width:0,length:0};setNeckAdjust({...liveNeckAdjustRef.current});
  initialHeadAdjustRef.current={...liveAdjustRef.current};
  lockedPlacementRef.current=null;lockedMasterRef.current=null;setPlacementLocked(false);
  firstUploadedPhotoRef.current.idpromFemaleEyeStyle=finish;
  if(head.hairPolicyVersion===HAIR_DESIGN_VERSION+'-female-reference-v1'){const entry=rememberHairResult(head.freeHairBaseOriginal?'':head.hairId||'',master,'female',finish);entry.confirmed=true;}
  return true;
 };
 const changeStudioPortraitFinish=async(head,finish,{isCurrent=()=>true}={})=>{
  if(studioPhotoTransactionRef.current||busy||hairBusy||!editCache.current||!canReuseStudioSkinBase(head))throw Error('ภาพฐานแสงและผิวยังไม่พร้อมสำหรับแต่งเมคอัพ');
  const source=firstUploadedPhotoRef.current,scope=walletScope(authToken(),currentWalletId()),work=savedWorkOpenRequestRef.current,jobId=currentOutputJobRef.current,previous=editCache.current;
  if(!source||head.jobId!==jobId)throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาเลือกเมคอัพอีกครั้ง');
  let committed=false,rolledBack=false;
  const current=()=>!rolledBack&&isCurrent()&&firstUploadedPhotoRef.current===source&&scope===walletScope(authToken(),currentWalletId())&&work===savedWorkOpenRequestRef.current&&jobId===currentOutputJobRef.current&&editCache.current===previous;
  const assertCurrent=()=>{if(!current())throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาเลือกเมคอัพอีกครั้ง')};
  const rollback=()=>{if(committed||rolledBack)return;rolledBack=true;studioPhotoTransactionRef.current=false};
  studioPhotoTransactionRef.current=true;
  try{
   const base=copyStudioSkinBlobMetadata(previous.master,studioSkinBlobFromSource(head.studioSkinBaseSource),{bare:true});
   base.idpromStudioSkinVersion=head.studioSkinVersion;base.idpromStudioSkinBaseSource=head.studioSkinBaseSource;if(head.aiMakeupSource)base.idpromAiMakeupSource=head.aiMakeupSource;
   if(head.sharedPortraitBaseVersion)base.idpromSharedPortraitBaseVersion=head.sharedPortraitBaseVersion;
   let geometry=isStudioSkinGeometry(head.studioSkinGeometry)?head.studioSkinGeometry:studioSkinGeometryRef.current?.source===head.studioSkinBaseSource?studioSkinGeometryRef.current.geometry:null;
   if(!geometry){const image=await decodedPortraitImage(base),width=image.naturalWidth||image.width,height=image.naturalHeight||image.height,face=(await getLandmarker()).detect(image).faceLandmarks?.[0];assertCurrent();if(!face?.[152]||!face?.[234]||!face?.[454])throw Error('ตรวจตำแหน่งคางในผลลัพธ์ไม่ได้ กรุณาลองรูปหน้าตรง');geometry={width,height,chinY:face[152].y*height,faceCX:(face[234].x+face[454].x)/2*width,faceWidth:Math.hypot((face[454].x-face[234].x)*width,(face[454].y-face[234].y)*height)};if(!isStudioSkinGeometry(geometry))throw Error('ตรวจตำแหน่งคางในผลลัพธ์ไม่ได้ กรุณาลองรูปหน้าตรง')}
   const master=await finishSharedStudioSkin(base,{style:finish,prepare:head.sharedPortraitBaseVersion===SHARED_PORTRAIT_BASE_VERSION?prepareSharedPortraitMakeup:async blob=>{assertCurrent();const url=URL.createObjectURL(blob);try{return await prepareStudioMakeup(url)}finally{URL.revokeObjectURL(url)}},toBlob:canvasPng,signal:{get aborted(){return !current()}}});
   assertCurrent();
   const layer={...head,source:finish==='natural'?head.studioSkinBaseSource:await blobDataURL(master),...studioSkinWorkflowMetadata(master),studioSkinGeometry:geometry,femaleEyeStyle:finish,initialFemaleEyeStyle:finish,studioCosmeticsVersion:master.idpromStudioCosmeticsVersion,studioMakeupVersion:master.idpromStudioMakeupVersion,naturalStudioSkinVersion:finish==='natural'?NATURAL_STUDIO_SKIN_VERSION:undefined};
   assertCurrent();
   return {layer,reused:true,localFinish:true,commit:()=>{if(committed)return;if(rolledBack)throw Error('ยกเลิกการแต่งเมคอัพแล้ว');assertCurrent();if(!syncStudioPortraitFinish(layer,master))throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาเลือกเมคอัพอีกครั้ง');studioSkinGeometryRef.current={source:head.studioSkinBaseSource,geometry};committed=true;studioPhotoTransactionRef.current=false},rollback};
  }catch(error){rollback();throw error}
 };
 const changeStudioHair=async(id,portraitMode,femaleEyeStyle,outfitReferencePath,{restoreOnly=false}={})=>{
  if(studioPhotoTransactionRef.current||busy||hairBusy)throw Error('กรุณารอการทำงานก่อนหน้าให้เสร็จ');
  femaleEyeStyle=hairResultMode(id,portraitMode)==='female'?portraitFinishChoice(femaleEyeStyle,firstUploadedPhotoRef.current?.idpromFemaleEyeStyle):'natural';
  if(!firstUploadedPhotoRef.current)throw Error('เพิ่มรูปต้นฉบับและประมวลผลใน Studio ก่อนเปลี่ยนทรงผม');
  const outfitTemplate=outfitReferencePath||editCache.current?.lock?.templatePath;
  // Newly generated Thai full-outfit portraits use the same immutable-source
  // Studio reprocess flow as English. Legacy Thai head-only jobs are unchanged.
  if(englishPreviewEnabled()||isThaiOutfitPath(outfitTemplate)||editCache.current?.master?.idpromPortraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
   // Restored native portraits retain their original upload and outfit on the
   // head layer; the legacy head-only edit cache is optional for this route.
   const desiredTemplate=outfitTemplate;
   if(!desiredTemplate)throw Error('เพิ่มรูปต้นฉบับและประมวลผลใน Studio ก่อนเปลี่ยนทรงผม');
   const freeOppositeFinish=Boolean(portraitMode==='female'&&id===hairId&&desiredTemplate===editCache.current?.lock?.templatePath&&editCache.current?.master?.idpromFemaleFinishSingleVersion===FEMALE_SINGLE_FINISH_VERSION&&femaleEyeStyle!==portraitFinishChoice(firstUploadedPhotoRef.current?.idpromFemaleEyeStyle));
   return processStudioPhoto(firstUploadedPhotoRef.current,desiredTemplate,id,portraitMode,femaleEyeStyle,{creditKind:'hairstyle',sourceJobId:currentOutputJobRef.current,freeOppositeFinish,...(restoreOnly?{restoreOnly:true}:{})});
  }
  if(!editCache.current)throw Error('เพิ่มรูปต้นฉบับและประมวลผลใน Studio ก่อนเปลี่ยนทรงผม');
  if(restoreOnly&&!cachedHairResult(id,portraitMode,femaleEyeStyle,outfitReferencePath))throw Error('ยังไม่มีภาพทรงนี้ที่สร้างสำเร็จ กรุณาเลือกสร้างรูปทรงนี้');
  const previous={jobId:currentOutputJobRef.current,isTrial:currentOutputTrialRef.current,studioTrial:studioTrialRef.current};
  // Keep the accepted head's identity until Studio has hydrated and confirmed
  // this replacement. The generic job event must not publish a pending variant.
  studioPhotoTransactionRef.current=true;
  let staged,committed=false,rolledBack=false,failureStage='prepare_input';
  const rollback=()=>{
   if(committed||rolledBack)return;
   rolledBack=true;
   studioPhotoTransactionRef.current=false;
   currentOutputJobRef.current=previous.jobId;currentOutputTrialRef.current=previous.isTrial;studioTrialRef.current=previous.studioTrial;
   setOutputJobId(previous.jobId);setTrialPreview(previous.studioTrial);
  };
  try{
   staged=await changeHairForStudio(id,portraitMode,{studioOnly:true,femaleEyeStyle,sourceJobId:previous.jobId,outfitReferencePath,restoreOnly});
   if(!staged?.master||staged.hairId!==(id||''))throw Object.assign(Error('ผลลัพธ์ไม่ตรงกับทรงที่เลือก กรุณาลองใหม่'),{code:'selected_hairstyle_mismatch',stage:'quality_check'});
   failureStage='compose';const layers=[];layers.headOnly=true;
   await renderAdjustedFinal(staged.master,staged.lock,{scale:1,x:0,y:0,rotation:0},0,{width:0,length:0},backgroundRef.current,null,{},null,{},false,null,0,null,{},layers);
   const head=layers.find(l=>l.name==='หัว · คอ · ผม');if(!head)throw Error('ไม่ได้รับเลเยอร์ทรงผมใหม่');
   Object.assign(head,{jobId:staged.jobId,restrictedTrial:staged.isTrial,outputUnlocked:!staged.isTrial,hairId:id||'',hairPolicyVersion:portraitMode==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(id),portraitMode,femaleEyeStyle,initialFemaleEyeStyle:femaleEyeStyle,...(staged.master?.idpromFemaleFinishSingleVersion?{femaleFinishSingleVersion:staged.master.idpromFemaleFinishSingleVersion}:{}),...(femaleEyeStyle==='soft-rosy-v1'?{softRosyFinishVersion:'soft-radiance-korean-brows-v7'}:{}),...femaleFinishMetadata(staged.master),...femaleHairContractMetadata(staged.master)});
   return {layer:head,reused:staged.reused,commit:()=>{if(committed)return;if(rolledBack)throw Error('ยกเลิกการเปลี่ยนทรงผมแล้ว กรุณาเลือกใหม่');staged.commit();committed=true;studioPhotoTransactionRef.current=false;window.dispatchEvent(new CustomEvent('idprom-output-job',{detail:{jobId:staged.jobId,isTrial:staged.isTrial,fullEdit:staged.fullEdit}}))},rollback};
  }catch(error){if(error.code!=='USER_CANCELLED'){error.idpromProcessStage=error.idpromProcessStage||error.stage||failureStage;console.error('Studio hairstyle failed',{jobId:activeProcessOperation?.jobId||null,stage:error.idpromProcessStage,code:error.code||error.name,message:error.message});analyticsProcessFailure(error,error.idpromProcessStage,{usage_mode:'studio_hair'})}rollback();throw error}
 };
 const LegacyPaidWarningUI=()=>{
  const warning=legacyPaidWarning;
  if(!warning||warning.scope!==legacyWarningScope)return null;
  return <PaidWorkWarning kind={warning.kind} preview={warning.preview} busy={busy||hairBusy||photoPreparing||downloadBusy||uniformChanging} onClose={cancelLegacyPaidWarning} onDownload={()=>{cancelLegacyPaidWarning();void downloadCurrentFinal()}} onProceed={()=>{
   if(warning.scope!==liveLegacyWarningScope()||legacyWarningContextRef.current?.scope!==warning.scope){cancelLegacyPaidWarning();return}
   setLegacyPaidWarning(null);
   if(warning.kind==='exit'){legacyUploadConsentRef.current=null;setScreen('home');setHomeFilter(uniformCategory==='government'?'government':uniformCategory);return}
   if(warning.file){mobileLandingUploadRef.current=warning.landing;void pick({target:{files:[warning.file]}},{confirmedScope:warning.scope});return}
   legacyUploadConsentRef.current=warning.scope;openLegacyPhotoPicker(warning.landing);
  }}/>;
 };
 packageCodeContextRef.current={jobId:outputJobId,editor:Boolean(studioData||screen==='process'),studio:Boolean(studioData),sourcePending:packageCodeSourcePending};
 const openCurrentEasy=()=>{window.location.assign(playAlpha?PLAY_ALPHA_PATH:'/')};
 // Pending PromptPay is never resumed automatically on the landing page.
 // The member menu and explicit checkout actions own all recovery navigation.
 const showHome=screen==='home'||(screen==='studio'&&!studioData&&!purchasedOpening);
 const seoInformationPage=!englishPreviewEnabled()&&['/id-photo','/id-photo/'].includes(window.location.pathname);
 const easyLanding=showHome&&!seoInformationPage?<div className="easy-home-shell"><main className="idstudio"><input type="file" accept="image/*" aria-label="เลือกรูปต้นฉบับ" style={{display:'none'}} ref={fileInputRef} onClick={guardLegacyPhotoInputClick} onCancel={()=>{legacyUploadConsentRef.current=null;mobileLandingUploadRef.current=false}} onChange={pick}/><EasyMode adjustments={null} insignia={null} canvasRef={{current:null}} renderVersion={0} sourcePreview={landingPhotoPendingRef.current?a:null} hasResult={false} watermarked={false} studioOpening={studioBusy} studioOpenError={studioEntryFailed} onStudioIntent={()=>{void loadStudioEditor().catch(()=>{})}} ready={!photoPreparing&&!landingPhotoPendingRef.current&&!studioBusy} busy={photoPreparing||landingPhotoPendingRef.current||studioBusy} processing={landingPhotoPendingRef.current} status={msg} gender="female" hairs={[]} selectedHair="" templates={[]} backgrounds={[]} currentSuit="" currentBackground="" onUpload={()=>requestLegacyPhotoUpload(null,{landing:true})} onHair={()=>{}} onSuit={()=>{}} onBackground={()=>{}} onDownload={()=>{}} onStudio={()=>{if(studioEntryFailed){landingPhotoPendingRef.current=Boolean(restoredSourcePhoto);setScreen('studio');return}landingPhotoPendingRef.current=false;studioOriginRef.current={starter:true,easy:false};setRestoredSourcePhoto(null);setStudioData(null);setScreen('studio')}} onHome={()=>{}} memberMenu={<>{AccountUI()}<SupportCenter/></>}/></main></div>:null;
 if(showHome){
  const rows=[
   {id:'popular',title:'ตัวเลือกยอดนิยม 🔥',cards:[
    {...JOB_UNIFORMS.find(item=>item.id==='male-job-charcoal-patterned-tie'),title:'สูทสมัครงาน'},
    {title:'ข้าราชการ',img:'/assets/government-uniforms/female-operational-example.jpg',cat:'government',uniform:true},
    {...STUDENT_UNIFORMS[0],title:'นักศึกษา'},
    {title:'ชุดครุย',img:'/assets/hairstyle-previews/hair-20.png',cat:'gown'}]},
   {id:'job',tag:'สมัครงาน',title:'รูปสมัครงาน พร้อมใช้',cards:SELECTABLE_JOB_UNIFORMS.filter(item=>!item.editorOnly)},
   {id:'government',tag:'ข้าราชการ',title:'ชุดราชการ',cards:[
    {title:'ปฏิบัติงาน',img:'/assets/government-uniforms/female-operational-example.jpg',cat:'government',uniform:true},
    {title:'ปฏิบัติการ',img:'/assets/government-uniforms/female-academic-example.jpg',cat:'government',uniform:true},
    {title:'ชำนาญการ / อาวุโส',img:'/assets/government-uniforms/female-senior-example.jpg',cat:'government',uniform:true}]},
   {id:'student',tag:'นักศึกษา',title:'รูปนักศึกษา',cards:STUDENT_UNIFORMS},
   {id:'gown',tag:'ชุดครุย',title:'ชุดครุย',cards:GOWN_UNIFORMS}
  ];
  const visibleRows=homeFilter==='all'?rows:rows.filter(r=>r.id===homeFilter);
  const governmentLevels=INTERIOR_UNIFORMS.map(({level,name})=>[level,name]);
  const maleJobUniforms=SELECTABLE_JOB_UNIFORMS.filter(item=>item.gender==='male'&&!item.editorOnly);
  const femaleJobUniforms=SELECTABLE_JOB_UNIFORMS.filter(item=>item.gender==='female'&&!item.editorOnly);
  const photoSizeSample=JOB_UNIFORMS.find(item=>item.id==='female-white-shirt');
  const chooseJobUniform=item=>{setUniformCategory('job');setSelectedJobTemplate(item.template);setGender(item.gender);setSelectedStyle(item.title);studioOriginRef.current={starter:true};openCurrentEasy()};
  const homeCategories=outfitsForLanguage([
   {id:'job',icon:'/assets/category-icons/job.e56d8966ae99.webp',title:'สมัครงาน',desc:'ชุดสูท / เชิ้ตขาว\nสำหรับสมัครงานทั่วไป',image:'/assets/home-cutouts/job.png'},
   {id:'government',icon:'/assets/category-icons/government.e1dcfb7d9f69.webp',title:'ข้าราชการ',desc:'ชุดราชการชายและหญิง\nเลือกเข็มและแพรแถบได้',image:'/assets/home-cutouts/government.png'},
   {id:'student',icon:'/assets/category-icons/student.e942c60df20a.webp',title:'นักศึกษา',desc:'ชุดนักศึกษาชายและหญิง\nแบบผูกไทและไม่ผูกไท',image:'/assets/home-cutouts/student.png'},
   {id:'gown',icon:'/assets/category-icons/gown.629887b3a784.webp',title:'ชุดครุย',desc:'เลือกชุดครุยตามสถาบัน\nรวมทุกแบบในหมวดเดียว',image:GOWN_UNIFORMS[0].img}
  ]);
  const featured=outfitsForLanguage([...['female-job-taupe-cream-blouse','female-job-navy-suit-gathered-cream-blouse','male-job-blue-navy-tie','female-job-navy-notch-white-shirt','male-job-charcoal-burgundy-tie'].map(id=>SELECTABLE_JOB_UNIFORMS.find(item=>item.id===id)),
   {...INTERIOR_UNIFORMS[0],title:'ข้าราชการชาย',cat:'government',gender:'male',img:INTERIOR_UNIFORMS[0].preview},
   {...FEMALE_GOVERNMENT_UNIFORMS[0],title:'ข้าราชการหญิง',cat:'government',gender:'female',img:FEMALE_GOVERNMENT_UNIFORMS[0].preview}].filter(item=>item&&item.img));
  const openFeatured=item=>{
   if(item.cat==='job'){chooseJobUniform(item);return}
   if(item.cat==='government'){
    setUniformCategory('government');setGender(item.gender);setLevel(item.level||'operational');
    if(item.gender==='male')setSelectedInteriorTemplate(item.img&&item.id?.startsWith('interior')?INTERIOR_UNIFORMS.find(u=>u.id===item.id)?.img||INTERIOR_UNIFORMS[0].img:INTERIOR_UNIFORMS[0].img);
    setSelectedStyle(item.name||item.title);studioOriginRef.current={starter:true};openCurrentEasy();return
   }
   setUniformCategory(item.cat);setSelectedStyle(item.title);studioOriginRef.current={starter:true};openCurrentEasy();
  };
  return <>{LegacyPaidWarningUI()}{!seoInformationPage&&!englishPreviewEnabled()&&checkoutRecovery&&<div style={{maxWidth:760,margin:'16px auto',padding:'0 16px'}}><CheckoutRecovery payment={checkoutRecovery} busy={checkoutRecoveryBusy} message={checkoutRecoveryMessage} onResume={resumeStoredCheckout}/></div>}{easyLanding}{SavedWorkUI()}{!seoInformationPage&&!englishPreviewEnabled()&&CreditUI({showBalance:false})}{authOpen&&screen==='home'&&AuthUI()}{!landingPhotoPendingRef.current&&(seoInformationPage||englishPreviewEnabled())&&<main className="profile-home studio-home studio-home-below-easy">{seoInformationPage&&<div className="idprom-seo-entry"><h1>รูปติดบัตรและชุดสำหรับสมัครงาน ข้าราชการ และชุดครุย</h1><p>ข้อมูลชุดและตัวอย่างรูปสำหรับเลือกแบบ ก่อนเริ่มทำรูปติดบัตรออนไลน์</p><a href="/">เริ่มทำรูปติดบัตร →</a></div>}
   
   {homeInfoOpen&&<div className="studio-home-help" role="status">เลือกประเภทและแบบชุด → เพิ่มรูปต้นฉบับ → ประมวลผล → ปรับแต่ง → ดาวน์โหลด</div>}
   <div className="studio-home-inner">
   {!englishPreviewEnabled()&&<><header className="home-catalog-heading"><h2>เลือกประเภทที่ต้องการ</h2></header>
   <div className="studio-category-grid">{homeCategories.map((cat,i)=><button type="button" key={cat.id} className={'studio-category-card studio-category-'+cat.id+(homeFilter===cat.id?' chosen':'')} onClick={openCurrentEasy}><span className="studio-category-icon" aria-hidden="true"><img src={cat.icon} alt="" /></span><strong>{cat.title}</strong><small>{cat.desc}</small>{cat.image?<img src={homePreviewSource(cat.image)} decoding="async" alt="" loading={i>1?'lazy':'eager'}/>:<span className="studio-gown-placeholder" aria-hidden="true">🎓</span>}<span className="studio-category-arrow" aria-hidden="true">→</span></button>)}</div></>}
   {homeFilter!=='all'&&<button type="button" className="studio-all-back" onClick={()=>setHomeFilter('all')}>← กลับหน้าหลัก</button>}
   {homeFilter==='all'&&<section className="studio-featured"><div className="studio-featured-head"><div><h2>ตัวอย่างยอดนิยม</h2></div><div className="studio-featured-filter" role="group" aria-label="กรองตัวอย่าง">{[['all','ทั้งหมด'],['male','ผู้ชาย'],['female','ผู้หญิง']].map(([id,name])=><button type="button" key={id} className={homeShowGender===id?'active':''} onClick={()=>setHomeShowGender(id)}>{name}</button>)}</div></div><div className="studio-featured-list">{featured.filter(c=>homeShowGender==='all'||c.gender===homeShowGender).map((c,i)=><button type="button" key={c.id||i} className="studio-featured-item" onClick={()=>openFeatured(c)}><img src={homePreviewSource(c.img)} decoding="async" alt={c.title} loading="lazy"/>{c.cat==='government'&&<strong>{c.title}</strong>}</button>)}</div></section>}
   {homeFilter!=='all'&&<section ref={homeResultsRef} className="home-content studio-home-results">
    {homeFilter==='job'&&<section className="government-filter-panel job-gender-panel"><section className="government-gender-section"><h2 className="government-section-title">ชุดสมัครงานชาย</h2><div className="government-level-grid">{maleJobUniforms.map(item=><button type="button" key={item.id} className={gender==='male'&&selectedJobTemplate===item.template?'selected':''} onClick={()=>chooseJobUniform(item)}><img src={homePreviewSource(item.img)} decoding="async" loading="lazy" alt={item.title}/><span className="selected-mark">✓</span></button>)}</div></section><section className="government-gender-section female-government-section"><h2 className="government-section-title">ชุดสมัครงานหญิง</h2><div className="government-level-grid">{femaleJobUniforms.map(item=><button type="button" key={item.id} className={gender==='female'&&selectedJobTemplate===item.template?'selected':''} onClick={()=>chooseJobUniform(item)}><img src={homePreviewSource(item.img)} decoding="async" loading="lazy" alt={item.title}/><span className="selected-mark">✓</span></button>)}</div></section></section>}
    {homeFilter==='government'&&<section className="government-filter-panel"><section className="government-gender-section"><h2 className="government-section-title">ชุดข้าราชการชาย</h2><div className="government-level-grid">{governmentLevels.map(([id,n])=>{const u=INTERIOR_UNIFORMS.find(t=>t.level===id)||INTERIOR_UNIFORMS[0];return <button type="button" key={'male-'+id} className={gender==='male'&&level===id?'selected':''} onClick={()=>{setGender('male');setLevel(id);setSelectedInteriorTemplate(u.img);setUniformCategory('government');setSelectedStyle(n);openCurrentEasy()}}><img src={homePreviewSource(u.preview)} decoding="async" loading="lazy" alt={'ชุดข้าราชการชาย '+n}/><strong>{n}</strong><span className="selected-mark">✓</span></button>})}</div></section><section className="government-gender-section female-government-section"><h2 className="government-section-title">ชุดข้าราชการหญิง</h2><div className="government-level-grid">{FEMALE_GOVERNMENT_UNIFORMS.map(u=><button type="button" key={u.id} className={gender==='female'&&level===u.level?'selected':''} onClick={()=>{setGender('female');setLevel(u.level);setUniformCategory('government');setSelectedStyle(u.name);openCurrentEasy()}}><img src={homePreviewSource(u.preview)} decoding="async" loading="lazy" alt={'ชุดข้าราชการหญิง '+u.name}/><strong>{u.name}</strong><span className="selected-mark">✓</span></button>)}</div></section></section>}
    {homeFilter==='gown'&&<section className="government-filter-panel"><h2>ชุดครุย</h2><label className="uniform-search-field">ค้นหาชุดครุย<input type="search" value={uniformSearch} onChange={e=>setUniformSearch(e.target.value)} placeholder="ค้นหาตามชื่อชุดหรือสถาบัน"/></label><div className="government-level-grid">{GOWN_UNIFORMS.filter(item=>uniformMatchesSearch(item,uniformSearch)).map(item=><button type="button" key={item.id} className={selectedGownTemplate===item.template?'selected':''} onClick={()=>{setUniformCategory('gown');setSelectedGownTemplate(item.template);if(item.gender)setGender(item.gender);setSelectedStyle(item.title);studioOriginRef.current={starter:true};openCurrentEasy()}}><img src={item.img} alt="" loading="lazy"/><strong>{item.title}</strong></button>)}</div>{!GOWN_UNIFORMS.some(item=>uniformMatchesSearch(item,uniformSearch))&&<p role="status">ไม่พบชุดที่ตรงกับคำค้น</p>}</section>}
   </section>}
   {homeFilter==='all'&&photoSizeSample&&<HomePhotoSizes sample={photoSizeSample} onStart={()=>chooseJobUniform(photoSizeSample)}/>}
   {homeFilter==='all'&&<div className="studio-home-benefits">{[['✦','ใบหน้าเดิม 100%','ไม่เปลี่ยนโครงหน้า รักษารายละเอียดผิวเดิม'],['▣','คุณภาพสตูดิโอ','คมชัด ดูเป็นธรรมชาติ ไม่เป็นพลาสติก'],['◉','ปรับแต่งได้อิสระ','ปรับตำแหน่งหัว คอเสื้อ ทรงผม พื้นหลัง แพรแถบ เข็ม'],['▧','ดาวน์โหลดความละเอียดสูง','ไฟล์ 2256 × 3072 px และขนาดรูปมาตรฐาน']].map(([icon,title,desc])=><div key={title}><span aria-hidden="true">{icon}</span><div><strong>{title}</strong><small>{desc}</small></div></div>)}</div>}
   </div>
  </main>}</>;
 }
 function HomeRow({title,tag,cards}){return <section className="home-row"><div className="home-row-head"><div className="home-row-title">{tag&&<span>{tag}</span>}<h2>{title}</h2></div></div><div className="home-card-strip">{cards.map((c,i)=><button type="button" className="home-style-card" key={c.title+i} onClick={()=>{setUniformCategory(c.cat);if(c.cat==='job'&&(c.template||c.img)?.startsWith('/assets/job-uniforms/')){setSelectedJobTemplate(c.template||c.img);setGender(c.gender)}if(c.cat==='student'&&c.template?.startsWith('/assets/student-uniforms/')){setSelectedStudentTemplate(c.template);setGender(c.gender)}setSelectedStyle(c.title);openCurrentEasy()}}><div className={'home-card-image '+(c.uniform?'uniform-card':'')}><img src={homePreviewSource(c.img)} decoding="async" loading="lazy"/><div className="home-card-shade"></div>{c.cat==='government'&&<strong>{c.title}</strong>}</div></button>)}</div></section>}
 const renderPreviewActions=(extraClass)=>( <div className={"preview-floating-actions "+extraClass}><button type="button" onClick={e=>{e.preventDefault();e.stopPropagation();setComparePreview(false);setPreviewZoom(1);setPreviewPan({x:0,y:0});applyAdjust({...initialHeadAdjustRef.current});applyCollarWarp(0);applyCollarHeight(0)}} onPointerDown={e=>e.stopPropagation()} aria-label="รีเซ็ต"><span>↻</span><small>รีเซ็ต</small></button>
<button type="button" className={comparePreview?'active':''} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.preventDefault();e.stopPropagation();setComparePreview(v=>!v)}} aria-label="เปรียบเทียบ"><span>◐</span><small>เปรียบเทียบ</small></button><button type="button" disabled={!historyCounts.undo||busy||hairBusy||uniformChanging||downloadBusy} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.preventDefault();e.stopPropagation();restoreHistory('undo')}} aria-label="ย้อนกลับ" title="ย้อนกลับการปรับครั้งล่าสุด"><span>↶</span><small>ย้อนกลับ</small></button><button type="button" disabled={!historyCounts.redo||busy||hairBusy||uniformChanging||downloadBusy} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.preventDefault();e.stopPropagation();restoreHistory('redo')}} aria-label="คืนค่าที่เพิ่งย้อนกลับ" title="คืนค่าที่เพิ่งย้อนกลับ"><span>↷</span><small>คืนค่า</small></button></div> );
 const renderProcessActions=(desktop=false)=>(<div className={"process-action-row "+(b?"processed-state":"")}><button className={"primary-action create-now process-first "+(b?"processed-hidden":"")} disabled={!f||busy||photoPreparing||privateTrialChecking} onClick={go}>{busy?'กำลังประมวลผล…':privateTrialActive?'ประมวลผลรูป':rights.generationRemaining>0?'ประมวลผลรูป':'ทดลองประมวลผลฟรี'}</button>{(a||b)&&<div className="preview-file-actions">{b&&<button type="button" className="photo-size-trigger" disabled={photoSizeBusy||downloadBusy||hairBusy||busy||uniformChanging} onClick={openPhotoSize} aria-label="เลือกขนาดรูป" aria-haspopup="dialog"><span>{photoSizeBusy?'กำลังเตรียม…':photoSizesForLanguage().find(s=>s.id===photoCrop.sizeId)?.label||'ขนาดเดิม'}</span><span aria-hidden="true">⌄</span></button>}{b&&<button type="button" className="inline-download-button" disabled={downloadBusy||hairBusy||busy||uniformChanging||photoSizeBusy} onClick={downloadCurrentFinal}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/></svg><span>{downloadBusy?'กำลังสร้าง…':'ดาวน์โหลด'}</span></button>}<label htmlFor="process-photo-input" className={(busy||hairBusy||downloadBusy||uniformChanging||photoSizeBusy)?'disabled':''} aria-disabled={busy||hairBusy||downloadBusy||uniformChanging||photoSizeBusy} onClick={requestLegacyPhotoUpload}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m5 17 4-4 3 3 3-3 4 4"/></svg><span>เปลี่ยนรูป</span></label>{desktop&&<button type="button" className="photo-guide-trigger desktop-photo-guide" onClick={()=>setPhotoGuideOpen(true)} aria-label="ดูตัวอย่างรูปที่ถูกต้อง"><span aria-hidden="true">?</span> แนะนำรูป</button>}</div>}</div>);
 if(purchasedOpening?.scope===walletScope(authToken(),currentWalletId())&&(purchasedOpening.phase!=='hydrating'||!studioData))return <PurchasedStudioOpening opening={purchasedOpening} onBack={backFromPurchasedOpening} onDownload={downloadPurchasedOpening}/>;
 if(screen==='studio'&&!studioData&&englishPreviewEnabled()&&restoredSourcePhoto)return <main className="english-entry-preparing" role="status" aria-live="polite" style={{minHeight:'70vh',display:'grid',placeItems:'center',padding:24,textAlign:'center'}}><div><h1 style={{fontSize:'clamp(20px,3vw,30px)',margin:'0 0 12px'}}>Choose how to edit your photo</h1><p style={{margin:0,color:'#686582'}}>Opening editing options…</p></div></main>;
 if(studioData)return <>{SavedWorkUI()}<StudioEditor purchaseSourcePickerRef={purchaseSourcePickerRef} onLoadCleanOutput={loadCleanOutput} onDownloadProblem={showDownloadProblem} onRecoverPaidOutput={recoverDirectDownload} onDownloadSignIn={openDownloadSignIn} onModeChange={useStudioModeChange} onCheckoutPreview={setCheckoutPreview} onReceiveImage={receivePurchasedImage} onPurchased={openPurchasedPhotos} initialEasy={Boolean((studioOriginRef.current?.easy??studioOriginRef.current?.starter)&&!savedWorkIdRef.current&&!restoredCheckoutRef.current)} forceFullStudioRevision={purchasedFullStudioRevision} openingPurchasedWork={Boolean(activePurchasedPhotoRef.current)} onPurchasedEditorReady={purchasedOpening?.phase==='hydrating'?finishPurchasedOpening:undefined} onPurchasedEditorError={purchasedOpening?.phase==='hydrating'?failPurchasedOpening:undefined} accountScope={walletScope(authToken(),currentWalletId())} initialGender={englishPreviewEnabled()?gender:null} onMeasureSuitFace={measureStudioSuitFace} onMeasurePortraitHead={measureStudioWholeHead} onPrepareEnglishOutfitClip={prepareEnglishHeadOutfitClip} onBalanceHead={balanceExistingEnglishPortraitLayer} onSelectSuit={async(jobId,templates,currentTemplate)=>{const r=await portraitFetch('/api/images/'+encodeURIComponent(jobId)+'/suits',{method:'POST',headers:{...walletHeaders(),'Content-Type':'application/json'},body:JSON.stringify({templates,currentTemplate,interfaceLanguage:englishPreviewEnabled()?'en':'th'})});const data=await r.json();if(!r.ok)throw Error(data.message||'ตรวจสอบชุดไม่สำเร็จ');return data}} onLogout={({confirmed=false}={})=>{if(confirmed||window.confirm('ออกจากระบบ?')){logout();setStudioData(null);setScreen('home')}}} onOpenRights={()=>setRightsOpen(true)} memberMenu={AccountUI()} accountSaveNotice={accountSaveNotice} onOpenProject={project=>openAccountWork({project,unlocked:false})} key={savedWorkRevision} savedWorkUnlocked={savedWorkUnlocked} hasCredits={ownerAccess||(rights.downloadRemaining||0)>0} paidRemaining={rights.downloadRemaining||0} trialRemaining={rights.trialRemaining} processRemaining={'∞'} allOptionsAvailable={allOptionsAvailable} trialUnlocked={privateTrialActive&&!ownerAccess} paidOutputIds={rights.unlockedJobIds} paidWarningOutputIds={knownWalletData?rights.unlockedJobIds||[]:[]} editableOutputIds={purchaseEditing?rights.editableJobIds:[]} onVerifyOutput={verifyDownloadOutput} onUseDownloadCredit={unlockOutputWithCredit} downloadUnlockSignal={downloadUnlockSignal} initialDownloadChoice={restoredCheckoutRef.current?.downloadChoice||studioOriginRef.current?.downloadChoice||null} initialDownloadOpen={Boolean(studioOriginRef.current?.downloadFirst)} onNewSource={()=>{activePurchasedPhotoRef.current=null;singlePhotoCheckoutScopeRef.current=null;setCheckoutPreview(null);closeReceivePhoto();if(packageCodeContextRef.current)packageCodeContextRef.current={...packageCodeContextRef.current,sourcePending:true};setPackageCodeSourcePending(true);setPackageCodeResult(null);activeSavedDownloadWork='';savedWorkIdRef.current='';setSavedWorkUnlocked(false);setDownloadUnlockSignal(null)}} editingPurchasedImage={purchaseEditing} fullCatalog={fullCatalog} freeTemplatePaths={FREE_TEMPLATE_PATHS} purchaseSnapshotRef={paymentStudioRef} initialSourcePhoto={restoredSourcePhoto} onRequestUnlock={requestDownloadUnlock} onThaiEditBalance={setThaiEditBalance} thaiAccountRemaining={authToken()&&knownWalletData?Number(knownWalletData.thaiAutoRemaining||0)+Number(knownWalletData.processRemaining||0):0} initialLayers={studioData} templates={UNIFORM_GROUPS.flatMap(g=>g.items.map(t=>({...t,group:g.name})))} collarPins={COLLAR_PIN_OPTIONS} chestPins={CHEST_PIN_OPTIONS} ribbons={RIBBON_OPTIONS} backgrounds={BACKGROUND_OPTIONS} maleHair={englishPreviewEnabled()?orderEnglishStudioHair(ENGLISH_MALE_HAIR_CATALOG,'male'):MALE_HAIR_OPTIONS} femaleHair={englishPreviewEnabled()?orderEnglishStudioHair(ENGLISH_FEMALE_HAIR_CATALOG,'female'):STUDIO_FEMALE_HAIR_OPTIONS} paidHairAccess={true} premiumHairCreditAvailable={premiumHairCreditAvailable} trialHairRemaining={(rights.trialAvailable?Math.max(0,rights.trialRemaining||0):0)+(rights.thaiAutoRemaining||0)} onChangeHair={changeStudioHair} onLocalPortraitFinish={changeStudioPortraitFinish} onCaptureTrialPhoto={captureTrialPhotoOutput} trialPhotoSwitchLocked={buyOpen||payBusy||authOpen||Boolean(qrPayment)} onRestorePortraitFinish={syncStudioPortraitFinish} onHairAiAccess={getHairAiAccess} onPrepareHairOverlay={prepareSelectedStudioHair} canReuseHair={canReuseHair} onMakeup={applyStudioMakeup} placement={studioOriginRef.current?.starter?studioOriginRef.current.placement:editCache.current?.lock} onProcessPhoto={processStudioPhoto} onPrepareSourceDownload={prepareStudioSourceDownload} onBeforeProcess={beforeProcess} onCheckThaiOutfitAi={async(jobId='')=>{
  if(!currentWalletId())await refreshWallet({throwOnError:true});
  const r=await portraitFetch('/api/thai-outfit-ai/access?jobId='+encodeURIComponent(jobId),{headers:walletHeaders(),cache:'no-store'},8000);
  if(!r.ok)throw Error('ตรวจสอบสิทธิ์เปลี่ยนชุด AI ไม่สำเร็จ');
  return r.json();
 }} onCheckEnglishOutfitAi={async()=>{
  if(!currentWalletId())await refreshWallet({throwOnError:true});
  const r=await portraitFetch('/api/english-ai-outfit/access',{headers:walletHeaders(),cache:'no-store'},8000);
  if(!r.ok)throw Error('English AI outfit eligibility unavailable');
  return r.json();
 }} onReadProcessBalance={readProcessResultBalance} processing={busy||hairGenerating} processProgress={processProgress} onCancelProcess={cancelProgress} onFinishProcess={finishProgress} isProcessCancelled={()=>Boolean(activeProcessOperation?.cancelled)} onClose={layers=>{activePurchasedPhotoRef.current=null;activeSavedDownloadWork='';studioDraftRef.current={...studioOriginRef.current,layers};setPurchaseEditing(false);setSessionEditJob('');setSavedWorkUnlocked(false);savedWorkOpenRequestRef.current++;savedWorkIdRef.current='';paymentStudioRef.current=null;restoredCheckoutRef.current=null;setAccountSaveNotice(null);setStudioData(null);setScreen('home')}}/>{purchasedOpening?.phase==='hydrating'&&<PurchasedStudioOpening opening={purchasedOpening} onBack={backFromPurchasedOpening} onDownload={downloadPurchasedOpening} overlay/>}{(buyOpen||authOpen||qrPayment)&&<div className="studio-payment-dialog" style={buyOpen||authOpen?undefined:{display:'none'}}>{CreditUI()}{AuthUI()}</div>}</>;
 return <main className="app-shell modern-shell adaptive-editor" onPointerDownCapture={captureSliderPointer} onKeyDownCapture={e=>{if((e.key==='Enter'||e.key===' ')&&e.target?.closest?.('.head-adjust-row,.ribbon-option,.collar-pin-option,.background-swatch,.hair-card,.preview-floating-actions button,.placement-lock-btn'))rememberEdit()}} onContextMenu={e=>e.preventDefault()}>{PurchaseDeliveryUI()}{DownloadNoticeUI()}{PackageCodeUI()}{LegacyPaidWarningUI()}<TrialChoiceUI/>{photoSizeBlob&&<PhotoSizeEditor blob={photoSizeBlob} value={photoCrop} trial={trialPreview&&!editCache.current?.master?.idpromProtectedPreview} onClose={()=>setPhotoSizeBlob(null)} onApply={crop=>{setPhotoCrop(crop);setPhotoSizeBlob(null)}}/>}<header className="mobile-topbar process-mobile-topbar editor-context-header"><button type="button" className="detail-back" onClick={requestLegacyExit} aria-label="กลับหน้าก่อนหน้า">‹</button><div><div className="eyebrow">PHOTO READY</div><h1>{{government:'ข้าราชการ',job:'สมัครงาน',student:'นักศึกษา',gown:'ครุย'}[uniformCategory]||'สร้างรูป'}</h1></div><div className="editor-credit-actions">{AccountUI()}{CreditUI({showBalance:false})}{AuthUI()}<SupportCenter/></div></header><div className="editor-mobile-actions">{renderProcessActions()}</div><div className="editor-mobile-help"><button type="button" className="photo-guide-trigger" onClick={()=>setPhotoGuideOpen(true)} aria-label="ดูตัวอย่างรูปที่ถูกต้อง"><span aria-hidden="true">?</span> แนะนำรูป</button></div><section className="modern-flow">
  <section className={"style-detail-card "+((a||b)?"preview-gesture-area":"")} onPointerDown={previewAreaPointerDown} onPointerMove={previewAreaPointerMove} onPointerUp={previewAreaPointerUp} onPointerCancel={previewAreaPointerUp}><div className="detail-title process-page-title editor-preview-heading"><h2>เพิ่มรูป</h2><button type="button" className="photo-guide-trigger" onClick={()=>setPhotoGuideOpen(true)} aria-label="ดูตัวอย่างรูปที่ถูกต้อง" title="แนะนำรูปที่ถูกต้อง"><span aria-hidden="true">?</span> แนะนำรูปที่ถูกต้อง</button>{uniformCategory==='government'&&<span>{selectedStyle||'แบบที่เลือก'}</span>}</div><input id="process-photo-input" ref={fileInputRef} className="process-photo-input" type="file" accept="image/*" onClick={guardLegacyPhotoInputClick} onCancel={()=>{legacyUploadConsentRef.current=null;mobileLandingUploadRef.current=false}} onChange={pick} disabled={busy||hairBusy||photoPreparing}/>{b&&renderPreviewActions('preview-desktop-actions')}<div className="editor-workspace"><div ref={previewStageRef} className={"hero-preview preview-upload "+(b?"direct-edit-preview":"")+(trialPreview?" trial-preview-active":"")+((previewZoom!==1||previewPan.x||previewPan.y)?" preview-zoomed":"")} style={{'--preview-view-transform':`translate3d(${previewPan.x}px,${previewPan.y}px,0) scale(${previewZoom})`}} onPointerDown={previewPointerDown} onPointerMove={previewPointerMove} onPointerUp={previewPointerUp} onPointerCancel={previewPointerUp} onWheel={previewWheel} onClick={e=>{if(!a&&!b)requestLegacyPhotoUpload(e)}}>{b?<><img src={comparePreview&&a?a:b} className="editable-result-image final-render-preview" style={{visibility:liveCanvasVisible&&!comparePreview?'hidden':'visible'}}/><canvas ref={liveCanvasRef} className="live-editor-canvas" style={{display:liveCanvasVisible&&!comparePreview?'block':'none'}} aria-hidden="true"/>{trialPreview&&!editCache.current?.master?.idpromProtectedPreview&&<div className="trial-watermark-grid" aria-hidden="true">{Array.from({length:64},(_,i)=><span key={i}>ตัวอย่าง IDพร้อม</span>)}</div>}{renderPreviewActions('preview-mobile-actions')}{!comparePreview&&<span className="preview-edit-hint">{optionTool==='ribbon'?'ปรับตำแหน่งแพรแถบ':optionTool==='head'?'ปรับตำแหน่งและขนาดศีรษะ':'ปรับมุมมองภาพ'}</span>}</>:a?<><img src={a} className="source-preview"/></>:<div className="preview-empty"><span className="add-photo">+ เพิ่มรูป</span><small>JPG · PNG · WEBP</small></div>}{processProgress.active&&<div className="image-progress-overlay" role="status" aria-live="polite" onClick={e=>{e.preventDefault();e.stopPropagation()}}><div className={"image-progress-card "+(processProgress.value>=100?'is-complete':processProgress.value>=90?'is-waiting':'is-processing')} style={{position:'relative',paddingTop:52}}><ProcessingCloseButton disabled={processProgress.cancelling||processProgress.value>=100} onClose={cancelProgress}/><div className="portrait-processing-scan">{(a||b)&&<img src={a||b} alt="รูปที่กำลังประมวลผล"/>}{processProgress.value<100&&<div className="photo-upload-scan-beam" aria-hidden="true"/>}</div><div className="image-progress-copy"><span>{processProgress.cancelling?'กำลังยกเลิกการประมวลผล…':processProgress.value>=100?'ภาพพร้อมแล้ว':PHOTO_EDITING_TITLE}</span><strong>{`${Math.floor(processProgress.value)}%`}</strong></div>{processProgress.value<100&&!processProgress.cancelling&&<p className="image-progress-hint">{PHOTO_EDITING_WAIT}</p>}<div className="image-progress-track" aria-hidden="true"><i style={{width:`${processProgress.value}%`}}/></div>{processProgress.value<100&&<p className="image-progress-hint">{photoEditingStage(processProgress.value)}</p>}</div></div>}</div>{b&&<div className="desktop-workspace-caption"><span>ปรับมุมมองภาพ</span><output>{Math.round(previewZoom*100)}%</output></div>}</div>
   <div className="quick-config">
    {uniformCategory==='government'&&<><div className="gender-tabs"><button className={gender==='male'?'active':''} onClick={()=>selectGovernmentGender('male')}>ชาย</button><button className={gender==='female'?'active':''} onClick={()=>selectGovernmentGender('female')}>หญิง</button></div><div className="level-grid">{(gender==='male'?INTERIOR_UNIFORMS:FEMALE_GOVERNMENT_UNIFORMS).map(u=><button type="button" key={u.id} className={level===u.level?'active':''} onClick={()=>{setLevel(u.level);if(gender==='male')setSelectedInteriorTemplate(u.img)}}>{u.name}</button>)}</div></>}
    {uniformCategory!=='government'&&uniformCategory!=='gown'&&uniformCategory!=='student'&&<div className="gender-tabs"><button className={gender==='male'?'active':''} onClick={()=>setGender('male')}>ชาย</button><button className={gender==='female'?'active':''} onClick={()=>selectGovernmentGender('female')}>หญิง</button></div>}
    {uniformCategory==='gown'&&<label className="field-label">ชุดครุย<select value={selectedGownTemplate} onChange={e=>selectProcessedUniform(GOWN_UNIFORMS.find(item=>item.template===e.target.value))}>{GOWN_UNIFORMS.map(item=><option key={item.id} value={item.template}>{item.title}</option>)}</select></label>}
   </div>
   {!englishPreviewEnabled()&&f&&!b&&hairId===null&&!busy&&<button type="button" className="hair-selection-guide" disabled={photoPreparing} onClick={go}><span className="hair-selection-guide-icon" aria-hidden="true">✦</span><span><strong>ประมวลผลผมเดิมก่อนเลือกทรง PNG</strong><small>เลือกทรงผม PNG ได้หลังภาพพร้อม</small></span><span className="hair-selection-guide-arrow" aria-hidden="true">↓</span></button>}
   {b&&trialPreview&&<div className="trial-preview-notice"><strong>ตัวอย่างฟรี</strong><span>{playAlpha?'พรีวิวสำหรับรุ่นทดสอบ':'ภาพนี้เป็นตัวอย่างก่อนชำระเงิน • ดาวน์โหลดได้หลังเลือกแพ็กเกจ'}</span><button type="button" onClick={()=>setBuyOpen(true)}>ปลดล็อกภาพความละเอียดสูง</button></div>}<div className="editor-desktop-actions">{renderProcessActions(true)}</div>
{msg&&<div className="err photo-process-alert"><span>{msg}</span><button type="button" onClick={()=>setPhotoGuideOpen(true)}>ดูตัวอย่างรูปที่ถูกต้อง</button></div>}
{photoGuideOpen&&<div className="photo-guide-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setPhotoGuideOpen(false)}}><section className="photo-guide-modal" role="dialog" aria-modal="true" aria-label="ตัวอย่างรูปที่ถูกต้อง"><button type="button" className="photo-guide-close" onClick={()=>setPhotoGuideOpen(false)} aria-label="ปิด">×</button><img src="/assets/photo-guide.png" alt="ตัวอย่างภาพที่ระบบอาจไม่ประมวลผล และตัวอย่างภาพหน้าตรงครึ่งตัวที่ใช้ได้"/></section></div>}
<div className="editor-tool-dock">{optionTool&&optionTool!=='ribbonAdjust'&&optionTool!=='pinsAdjust'&&<div className={"tool-choice-sheet "+(optionTool==='pins'?'pin-tools-panel '+(pinPanelTab==='select'?'pin-selection-panel ':''):'')+((optionTool==='uniform'||optionTool==='male-hair'||optionTool==='female-hair'||optionTool==='background'||(optionTool==='pins'&&pinPanelTab==='select')||(optionTool==='ribbon'&&ribbonPanelTab==='select'))?"desktop-sample-panel":"desktop-adjust-panel")}><button type="button" className="mobile-tool-close" aria-label="ปิดเครื่องมือ" onClick={()=>setOptionTool(null)}>×</button>{optionTool==='pins'&&<div className="pin-panel-heading"><strong>ปรับเข็ม</strong><button type="button" aria-label="ปิดแผงเข็ม" onClick={()=>setOptionTool(null)}>×</button></div>}{optionTool==='beauty'?<div className="local-beauty-panel" role="group" aria-label="ปรับแต่งผิวโดยไม่ใช้ AI"><div className="tool-choice-tabs" role="tablist" aria-label="เครื่องมือปรับผิวและสีทาปาก"><button type="button" role="tab" aria-selected={beautyPanelTab==='skin'} className={beautyPanelTab==='skin'?'active':''} onClick={()=>setBeautyPanelTab('skin')}>ปรับผิว</button><button type="button" role="tab" aria-selected={beautyPanelTab==='lip'} className={beautyPanelTab==='lip'?'active':''} onClick={()=>setBeautyPanelTab('lip')}>สีทาปาก</button></div>{(beautyPanelTab==='skin'?[['brightness','ความสว่างผิว',0,100],['smooth','ผิวเนียน',0,100],['pink','โทนผิวอมชมพู',0,100]]:[['lip','สีทาปาก',0,100]]).map(([key,label,min,max])=><label className="beauty-control" key={key}><span><strong>{label}</strong><output>{beauty[key]>0?'+':''}{beauty[key]}%</output></span><input type="range" min={min} max={max} value={beauty[key]} onChange={e=>updateBeauty({...beauty,[key]:Number(e.target.value)})}/></label>)}{beautyPanelTab==='lip'&&<div className="beauty-lip-swatches" aria-label="เลือกสีทาปาก">{['#b87578','#ca777e','#bd5d69','#ad6b58','#a34c60','#e6a0ad','#e38caa','#d8759b','#d65b88','#f0a8ba','#c95a8b','#b94778','#e5a2a8','#dc8193'].map(color=><button key={color} type="button" title={color} aria-label={'สีทาปาก '+color} aria-pressed={beauty.lipColor===color} className={beauty.lipColor===color?'selected':''} style={{backgroundColor:color}} onClick={()=>updateBeauty({...beauty,lipColor:color})}/>)}</div>}<button className="beauty-reset" type="button" onClick={()=>updateBeauty({...DEFAULT_BEAUTY})}>↺ รีเซ็ตค่าปรับผิว</button></div>:optionTool==='head'?<div className="head-adjust-modern head-adjust-with-steps" role="group" aria-label="ปรับขนาดและตำแหน่งศีรษะ"><div className="head-adjust-row"><span className="head-adjust-glyph" title="ขนาด"><HeadAdjustGlyph type="scale"/></span><button type="button" className="head-slider-step" aria-label="ลดขนาดศีรษะ" onClick={()=>stepHeadSlider('scale',-1,20,200)}>−</button><input aria-label="ขนาดศีรษะ" type="range" min="20" max="200" step="1" value={Math.round(headAdjust.scale*100)} onChange={e=>sliderAdjust({...headAdjust,scale:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มขนาดศีรษะ" onClick={()=>stepHeadSlider('scale',1,20,200)}>+</button><output>{Math.round(headAdjust.scale*100)}%</output><button type="button" className="head-row-reset" onClick={()=>sliderAdjust({...headAdjust,scale:1})} aria-label="คืนค่าขนาด"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="ซ้าย–ขวา"><HeadAdjustGlyph type="horizontal"/></span><button type="button" className="head-slider-step" aria-label="ลดเลื่อนซ้ายขวา" onClick={()=>stepHeadSlider('x',-0.1,-50,50)}>−</button><input aria-label="เลื่อนซ้ายขวา" type="range" min="-50" max="50" step="0.1" value={headAdjust.x*100} onChange={e=>sliderAdjust({...headAdjust,x:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มเลื่อนซ้ายขวา" onClick={()=>stepHeadSlider('x',0.1,-50,50)}>+</button><output>{headAdjust.x>=0?'+':''}{(headAdjust.x*100).toFixed(1)}</output><button type="button" className="head-row-reset" onClick={()=>sliderAdjust({...headAdjust,x:0})} aria-label="คืนค่าตำแหน่งซ้ายขวา"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="บน–ล่าง"><HeadAdjustGlyph type="vertical"/></span><button type="button" className="head-slider-step" aria-label="ลดเลื่อนขึ้นลง" onClick={()=>stepHeadSlider('y',-0.1,-50,50)}>−</button><input aria-label="เลื่อนขึ้นลง" type="range" min="-50" max="50" step="0.1" value={-headAdjust.y*100} onChange={e=>sliderAdjust({...headAdjust,y:-Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มเลื่อนขึ้นลง" onClick={()=>stepHeadSlider('y',0.1,-50,50)}>+</button><output>{(-headAdjust.y)>=0?'+':''}{(-headAdjust.y*100).toFixed(1)}</output><button type="button" className="head-row-reset" onClick={()=>sliderAdjust({...headAdjust,y:0})} aria-label="คืนค่าตำแหน่งบนล่าง"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="เอียง"><HeadAdjustGlyph type="rotation"/></span><button type="button" className="head-slider-step" aria-label="ลดปรับองศาเอียง" onClick={()=>stepHeadSlider('rotation',-0.5,-30,30)}>−</button><input aria-label="ปรับองศาเอียง" type="range" min="-30" max="30" step="0.5" value={headAdjust.rotation||0} onChange={e=>sliderAdjust({...headAdjust,rotation:Number(e.target.value)})}/><button type="button" className="head-slider-step" aria-label="เพิ่มปรับองศาเอียง" onClick={()=>stepHeadSlider('rotation',0.5,-30,30)}>+</button><output>{(headAdjust.rotation||0)>=0?'+':''}{(headAdjust.rotation||0).toFixed(1)}°</output><button type="button" className="head-row-reset" onClick={()=>sliderAdjust({...headAdjust,rotation:0})} aria-label="คืนค่าองศาเอียง"><ResetGlyph/></button></div></div>:
optionTool==='collar'?<div className="head-adjust-modern head-adjust-with-steps collar-adjust-modern" role="group" aria-label="ปรับคอ"><div className="head-adjust-row"><span className="head-adjust-glyph" title="ปรับคอ"><HeadAdjustGlyph type="horizontal"/></span><button type="button" className="head-slider-step" aria-label="ลดหุบหรือขยายคอ" onClick={()=>applyCollarWarp(Number(stepRangeValue(Math.round(collarWarp*100),-1*1.0,-200.0,200.0))/100)}>−</button><input aria-label="หุบหรือขยายคอ" type="range" min="-200" max="200" step="1" value={Math.round(collarWarp*100)} onChange={e=>applyCollarWarp(Number(e.target.value)/100)}/><button type="button" className="head-slider-step" aria-label="เพิ่มหุบหรือขยายคอ" onClick={()=>applyCollarWarp(Number(stepRangeValue(Math.round(collarWarp*100),1*1.0,-200.0,200.0))/100)}>+</button><output>{collarWarp>=0?'+':''}{Math.round(collarWarp*100)}%</output><button type="button" className="head-row-reset" onClick={()=>applyCollarWarp(0)} aria-label="คืนค่าการปรับคอ"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="ย่อหรือขยายความสูงคอเสื้อ"><HeadAdjustGlyph type="vertical"/></span><button type="button" className="head-slider-step" aria-label="ลดย่อหรือขยายความสูงคอเสื้อ" onClick={()=>applyCollarHeight(Number(stepRangeValue(Math.round(collarHeight*100),-1*1.0,-200.0,200.0))/100)}>−</button><input aria-label="ย่อหรือขยายความสูงคอเสื้อ" type="range" min="-200" max="200" step="1" value={Math.round(collarHeight*100)} onChange={e=>applyCollarHeight(Number(e.target.value)/100)}/><button type="button" className="head-slider-step" aria-label="เพิ่มย่อหรือขยายความสูงคอเสื้อ" onClick={()=>applyCollarHeight(Number(stepRangeValue(Math.round(collarHeight*100),1*1.0,-200.0,200.0))/100)}>+</button><output>{collarHeight>=0?'+':''}{Math.round(collarHeight*100)}%</output><button type="button" className="head-row-reset" onClick={()=>applyCollarHeight(0)} aria-label="คืนค่าความสูงคอเสื้อ"><ResetGlyph/></button></div></div>:
optionTool==='uniform'?<><div className="tool-choice-tabs"><span className="active">เปลี่ยนชุด</span><span>เลือกแพทเทิร์นใหม่</span></div><div className="uniform-switch-tabs">{UNIFORM_GROUPS.map(group=><button type="button" key={group.id} className={uniformPickerTab===group.id?'active':''} onClick={()=>setUniformPickerTab(group.id)}>{group.name}</button>)}</div><label className="uniform-search-field">ค้นหาชุด<input type="search" value={uniformSearch} onChange={e=>setUniformSearch(e.target.value)} placeholder="ค้นหาตามชื่อชุด"/></label><div className="uniform-switch-grid">{(UNIFORM_GROUPS.find(group=>group.id===uniformPickerTab)?.items||[]).filter(option=>!option.retired&&uniformMatchesSearch(option,uniformSearch)).map(option=><button type="button" key={option.id} aria-label={option.title||option.name} className={(editCache.current?.lock?.templatePath||activeUniformTemplate)===option.template?'selected':''} disabled={uniformChanging||busy||hairBusy||downloadBusy} onClick={()=>selectProcessedUniform(option)}><img src={option.preview} alt=""/>{option.cat!=='job'&&<strong>{option.title||option.name}</strong>}<span className="selected-mark">✓</span></button>)}</div></>:
optionTool==='pins'?<><div className="tool-choice-tabs ribbon-panel-tabs desktop-pin-kind-tabs" role="tablist" aria-label="เมนูเข็ม"><button type="button" role="tab" aria-selected={pinKindTab==='collar'} className={pinKindTab==='collar'?'active':''} onClick={()=>{setPinKindTab('collar');setPinPanelTab('select')}}>เข็มปกคอ</button><button type="button" role="tab" aria-selected={pinKindTab==='chest'} className={pinKindTab==='chest'?'active':''} onClick={()=>{setPinKindTab('chest');setPinPanelTab('select')}}>เข็มติดอก</button></div><div className="tool-choice-tabs ribbon-panel-tabs mobile-pin-mode-tabs" role="tablist" aria-label={pinKindTab==='chest'?'เลือกหรือปรับเข็มติดอก':'เลือกหรือปรับเข็ม'}><button type="button" role="tab" aria-selected={pinPanelTab==='select'} className={pinPanelTab==='select'?'active':''} onClick={()=>setPinPanelTab('select')}>เลือก</button><button type="button" role="tab" aria-selected={pinPanelTab==='adjust'} className={pinPanelTab==='adjust'?'active':''} onClick={()=>setPinPanelTab('adjust')}>ปรับ</button></div>{pinKindTab==='chest'?<>{pinPanelTab==='select'?<div className="choice-rail-wrap collar-pin-choice-rail-wrap" role="tabpanel"><button type="button" className="choice-rail-arrow choice-rail-left" onClick={()=>scrollChoiceRail(-1)} aria-label="เลื่อนเข็มติดอกไปทางซ้าย">‹</button><div ref={choiceRailRef} className="collar-pin-choice-preview choice-scroll-rail"><button type="button" className={'collar-pin-option '+(!chestPinId?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectChestPin(null)}><span className="no-pin-symbol">×</span><strong>ไม่ติดเข็ม</strong></button>{CHEST_PIN_OPTIONS.map(option=><button type="button" key={option.id} className={'collar-pin-option '+(chestPinId===option.id?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectChestPin(option)} aria-label={option.name} aria-pressed={chestPinId===option.id}><span className="collar-pin-pair"><img src={option.src} alt={option.name}/></span><strong>{option.name}</strong></button>)}</div><button type="button" className="choice-rail-arrow choice-rail-right" onClick={()=>scrollChoiceRail(1)} aria-label="เลื่อนเข็มติดอกไปทางขวา">›</button></div>:chestPinControls()}</>:<>{pinPanelTab==='select'?<div className="choice-rail-wrap collar-pin-choice-rail-wrap" role="tabpanel"><button type="button" className="choice-rail-arrow choice-rail-left" onClick={()=>scrollChoiceRail(-1)} aria-label="เลื่อนเข็มไปทางซ้าย">‹</button><div ref={choiceRailRef} className="collar-pin-choice-preview choice-scroll-rail"><button type="button" className={"collar-pin-option "+(!collarPinId?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectCollarPins(null)} aria-pressed={!collarPinId}><span className="no-pin-symbol">×</span><strong>ไม่ติดเข็ม</strong></button>{classicCollarPins.map(option=><button type="button" key={option.id} className={"collar-pin-option "+(collarPinId===option.id?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectCollarPins(option)} aria-label={option.name} aria-pressed={collarPinId===option.id}><span className="collar-pin-pair"><img src={option.previewLeft||option.left} alt="เข็มซ้าย"/><img src={option.previewRight||option.right} alt="เข็มขวา"/></span><strong>{option.name}</strong></button>)}</div><button type="button" className="choice-rail-arrow choice-rail-right" onClick={()=>scrollChoiceRail(1)} aria-label="เลื่อนเข็มไปทางขวา">›</button></div>:collarPinControls()}</>}</>:
<>{optionTool==='ribbon'?<div className="tool-choice-tabs ribbon-panel-tabs" role="tablist" aria-label="เมนูแพรแถบ"><button type="button" role="tab" aria-selected={ribbonPanelTab==='select'} className={ribbonPanelTab==='select'?'active':''} onClick={()=>setRibbonPanelTab('select')}>แพรแถบ</button><button type="button" role="tab" aria-selected={ribbonPanelTab==='adjust'} className={ribbonPanelTab==='adjust'?'active':''} onClick={()=>setRibbonPanelTab('adjust')}>ปรับ</button></div>:<div className="tool-choice-tabs"><span className="active">{optionTool==='background'?'พื้นหลัง':optionTool==='male-hair'?'ทรงผมชาย':'ทรงผมหญิง'}</span><span>{optionTool==='background'?'เลือกสีพื้นหลัง':'แตะรูปเพื่อเลือกทรง'}</span></div>}{optionTool==='background'?<div className="background-choice-preview">{BACKGROUND_OPTIONS.map(option=><button type="button" key={option.id} className={"background-swatch "+(backgroundId===option.id?"selected":"")} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectBackground(option)} aria-label={option.name} aria-pressed={backgroundId===option.id}><img src={option.src} alt=""/><strong>{option.name}</strong></button>)}</div>:optionTool!=='ribbon'?<div className="choice-rail-wrap"><button type="button" className="choice-rail-arrow choice-rail-left" onClick={()=>scrollChoiceRail(-1)} aria-label="เลื่อนรายการไปทางซ้าย">‹</button><div ref={choiceRailRef} className="hair-carousel process-thumbnail-strip choice-scroll-rail"><button type="button" className={'hair-card no-hair-card '+(hairId===''?'selected':'')} disabled={hairBusy||busy} onClick={()=>changeHair('')} aria-label={englishPreviewEnabled()?'AI Picks':'AI เลือกให้'}><AutoHairTile gender={optionTool==='male-hair'?'male':'female'} english={englishPreviewEnabled()} selected={hairId===''}/></button>{(optionTool==='male-hair'?(englishPreviewEnabled()?orderMaleHairPicker(ENGLISH_MALE_HAIR_CATALOG):MALE_HAIR_OPTIONS):englishPreviewEnabled()?ENGLISH_FEMALE_HAIR_CATALOG:HAIR_OPTIONS.filter(h=>!['seedream-38','seedream-27','seedream-25'].includes(h.id))).map(h=><button type="button" key={h.id} className={'hair-card '+(hairId===h.id?'selected':'')} disabled={hairBusy||busy} onClick={()=>changeHair(h.id)} aria-label={h.name} title={h.name}><img src={h.src+'?hair='+encodeURIComponent(HAIR_DESIGN_VERSION)} alt={h.name}/></button>)}</div><button type="button" className="choice-rail-arrow choice-rail-right" onClick={()=>scrollChoiceRail(1)} aria-label="เลื่อนรายการไปทางขวา">›</button></div>:ribbonPanelTab==='select'?<div className="choice-rail-wrap ribbon-choice-rail-wrap" role="tabpanel"><button type="button" className="choice-rail-arrow choice-rail-left" onClick={()=>scrollChoiceRail(-1)} aria-label="เลื่อนแพรแถบไปทางซ้าย">‹</button><div ref={choiceRailRef} className="ribbon-choice-preview choice-scroll-rail"><button type="button" className={"ribbon-option "+(!ribbonId?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectRibbon(null)} aria-pressed={!ribbonId}>ไม่ติดแพรแถบ</button>{RIBBON_OPTIONS.map(option=><button type="button" key={option.id} className={"ribbon-option "+(ribbonId===option.id?'selected':'')} disabled={busy||hairBusy||downloadBusy} onClick={()=>selectRibbon(option)} aria-label={option.name} aria-pressed={ribbonId===option.id}><img src={option.src} alt=""/><strong>{option.name}</strong></button>)}</div><button type="button" className="choice-rail-arrow choice-rail-right" onClick={()=>scrollChoiceRail(1)} aria-label="เลื่อนแพรแถบไปทางขวา">›</button></div>:<div className="head-adjust-modern head-adjust-with-steps ribbon-modern-adjust" role="tabpanel" aria-label="ปรับแพรแถบ">{!ribbonId?<div className="ribbon-adjust-empty">เลือกแพรแถบก่อนปรับตำแหน่ง</div>:<><div className="head-adjust-row"><span className="head-adjust-glyph" title="ซ้าย–ขวา"><HeadAdjustGlyph type="horizontal"/></span><button type="button" className="head-slider-step" aria-label="ลดเลื่อนแพรแถบซ้ายขวา" onClick={()=>applyRibbonAdjust({...ribbonAdjust,x:Number(stepRangeValue(ribbonAdjust.x*100,-1*0.5,-35.0,35.0))/100})}>−</button><input aria-label="เลื่อนแพรแถบซ้ายขวา" type="range" min="-35" max="35" step=".5" value={ribbonAdjust.x*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,x:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มเลื่อนแพรแถบซ้ายขวา" onClick={()=>applyRibbonAdjust({...ribbonAdjust,x:Number(stepRangeValue(ribbonAdjust.x*100,1*0.5,-35.0,35.0))/100})}>+</button><output>{ribbonAdjust.x>=0?'+':''}{Math.round(ribbonAdjust.x*100)}%</output><button type="button" className="head-row-reset" onClick={()=>applyRibbonAdjust({...ribbonAdjust,x:0})} aria-label="คืนค่าตำแหน่งซ้ายขวา"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="ขึ้น–ลง"><HeadAdjustGlyph type="vertical"/></span><button type="button" className="head-slider-step" aria-label="ลดเลื่อนแพรแถบขึ้นลง" onClick={()=>applyRibbonAdjust({...ribbonAdjust,y:-Number(stepRangeValue(-ribbonAdjust.y*100,-1*0.5,-35.0,35.0))/100})}>−</button><input aria-label="เลื่อนแพรแถบขึ้นลง" type="range" min="-35" max="35" step=".5" value={-ribbonAdjust.y*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,y:-Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มเลื่อนแพรแถบขึ้นลง" onClick={()=>applyRibbonAdjust({...ribbonAdjust,y:-Number(stepRangeValue(-ribbonAdjust.y*100,1*0.5,-35.0,35.0))/100})}>+</button><output>{-ribbonAdjust.y>=0?'+':''}{Math.round(-ribbonAdjust.y*100)}%</output><button type="button" className="head-row-reset" onClick={()=>applyRibbonAdjust({...ribbonAdjust,y:0})} aria-label="คืนค่าตำแหน่งขึ้นลง"><ResetGlyph/></button></div><div className="head-adjust-row"><span className="head-adjust-glyph" title="ขนาด"><HeadAdjustGlyph type="scale"/></span><button type="button" className="head-slider-step" aria-label="ลดปรับขนาดแพรแถบ" onClick={()=>applyRibbonAdjust({...ribbonAdjust,scale:Number(stepRangeValue(ribbonAdjust.scale*100,-1*1.0,45.0,200.0))/100})}>−</button><input aria-label="ปรับขนาดแพรแถบ" type="range" min="45" max="200" step="1" value={ribbonAdjust.scale*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,scale:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" aria-label="เพิ่มปรับขนาดแพรแถบ" onClick={()=>applyRibbonAdjust({...ribbonAdjust,scale:Number(stepRangeValue(ribbonAdjust.scale*100,1*1.0,45.0,200.0))/100})}>+</button><output>{Math.round(ribbonAdjust.scale*100)}%</output><button type="button" className="head-row-reset" onClick={()=>applyRibbonAdjust({...ribbonAdjust,scale:1})} aria-label="คืนค่าขนาด"><ResetGlyph/></button></div></>}</div>}</>}</div>}<div className="placement-lock-row"><button type="button" className={placementLocked?"placement-lock-btn locked":"placement-lock-btn"} disabled={!b||hairBusy} onClick={placementLocked?unlockPlacement:lockPlacement}>{placementLocked?"🔓 ปลดล็อกเพื่อแก้ตำแหน่ง":"✓ ยืนยันและล็อกตำแหน่ง"}</button>{placementLocked&&<small>หน้า · ตำแหน่งหัว · คอ ถูกล็อกไว้</small>}{hairBusy&&<small>กำลังเปลี่ยนทรงผม…</small>}</div>
<div className="desktop-persistent-selector" aria-label="เครื่องมือเลือกสำหรับเดสก์ท็อป">
<button type="button" className={desktopSelectorActive==='uniform'?'active':''} onClick={()=>{setDesktopSelectorActive('uniform');setOptionTool('uniform');setUniformPickerTab(uniformCategory==='government'?`government-${gender}`:uniformCategory)}}><span className="line-tool-icon"><img src="/app-icons/tool-uniform-change.svg" alt=""/></span><strong>แบบชุด</strong></button>
{!englishPreviewEnabled()&&<button type="button" data-hair-guide="male-hair" className={desktopSelectorActive==='male-hair'?'active':''} onClick={()=>{setDesktopSelectorActive('male-hair');setOptionTool('male-hair')}}><span className="line-tool-icon"><img src="/app-icons/tool-3.png" alt=""/></span><strong>ทรงผมชาย</strong></button>}
{!englishPreviewEnabled()&&<button type="button" data-hair-guide="female-hair" className={desktopSelectorActive==='female-hair'?'active':''} onClick={()=>{setDesktopSelectorActive('female-hair');setOptionTool('female-hair')}}><span className="line-tool-icon"><img src="/app-icons/tool-4.png" alt=""/></span><strong>ทรงผมหญิง</strong></button>}
{uniformCategory==='government'&&<button type="button" className={desktopSelectorActive==='ribbon'?'active':''} onClick={()=>{setDesktopSelectorActive('ribbon');setRibbonPanelTab('select');setOptionTool('ribbon')}}><span className="line-tool-icon"><img src="/app-icons/tool-5.png" alt=""/></span><strong>แพรแถบ</strong></button>}
{uniformCategory==='government'&&<button type="button" className={desktopSelectorActive==='pins'?'active':''} onClick={()=>{setDesktopSelectorActive('pins');setPinKindTab('collar');setPinPanelTab('select');setOptionTool('pins')}}><span className="line-tool-icon collar-pin-tool-icon"><img src="/app-icons/tool-collar-pins.png" alt=""/></span><strong>เข็ม</strong></button>}
<button type="button" className={desktopSelectorActive==='background'?'active':''} onClick={()=>{setDesktopSelectorActive('background');setOptionTool('background')}}><span className="line-tool-icon"><img src="/app-icons/tool-6.png" alt=""/></span><strong>พื้นหลัง</strong></button>
</div>
{optionTool==='ribbonAdjust'&&ribbonId&&<div className="desktop-accessory-adjust" aria-label="ปรับแพรแถบ">
 <strong className="desktop-accessory-adjust-title">ปรับแพรแถบ</strong>
 <div className="head-adjust-modern head-adjust-with-steps ribbon-modern-adjust">
  <div className="head-adjust-row"><span className="head-adjust-glyph"><HeadAdjustGlyph type="horizontal"/></span><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,x:Number(stepRangeValue(ribbonAdjust.x*100,-.5,-35,35))/100})}>−</button><input aria-label="เลื่อนแพรแถบซ้ายขวา" type="range" min="-35" max="35" step=".5" value={ribbonAdjust.x*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,x:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,x:Number(stepRangeValue(ribbonAdjust.x*100,.5,-35,35))/100})}>+</button><output>{ribbonAdjust.x>=0?'+':''}{Math.round(ribbonAdjust.x*100)}%</output></div>
  <div className="head-adjust-row"><span className="head-adjust-glyph"><HeadAdjustGlyph type="vertical"/></span><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,y:-Number(stepRangeValue(-ribbonAdjust.y*100,-.5,-35,35))/100})}>−</button><input aria-label="เลื่อนแพรแถบขึ้นลง" type="range" min="-35" max="35" step=".5" value={-ribbonAdjust.y*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,y:-Number(e.target.value)/100})}/><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,y:-Number(stepRangeValue(-ribbonAdjust.y*100,.5,-35,35))/100})}>+</button><output>{-ribbonAdjust.y>=0?'+':''}{Math.round(-ribbonAdjust.y*100)}%</output></div>
  <div className="head-adjust-row"><span className="head-adjust-glyph"><HeadAdjustGlyph type="scale"/></span><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,scale:Number(stepRangeValue(ribbonAdjust.scale*100,-1,45,200))/100})}>−</button><input aria-label="ขนาดแพรแถบ" type="range" min="45" max="200" step="1" value={ribbonAdjust.scale*100} onChange={e=>applyRibbonAdjust({...ribbonAdjust,scale:Number(e.target.value)/100})}/><button type="button" className="head-slider-step" onClick={()=>applyRibbonAdjust({...ribbonAdjust,scale:Number(stepRangeValue(ribbonAdjust.scale*100,1,45,200))/100})}>+</button><output>{Math.round(ribbonAdjust.scale*100)}%</output></div>
 </div>
</div>}
{optionTool==='pinsAdjust'&&(collarPinId||chestPinId)&&<div className="desktop-accessory-adjust pin-tools-panel" aria-label="ปรับเข็ม">
 <div className="pin-panel-heading"><strong>{pinKindTab==='chest'?'ปรับเข็มติดอก':'ปรับเข็ม'}</strong><button type="button" aria-label="ปิดแผงเข็ม" onClick={()=>setOptionTool(null)}>×</button></div>
 {pinKindTab==='chest'?chestPinControls():collarPinControls()}
</div>}
<div className="desktop-adjust-only-rail" aria-label="เครื่องมือปรับสำหรับเดสก์ท็อป">
<button type="button" disabled={placementLocked} className={optionTool==='head'?'active':''} onClick={()=>toggleOptionTool('head')}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-1.png" alt=""/></span><strong>ปรับหัว</strong></button>
<button type="button" disabled={placementLocked} className={optionTool==='collar'?'active':''} onClick={()=>toggleOptionTool('collar')}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-2.png" alt=""/></span><strong>ปรับคอ</strong></button>
<button type="button" className={optionTool==='beauty'?'active':''} onClick={()=>toggleOptionTool('beauty')}><span className="line-tool-icon" aria-hidden="true">✧</span><strong>ปรับผิว</strong></button>
{uniformCategory==='government'&&<button type="button" className={optionTool==='ribbonAdjust'?'active':''} onClick={()=>{setRibbonPanelTab('adjust');setOptionTool(optionTool==='ribbonAdjust'?null:'ribbonAdjust')}}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-5.png" alt=""/></span><strong>ปรับแพรแถบ</strong></button>}
{uniformCategory==='government'&&<button type="button" className={optionTool==='pinsAdjust'?'active':''} onClick={()=>{setPinPanelTab('adjust');setOptionTool(optionTool==='pinsAdjust'?null:'pinsAdjust')}}><span className="line-tool-icon collar-pin-tool-icon" aria-hidden="true"><img src="/app-icons/tool-collar-pins.png" alt=""/></span><strong>ปรับเข็ม</strong></button>}
</div><div className="tool-rail-wrap"><button type="button" className="tool-rail-arrow tool-rail-left" onClick={()=>scrollToolBar(-1)} aria-label="เลื่อนเครื่องมือไปทางซ้าย">‹</button><div ref={toolBarRef} className="option-icon-bar process-option-bar simple-line-tools"><button type="button" disabled={placementLocked} className={optionTool==='head'?'active':''} onClick={()=>toggleOptionTool('head')}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-1.png" alt=""/></span><strong>ปรับหัว</strong></button>
<button type="button" disabled={placementLocked} className={optionTool==='collar'?'active':''} onClick={()=>toggleOptionTool('collar')}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-2.png" alt=""/></span><strong>ปรับคอ</strong></button>
<button type="button" className={optionTool==='beauty'?'active':''} onClick={()=>toggleOptionTool('beauty')}><span className="line-tool-icon" aria-hidden="true">✧</span><strong>ปรับผิว</strong></button>
{!englishPreviewEnabled()&&<button type="button" data-hair-guide="male-hair" className={(optionTool==='male-hair'?'active ':'')+(f&&!b&&hairId===null?'hair-tool-attention':'')} onClick={()=>toggleOptionTool('male-hair',()=>setGender('male'))}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-3.png" alt=""/></span><strong>ทรงผมชาย</strong></button>}
{!englishPreviewEnabled()&&<button type="button" data-hair-guide="female-hair" className={(optionTool==='female-hair'?'active ':'')+(f&&!b&&hairId===null?'hair-tool-attention':'')} onClick={()=>toggleOptionTool('female-hair',()=>uniformCategory==='government'?selectGovernmentGender('female'):setGender('female'))}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-4.png" alt=""/></span><strong>ทรงผมหญิง</strong></button>}
{uniformCategory==='government'&&<button type="button" className={optionTool==='ribbon'?'active':''} onClick={()=>toggleOptionTool('ribbon',()=>setRibbonPanelTab('select'))}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-5.png" alt=""/></span><strong>แพรแถบ</strong></button>}

{uniformCategory==='government'&&<button type="button" className={optionTool==='pins'?'active':''} onClick={()=>toggleOptionTool('pins',()=>setPinPanelTab('select'))}><span className="line-tool-icon collar-pin-tool-icon" aria-hidden="true"><img src="/app-icons/tool-collar-pins.png" alt=""/></span><strong>เข็ม</strong></button>}


<button type="button" className={optionTool==='background'?'active':''} onClick={()=>toggleOptionTool('background')}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-6.png" alt=""/></span><strong>พื้นหลัง</strong></button>
<button type="button" disabled={uniformChanging} className={optionTool==='uniform'?'active':''} onClick={()=>toggleOptionTool('uniform',()=>setUniformPickerTab(uniformCategory==='government'?`government-${gender}`:uniformCategory))}><span className="line-tool-icon" aria-hidden="true"><img src="/app-icons/tool-uniform-change.svg" alt=""/></span><strong>เปลี่ยนชุด</strong></button></div><button type="button" className="tool-rail-arrow tool-rail-right" onClick={()=>scrollToolBar(1)} aria-label="เลื่อนเครื่องมือไปทางขวา">›</button></div></div>
  </section>

 </section></main>
}
startEnglishPreview();
createRoot(document.getElementById('root')).render(<><App/>{!isPlayAlpha()&&<><PasswordReset/><ServiceTermsLink footer/></>}</>);


































