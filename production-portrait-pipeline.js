import {PORTRAIT_AI_OUTPUT_SIZE} from './seedream-pro-payload.js';
import {preserveExactFemalePixels} from './female-exact-matting.js';
import {prepareCurrentFemaleForeground,frameProductionLabFinal} from './female-current-output.js';
import {hasFemaleExactPromptMarker,isFemaleCompositeProcessVersion,usesFemaleExactPrompt} from './female-portrait-prompt.js';
import {parseFemaleFaceEvidence} from './female-preplaced-face-contract.js';
import {generateExactFemalePortrait} from './female-exact-reference-request.js';
import {FEMALE_NANO_PROCESS_VERSION} from './female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION} from './female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION} from './female-seedream-flash-portrait.js';
import {restoreAcademicUniformDetails} from './academic-uniform-details.js';
import {SOURCE_ORIGINAL_HAIR_ID} from './source-original-hair.js';
import {readSourceOriginalHairMask} from './source-original-hair-mask.js';
import {usesMaleLabProcess} from './male-lab-contract.js';
import {generateExactMalePortrait} from './male-current-composite.js';
import {usesThaiCameraPhotography,applyThaiCameraPhotography} from './thai-camera-photography.js';
import {usesFemaleFrontalContract,applyFemaleFrontalContract} from './thai-female-frontal-contract.js';
import {usesNestedWholeHead,usesCropIndependentWholeHead,usesThaiWholeHeadGuide,thaiWholeHeadInstruction} from './thai-whole-head-guide.js';
import {usesThaiCollarContext,thaiCollarContextInstruction} from './thai-collar-context.js';
import {usesThaiPortraitPolish,THAI_PORTRAIT_HEAD_SCALE,thaiPortraitHeadInstruction,thaiPortraitSkinInstruction} from './thai-portrait-polish.js';
import {thaiSoftEyeMakeupInstruction} from './thai-soft-eye-makeup.js';
import {selectedRearLayoutHair,selectedRearHairContract} from './thai-selected-rear-layout.js';
import {usesThaiNewNeck,usesThaiGarmentNeck,usesThaiFrontalPose,usesThaiSelectedRearHair,applyThaiFrontalPose,THAI_NEW_NECK_GAP,applyThaiNewNeck,applyThaiGarmentNeck} from './thai-female-head-size.js';
import {usesThaiFemaleSmallerHead,usesThaiEnglishMakeupHead,THAI_FEMALE_HEAD_SIZE_INSTRUCTION} from './thai-female-head-size.js';
import {createThaiAdaptiveComposition,thaiAdaptiveCompositionInstruction} from './thai-adaptive-composition.js';
import {usesThaiBodyGeometry,parseThaiBodyReference,thaiBodyGeometryInstruction,THAI_BODY_GEOMETRY_VERSION,usesUnifiedThaiBodyGeometry} from './thai-body-geometry-policy.js';
import {femaleHairLightnessInstruction} from './hairstyle-fit-policy.js';
import {englishProfessionalDefaultHair} from './english-auto-hair.js';
import {thaiRearHairReference,THAI_REAR_HAIR_FINAL_POLICY} from './thai-rear-hair-reference.js';
import {THAI_REAR_HAIR_SHORT_NECK_VERSION,usesThaiRearHairShortNeck,thaiRearHairShortNeckInstruction} from './thai-rear-hair-short-neck.js';
import {THAI_COLLARLESS_VERSION} from './thai-collarless-version.js';
import {prepareThaiNecklineReference,usesCleanThaiNecklineReference,CLEAN_NECK_REFERENCE_POLICY} from './thai-neckline-reference.js';
import {usesThaiCollarlessNeckline,addThaiCollarlessReference,thaiCollarlessInstruction,thaiCollarlessOutfitPath,usesThaiCollarlessPrimary,thaiCollarlessPrimaryInstruction,usesThaiAiGarmentOnly,thaiAiGarmentInstruction,usesThaiOriginalCollar,usesThaiSingleSkinCollarSeam,thaiSingleSkinCollarSeamInstruction} from './thai-collarless-neckline.js';
import {applyThaiRealFacePolicy,usesThaiRealFace,thaiFinalOriginalIdentity} from './thai-real-face-policy.js';
import {usesThaiSingleCollar,thaiSingleCollarInstruction} from './thai-single-collar-policy.js';
import {isThaiOutfitAi,isThaiOutfitPath,isThaiOutfitAppearance,usesThaiHistoricOutfitPrompt,usesThaiEnglishParityOutfit,thaiEnglishParityRearHairInstruction,requiresThaiNativeFrontShield,usesThaiShoulderAwareShield,usesThaiNecklineProtectedShield,thaiOutfitGenerationFields,thaiOutfitAppearanceInstruction,usesThaiSingleAiOutfit,usesThaiCalibratedHead,thaiOutfitCalibratedProfile,thaiCalibratedHeadInstruction,usesThaiIdentityLockedHead,thaiIdentityLockInstruction,usesThaiAdaptiveHead,usesThaiFaceShapeLock,thaiFaceShapeLockInstruction} from './thai-outfit-ai-policy.js';
import {parseThaiAdaptiveFace,thaiAdaptiveHeadProfile,thaiAdaptiveProportionInstruction} from './thai-adaptive-proportion.js';
import {ENGLISH_CIVIL_SERVICE_TEMPLATE,ENGLISH_CIVIL_SERVICE_FABRIC_VERSION,ENGLISH_CIVIL_SERVICE_FABRIC_POLICY} from './english-civil-service-outfit.js';
import {ENGLISH_OUTFIT_FIDELITY_VERSION,createEnglishOutfitDetailReference,englishOutfitFidelityInstruction} from './english-outfit-fidelity.js';
import {createEnglishBodyLayout,ENGLISH_TEMPLATE_PROPORTION_PROFILE,ENGLISH_MALE_TEMPLATE_PROPORTION_PROFILE,ENGLISH_FEMALE_MATCHED_PROPORTION_PROFILE,ENGLISH_FEMALE_BALANCED_PROPORTION_PROFILE} from './english-body-layout.js';
import {usesCompleteThaiNeckBacking,completeThaiNeckPrompt,completeThaiNeckGuideInstruction} from './thai-neck-backing-policy.js';
import {prepareThaiNeckCanvas} from './thai-neck-canvas.js';
import {validateCurrentHairRequest} from './english-current-hair.js';
import {isEnglishBodyOutfitPath,isEnglishBodyPortrait,ENGLISH_BODY_OUTPUT_SIZE,ENGLISH_HEAD_BODY_POLICY,englishBodyPortraitPrompt,ENGLISH_BODY_PORTRAIT_VERSION} from './male-portrait-prompt.js';
import {createAiMakeupVariant} from './ai-portrait-makeup.js';
import {isSinglePassPortrait} from './single-pass-portrait-policy.js';
import {onePassSkinQualityPriority} from './single-pass-skin-quality.js';
import {loadMakeupStudioReference,makeupStudioReferenceInstruction} from './makeup-studio-reference.js';
import {decontaminateEnglishBlueEdgeRgba} from './english-blue-edge-clean.js';
import {isAiMakeupPairVersion} from './ai-makeup-pair-policy.js';
import {isFemaleSingleFinish} from './female-single-finish-policy.js';
import {requireNewStraightNeck,isBoundedPortrait,boundedPortraitPrompt,boundedPortraitPreparationPrompt,prepareCatalogueHairOnly,BOUNDED_PORTRAIT_PRIORITY,BALANCED_NECK_POLICY,loadNeckBackingGuide,neckBackingGuideInstruction,loadVisibleNeckGuide,visibleNeckGuideInstruction} from './portrait-anatomy.js';
import {needsNaturalAiPreparation} from './natural-studio-skin.js';
import {NATURAL_PREPARED_TASK,naturalAiPreparationPrompt,naturalAiPreparedFinish,naturalAiPreparedGuide,NATURAL_PREPARED_PRIORITY} from './natural-ai-preparation.js';
import {needsNaturalClearSkin,NATURAL_CLEAR_SKIN_PRIORITY,naturalSpotRepairPrompt} from './original-portrait-ai.js';
import {STUDIO_SKIN_WORKFLOW_VERSION,STUDIO_SKIN_REFERENCE_VERSION,STUDIO_SKIN_RETOUCH_VERSION,STUDIO_SKIN_SOFT_VERSION,isStudioSkinWorkflowVersion} from './studio-skin-treatment.js';
import {isOriginalPortraitAiRequest,ORIGINAL_PORTRAIT_AI_VERSION,ORIGINAL_PORTRAIT_AI_V5_VERSION,ORIGINAL_PORTRAIT_AI_PREPARED_VERSION,ORIGINAL_PORTRAIT_AI_POST_POLISH_VERSION,ORIGINAL_PORTRAIT_AI_GUIDED_VERSION,ORIGINAL_AI_TASK,ORIGINAL_AI_LIGHT,originalAiSkinFinish,originalAiTargetLightWording,originalAiSkinGuideInstruction,ORIGINAL_AI_TARGET_PRIORITY,needsOriginalAiSkinPolish,originalAiMakeupSkinPolishPrompt,needsOriginalAiSkinPreparation,ORIGINAL_AI_PREPARED_TASK,originalAiClothedSkinPreparationPrompt,originalAiPreparedMakeupFinish,originalAiPreparedSkinGuideInstruction,ORIGINAL_AI_PREPARED_SKIN_PRIORITY} from './original-portrait-ai.js';
import {parseStudioSkinRequest,prepareStudioSkinInput} from './studio-skin-input.js';
import {loadStudioSkinLightReference,skinLightReferenceInstruction} from './studio-skin-light-reference.js';
import {NATURAL_STUDIO_LIGHT_POLICY} from './natural-studio-skin.js';
import {SOFT_ROSY_TEXTURE_PRIORITY,SOFT_ROSY_COMPLETION_CHECK} from './soft-rosy-portrait-finish.js';
import {prepareFreePngReference} from './free-png-reference.js';
import {MALE_SHAVE_POLICY} from './male-shave-policy.js';
import sharp from 'sharp';
import path from 'node:path';
import {readFile,access} from 'node:fs/promises';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';
import {femaleFinishFor,FEMALE_MAKEUP_TEXTURE_PRIORITY,FEMALE_MAKEUP_SOURCE_LOCK} from './review-portrait-finish.js';
import {productionHair,selectedHairDesign,selectedHairInstruction,selectedHairPlacement} from './hairstyle-catalog.js';
import {HAIR_REFERENCE_VERSION,catalogueHairInstruction,PICKER_HAIR_PRIORITY,SOFT_HAIR_TEXTURE_POLICY} from './catalogue-hair-policy.js';
import {englishSelectedHairReference} from './english-selected-hair.js';
import {selectedHairBoundaryInstruction} from './hair-neck-boundary.js';
import {compactHairIdentityCanvas,COMPACT_IDENTITY_CANVAS_INSTRUCTION} from './compact-hair-identity-canvas.js';
import {thaiCompactHairReference,THAI_COMPACT_HAIR_REFERENCE_CONTEXT} from './thai-compact-hair-reference.js';
import {loadCatalogueHairGuide} from './catalogue-hair-guide.js';
import {maleTrialHairForId} from './male-trial-catalogue.js';
import {usesEnglishStudioFinish,validateEnglishStudioFinish} from './english-studio-finish-policy.js';
import {englishNaturalStudioSkin,ENGLISH_SCALP_ATTACHMENT_POLICY} from './female-portrait-prompt.js';
import {parseEnglishHairFit,createEnglishHairFitGuide} from './english-hair-fit-guide.js';
import {isEnglishHeadPortrait,ENGLISH_HEAD_FINISH_VERSION} from './english-head-portrait.js';
import {englishHeadPortraitPrompt} from './male-portrait-prompt.js';
import {isEnglishTemplateBody,ENGLISH_TEMPLATE_BODY_SIZE,ENGLISH_TEMPLATE_BODY_FINISH_VERSION,ENGLISH_FEMALE_MATCHED_PROPORTION_VERSION,ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION,usesEnglishIdentityLayout} from './english-template-body-policy.js';
import {englishTemplateBodyPrompt} from './male-portrait-prompt.js';

export function checkedOutfitReferencePath(value){
 if(typeof value!=='string'||!/^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:png|webp)$/.test(value))throw Error('ข้อมูลชุดอ้างอิงไม่ถูกต้อง');
 return value;
}

export function parsePortraitIdentityBox(value){
 if(value===undefined||value===null||value==='')return null;
 let box;try{box=typeof value==='string'?JSON.parse(value):value}catch{throw Error('ข้อมูลกรอบใบหน้าต้นฉบับไม่ถูกต้อง กรุณาลองใหม่')}
 if(!Array.isArray(box)||box.length!==4||box.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0||n>1)||box[0]>=box[2]||box[1]>=box[3])throw Error('ข้อมูลกรอบใบหน้าต้นฉบับไม่ถูกต้อง กรุณาลองใหม่');
 return [...box];
}
export async function portraitIdentityCrop(input,box){
 if(!box)return null;
 // Browser landmarks use the display orientation, including EXIF rotation.
 const metadata=await sharp(input.buffer).metadata(),{width,height}=metadata.autoOrient||metadata;
 if(!width||!height)throw Error('อ่านภาพต้นฉบับสำหรับยืนยันใบหน้าไม่ได้');
 const left=Math.floor(box[0]*width),top=Math.floor(box[1]*height),right=Math.ceil(box[2]*width),bottom=Math.ceil(box[3]*height);
 if(right-left<16||bottom-top<16)throw Error('ใบหน้าในภาพต้นฉบับเล็กเกินไป กรุณาใช้ภาพที่เห็นใบหน้าชัดเจน');
 // The close-up is derived only from this request's uploaded image. It is an
 // additional view of the same person, never a previous output or reference.
 // Bound only the conditioning view. The original input and generated master
 // retain their existing dimensions, and small faces are never enlarged.
 return sharp(input.buffer).rotate().extract({left,top,width:right-left,height:bottom-top}).resize({width:1024,height:1024,fit:'inside',withoutEnlargement:true}).png().toBuffer();
}

export function parseFemaleMakeupReference(fields,selected){
 const value=fields.femaleMakeupReference;
 if(value===undefined)return null;
 if((selected?.gender||fields.portraitMode)!=='female'||fields.portraitMode!=='female'||fields.femaleEyeStyle!=='makeup'||fields.creditKind!=='hairstyle')throw Error('รูปอ้างอิงการแต่งหน้าใช้ได้เฉพาะการเปลี่ยนทรงผมหญิงที่เลือกแต่งหน้า');
 if(typeof value!=='string'||value.length>512*1024||!value.startsWith('data:image/jpeg;base64,'))throw Error('ข้อมูลรูปอ้างอิงการแต่งหน้าไม่ถูกต้อง กรุณาลองใหม่');
 const encoded=value.slice('data:image/jpeg;base64,'.length);
 if(!encoded.length||encoded.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw Error('ข้อมูลรูปอ้างอิงการแต่งหน้าไม่ถูกต้อง กรุณาลองใหม่');
 const image=Buffer.from(encoded,'base64');
 if(image.length<4||image[0]!==255||image[1]!==216||image[2]!==255||image.toString('base64')!==encoded)throw Error('ข้อมูลรูปอ้างอิงการแต่งหน้าไม่ถูกต้อง กรุณาลองใหม่');
 return image;
}
export async function checkedFemaleMakeupReference(image){
 if(!image)return null;
 try{
  const metadata=await sharp(image).metadata();
  if(metadata.format!=='jpeg'||!metadata.width||!metadata.height||metadata.width<16||metadata.height<16||metadata.width>512||metadata.height>512||(metadata.pages||1)>1)throw Error('invalid makeup reference dimensions');
  await sharp(image).raw().toBuffer();
  return image;
 }catch{throw Error('อ่านรูปอ้างอิงการแต่งหน้าไม่ได้ กรุณาลองใหม่')}
}

export function validateProductionPortrait(input,fields={}){
 if(isFemaleCompositeProcessVersion(fields.thaiWholeHeadGuideVersion))parseFemaleFaceEvidence(fields.femalePreplacedFace);
 if(fields.maleLabProcessVersion){if(!usesMaleLabProcess(fields))throw Error('Invalid male composite version');parseFemaleFaceEvidence(fields.femalePreplacedFace);}
 fields=thaiOutfitGenerationFields(fields);
 // Reject mixed old/new variants before provider/version-specific validation or credits.
 if(fields.femaleFinishSingleVersion&&(!isFemaleSingleFinish(fields)||fields.femaleFinishPair||!isOriginalPortraitAiRequest(fields)))throw Error('ตัวเลือกสร้างภาพเฉพาะรูปแบบไม่ถูกต้อง กรุณารีเฟรชหน้าเว็บ');
 validateEnglishStudioFinish(fields);
 if(fields.thaiBodyGeometryVersion!==undefined&&(!usesThaiBodyGeometry(fields)||!usesEnglishStudioFinish(fields)||!isEnglishBodyPortrait(fields)))throw Error('กรุณารีเฟรชหน้าเว็บเพื่อใช้การตรวจสัดส่วนล่าสุด');
 if(fields.thaiBodyReference!==undefined&&(!usesThaiBodyGeometry(fields)||!parseThaiBodyReference(fields.thaiBodyReference,{legacy:fields.thaiBodyGeometryVersion==='thai-one-call-body-geometry-v1',strict:['thai-one-call-balanced-head-v3','thai-one-call-unified-proportions-v4',THAI_BODY_GEOMETRY_VERSION].includes(fields.thaiBodyGeometryVersion)})))throw Error('ข้อมูลสัดส่วนรูปเดิมไม่ถูกต้อง กรุณาเปิดรูปเดิมอีกครั้ง');
 if(fields.thaiRearHairShortNeckVersion!==undefined&&!usesThaiRearHairShortNeck(fields))throw Error('กรุณารีเฟรชหน้าเว็บเพื่อสร้างภาพชุดไทยล่าสุด');
 if(fields.thaiOutfitAppearanceVersion!==undefined&&(!isThaiOutfitAppearance(fields)||!usesEnglishStudioFinish(fields)||fields.englishOutfitFidelityVersion!==ENGLISH_OUTFIT_FIDELITY_VERSION))throw Error('กรุณารีเฟรชหน้าเว็บเพื่อใช้การแสดงสีชุดล่าสุด');
 if(fields.englishHairFit!==undefined){if(!usesEnglishStudioFinish(fields)&&!isEnglishHeadPortrait(fields))throw Error('Invalid English hair placement option');parseEnglishHairFit(fields.englishHairFit)}
 validateCurrentHairRequest(fields);
 if(!input?.buffer?.length||!['image/png','image/jpeg','image/webp'].includes(input.mimetype))throw Error('กรุณาใช้ภาพ PNG, JPG หรือ WEBP');
 if(fields.mode||fields.hairRootTarget||fields.maleHairReplacement)throw Error('กรุณารีเฟรชหน้าเว็บเพื่อใช้ขั้นตอนประมวลผลล่าสุด');
 if(fields.hairReferenceVersion&&fields.hairReferenceVersion!==HAIR_REFERENCE_VERSION)throw Error('ข้อมูลทรงผมไม่ตรงกับชุดล่าสุด กรุณารีเฟรชหน้าเว็บ');
 const id=fields.hairId||'original',selected=productionHair(id);
 const originalHair=id===SOURCE_ORIGINAL_HAIR_ID;
 if(originalHair){
  if(!usesFemaleExactPrompt(fields)&&!usesMaleLabProcess(fields))throw Error('กรุณาเลือกชุดก่อนสร้างรูปด้วยทรงเดิม');
  readSourceOriginalHairMask(fields.sourceHairMask);
 }else if(fields.sourceHairMask!==undefined)throw Error('เลือกทรงเดิมก่อนใช้ขอบผมต้นฉบับ');
 if(usesMaleLabProcess(fields)&&id!=='original'&&!originalHair&&(!selected?.sharedMale||selected.hidden))throw Error('กรุณาเลือกทรงผมชายจากรายการล่าสุด');
 if(usesThaiBodyGeometry(fields)&&(selected?.gender||fields.portraitMode)==='female'&&!isSinglePassPortrait(fields))throw Error('กรุณารีเฟรชหน้าเว็บเพื่อสร้างภาพครั้งเดียว');
 if(selected?.interfaceLanguage==='en'&&(!isEnglishBodyPortrait(fields)||!usesEnglishStudioFinish(fields)||fields.hairReferenceVersion!==HAIR_REFERENCE_VERSION))throw Error('Please refresh the English Studio and choose a hairstyle again.');
 if(fields.femaleFinishPair&&(!isAiMakeupPairVersion(fields.femaleFinishPair)||(selected?.gender||fields.portraitMode)!=='female'||fields.femaleEyeStyle!=='natural'||!isOriginalPortraitAiRequest(fields)))throw Error('ตัวเลือกภาพแต่งหน้าคู่ไม่ถูกต้อง กรุณารีเฟรชหน้าเว็บ');
 if(fields.hairReferenceVersion&&!id.startsWith('seedream-')&&!selected?.promptOnly)throw Error('ภาพอ้างอิงนี้ใช้ได้เฉพาะทรงผมในแค็ตตาล็อก');
 if(id!=='original'&&!originalHair&&!selected)throw Error('ทรงผมเดิมถูกนำออกแล้ว กรุณาเลือกทรงจากชุดล่าสุด');
 if(!selected&&!['female','male'].includes(fields.portraitMode))throw Error('กรุณาเลือกหญิงหรือชายก่อนประมวลผล');
 if(['korean-rosy-v1','soft-rosy-v1'].includes(fields.femaleEyeStyle)&&fields.outfitReferencePath)checkedOutfitReferencePath(fields.outfitReferencePath);
 if(fields.portraitComposition){
  if((!isEnglishBodyPortrait(fields)&&!(isEnglishHeadPortrait(fields)&&fields.englishStudioFinishVersion===ENGLISH_HEAD_FINISH_VERSION))||!(isThaiOutfitAi(fields)?isThaiOutfitPath(fields.neckOutfitReferencePath):isEnglishBodyOutfitPath(fields.neckOutfitReferencePath)))throw Error('Invalid English outfit portrait option');
 }
 if(fields.neckOutfitReferencePath)checkedOutfitReferencePath(fields.neckOutfitReferencePath);
 parsePortraitIdentityBox(fields.faceIdentityBox);
 if(!usesFemaleExactPrompt(fields)&&!usesMaleLabProcess(fields)){
  if(usesThaiAdaptiveHead(fields)){
   if(!parsePortraitIdentityBox(fields.faceIdentityBox))throw Error('ตรวจกรอบใบหน้าต้นฉบับไม่ครบ กรุณาลองรูปหน้าตรง');
   parseThaiAdaptiveFace(fields.thaiAdaptiveFaceGeometry,{required:true});
  }else if(fields.thaiAdaptiveFaceGeometry!==undefined)throw Error('ข้อมูลการวัดใบหน้าไม่ตรงกับเวอร์ชันรูป กรุณารีเฟรชหน้าเว็บ');
 }
 parseFemaleMakeupReference(fields,selected);
 parseStudioSkinRequest(fields,selected?.gender||fields.portraitMode);
 return selected;
}
const STAGED_SKIN_PRESERVATION=`PREPARED PHOTO-STUDIO SKIN BASE — DETAIL PRESERVATION ONLY:
Image 1 is the same uploaded person after a real, selective fill-light, uneven-tone and colour-cast correction. It is the authoritative lighting, complexion and skin-texture base for this request. Retain this prepared image's natural undertone, colour, exposure, highlight roll-off, subtle anatomical shading, stable identifying marks, age lines and fine original pores. Preserve existing photographic detail; recover only modest clarity already supported by the image. Do not regenerate a new skin surface, invent pores or noise, increase coarse-pore contrast, denoise away fine texture, apply whole-face smoothing, brighten/whiten the skin, or replace the prepared lighting with a new beauty-light treatment. No plastic, waxy, jelly-like or blurred skin. This stage performs hairstyle/neck preparation and conservative photographic detail only. Leave the original eyebrows, eyelid colour, lashes and lip pigment/texture unchanged. Do not add lip tint, gloss, blush, foundation, eyeshadow, eyeliner or cosmetic lashes in this image request; any selected cosmetics are applied locally AFTER this completed skin/detail stage. Reconstruct only genuinely missing neck/ear skin to match the adjacent prepared skin, without repainting already visible facial skin.`;
const STAGED_SKIN_LIGHT_PRESERVATION=`PREPARED FACE / NECK LIGHT — RETAIN THE CORRECTED BASE: Keep the fill-light and white balance already present in Image 1. Continue that same exposure, undertone and broad soft illumination only into newly reconstructed ear/neck/clavicle areas, preserving natural under-chin and neck shading. Do not relight, brighten, recolour, blur or add shine to the existing face, and do not create a pale neck patch or a dark collar band. Preserve fine source-supported pores and photographic grain rather than inventing or sharpening texture. There is no cosmetic treatment in this generation.`;
const SOFT_SKIN_PRESERVATION=`PREPARED PHOTO-STUDIO SKIN BASE — AUTOMATIC SOFT FOCUS:
Image 1 is the same uploaded person after real selective fill light, colour correction and native skin retouch. Fine wrinkle and shallow crease contrast has already been reduced; coarse-pore contrast has been softened to a more uniform fine-pored surface, retaining a delicate fraction of the fine original pores and photographic grain. Preserve this visibly softer, smoother skin and its gentle mist-like luminosity as the finish target. Do not restore old wrinkle darkness, sharpen pores back to coarse dots, exaggerate skin relief or add synthetic pore/noise patterns. Keep the prepared complexion, undertone, restrained exposure, soft highlight roll-off, genuine stable moles/freckles and the broad natural gradients that show the same face and age. This is surface retouch, never a change of facial anatomy, expression, age structure, head proportions or identity. Retain enough real fine texture to avoid plastic, waxy, jelly-like or painted skin; do not erase every skin variation or place an opaque white haze over the person. Keep the eyes, eyelid boundaries, brow hairs, lashes, nostrils, lip contour and lip texture crisply resolved. Hair, background and facial edges receive no fog or blur. This request fits the selected hairstyle and prepares the established neck/cutout while keeping the actual retouched skin base. Do not brighten or whiten skin further, invent new beauty lighting, or add lip tint, gloss, blush, foundation, eyeshadow, eyeliner or cosmetic lashes; any selected cosmetics are applied locally AFTER this completed skin/detail stage. Reconstruct only genuinely missing ear/neck skin, matching the nearby softly diffused complexion without repainting visible facial skin.`;
const SOFT_SKIN_LIGHT_PRESERVATION=`PREPARED FACE / NECK LIGHT — RETAIN SOFT SKIN DIFFUSION: Keep the prepared fill light, natural undertone and soft-focus skin luminosity of Image 1. Carry that same gentle exposure and fine-pored texture into newly reconstructed ear/neck/clavicle skin without whitening the neck or flattening the anatomical under-chin gradients. Preserve the already reduced shallow wrinkles and fine, even skin microcontrast rather than sharpening or restoring them. Keep the face visibly soft and luminous, with restrained real skin grain and preserved highlights. No global blur, background fog, white veil, bright facial outline, plastic surface or additional cosmetic treatment in this generation.`;
const RETOUCHED_SKIN_PRESERVATION=`PREPARED PHOTO-STUDIO SKIN BASE — AUTOMATIC ACNE / WRINKLE REMOVAL AND MATTE SKIN:
Image 1 is the same uploaded person after real light/colour correction, native skin smoothing, localized acne/crease repair, fine-texture balancing and highlight reduction. Complete the requested clean photographic retouch on this prepared base. REMOVE visible active acne, raised pimples, whiteheads and temporary acne-related red/brown marks; repair each affected spot to its adjacent healthy skin colour and fine texture. REMOVE remaining facial skin wrinkles and expression creases across the forehead, temples, crow's-feet skin, under-eye skin, cheeks and skin around the mouth. Do not merely lighten the redness or halve the darkness of a wrinkle: the visible acne lesion or wrinkle line itself should no longer remain. This authorizes selective repair of already visible affected skin, not only reconstruction of missing skin. Preserve genuine stable moles/freckles and the original eyelid margins, eye openings, eyebrow hairs, nostril boundaries, lip contour/texture and facial outline; these photographed features are not acne or wrinkle lines.
Finish the repaired face, ears and retained neck with fine, evenly distributed photographic pores and subtle uniform skin microtexture. Where a repaired patch is too flat, complete delicate source-consistent fine pore detail so it matches nearby healthy skin; never leave smooth plastic patches, coarse pore dots, raised bumps, obvious noise, repeated texture stamps or a new face. Retain this person's real complexion and undertone, head scale, expression, intrinsic facial anatomy and recognisable identity. Wrinkle removal is a surface retouch, not permission to slim, stretch, lift or reshape the face, eyes, nose, cheeks, jaw or chin. Keep broad anatomical shading and natural facial volume, without preserving the unwanted acne/wrinkle surface relief.
REDUCE remaining oily/specular skin highlights on the forehead, nose and cheeks to a restrained soft-matte or very soft satin finish. Keep the corrected overall exposure and natural skin colour; do not darken the whole face or add new whitening, glass-skin shine, glossy hot spots or a white veil. Keep eyes, brows, lashes, nostrils, lips and hair sharply resolved. Leave original lip pigment and eyelid colour unchanged in this generation; any selected lip/eye cosmetics are applied locally AFTER this skin stage. Fit the selected hairstyle and preserve all existing pose, ear/jaw anatomy, neckline and cutout requirements. Complete any newly exposed ear/neck skin in the same clean, fine-pored, reduced-highlight finish.`;
const RETOUCHED_SKIN_LIGHT_PRESERVATION=`PREPARED FACE / NECK LIGHT — REDUCED HIGHLIGHTS, CLEAN FINE-PORED SKIN: Keep Image 1's prepared white balance, complexion and balanced fill light while reducing any remaining excessive specular brightness on forehead, nose, cheeks and retained neck. Use broad soft light with a restrained soft-matte skin response, not oily, glassy, wet or glittering highlights. Keep fine uniform pores and locally repaired acne/wrinkle-free skin consistent from face through ears and neck. Do not restore original pimples, wrinkle darkness or coarse pores for supposed source detail. Preserve gentle anatomical gradients without a pale neck patch, grey face, dark collar band, global blur or additional whole-face exposure change.`;
const REFERENCE_SKIN_FINISH=`REFERENCE-CONDITIONED PHOTO-STUDIO SKIN — ADAPTIVE RELIGHTING AND CLEAN FINE TEXTURE:
Image 1 supplies this uploaded person's identity, intrinsic face anatomy, expression, head scale and underlying natural complexion. The last, separately labelled identity-free skin/light guide supplies the TARGET FINISH AND ILLUMINATION, not a person, facial geometry, makeup or a fixed skin RGB colour. Adapt each usable upload to the same softly luminous, smooth, evenly toned studio skin style even when its original exposure, direction of light or colour cast differs. Re-establish one broad softly diffused frontal key with gentle balanced fill across the full face, both ears and retained neck. Correct deficient exposure, excessive left/right or under-eye cast-shadow darkness, and evidenced yellow/orange, red, green or grey lighting casts. The source and identity crop are NOT authorities for retaining unwanted lighting; relight all visible skin as needed. Retain this person's authentic depth of complexion and natural undertone rather than whitening darker skin or forcing every person to the guide's lightest swatch. Preserve gentle nose, cheek, jaw, under-chin and neck gradients so the same face remains three-dimensional.
REMOVE visible active acne, raised pimples, whiteheads, temporary acne-related red/brown marks and facial skin wrinkle lines; repair affected areas to adjacent healthy skin with fine, evenly distributed photographic pores. Keep uniform delicate skin texture at normal portrait scale, never magnified coarse pores, stamped dots, repeated noise, waxy plastic patches or a uniform blur. Preserve stable identifying marks, the original eyes and eyelid boundaries, brow hairs, nostrils, lip shape/texture, facial outline and anatomical proportions. Finish with restrained soft-matte or very soft satin skin and broad soft highlight roll-off, not oily forehead/nose/cheek hotspots, glass skin, chalk-white haze or a bright face above a dark neck. Eye whites, irises, eyelashes, brows, lip boundaries and hair remain crisply photographed; do not sharpen skin pores to manufacture clarity.
Keep original eyelid/lip pigment unchanged during this skin/lighting generation. No copied blush, eyeshadow, eyeliner, mascara, lip tint, lipstick, gloss or cosmetic lashes from any reference; selected cosmetics are applied locally AFTER this image stage. Preserve the selected hairstyle, accepted frontal posture, ear/jaw anatomy, camera framing and the separate neck/cutout requirements. Output the same uploaded person under the target studio lighting, not a guide, collage, swatch grid, new model face or whole-body portrait.`;
const REFERENCE_SKIN_LIGHT=`REFERENCE STUDIO FACE / NECK LIGHT — NORMALIZE EACH UPLOAD TO THE VISUAL TARGET: Adapt exposure, white balance and light distribution across the entire face, both ears and retained neck to one broad, soft frontal key and gentle fill. Reduce strong source-side or under-eye cast shadows while keeping subtle anatomical volume. Existing prepared exposure and casts may change to achieve the guide's soft, evenly lit photographic style; do not freeze them for supposed identity preservation. Blend face-to-neck colour and brightness continuously, without whitening the person's complexion, a pale pasted patch, dark neck band, oily point highlights or global white fog. The guide's lower gradients show broad diffuse light, not spotlights to copy. Preserve clean fine-pored skin and crisp facial features. Natural mode adds no makeup in this generation.`;
const CONTINUOUS_REFERENCE_SKIN_FINISH=`REFERENCE-CONDITIONED CONTINUOUS STUDIO SKIN — SHARED BARE-SKIN BASE:
Image 1 is the same uploaded person with source illumination normalized and native defect repair completed. Use only this person for identity, face anatomy, expression, gaze, head scale and underlying complexion. The identity-free skin/light guide defines the softly luminous photographic finish and broad frontal illumination. Treat residual underexposure, yellow/orange, red, green, grey or cool casts as LIGHTING to correct, never as identifying skin pigment that must remain. Remove excessive side/under-eye cast shadows, rebalance exposure continuously across forehead, cheeks, nose, ears and neck, and keep gentle anatomical volume. A warm or dim upload must converge toward the same clean, evenly lit studio style as a well-lit upload without whitening the person's authentic complexion depth.
CONTINUOUS SKIN AROUND FEATURES: Apply one continuous skin exposure, colour and fine-pore finish through the brow heads, between the eyebrows, sides and bridge of the nose, upper-lip surroundings, mouth corners and lower cheeks. Do not leave pale, grey, yellow, dull or differently smoothed feature-shaped patches, concealer boxes, masks, rings, feather seams or halos around protected features. Protect actual eyebrow hairs, eye/eyelid boundaries, nostril openings and lip outlines; protection of those photographed details must NOT freeze the surrounding skin's old light or colour. Brow hairs keep their natural dark pigmentation and sharply separated strands, never faded grey heads. Lip and eyelid pigmentation may be neutrally relit with the whole face but receives no new cosmetic colour.
REMOVE remaining active pimples, whiteheads, temporary acne marks and facial skin wrinkle lines, repairing affected skin to healthy adjacent colour and delicate evenly distributed pores. Preserve stable identifying marks, original feature shapes and broad facial shading. Keep skin smooth and softly luminous with fine consistent photographic microtexture; do not restore coarse pores, wrinkle relief, old colour casts or oily forehead/nose/cheek hotspots. No plastic patches, patterned dots, white veil or global blur. Hair and sharp facial details remain crisp. Match face, ears and reconstructed neck in light, colour and fine texture without a dark collar band or a pale neck patch.
This AI request produces the SAME BARE-SKIN BASE for Natural and every makeup selection. Do not add blush, foundation, eyeshadow, eyeliner, mascara, cosmetic lashes, lip tint, lipstick or gloss. Selected cosmetics are separate local colour edits after this shared base. Do not borrow face shape, eyes, lips, complexion RGB or anatomy from any reference. Preserve all selected hairstyle, posture, camera framing and existing head/hair/neck cutout requirements.`;
const CONTINUOUS_REFERENCE_LIGHT=`CONTINUOUS FRONTAL STUDIO LIGHT — CAST CORRECTION THROUGH THE WHOLE FACE: Use one broad diffused frontal key plus balanced fill over the entire face, ears and neck. Correct residual source colour casts and underexposure consistently through all exposed skin, including brow-head surroundings, between-brow skin, nose edges and mouth corners. Keep natural complexion depth and subtle nose/cheek/jaw volume while rolling off highlights to a restrained soft-matte or very soft satin finish. Actual eyebrow strands, lashes, eye openings, nostrils and lip boundaries stay sharply resolved, but they must not create protected pale/grey/yellow islands or bright outlines in adjacent skin. The source and identity detail constrain the same person's anatomy and underlying pigment, not the unwanted ambient light. No extra makeup or cosmetic palette in this shared skin/light generation.`;
export function productionPortraitPrompt(selected,femaleEyeStyle="natural",fields={}){
  if(isBoundedPortrait({...fields,portraitMode:selected.gender}))return boundedPortraitPrompt(selected,femaleEyeStyle,fields);
  const canonicalMakeup=isSinglePassPortrait({...fields,portraitMode:selected.gender,femaleEyeStyle})&&femaleEyeStyle==='makeup';
  const originalAi=selected.gender==='female'&&isOriginalPortraitAiRequest(fields);
  const preparedMakeup=needsOriginalAiSkinPreparation({...fields,portraitMode:selected.gender,femaleEyeStyle});
  const preparedNatural=needsNaturalAiPreparation({...fields,portraitMode:selected.gender,femaleEyeStyle});
  const staged=selected.gender==='female'&&isStudioSkinWorkflowVersion(fields.studioSkinVersion);
  const softSkin=staged&&fields.studioSkinVersion===STUDIO_SKIN_SOFT_VERSION;
  const retouchedSkin=staged&&[STUDIO_SKIN_RETOUCH_VERSION,STUDIO_SKIN_REFERENCE_VERSION,STUDIO_SKIN_WORKFLOW_VERSION].includes(fields.studioSkinVersion);
  const referenceSkin=staged&&[STUDIO_SKIN_REFERENCE_VERSION,STUDIO_SKIN_WORKFLOW_VERSION].includes(fields.studioSkinVersion);
  const continuousSkin=staged&&fields.studioSkinVersion===STUDIO_SKIN_WORKFLOW_VERSION;
  const femaleMakeup=!staged&&!originalAi&&selected.gender==='female'&&femaleEyeStyle==='makeup';
  const cosmetics=canonicalMakeup?SINGLE_PASS_MAKEUP_APPEARANCE_CONTEXT:preparedNatural?naturalAiPreparedFinish():preparedMakeup?originalAiPreparedMakeupFinish(femaleEyeStyle):originalAi?originalAiSkinFinish(femaleEyeStyle):staged?(continuousSkin?CONTINUOUS_REFERENCE_SKIN_FINISH:referenceSkin?REFERENCE_SKIN_FINISH:retouchedSkin?RETOUCHED_SKIN_PRESERVATION:softSkin?SOFT_SKIN_PRESERVATION:STAGED_SKIN_PRESERVATION):selected.gender==='female'?femaleFinishFor(femaleEyeStyle):`${MALE_SHAVE_POLICY}\nMALE NATURAL STUDIO FINISH — TONAL/TEXTURE EDIT ONLY: Keep all facial geometry and identifying details unchanged. Apply balanced frontal studio-flash illumination that gently lifts broad facial shadows while preserving natural 3D contours around the nose, cheeks, jaw and chin. Make facial and neck skin slightly brighter and more even while retaining the person's original base complexion, pores, small marks, fine lines and realistic texture. Reduce dull or uneven shadowing naturally; no whitening, blur, beauty filter, foundation mask or porcelain skin. Preserve the exact original eyebrows, eyes, nose, cheeks, jaw and chin. Preserve the exact original lip contour and size; add only a very slight healthy natural pink tone to the lips, not lipstick and not glossy. Keep the result clean, natural and masculine with real photographic skin detail. Hair should remain naturally detailed with separated strands and realistic restrained highlights; never plastic or painted.`;
  const task=selected.gender==='male'
   ?'MALE PORTRAIT: Produce one coherent professional portrait of Image 1 with the selected scalp hairstyle. REQUIRED LOCAL GROOMING: remove the moustache and beard, including upper-lip stubble and chin/jaw hairs, and repair only their skin with matching natural male skin texture. Do not apply female makeup, eyeshadow, eyeliner, lipstick, gloss or porcelain skin. Facial anatomy, natural male complexion and all stated neck/cutout requirements remain protected.'
   :'สร้างภาพติดบัตรผู้หญิงคนเดิมจากภาพที่ 1 ให้เหมือนถ่ายด้วยกล้องโปรในสตูดิโอ สมจริง คมชัด เห็นรายละเอียดผิวและเส้นผมตามธรรมชาติ ใช้ภาพที่อัปโหลดเป็นเจ้าของใบหน้าเพียงภาพเดียว เปลี่ยนเฉพาะทรงผมให้ตรงกับภาพที่ 2 ซึ่งเป็นทรงที่ผู้ใช้กดเลือก ห้ามนำใบหน้า รูปศีรษะ หรือสัดส่วนของนางแบบทรงผมมาใช้ จัดท่าศีรษะและมุมมองให้หน้าตรงสง่า สมส่วน โดยรักษาเอกลักษณ์และสัดส่วนภายในใบหน้าเดิม ไม่ทำหน้าเรียว ไม่ยืดหน้า ไม่ขยายหัว ไม่ฟอกผิว ทำตามตัวเลือกแต่งหน้าหรือไม่แต่งหน้าที่ระบุใน SKIN / COSMETICS เท่านั้น และเตรียมภาพหัว–ผม–คอแยกพื้นหลังตามข้อกำหนดฐานคอเดิม ไม่สร้างภาพทั้งตัว';
  const baseTask=preparedNatural?NATURAL_PREPARED_TASK:preparedMakeup?ORIGINAL_AI_PREPARED_TASK:originalAi?ORIGINAL_AI_TASK:continuousSkin?'FEMALE CONTINUOUS REFERENCE-LIT PORTRAIT: Create one realistic professional ID portrait of the same uploaded woman, with a consistent bare-skin base independent of the selected local makeup palette. Image 1 and its same-person identity crop alone establish identity, intrinsic anatomy, expression, natural proportions, head scale, framing and underlying complexion. Normalize residual colour casts, exposure and shadow distribution to the identity-free soft frontal guide continuously across face, feature-adjacent skin, ears and neck. Keep actual eyes, brow hairs, nostrils and lip boundaries sharp without leaving differently coloured or lit skin around them. Fit the selected hairstyle and preserve the established head/hair/neck cutout. No added cosmetics, reference-face substitution, whitening, facial reshaping, head enlargement or whole-body output.':referenceSkin?'FEMALE REFERENCE-LIT PORTRAIT: Create a realistic professional ID portrait of the same uploaded woman in Image 1. Use Image 1 only for identity, intrinsic anatomy, expression, natural proportions, framing and underlying complexion. Adapt its skin illumination and finish to the separately labelled identity-free guide, including full face/ear/neck relighting when needed. Fit only the selected hairstyle from Image 2 and preserve the established head/hair/neck cutout. Do not borrow reference faces, reshape features, enlarge the head, whiten the complexion, add cosmetics or create a full-body portrait.':staged?'FEMALE PREPARED PORTRAIT: Create a realistic professional ID portrait of the same woman in Image 1. Image 1 is the sole authority for identity, facial anatomy, natural proportions and prepared skin. Fit only the hairstyle selected from Image 2; never borrow its model face, skull or proportions. Keep the same head scale, expression and facial geometry with the minimally corrected frontal posture described below. Preserve the already prepared exposure, complexion, fine skin detail and original lip pigment. Do not add cosmetics, whiten skin, slim or stretch the face, enlarge the head or create a full-body portrait. Prepare the separate head/hair/neck cutout using the established neckline requirements.':task;
  const prompt=`${femaleMakeup?task.replace("ไม่ฟอกผิว","ให้ผิวขาวสว่างฟุ้งตามข้อกำหนดแต่งหน้าหญิง โดยคงเอกลักษณ์และมิติผิวของคนเดิม"):baseTask}
${selectedHairInstruction(selected)}
${selected.gender==='female'?"FEMALE FRONTAL POSTURE / NATURAL PROPORTIONS — FEMALE PORTRAITS ONLY: Present the same woman in a dignified frontal ID-photo posture. Correct sideways head tilt (roll) and, only when needed, modest yaw/pitch toward a natural frontal camera view as ONE coherent head pose: skull, face, both ears and attached selected hair move together. Use the least pose correction needed, never independently reshape facial parts. Preserve the original facial outline, face width-to-height ratio, cheek fullness, jaw angles, chin width/height, ear shape, all feature spacing and natural asymmetry. Use the overall face midline and eye line to estimate tilt, without forcing naturally unequal eyes onto an artificial symmetric line. Do not independently warp facial landmarks, rotate just the inner face inside a stationary jaw, stretch the lower face, or scale the head. A modest change of projected perspective is permitted ONLY to present the same woman's face toward the camera. Preserve her intrinsic facial anatomy and recognisable identity; do not replace her face with a generic frontal model, invent symmetry or beautify the facial shape. Keep the natural expression and gaze, and a neutral chin. Centre the head above the neck, with the neck upright and its centre directly below the chin. Preserve natural asymmetry; do not force identical eye heights, ears or mirrored facial halves. Do not stretch, squeeze, slim, widen or elongate the face or change the eyes, nose, lips, jaw or chin to simulate straightness. Keep the same recognisable woman and expression. If already frontal and upright, leave the pose alone. Recover only genuinely newly exposed anatomy consistently with Image 1; never borrow the reference model's face or ears.\nFEMALE HEAD / NECK BALANCE: Keep the person's own skull size and natural face proportions at the original camera scale. Do not zoom in, enlarge the head, add hair bulk or make a large head on a narrow neck. Make the reconstructed neck below the unchanged chin attachment proportionate to this individual adult woman's head and existing garment placement: anatomically plausible width, balanced side contours, relaxed posture and level clavicle attachments. Correct a visibly pinched, pencil-thin, compressed or excessively elongated neck only as needed below the jaw; retain natural under-chin shading and a gentle anatomical transition, not a cylindrical stalk, rigid vertical tube, swan neck or mannequin neck. Do not make the neck as wide as the jaw, inflate it, raise shoulders or move/enlarge the skull to compensate. Use this individual's visible anatomy, not a universal beauty ratio or reference-model proportions. Do not stretch the face or move the chin-to-neck attachment to gain neck length. Preserve the full neck, BOTH clavicles and deep wide upper-chest base required by NECKLINE-CONTOUR CUTOUT. No cleavage, breast contours, outer shoulders or garment generation.\nFEMALE POSE EXCEPTION SCOPE: This female-only pose and below-jaw neck-balance instruction takes priority over source-pose retention and fixed neck-length/width wording ONLY when minimal correction is necessary for frontal posture and natural neck balance. All original identity, intrinsic facial proportions, jaw/chin/ear anatomy, selected hairstyle design and length, no-bun/no-ear-lock policies, makeup choice, skin finish, lighting, cutout and outfit placement remain protected.":"UPRIGHT HEAD / NECK ALIGNMENT — POSE ONLY, ALL PORTRAIT OPTIONS: Correct source head roll so the head is upright above the existing prepared neck, like a frontal ID photograph. Align the natural facial midline through the bridge of the nose, philtrum and chin with the neck centre; remove sideways head lean. Use the person's overall eye line to assess roll while preserving real unequal eye heights and natural asymmetry. Correct only the minimum rigid orientation and lateral alignment needed, treating skull, face, ears and attached scalp hair as one coherent unit. Do not stretch, squeeze, warp or symmetrize individual facial features. Do not alter expression, identity, head size, face proportions or perspective to manufacture symmetry. An already upright, aligned head needs no correction. Keep the established neck length/width, posture, clavicle boundary, hairstyle design/length, complexion, lighting, skin treatment, makeup and outfit placement unchanged. This limited head-pose exception overrides source-orientation and fixed head/chin-position retention ONLY where needed to straighten and align the head with the neck; it does not permit reshaping the face or moving the neck/body."}
IMAGE AUTHORITY: Image 1 supplies the person's identity, facial anatomy, expression, head size, body scale and framing. Image 2 supplies the selected hairstyle only. Match its actual parting, fringe, hairline opening, braids when present, crown volume, side silhouette and length. Do not transfer reference skin or head shape, add hair volume, enlarge the head or zoom the portrait. Fit the reference hair naturally to the existing skull and face. Preserve identity, face width/height and eye/nose/mouth/jaw geometry.
SKIN / COSMETICS: ${cosmetics}
NECKLINE-CONTOUR CUTOUT — DEEP WIDE COLLARBONE / UPPER-CHEST BASE: Preserve the original face, jaw, chin-to-neck attachment and head size. Keep an upright, anatomically proportionate neck with natural width, length, shading and continuous face-to-neck complexion. Retain BOTH complete clavicles and a broad continuous area of central upper-chest skin BELOW them, deep and wide enough to sit BEHIND the entire opening of a wide scoop-neck, open-collar blouse or suit. Never end the asset at the throat, original shirt neckline or immediately beneath the clavicles. Use a small hidden overlap below the wide ROUND collar opening so the separate outfit covers the skin boundary; keep this overlap confined to the clavicle/upper-sternum area above breast fullness, never extend it into cleavage to follow a plunging garment. WIDE ROUND-NECK GUIDE — BOTH GENDERS, EVERY HAIRSTYLE AND FINISH: Imagine an opaque plain top with a WIDE ROUND neckline that fully covers the breasts and any cleavage. Use ONLY its skin-to-neckline curve as the cutout guide: begin below the outer ends of BOTH clavicles, sweep smoothly downward on both sides, and join in ONE broad rounded U across the upper sternum. Keep both clavicles and continuous upper-chest skin INSIDE this curve, with enough hidden overlap beneath the separate outfit. The curve must stop ABOVE any breast fullness or cleavage groove; do not turn it into a plunging neckline or follow a deep V-shaped garment opening down toward the breasts. No visible cleavage line, breast mound, breast-contour shadow or breast surface. Remove the guide top completely after preparing the curve: the final asset contains no visible shirt, neckline piping, shoulder seam or outline. This is a broad ROUND U with a curved bottom, never a narrow central strip, pointed tip, V-shaped wedge, straight horizontal crop or cutoff tight around the throat. Reconstruct skin hidden by the original garment within this neck, clavicle and upper-sternum area, matching the original skin tone, texture and lighting. Keep the whole retained skin field opaque and continuous with no blue/transparent holes or notches. Add depth to the UPPER-CHEST BASE BELOW the clavicles, never by lengthening the neck, moving the chin, stretching the face or enlarging the head. Keep the lower boundary above breast fullness and the upper armpit crease: no cleavage, breast contours or lower torso. Do not invent outer shoulders or arms. Remove ALL original clothing and temporary guide clothing. Remove the ENTIRE original outer shoulder silhouette, shoulder contour lines, collar seams, neckline trim, black/white rims, outlines, threads and detached sloping strokes extending sideways from the neck. Do not draw or retain shoulder lines on the temporary background. Replace all removed exterior regions with the SAME solid medium-blue temporary background for matting. Only the separate outfit supplies the final shoulder silhouette and collar; keep its pattern, collar dimensions and placement unchanged. Before returning inspect BOTH outer sides and the lower skin boundary: no black shoulder lines, floating fragments, fabric or garment outlines. Preserve selected hair independently from the skin base. MAXIMUM HAIR LENGTH: selected or retained original rear hair may extend no lower than the UPPER ARMPIT CREASE; shorten only excess lengths with natural tapered ends. Short and gathered styles must not gain rear lengths. Never clip valid hair to the skin boundary or extend skin along hair ends.
${canonicalMakeup?'MAKEUP LIGHTING: Use only the final shared Makeup lighting and surface response specification, with continuous face/ear/neck illumination and the existing garment/geometry lock.':originalAi?ORIGINAL_AI_LIGHT:staged?(continuousSkin?CONTINUOUS_REFERENCE_LIGHT:referenceSkin?REFERENCE_SKIN_LIGHT:retouchedSkin?RETOUCHED_SKIN_LIGHT_PRESERVATION:softSkin?SOFT_SKIN_LIGHT_PRESERVATION:STAGED_SKIN_LIGHT_PRESERVATION):selected.gender==='female'&&femaleEyeStyle==='natural'?NATURAL_STUDIO_LIGHT_POLICY:femaleMakeup?"COHERENT FACE / NECK FILL LIGHT — SAME GENERATION, FEMALE MAKEUP ONLY: Render the finished face, both ears and the entire reconstructed neck together under ONE broad, softly diffused frontal studio light. Follow the brighter, fair-luminous cosmetic skin and exposure target specified in SKIN / COSMETICS, including the intentional diffuse midtone lift and local acne/rough-skin retouch. Match face and neck continuously in exposure, undertone and the same soft finish; never leave a pale face above a dark neck or a bright neck patch. Preserve natural dimensional shading under the chin and beside the nose/neck, finely smoothed facial skin without visible pores or added grain, genuine stable marks and soft highlight roll-off. Protect already bright/specular highlights from clipping. Keep the specified subtle skin-balanced pink-nude upper-lid finish, neutral lower-eye skin, brow hairs, lash detail and lip pigment/gloss crisp and unchanged by skin diffusion. Local acne and residual post-acne dark-mark cleanup follows the explicit makeup skin policy; genuine stable moles, beauty marks and freckles remain protected. This cosmetic tone treatment must not alter facial/ear anatomy, jaw/chin shape, head scale, neck dimensions/posture, selected hair, neckline cutout or transparent-edge preparation. Apply within the same existing generation, with no extra request, whole-image blur, pasted face/neck overlay or later pixel-lighting pass.":"COHERENT FACE / NECK FILL LIGHT — SAME GENERATION: Render the finished face and reconstructed upright neck together under ONE broad, softly diffused frontal studio light. Gently lift only deficient face shadows/dark midtones by approximately 8–10% and deficient neck shadows by approximately 5–7% in perceived brightness; these are restrained visual targets, not a uniform exposure increase. Already bright and evenly lit skin receives little or no additional lift. Match the neck naturally to the face with continuous exposure and white balance across the forehead, temples, jaw and entire neck. Remove abrupt dark bands, rectangular tonal patches, doubled chin/neck edges and pasted-image seams. Preserve subtle anatomical shading under the chin and beside the neck without a dark collar-like band. Protect existing bright/specular forehead, nose and cheek highlights from further brightening or clipping. Keep the established eye, brow and lip pigment colours/density/finish, real fine skin texture and underlying complexion unchanged. No whole-image blur, new whitening, bright outline, local pasted face/neck overlay or separate light patch. Keep the head/chin placement, hairstyle, neckline cutout, transparent-edge preparation and all other instructions unchanged. Apply this restrained fill INSIDE this existing AI image generation only, with no extra generation or later pixel-lighting pass."}
REFERENCE HAIR EXTENT LOCK: Do not create hair beyond the selected reference's actual cut length or silhouette. For a short men's cut, keep the nape tapered and clean: NO added mullet tail, hanging hair behind ears, neck tufts, side locks or shoulder-length strands unless explicitly present in the selected reference. Existing long hair in the person's upload is not authority for the new length. "Hair behind" is a placement rule only for lengths that already exist in the selected design, never permission to generate rear extensions. Remove obsolete source hair outside the selected design without changing ear/neck anatomy.
${selectedHairPlacement(selected)}
NO EAR JEWELLERY — BOTH GENDERS, EVERY HAIRSTYLE, MAKEUP AND NATURAL OPTIONS: Both ears must be completely free of jewellery. Remove any original or reference earrings, including tiny white pearl studs, gold/silver studs, gems, hoops, drops, cuffs and piercing ornaments. Do NOT generate new earrings or reinterpret a white pearl stud as a skin highlight. Do not copy ear jewellery from the hairstyle reference, even if it is part of the example portrait. Repair only the jewellery's small footprint with the surrounding ear's natural skin colour, texture and illumination. Preserve each original ear's outline, cartilage, attachment, size, position and lobe shape. Do not remove/deform ears, cover jewellery with hair, smooth the entire ear or erase true moles/freckles. Before completing, inspect BOTH ear lobes and upper ears: no pearl-like white dot, metallic ornament, ring or dangling shape remains. This applies during initial processing and all hairstyle changes, within the same existing generation.
FINAL PRIORITY: Selected hairstyle from Image 2 replaces Image 1's old hair. Preserve the person's head size, face anatomy and framing. ${femaleMakeup?"Apply the specified subtle skin-balanced pink-nude upper-lid finish, neutral lower-eye skin and local acne/post-acne-mark refinement with the established fair luminous skin finish, preserving broad highlight gradients and the same person, with lightly softened coarse skin texture while retaining fine visible pores, subtle original skin grain and natural facial shading.":"Apply the stated finish without whitening or plastic skin."} OUTPUT: isolated head, selected hair trimmed to the upper-armpit maximum when necessary, and a continuous neck/clavicle skin base ending in a DEEP WIDE ROUND U below BOTH complete clavicles in a wide ROUND-neck guide curve across the upper sternum, with a small hidden upper-chest overlap ABOVE breast fullness, with a broad rounded bottom, lateral shoulders and arms removed, with no breast fullness or cleavage. The former shirt, lateral shoulders, sleeves, arms and torso regions below or outside that retained central base MUST be the same plain solid medium-blue temporary background as the outer background so matting removes them. No final visible shirt or body below that curve. This final cutout requirement overrides earlier broad portrait or garment-coverage instructions; do not generate an undressed body. Preserve the selected hair and retain only the anatomical skin within the specified central neck/upper-chest base. Keep the original head size and camera framing; do not zoom in to fill the canvas. Before completing, inspect BOTH neck sides and the central neck base: remove any front-draped hair and move it to the rear, replace any retained collar INSIDE the deep wide upper-chest base with natural skin, remove any pointed/V-shaped skin or clothing extension BELOW that round boundary, and leave no blue or transparent gap inside the retained neck/clavicle base. FINAL LOWER-BOUNDARY CHECK: no breast surface, cleavage groove or breast shadow is retained anywhere. Remove ALL skin below the deep rounded upper-chest boundary, preserving BOTH clavicles and the wide-collar overlap above it even when surrounded by long hair; fill the removed exterior area with the temporary blue background rather than new skin. Keep the full neck above that boundary opaque and continuous. Rear hair ends must not pass the upper-armpit level. Only the outside background is removed. All edits happen together in ONE coherent portrait, no pasted face or cutout seam.`;
  let completed=prompt+"\nLOWER FACE AND EAR ANATOMY PRIORITY — ORIGINAL IMAGE 1 ONLY: Keep the original anatomical outline and dimensions of BOTH ears, lower cheeks, mandibular angles, left/right jawline, chin and chin-to-neck junction. Preserve each original ear's size, position, attachment points, lobe and visible cartilage shape. Preserve the original cheek-to-jaw width, jaw angle and asymmetry, chin width, height, projection and rounding, mouth-to-chin distance and original chin position relative to the eyes/nose/mouth. No V-line, slimming, widening, lifting, shortening, elongation, symmetry correction, jaw sharpening, cheek hollowing, chin reshaping or moving ears to fit a haircut. Fit hair to this unchanged anatomy; never fit anatomy to hair. This takes precedence over beautification, skin smoothing, jewellery removal, hair replacement, neck preparation and silhouette cleanup.\nSKIN FINISH IS NOT GEOMETRY: In these protected anatomical regions, change complexion, fine skin texture, temporary acne and broad lighting only according to the existing finish. Do not flatten anatomical shading, paint a new jaw/chin edge with highlights or shadows, or erase natural chin/submental form to simulate a narrower face. Retain natural dimensional shading needed to show the original shape. Lip tint/gloss must not change the original mouth contour, size or position.\nNECK AND EARRING EXCEPTIONS ARE LOCAL: Construct or clean the neck/collar field strictly BELOW the original chin-to-neck junction; never raise the neck onto the chin, trim the jaw, erase a double-chin contour, stretch the lower face or redefine the chin to make the neckline fit. Removing earrings permits only small local jewellery/skin repairs inside the same original ear outline, never redrawing an entire visible ear or changing lobe shape. If removed source hair hid part of an ear/jaw, recover only the newly exposed missing area consistently with the unchanged visible anatomy; do not redesign any already visible contour. Keep original camera framing, head proportions and left/right orientation. All other accepted hairstyle, skin/makeup, neckline and transparent-output instructions remain in force.\n"+(selected.gender==='female'?"\nFINAL FEMALE POSE PRIORITY: Original orientation, camera framing and fixed chin-position retention must not cancel the minimal whole-head pose correction requested above. Allow the minimum coherent roll/yaw/pitch correction needed for the same woman to face the camera. This pose exception overrides source-orientation and perspective retention only; keep the original head scale, intrinsic facial proportions, jaw/chin/ear anatomy and individual asymmetry. Do not use a face reshape, slimming, stretching or enlargement to simulate a frontal view. Neck-balance correction is limited to the neck below the original anatomical chin attachment. No head enlargement, facial reshaping or added hair volume.":'')+(femaleMakeup?FEMALE_MAKEUP_TEXTURE_PRIORITY+FEMALE_MAKEUP_SOURCE_LOCK:'')+(!staged&&!originalAi&&selected.gender==='female'&&femaleEyeStyle==='soft-rosy-v1'?SOFT_ROSY_TEXTURE_PRIORITY:'');
  if(staged)completed=completed.replace('change complexion, fine skin texture, temporary acne and broad lighting only according to the existing finish.',continuousSkin?'correct residual lighting casts and underexposure continuously across face, brow-head surroundings, between-brow skin, nose edges, mouth corners, ears and neck; complete acne/wrinkle repair and fine uniform pores without pale, grey or yellow feature-shaped patches, while preserving intrinsic anatomy, authentic pigment and broad facial volume.':referenceSkin?'relight the complete visible face, ears and neck to the target soft frontal studio illumination, remove acne/wrinkle defects, harmonize fine pores and reduce oily highlights while preserving underlying complexion, facial anatomy and broad three-dimensional volume.':retouchedSkin?'remove visible active acne and skin wrinkle lines, refine fine uniform pores and reduce excessive specular highlights through localized surface repair while keeping the prepared complexion and anatomical shading.':'retain the prepared complexion, fine skin texture and broad lighting; reconstruct only genuinely missing skin to match the prepared base.').replace('Lip tint/gloss must not change the original mouth contour, size or position.','Preserve the original lip pigment, texture, mouth contour, size and position; cosmetics are applied only after this generation.');
  if(retouchedSkin)completed+='\nFINAL SKIN COMPLETION PRIORITY: Inspect the forehead, temples, both cheeks, nose, under-eye skin, chin and retained neck before returning. Remove any remaining active pimples/acne marks and facial skin wrinkle lines, even when they were visible in the upload. Retaining identity does not require retaining acne, skin wrinkles or oily highlights. Match repaired areas with fine, evenly distributed photographic pores and a continuous reduced-highlight finish. Preserve the original eyes/eyelid boundaries, brows, lip shape, nostrils, stable identifying marks, facial geometry and broad dimensional shading. Do not undo this cleanup with pore sharpening, added gloss, white haze or source-wrinkle restoration. Complete this cleanup inside the same existing portrait request.';
  if(referenceSkin)completed=completed.replace('Do not transfer reference skin or head shape','Do not transfer hairstyle-reference skin or head shape');
  if(referenceSkin)completed+='\nFINAL REFERENCE LIGHTING PRIORITY: The uploaded person and identity crop lock identity and anatomy, never their unwanted exposure, colour casts, side shadows or highlights. Adapt all face/ear/neck skin to the identity-free guide’s soft frontal photographic finish while preserving this person’s complexion depth, sharp features and the accepted cutout. Do not restore source lighting after this correction.';
  if(continuousSkin)completed+='\nFINAL CONTINUITY AND SHARED-BASE PRIORITY: Inspect brow heads and between-brow skin, nose sides, under-eye skin, lip surroundings and mouth corners at portrait scale. Remove pale/grey/yellow islands, makeup-like borders or differently exposed skin; blend their illumination and colour continuously into neighboring finished skin without painting over real brow hairs, lashes, eye openings, nostrils or lip contours. Retain the same bare-skin exposure and finish for Natural and makeup selections; local cosmetics happen only after this generation.';
  return originalAi&&[ORIGINAL_PORTRAIT_AI_GUIDED_VERSION,ORIGINAL_PORTRAIT_AI_POST_POLISH_VERSION,ORIGINAL_PORTRAIT_AI_PREPARED_VERSION,ORIGINAL_PORTRAIT_AI_V5_VERSION,ORIGINAL_PORTRAIT_AI_VERSION].includes(fields.studioSkinVersion)?originalAiTargetLightWording(completed):completed;
}
export function studioReferenceIdentityBox(evidence){
 const ids=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
 const points=ids.map(id=>evidence.face[id]),fw=Math.hypot((evidence.face[454][0]-evidence.face[234][0])*evidence.width,(evidence.face[454][1]-evidence.face[234][1])*evidence.height),mx=fw*.08/evidence.width,my=fw*.08/evidence.height;
 return parsePortraitIdentityBox([Math.max(0,Math.min(...points.map(p=>p[0]))-mx),Math.max(0,Math.min(...points.map(p=>p[1]))-my),Math.min(1,Math.max(...points.map(p=>p[0]))+mx),Math.min(1,Math.max(...points.map(p=>p[1]))+my)]);
}

export const VISIBLE_NAPE_BUN_PROHIBITION = `FINAL HAIR-ONLY NAPE / SIDE-NECK CLEANUP — BOTH WOMEN AND MEN, ALL HAIRSTYLES, ALL LOCALES:
HARD REQUIREMENT FOR THE FINISHED FRONT-FACING PORTRAIT: NO visible bun, low bun, nape knot, rolled coil, twisted ball, braid knot, ponytail base, tied hair bulb, stacked dark hair patch or gathered hair protrusion at the BACK OF THE NECK, directly UNDER either ear, or BESIDE either neck edge. In particular, do not draw the two dark vertical or rounded clumps emerging behind the jaw and running down the left and right sides of the neck. A smooth dark patch behind each ear is not a hidden bun: remove it from the visible silhouette. The empty spaces between the lower ear/jaw and the suit collar must show the same continuous real neck skin or existing background, not invented hair.
IF HAIR IS TIED, GATHERED OR BRAIDED UP: preserve its actual selected front part, hairline, crown styling and intended flat braids, but tuck the collected ends invisibly against the BACK OF THE SKULL ABOVE THE NAPE, out of the camera view. Never position a low gathered bundle at neck level or allow either side of that bundle to peek out next to the neck. This applies even if a source photo or hairstyle reference shows a neck-level bun: remove ONLY the visible bun, not the selected front hairstyle. Do not substitute a pixie cut, change the part, erase existing selected fringe or add a topknot.
IF HAIR IS SHORT: preserve its chosen top, fringe and tapered scalp roots ABOVE the lower-ear line. The whole area below either ear and alongside the neck must be hair-free; natural sideburns and nape endpoints never authorize a dark tuft, strip or extension there. IF HAIR IS LOOSE/LONG: preserve genuine continuous long sections and their selected length and outer-shoulder silhouette; do not mistake attached long hair for a bun, crop the lengths or erase deliberate bob ends. Remove ONLY an additional tied bundle/neck-side bulge or an invented strand not present in that long hairstyle.
FINAL SELF-CHECK BEFORE OUTPUT: Inspect the area directly below BOTH ears, behind BOTH jaw corners, BOTH neck-side edges and the nape. Correct any visible bun, tied lump, mirrored black side-neck columns or hair touching the neck in violation of the chosen design WITHIN THIS SAME AI GENERATION. Rebuild only newly exposed skin or background naturally. Preserve the original person's facial identity, expression, geometry, makeup/Natural finish, complexion and lighting, ears, jawline, neck width/length, suit and collar, background, crop and all unrelated pixels as instructed. Do not add a mask, blur, skin filter, postprocessing pass or second AI request.`;

// Last short audit for selected Makeup: resolve cosmetic skin and nape hair
// in the same generated image, without a separate mask or extra provider call.
const FINAL_SELECTED_MAKEUP_DELIVERY_AUDIT='FINAL SELECTED MAKEUP + HAIR DELIVERY AUDIT: Review BOTH under-eye areas, forehead, between-brow skin, crow\'s-feet and mouth-corner skin at normal portrait scale. Clear residual under-eye dark-circle bands, superficial wrinkle grooves, fine lines and uneven grey shadows into continuous naturally textured surrounding skin; do not reproduce their old shadow contrast. Keep actual eyelid boundaries, facial geometry, expression, distinctive identity and natural dimensional volume unchanged. Do not create a face mask, pale concealer patch or global blur. Review BOTH sides behind the lower ears and jaw corners: for short or gathered styles, NO black round bun, neck knot, paired dark bulb, side-neck column or added back-hair layer may be visible; show actual skin within the real neck and existing background outside. Long styles must keep the intentional connected reference lengths. Resolve BOTH cosmetic surface and bun/neck checks BEFORE returning this ONE image; no extra AI request, no local skin postprocess and no change to face, garment or selected hair design.';

// One provider generation combines hair, skin, lighting and the requested finish.
// This wording applies only to new, explicitly versioned one-pass jobs.
const SINGLE_PASS_MAKEUP_APPEARANCE_CONTEXT='SELECTED MAKEUP APPEARANCE: The final shared Makeup specification below supplies the complete skin, cosmetics and face/ear/neck light target for this same image. The original customer remains the sole identity, facial anatomy, expression and authentic complexion source. Keep the selected hair, garment, geometry and cutout requirements.';
function onePassMakeupPriority(english=false){
 return '\nSELECTED MAKEUP — SAME-GENERATION INPUT CONTEXT: The input is this customer\'s original photograph, not a completed Natural image. Generate the selected hairstyle, required portrait composition and requested Makeup finish together in THIS SAME image request. The uploaded person alone supplies identity, facial anatomy, expression, eye geometry, gaze and authentic complexion. The single Makeup finish specification below is the only active skin-surface, cosmetics and skin-light appearance instruction. Treat original or cropped upload images as identity and authentic complexion references, not a demand to copy individual temporary acne detail or lighting contrast on superficial skin creases. Prior Natural/no-cosmetics descriptions are inactive for this selected Makeup finish. Keep natural pores, identifying features, anatomical folds and actual age. Do not create a preliminary Natural portrait or a second edit. '+(english?'The selected garment and composition guide control the existing outfit, its native lighting and head/body placement.':'The selected hairstyle and existing head/neck cutout instructions control hair design and portrait composition.');
}
export async function processProductionPortrait({input,fields,root,removeBackground,key,onStage=async()=>{},onMakeupVariant,currentHair=null,requestPortrait=requestRunwayCompositePortrait}){
 fields=thaiOutfitGenerationFields(fields);
 if(hasFemaleExactPromptMarker(fields)){if(!usesFemaleExactPrompt(fields))throw Error('คำสั่งผู้หญิงไม่ตรงรุ่น กรุณารีเฟรชหน้าเว็บ');fields={...fields,femaleEyeStyle:'makeup'};}
 if(fields.portraitMode==='female'&&isThaiOutfitAi(fields)&&fields.portraitComposition==='en-outfit-body-v1'&&!usesFemaleExactPrompt(fields))throw Error('คำสั่งผู้หญิงไม่ตรงรุ่น กรุณารีเฟรชหน้าเว็บ');
 if(usesThaiWholeHeadGuide(fields)&&usesNestedWholeHead(fields.thaiWholeHeadGuideVersion))fields={...fields,femaleEyeStyle:'makeup'};
 const requestedHair=validateProductionPortrait(input,fields);
 // Exclusive early return: a failure here never invokes the legacy builders,
 // legacy paired Makeup, reference boards or automatic repair generations.
 if(usesFemaleExactPrompt(fields)){
  const result=await generateExactFemalePortrait({input,fields,root,key,chosen:requestedHair,currentHair,requestPortrait,onStage,removeBackground});
  if(fields.thaiWholeHeadGuideVersion===FEMALE_NANO_PROCESS_VERSION){
   // Frame the validated alpha directly and keep the input matte as the only removal pass.
   await onStage('edges');
   const foreground=await restoreAcademicUniformDetails(result.png,fields.neckOutfitReferencePath);
   return frameProductionLabFinal(foreground,{headroom:.09,keepUnmeasurable:true,naturalSkinFinish:true});
  }
  await onStage('matting');const foreground=await prepareCurrentFemaleForeground(result.png,removeBackground,fields.neckOutfitReferencePath);
  // Only new female jobs marked by the server use the same bicubic viewport as the lab.
  const framing=[FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_MUSE_FLASH_PROCESS_VERSION].includes(fields.thaiWholeHeadGuideVersion)?
   {headroom:.09,keepUnmeasurable:true}:undefined;
  const delivered=fields.femaleFrameVersion==='seedream-lab-preframed-v1'?await frameProductionLabFinal(foreground,framing):foreground;
  await onStage('edges');return delivered;
 }
 if(usesMaleLabProcess(fields)){
  const result=await generateExactMalePortrait({input,fields,root,key,chosen:requestedHair,requestPortrait,onStage,removeBackground});
  await onStage('matting');const foreground=await prepareCurrentFemaleForeground(result.png,removeBackground,fields.neckOutfitReferencePath);
  // New male jobs use the same server-side lossless foreground framing as the owner lab; legacy queued jobs retain their prior contract.
  const delivered=fields.femaleFrameVersion==='seedream-lab-preframed-v1'?await frameProductionLabFinal(foreground):foreground;
  await onStage('edges');return delivered;
 }
 const requestedMaleAuto=requestedHair?.autoHair==='english-male';
 const chosen=requestedMaleAuto?null:requestedHair;
 // Preserve old paired Makeup quality: first build the same Natural base
 // internally, then return ONLY the user-selected Makeup PNG. The internal
 // base is not a second deliverable and does not trigger extra credits.
 const singlePass=isSinglePassPortrait(fields);
 if(fields.singlePassPortraitVersion&&!singlePass)throw Error('ตัวเลือกการประมวลผลครั้งเดียวไม่ถูกต้อง กรุณารีเฟรชหน้าเว็บ');
 const selectedSingleMakeup=isFemaleSingleFinish(fields)&&fields.femaleEyeStyle==='makeup';
 if(selectedSingleMakeup&&!singlePass)fields={...fields,femaleEyeStyle:'natural'};
 const selected=chosen||{gender:requestedHair?.gender||fields.portraitMode};
 // Current English requests never enter the Thai preparation, head cutout,
 // skin-board or discarded Thai prompt construction below. Old queued jobs
 // retain their released route; Thai requests keep the same processing.
 if(usesEnglishStudioFinish(fields)||isEnglishHeadPortrait(fields))return processEnglishStudioPortrait({input,fields,root,removeBackground,key,onStage,onMakeupVariant,currentHair,requestPortrait,chosen,selected,selectedSingleMakeup,singlePass});
 const originalAi=selected.gender==='female'&&isOriginalPortraitAiRequest(fields);
 const originalAiV2=originalAi&&[ORIGINAL_PORTRAIT_AI_GUIDED_VERSION,ORIGINAL_PORTRAIT_AI_POST_POLISH_VERSION,ORIGINAL_PORTRAIT_AI_PREPARED_VERSION,ORIGINAL_PORTRAIT_AI_V5_VERSION,ORIGINAL_PORTRAIT_AI_VERSION].includes(fields.studioSkinVersion);
 const englishBody=isEnglishBodyPortrait(fields);
 // English creates anatomy, outfit and natural retouch once from the upload.
 // Feeding an earlier generated portrait back in can compound geometry drift.
 const preparedMakeup=!singlePass&&!englishBody&&needsOriginalAiSkinPreparation({...fields,portraitMode:selected.gender});
 const preparedNatural=!singlePass&&!englishBody&&needsNaturalAiPreparation({...fields,portraitMode:selected.gender});
 const bounded=!englishBody&&isBoundedPortrait({...fields,portraitMode:selected.gender});
 const completeNeck=bounded&&usesCompleteThaiNeckBacking({...fields,portraitMode:selected.gender});
 const staged=selected.gender==='female'&&isStudioSkinWorkflowVersion(fields.studioSkinVersion);
 const retouchedSkin=staged&&[STUDIO_SKIN_RETOUCH_VERSION,STUDIO_SKIN_REFERENCE_VERSION,STUDIO_SKIN_WORKFLOW_VERSION].includes(fields.studioSkinVersion);
 const referenceSkin=staged&&[STUDIO_SKIN_REFERENCE_VERSION,STUDIO_SKIN_WORKFLOW_VERSION].includes(fields.studioSkinVersion);
 const continuousSkin=staged&&fields.studioSkinVersion===STUDIO_SKIN_WORKFLOW_VERSION;
 if(staged)await onStage('skin-base');
 const prepared=await prepareStudioSkinInput(input,fields,selected.gender),portrait=prepared.input;
 let prompt=productionPortraitPrompt(selected,fields.femaleEyeStyle,singlePass?{...fields,studioSkinVersion:ORIGINAL_PORTRAIT_AI_GUIDED_VERSION}:fields);
 if(chosen?.promptOnly){
  // Rewrite only the base wording before any same-customer identity crop is added.
  // No donor's face/image is ever sent for the new standard styles.
  prompt=prompt.replaceAll(/image 2/gi,'the selected built-in hairstyle description (not an input photograph)')
   .replaceAll('ภาพที่ 2','ข้อกำหนดทรงผมมาตรฐานที่เลือก');
 }
 if(!chosen&&selected.gender==='male'){
  prompt=prompt.replaceAll('Image 2','the new neat short haircut specified below').replace('เป็นทรงที่แนบในภาพที่ 2','เป็นผมสั้นสุภาพตามคำสั่งด้านล่าง');
  prompt+="\nMALE DEFAULT HAIRSTYLE: No second image is supplied. Create the following haircut instead of preserving source hair; this instruction overrides references to keeping the old haircut, fringe, parting or length. Keep the existing skin/cosmetics, neckline cutout, no-earrings and transparent-edge requirements.\nMALE INITIAL PORTRAIT — CONSISTENT NEAT SHORT HAIRCUT:\nFor EVERY customer-selected MALE first portrait, create a NEW neat professional short haircut, even if the source has long hair, thick bangs, a fringe covering the forehead/brows or an untidy style. Use the unchanged customer's skull and face to fit the cut. Keep the top short but naturally combable, lying close to the head with modest volume and individually resolved strands. Brush it gently back or slightly to one side, leaving the ENTIRE forehead and BOTH eyebrows uncovered. Do not require a central part or invent a tall quiff, pompadour, spiky crown, excessive thickness or a helmet-like wig.\nKeep both sides and the nape short with a soft natural taper; no skin-shaved sides, extreme high fade, harsh undercut, shaved line or decorative cut. Expose both complete ears. Keep the upper side hair above or discreetly behind the upper ear attachment, without dangling wisps, hanging strands, long sideburns or tails beside the cheek, below the ears or onto the neck. Remove obsolete original long/back hair and source fringe; reconstruct only previously hidden skin/ear regions according to the existing clean-ear policy. Use natural deep-black/charcoal variation and restrained photographic highlights, not flat painted black or metallic gloss.\nApply this grooming within the SAME initial portrait request. Preserve the original identity, facial geometry and proportions, eyes, eyebrows, nose, mouth, expression and asymmetry; do not masculinize, slim, stretch or mirror the face. Preserve the established skin treatment, pores, complexion, neck anatomy/coverage, lighting, framing and transparency. This overrides only conflicting SOURCE hairstyle, fringe, parting or volume retention for the MALE first portrait. It does not affect female portraits or subsequent local PNG hairstyle placement.";
 }else if(!chosen&&!bounded){
  prompt=prompt.replaceAll('Image 2','the compact gathered hairstyle specified below')
   .replace('เปลี่ยนเฉพาะทรงผมให้ตรงกับภาพที่ 2 ซึ่งเป็นทรงที่ผู้ใช้กดเลือก','รวบเก็บผมทั้งหมดให้สั้นกระชับแนบศีรษะ เปิดหูทั้งสองข้างและคอ ไม่มีผมยาวห้อยด้านหลัง')
   .replace(selectedHairPlacement(selected),'FEMALE DEFAULT GATHERED PLACEMENT: Collect and tuck ALL source hair lengths into one compact gathered silhouette close to the skull. No loose hair, long panels, ponytail or curtain may remain behind either ear or behind/beside the neck or shoulders. The upper-armpit maximum never authorizes hanging hair in this gathered default.');
  prompt+='\nFEMALE DEFAULT HAIRSTYLE — FULLY GATHERED: No hairstyle-reference image is supplied. The no-hairstyle-selected option REQUIRES neatly gathered, short-looking compact hair with both ears and the full neck exposed, regardless of whether Image 1 has long or short hair. Image 1 anchors the person, natural hair colour, hairline and parting where compatible with this gathering; it does NOT require retaining loose source lengths, fringe over the face, source volume or the source hairstyle. Keep the existing cosmetic finish, anatomy, neckline cutout and ear-jewellery removal requirements.\n';
 }
 const pickerGuide=Boolean(chosen?.id?.startsWith('seedream-')&&fields.hairReferenceVersion===HAIR_REFERENCE_VERSION);
 const catalogueGuide=pickerGuide||Boolean(chosen?.nativeFemaleGuide)||Boolean(maleTrialHairForId(chosen?.id));
 const reference=chosen&&!catalogueGuide&&!chosen.promptOnly?await readFile(chosen.referenceDirectory==='hair'?path.join(root,'public','assets','hair',chosen.file):path.join(root,'public','assets','seedream-hairstyles','references',chosen.file)):null;
 let hair=catalogueGuide?await loadCatalogueHairGuide(chosen.id,root):reference&&chosen?.referenceDirectory==='hair'?await prepareFreePngReference(reference,chosen.id):reference&&bounded&&!chosen.hidden?await prepareCatalogueHairOnly(reference,chosen.id,root):reference;
 const explicitIdentityBox=parsePortraitIdentityBox(fields.faceIdentityBox);
 const identityBox=explicitIdentityBox||(continuousSkin?studioReferenceIdentityBox(parseStudioSkinRequest(fields,selected.gender)):null);
 const identity=pickerGuide&&explicitIdentityBox?await portraitIdentityCrop(input,explicitIdentityBox):preparedMakeup?await sharp(input.buffer,{limitInputPixels:33554432}).rotate().resize({width:1024,height:1024,fit:'inside',withoutEnlargement:true}).png().toBuffer():await portraitIdentityCrop(portrait,identityBox);
 if(identity&&preparedMakeup)prompt+=`\nORIGINAL-UPLOAD IDENTITY ONLY — IMAGE ${hair?3:2}: This bounded PNG is the same untouched original upload, not a crop of prepared Image 1 or another person. Use it only for this person’s intrinsic facial geometry, real eye/lip shapes, expression and stable identifying marks. Do not restore its old wrinkles, roughness, acne, skin colour casts, shadows, oily highlights, source garment or source hairstyle. Prepared Image 1 supplies the completed clean skin/light, head scale, pose and framing. ${hair?'Image 2 alone supplies the selected hair design.':chosen?.promptOnly?'The selected built-in standard hairstyle text preset alone supplies hair design; the same-person identity crop provides identity only.':'The compact gathered default supplies the selected hair design.'} Keep the corrected skin/light and prepare the existing portrait/cutout without face substitution.\n`;
 else if(identity)prompt+=`\nUPLOADED-PERSON IDENTITY DETAIL — IMAGE ${hair?3:2}: ${referenceSkin?'This identity-detail image':'This last image'} is a close-up cropped directly from Image 1 in this same request, showing the SAME uploaded person, not another person or another hairstyle reference. Use it to retain this person's individual eye shapes and spacing, nose, mouth, cheeks, jaw/chin, stable marks and recognisable identity ${continuousSkin?'while normalizing residual colour casts, exposure and shadows continuously through all face/ear/neck skin, including brow heads, nose edges and mouth corners. Keep intrinsic anatomy and natural pigment; do not retain feature-shaped pale/grey/yellow patches. This crop is the same processed person and supplies identity detail only, never a different cosmetic palette or a target for preserving unwanted source illumination.':referenceSkin?'while adapting the full face/ear/neck exposure, colour casts and shadows to the target soft frontal guide, completing acne/wrinkle repair and preserving the original underlying complexion, lip pigment and intrinsic anatomy. This crop is an identity detail only, not a lighting or brightness target.':retouchedSkin?'while preserving identity, original lip pigment and the prepared complexion, completing any remaining acne/wrinkle removal, fine uniform pores and reduced skin highlights.':staged?'while retaining the already prepared skin, lip colour and lighting unchanged.':'while applying the requested cosmetic and lighting finish.'} Image 1 remains the authority for head scale, framing and overall pose; the magnified close-up must NOT enlarge the output head or change camera distance. ${hair?'Image 2 supplies HAIR DESIGN ONLY: never copy its face, skin, ears, skull or beauty proportions. The selected parting, fringe, cut length and silhouette still come only from Image 2.':'There is no separate hairstyle-reference image; do not treat this identity close-up as a new haircut request.'} Keep all existing skin/makeup, pose, neck, cutout and selected-hair instructions. This is one coherent generation of the same uploaded person; no face substitution.\n`;
 // Ignore legacy generated-makeup references, including requests from old clients.
 // Identity and skin are grounded in the uploaded image in every generation.
 if(!chosen&&selected.gender==='female'&&!bounded){
  prompt+=[
   '\nFINAL FEMALE DEFAULT — COMPACT FULLY GATHERED HAIR AND ROUND NECK BASE:',
   'REQUIRED GATHERED SILHOUETTE: Gather ALL hair neatly close to the existing skull so it looks short and compact from the front. Tuck every long end invisibly against the back of the skull ABOVE the nape, with NO visible bun, knot or dark hair bulge beside either side of the neck. No loose long hair, straight hanging panels, rear curtain, ponytail, braid tail or thin locks may remain behind either ear, jaw, neck or shoulder. Do not merely move long hair behind the ears or behind the neck: remove those visible hanging lengths from the final silhouette and replace their former exterior area with the temporary background. If the source is already short, keep it close and tidy without inventing longer lengths or a visible bun.',
   'OPEN EARS / FACE / NECK: Expose both complete natural ears, both ear attachments, the face outline and the full front and sides of the neck. Smooth the front and sides back into the gathered hair. No loose forehead pieces, temple tendrils, face-framing wisps, curled ear locks, cheek strands, nape tails or flyaways, even if present in Image 1. Keep the crown smooth and close to the natural skull silhouette, with realistic separated strands and restrained volume: no raised tuft, forelock, topknot, high bun, protruding rear bun, piled coil, hair ball or clump above the head. No painted cap or plastic wig.',
   'CONTINUOUS NECK / CLAVICLE SKIN: Keep the established upright, proportionate neck below the unchanged chin-to-neck attachment and the existing female neck-balance rules. Reconstruct matching opaque skin continuously from the lower face through the full neck and BOTH clavicles to a broad deep rounded U-shaped upper-chest skin base below BOTH complete clavicles, sufficient to overlap behind a wide open collar. Keep natural neck width, texture, shading and a smooth face-to-neck colour transition. The rounded base must have smoothly rounded sides and a broad curved bottom; its lower edge follows the wide ROUND-neck guide curve with a small hidden overlap across the upper sternum, always above breast fullness, cleavage and the upper armpit crease. It is not a V, pointed tip, triangular skin wedge, narrow taper or long central strip.',
   'IGNORE SOURCE COLLAR AS A SKIN BOUNDARY: Do not trace the source shirt collar, tie, lapels or V-shaped opening to decide where neck skin ends. Recover skin hidden by that source collar INSIDE the required deep wide upper-chest base, then remove the original garment outside/below that base. Retained neck/clavicle skin must be solid and continuous: no blue background, transparent gap, cut-out notch or V-shaped hole inside it. Do not fill a missing skin area with blue or transparency. Retain upper-chest coverage below both clavicles; no cleavage, breast contours, lower torso or outer shoulders. Remove every original shoulder contour line, neckline rim and detached sloping stroke. Do not stretch the face, shift the chin, enlarge the head or extend the neck unnaturally to cover the gap.',
   'SCOPED PRIORITY: This fully gathered default overrides conflicting source hairstyle, loose-length, fringe and volume retention, rear-placement and original-hair restoration wording ONLY for FEMALE requests with no new hairstyle selected. The deep wide upper-chest skin-base requirement takes priority over copying the source collar boundary. It does not authorize changing facial geometry, jaw/chin/ear anatomy, expression, brows, eyes, lips, stable marks, complexion, lighting, chosen makeup/natural finish, accepted makeup reference, camera scale or framing. Preserve the existing pose/neck-balance, garment-removal and cutout requirements. All selected catalogue hairstyles, male requests and local free PNG fitting remain unchanged. Before returning, inspect both neck sides for leftover hanging hair and inspect the whole rounded skin base for a pointed end or internal blue/transparent gap; resolve those defects within this same generation.\n'
  ].join('\n');
 }
 if(chosen?.referenceDirectory==='hair')prompt+=`
FINAL FREE PNG HAIR QUALITY — IMAGE 2 IS THE SELECTED TRANSPARENT HAIR ASSET:
Fit the exact selected PNG hairstyle to Image 1's existing head, hairline, forehead, ears and face proportions as one coherent photograph. Match Image 2's parting, fringe, braid if present, direction, density and silhouette without flipping the person or redesigning the cut. Adapt only the hair's placement and scale to the person's skull; do not narrow, lengthen, widen, reshape or replace the face, eyes, ears, jaw or head. Keep the hairstyle close to the natural scalp and balanced with the face and neck, without an oversized crown, helmet shape or excessive volume.
Create a continuous believable hairline with fine natural roots, realistic strand texture and lighting consistent with the original portrait. Blend the hair edge at the forehead and temples smoothly: no pasted-on wig, hard stencil edge, halo, gap, double hairline, mismatched colour, exaggerated shine or plastic texture. Preserve natural detail without introducing stray flyaways.
Remove the person's entire original hairstyle, even where it overlaps Image 2. Image 1 provides facial identity and fitting geometry only; no source hair remains. Do not invent loose wisps, temple strands, side locks, hanging nape hair, long back hair, ponytails, buns, ornaments or hair sections absent from the chosen design. Transparent space in Image 2 is not a request to complete extra hair. Keep the existing neck, original identity, facial proportions, skin finish, selected makeup, framing and separate outfit placement. For a short cut keep its actual short shape; for a gathered or braided cut keep the braid and gathering compact and close to the head. These free-PNG hair-specific instructions override conflicting generic long-hair or short-hair descriptions, without changing any other portrait rules.
`;
 if(chosen?.id==='hair-21')prompt+=`
FINAL CORRECTION FOR THIS SELECTED SIDE-PARTED GATHERED STYLE: From the front, show only the smooth, compact side-parted scalp hair in Image 2. Both sides end cleanly above or behind the ear; the entire sides of both ears and the background beside and below them are clear. Remove every detached strand beside the cheek or ear, every hanging tip behind the jaw, and any ponytail, bun, tail or dark patch on either side behind the neck. Replace removed hair with the same plain blue background, not a skin-coloured or dark blob. No source hairstyle may remain outside the selected silhouette. Keep the existing ears, face, jaw, neck and head scale exactly as specified. Retain fine natural roots and an unbroken soft hairline without a wig-like edge. This instruction takes priority over any lower reference tip or source hair in Image 1.
`;
 let outfit=null;
 if(!staged&&!originalAi&&selected.gender==='female'&&['korean-rosy-v1','soft-rosy-v1'].includes(fields.femaleEyeStyle)&&fields.outfitReferencePath){
  const file=checkedOutfitReferencePath(fields.outfitReferencePath);
  outfit=await sharp(await readFile(path.join(root,'public',file.slice(1)))).resize({width:englishBody?2048:1024,height:englishBody?2048:1024,fit:'inside',withoutEnlargement:true}).png().toBuffer();
  prompt+=`\nOUTFIT LIGHTING REFERENCE — IMAGE ${2+Number(Boolean(hair))+Number(Boolean(identity))}: This last image is the selected outfit, used ONLY to harmonize face/neck exposure, white balance and soft studio lighting with its fabric colour and illumination. Never copy a reference person's face, body, skin or hair. Do not generate the garment; preserve the established head/neck cutout for separate outfit composition. Apply ${fields.femaleEyeStyle==='soft-rosy-v1'?'SOFT ROSY V1':'KOREAN ROSY V1'} cosmetics in this same generation.\n`;
 }
 // The selected garment now informs the neck in Natural mode too; previously
 // only a generic U-shaped skin backing reached this generation.
 if(fields.neckOutfitReferencePath){
  const file=checkedOutfitReferencePath(fields.neckOutfitReferencePath);
  outfit=await sharp(await readFile(path.join(root,'public',file.slice(1)))).resize({width:englishBody?2048:1024,height:englishBody?2048:1024,fit:'inside',withoutEnlargement:true}).png().toBuffer();
  prompt+=`\nSELECTED COLLAR ALIGNMENT — IMAGE ${2+Number(Boolean(hair))+Number(Boolean(identity))}: This is the actual selected garment, a collar-geometry reference only. Locate the inner left and right collar edges, the collar opening and the central placket. Generate the neck centred on that placket, with its left and right visible outlines following clean, nearly straight continuous lines from the under-jaw attachments into the corresponding collar edges. No inward bow, hourglass waist, S-shaped neck side or deeply scooped curve beside the throat. Maintain sufficient skin width where the neck enters the collar; the collar must not expose a blue/transparent gap or make the head appear oversized. Keep the head level and the neck upright. Match the actual collar opening without changing the person's facial geometry or copying any donor head, skin or body. Do not generate this garment into the output; retain the full opaque wide/deep backing under it for separate composition. The reference aligns visible neck sides; it must not trim the backing into a collar-shaped notch.\n`;
 }
 if(!staged&&!originalAi&&selected.gender==='female'&&fields.femaleEyeStyle==='soft-rosy-v1')prompt+=SOFT_ROSY_COMPLETION_CHECK;
 let skinReference=null;
 if(referenceSkin){
  skinReference=await loadStudioSkinLightReference(root);
  prompt=prompt.replace('lighting consistent with the original portrait','lighting consistent with the target soft frontal studio light');
  prompt+=skinLightReferenceInstruction(2+Number(Boolean(hair))+Number(Boolean(identity))+Number(Boolean(outfit)));
 }
 if(originalAi)prompt=prompt.replaceAll('lighting consistent with the original portrait','lighting consistent with the soft frontal studio light specified above');
 if(originalAiV2){
  skinReference=await loadStudioSkinLightReference(root);
  prompt=originalAiTargetLightWording(prompt);
  const guideIndex=2+Number(Boolean(hair))+Number(Boolean(identity))+Number(Boolean(outfit));
  if(singlePass&&fields.femaleEyeStyle==='makeup'){
   // The Makeup-specific guide is appended once below, not mixed with legacy skin/texture targets.
  }else if(bounded)prompt+=`\nSKIN/LIGHT GUIDE — IMAGE ${guideIndex}: Identity-free skin material and soft-light reference only. Retain Image 1's repaired skin/light and continue it into ears/neck; never copy guide RGB, a face, grid or enlarged pores. The original identity image controls anatomy/expression only, never old skin marks, wrinkles, lighting or hairstyle.\n`;
  else prompt+=preparedNatural?naturalAiPreparedGuide(guideIndex):preparedMakeup?originalAiPreparedSkinGuideInstruction(guideIndex,fields.femaleEyeStyle):originalAiSkinGuideInstruction(guideIndex,fields.femaleEyeStyle||'natural');
  // Last authority, after all hair/default/identity scaffolding. This changes
  // lighting authority without authorizing face, hair or cutout reshaping.
  if(!bounded&&!(singlePass&&fields.femaleEyeStyle==='makeup'))prompt+='\n'+(preparedNatural?NATURAL_PREPARED_PRIORITY:preparedMakeup?ORIGINAL_AI_PREPARED_SKIN_PRIORITY:ORIGINAL_AI_TARGET_PRIORITY);
 }
 if(!preparedNatural&&needsNaturalClearSkin(fields)){prompt+='\n'+NATURAL_CLEAR_SKIN_PRIORITY;prompt=naturalSpotRepairPrompt(prompt,fields);}
 const compactHairBoard=Boolean(pickerGuide&&!chosen?.nativeFemaleGuide&&!chosen?.sharedMale&&['short','gathered'].includes(selectedHairDesign(chosen)?.kind));
 if(compactHairBoard)hair=await thaiCompactHairReference({selected:chosen,hair,root});
 if(pickerGuide)prompt+='\n'+(bounded?'':catalogueHairInstruction(chosen,selectedHairDesign(chosen)?.kind))+'\n'+PICKER_HAIR_PRIORITY;
 if(completeNeck)prompt=completeThaiNeckPrompt(prompt);
 prompt+='\n'+SOFT_HAIR_TEXTURE_POLICY+(completeNeck?'':'\n'+BALANCED_NECK_POLICY);
 let neckReference=null,neckShapeReference=null;
 if(bounded){prompt=prompt.replaceAll('and stable identifying marks','and expression').replaceAll('THE LAST IMAGE','THE SKIN/LIGHT BOARD');neckReference=await loadNeckBackingGuide(root);const index=2+Number(Boolean(hair))+Number(Boolean(identity))+Number(Boolean(outfit))+Number(Boolean(skinReference));if(completeNeck)prompt+=completeThaiNeckGuideInstruction(index);else{neckShapeReference=await loadVisibleNeckGuide(root);prompt+=neckBackingGuideInstruction(index)+visibleNeckGuideInstruction(index+1)+'\n'+BOUNDED_PORTRAIT_PRIORITY;}}
 if(bounded&&!completeNeck)prompt=requireNewStraightNeck(prompt);
 let compositionReference=null;
 if(englishBody){
  if(!outfit)throw Error('Select an outfit before processing.');
  if(fields.preserveHairJobId&&!currentHair)throw Error('Previous hairstyle reference is unavailable.');
  if(fields.keepCurrentHair==='1'&&currentHair)hair=await sharp(currentHair,{limitInputPixels:33554432}).resize({width:1024,height:1024,fit:'inside',withoutEnlargement:true}).flatten({background:'#356bd8'}).png().toBuffer();
  compositionReference=await createEnglishBodyLayout(outfit);
  prompt=englishBodyPortraitPrompt({layoutIndex:3+Number(Boolean(hair))+Number(Boolean(identity))+Number(Boolean(skinReference)),gender:selected.gender,keepCurrentHair:fields.keepCurrentHair==='1',hairIndex:hair?2:null,identityIndex:identity?2+Number(Boolean(hair)):null,outfitIndex:2+Number(Boolean(hair))+Number(Boolean(identity)),skinIndex:skinReference?3+Number(Boolean(hair))+Number(Boolean(identity)):null});
 }
 let generationInput=portrait;
 if(preparedMakeup){
  await onStage('skin-prepare');
  const preparedSkin=await requestPortrait({key,prompt:bounded?boundedPortraitPreparationPrompt():preparedNatural?naturalAiPreparationPrompt():originalAiClothedSkinPreparationPrompt(),size:PORTRAIT_AI_OUTPUT_SIZE,portrait:input.buffer,portraitMime:input.mimetype,skinReference});
  if(!preparedSkin?.png?.length)throw Object.assign(Error('สร้างรูปเมคอัพไม่สำเร็จ เก็บงานเดิมไว้'),{code:'original_makeup_prepare_invalid'});
  generationInput={...portrait,buffer:preparedSkin.png,mimetype:'image/png'};
 }
 // Only an explicit compact replacement uses the identity-only canvas. Legacy
 // prepared skin stages and current-hair requests remain on their original path.
 if(!preparedMakeup&&!staged){
  const cleanInput=await compactHairIdentityCanvas(generationInput,explicitIdentityBox,chosen,{keepCurrentHair:fields.keepCurrentHair==='1'});
  if(cleanInput!==generationInput){generationInput=cleanInput;prompt+='\n'+COMPACT_IDENTITY_CANVAS_INSTRUCTION;}
 }
 if(completeNeck)generationInput=await prepareThaiNeckCanvas(generationInput,explicitIdentityBox);
 let makeupStudioReference=null;
 if(singlePass&&fields.femaleEyeStyle==='makeup'){
  // Reuse an existing board; otherwise append it after all existing images.
  if(skinReference)prompt+=makeupStudioReferenceInstruction(2+Number(Boolean(hair))+Number(Boolean(identity))+Number(Boolean(outfit)));
  else{
   makeupStudioReference=await loadMakeupStudioReference(root);
   if(makeupStudioReference)prompt+=makeupStudioReferenceInstruction(2+[hair,identity,outfit,neckReference,neckShapeReference,compositionReference].filter(Boolean).length);
  }
 }
 if(singlePass){
  if(fields.femaleEyeStyle==='makeup')prompt+=onePassMakeupPriority(false);
  prompt+=onePassSkinQualityPriority(fields.femaleEyeStyle,false);
 }
 if(requestedMaleAuto)prompt+='\n'+englishProfessionalDefaultHair('male');
 prompt+=femaleHairLightnessInstruction(selected.gender,{keepCurrentHair:fields.keepCurrentHair==='1'});
 // Last hair-only authority after cosmetics and hairstyle/default instructions.
 prompt+='\n'+VISIBLE_NAPE_BUN_PROHIBITION;
 if(singlePass&&fields.femaleEyeStyle==='makeup'&&selected.gender==='female')prompt+='\n'+FINAL_SELECTED_MAKEUP_DELIVERY_AUDIT;
 prompt+='\n'+selectedHairBoundaryInstruction(chosen,{portraitMode:selected.gender,english:englishBody,keepCurrentHair:fields.keepCurrentHair==='1',referenceBoard:compactHairBoard});
 if(chosen?.promptOnly)prompt+='\nFINAL INTERNAL PRESET LOCK: Apply the chosen standard hairstyle with low natural crown and centered part, no other hairstyle-reference image. Do not alter the uploaded customer face, expression, eyes, nose, lips, ears, jaw, scalp height, head size, natural facial proportions, skin, garment or framing. Keep any long lengths behind both shoulders; do not create hair on the outfit. This final hairstyle-only rule overrides generic reference-image terminology.';
 await onStage('generation');
 let result=await requestPortrait({key,prompt,size:PORTRAIT_AI_OUTPUT_SIZE,portrait:generationInput.buffer,portraitMime:generationInput.mimetype,hair,identity,...(outfit?{outfit}:{}),...(skinReference?{skinReference}:{}),...(neckReference?{neckReference}:{}),...(neckShapeReference?{neckShapeReference}:{}),...(compositionReference?{compositionReference}:{}),...(makeupStudioReference?{makeupStudioReference}:{})});
 if(preparedMakeup&&!result?.png?.length)throw Object.assign(Error('สร้างรูปเมคอัพไม่สำเร็จ เก็บงานเดิมไว้'),{code:'original_makeup_finish_invalid'});
 if(!englishBody&&fields.studioSkinVersion===ORIGINAL_PORTRAIT_AI_POST_POLISH_VERSION&&needsOriginalAiSkinPolish({...fields,portraitMode:selected.gender})){
  await onStage('skin-finish');
  // Identity conditioning is an encoding/size conversion of the immutable
  // upload only. No source retouch, crop, skin blend or generated-face guide.
  const sourceIdentity=await sharp(input.buffer,{limitInputPixels:33554432}).rotate().resize({width:1024,height:1024,fit:'inside',withoutEnlargement:true}).png().toBuffer();
  const polished=await requestPortrait({key,prompt:originalAiMakeupSkinPolishPrompt(fields.femaleEyeStyle),size:PORTRAIT_AI_OUTPUT_SIZE,portrait:result.png,portraitMime:'image/png',identity:sourceIdentity,skinReference});
  if(!polished?.png?.length)throw Object.assign(Error('สร้างรูปเมคอัพไม่สำเร็จ เก็บงานเดิมไว้'),{code:'original_makeup_polish_invalid'});
  result=polished;
 }
 await onStage('matting');
 const matted=await removeBackground(result.png);
 await onStage('edges');
 // Preserve the complete AI clothed portrait matte; blue fabric must not
 // be flood-deleted as if it were the temporary background.
 const {png:transparent,alpha}=englishBody?await preserveEnglishPortraitMatte(matted):await cleanTrialCutoutEdges(matted);
 if(!alpha||alpha.min>=250||alpha.max<=5)throw Error('แยกพื้นหลังโปร่งใสไม่สำเร็จ กรุณาลองใหม่');
 if(selectedSingleMakeup&&!singlePass){
  await onStage('makeup');
  return createAiMakeupVariant(transparent,{key,requestPortrait,preserveOutfit:englishBody});
 }
 if(isAiMakeupPairVersion(fields.femaleFinishPair)&&selected.gender==='female'){
  await onStage('makeup');
  const makeup=await createAiMakeupVariant(transparent,{key,requestPortrait,preserveOutfit:englishBody});
  if(typeof onMakeupVariant!=='function')throw Error('ระบบเก็บภาพแต่งหน้ายังไม่พร้อม');
  await onMakeupVariant(makeup);
 }
 return transparent;
}
// Thai-only postprocessing. The old v3 algorithm is retained for recovery of
// already submitted jobs; new v4 jobs follow the actual shoulder silhouette
// rather than erasing *every* pixel below a horizontal y coordinate.
export async function shieldThaiNativeUniformFront(portrait,{nativeForeground,shoulderTopY,collarTopY,centerX,shoulderSpan}={}, {legacy=false,necklineProtected=false}={}){
 if(!Buffer.isBuffer(nativeForeground))throw Error('Thai uniform foreground missing');
 const {data:source,info}=await sharp(portrait).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 if(info.channels!==4||!info.width||!info.height)throw Error('Invalid Thai portrait pixels');
 const W=info.width,H=info.height;
 const garmentMeta=await sharp(nativeForeground).metadata();
 if(!garmentMeta.width||!garmentMeta.height)throw Error('Invalid native uniform pixels');
 const native=await sharp(nativeForeground).resize(W,H,{fit:'fill',kernel:'lanczos3'}).ensureAlpha().raw().toBuffer();
 const image=Buffer.from(source),geometryScaleY=H/garmentMeta.height,geometryScaleX=W/garmentMeta.width;
 const shoulder=Math.max(0,Math.min(H,Math.floor(shoulderTopY*geometryScaleY)));
 const collar=collarTopY*geometryScaleY,centre=centerX*geometryScaleX;
 const spanX=shoulderSpan*geometryScaleX,spanY=shoulderSpan*geometryScaleY;
 if(![shoulder,collar,centre,spanX,spanY].every(Number.isFinite)||spanX<8||spanY<8)throw Error('Invalid native uniform placement geometry');
 let nativePixels=0;
 if(necklineProtected){
  // V5: A native garment asset is an authority for jacket sides, NOT for
  // the skin, shirt collar or knot of the tie. Keep the complete original
  // AI neckline/collar/chest pixels; feather the boundary smoothly into
  // native fabric on the left/right. Never use a global horizontal hair cut.
  const clamp01=n=>Math.max(0,Math.min(1,n));
  const protectedHalf=spanX*.255;
  const protectedBottom=collar+spanY*.36;
  const featherX=Math.max(6,Math.round(spanX*.065));
  const featherY=Math.max(6,Math.round(spanY*.065));
  const fadeLength=Math.max(10,Math.round(spanY*.09));
  const columnTop=new Int32Array(W).fill(H);
  for(let x=0;x<W;x++)for(let y=shoulder;y<H;y++){
   if(native[(y*W+x)*4+3]>=128){columnTop[x]=y;break}
  }
  for(let y=shoulder;y<H;y++)for(let x=0;x<W;x++){
   const i=(y*W+x)*4,dx=Math.abs(x-centre),alpha=native[i+3]/255;
   // Product of both smooth coverages avoids L-shaped cuts; all pixels in
   // the central collar and neckline stay EXACTLY as the AI generated them.
   const protectX=clamp01((protectedHalf+featherX-dx)/featherX);
   const protectY=clamp01((protectedBottom+featherY-y)/featherY);
   const keepNeck=protectX*protectY;
   const cover=alpha*(1-keepNeck);
   if(cover>0){
    const srcAlpha=image[i+3]/255,outAlpha=cover+srcAlpha*(1-cover);
    for(let k=0;k<3;k++)image[i+k]=outAlpha>0?Math.round((native[i+k]*cover+image[i+k]*srcAlpha*(1-cover))/outAlpha):0;
    image[i+3]=Math.round(outAlpha*255);
    nativePixels++;
   }else if(keepNeck<1&&alpha===0){
    // Only side-of-garment strands are gradually faded below their own
    // shoulder boundary, not cut at the shoulderTopY guide.
    const edge=columnTop[x]<H?columnTop[x]:Math.max(shoulder+spanY*.14,collar+spanY*.05);
    if(y>=edge){
     const fade=clamp01((y-edge)/fadeLength)*(1-keepNeck);
     image[i+3]=Math.round(image[i+3]*(1-fade));
    }
   }
  }
 }else if(legacy){
  // Preserve the exact v3 procedure for historical queued/recoverable jobs.
  const safeNeckHalf=spanX*.145,neckBottom=collar+spanY*.27;
  for(let y=shoulder;y<H;y++){
   const neckOpening=y<=neckBottom;
   for(let x=0;x<W;x++){
    const i=(y*W+x)*4,alpha=native[i+3];
    if(alpha){
     image[i]=native[i];image[i+1]=native[i+1];image[i+2]=native[i+2];image[i+3]=alpha;
     nativePixels++;
    }else if(!(neckOpening&&Math.abs(x-centre)<=safeNeckHalf))image[i+3]=0;
   }
  }
 }else{
  // Detect each column's OWN first opaque garment pixel: epaulettes and lapels
  // have sloping boundaries. Never decapitate a long hairstyle at one global y.
  const columnTop=new Int32Array(W).fill(H);
  for(let x=0;x<W;x++)for(let y=shoulder;y<H;y++){
   if(native[(y*W+x)*4+3]>=128){columnTop[x]=y;break}
  }
  const neckHalf=spanX*.20;
  const neckBottom=collar+spanY*.16;
  const seamFeather=Math.max(4,Math.round(spanY*.035));
  const outerFade=Math.max(8,Math.round(spanY*.07));
  for(let y=shoulder;y<H;y++)for(let x=0;x<W;x++){
   const i=(y*W+x)*4,alpha=native[i+3];
   const dx=Math.abs(x-centre);
   // Keep the AI's natural neck, under-chin skin and collar opening. The
   // template may contain a cyan/blue cutout guide along that edge, which must
   // NEVER be pasted onto skin. Feather the protection boundary, not the face.
   const insideX=(neckHalf-dx)/seamFeather;
   const insideY=(neckBottom-y)/seamFeather;
   const neckProtection=Math.max(0,Math.min(1,Math.min(insideX,insideY)));
   const cover=alpha/255*(1-neckProtection);
   if(cover>0){
    const srcAlpha=image[i+3]/255,outAlpha=cover+srcAlpha*(1-cover);
    for(let k=0;k<3;k++)image[i+k]=outAlpha>0?Math.round((native[i+k]*cover+image[i+k]*srcAlpha*(1-cover))/outAlpha):0;
    image[i+3]=Math.round(outAlpha*255);
    nativePixels++;
   }else if(neckProtection<1){
    const top=columnTop[x];
    // Outside the garment, taper stray hair gradually once the local
    // shoulder edge has arrived. In columns with actual garment, preserve
    // hair UNTIL that shoulder edge instead of chopping it off earlier.
    const outside=top<H?top:Math.max(shoulder+spanY*.14,collar+spanY*.05);
    if(y>=outside){
     const fade=Math.max(0,Math.min(1,(y-outside)/outerFade));
     image[i+3]=Math.round(image[i+3]*(1-fade*(1-neckProtection)));
    }
   }
  }
 }
 if(nativePixels<Math.max(64,W*H*.03))throw Error('Native uniform foreground coverage is unexpectedly small');
 return sharp(image,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
}

async function processEnglishStudioPortrait({input,fields,root,removeBackground,key,onStage,onMakeupVariant,currentHair,requestPortrait,chosen,selected,selectedSingleMakeup=false,singlePass=false}){
 let measuredGarmentProportions=null;
 const wholeHeadGuide=usesThaiWholeHeadGuide(fields)?{version:fields.thaiWholeHeadGuideVersion,...(usesThaiCameraPhotography(fields)?{onGarmentMeasured:value=>{measuredGarmentProportions=value}}:{})}:null;
 const thaiEnglishMakeupHead=usesThaiEnglishMakeupHead(fields,selected.gender);
 const newThaiNeck=usesThaiNewNeck(fields,selected.gender);
 const garmentNeck=usesThaiGarmentNeck(fields,selected.gender);
 const frontalPose=usesThaiFrontalPose(fields,selected.gender);
 const selectedRearHair=usesThaiSelectedRearHair(fields,selected.gender);
 // Reuse the actual English female Makeup Image 1 builder and head policy.
 // Thai wardrobe, hair and result placement stay in their existing paths.
 if(thaiEnglishMakeupHead)fields={...fields,englishStudioFinishVersion:ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION};
 const headOnly=isEnglishHeadPortrait(fields);
 const templateBody=isEnglishTemplateBody(fields);
 const thaiSingleAi=!wholeHeadGuide&&!thaiEnglishMakeupHead&&(usesThaiSingleAiOutfit(fields)||usesThaiBodyGeometry(fields));
 const file=checkedOutfitReferencePath(fields.neckOutfitReferencePath);
 const keepCurrentHair=fields.keepCurrentHair==='1';
 if(fields.preserveHairJobId&&!currentHair)throw Error('Previous hairstyle reference is unavailable.');
 const identityBox=parsePortraitIdentityBox(fields.faceIdentityBox);
 const fit=!keepCurrentHair&&chosen?parseEnglishHairFit(fields.englishHairFit):null;
 // Outfit, original identity and hairstyle guides are independent sharp/file
 // operations. Prepare them concurrently; the returned PNG bytes, prompt
 // order, model calls and generated pixel content are completely unchanged.
 let originalOutfit=null;
 const outfitTask=(async()=>{
  if(headOnly){await access(path.join(root,'public',file.slice(1)));return null}
  originalOutfit=await prepareThaiNecklineReference(await readFile(path.join(root,'public',thaiCollarlessOutfitPath(fields,file).slice(1))),fields);
  return sharp(originalOutfit).resize({width:2048,height:2048,fit:'inside',withoutEnlargement:true}).png().toBuffer();
 })();
 const hairTask=(async()=>{
  if(isThaiOutfitAi(fields)&&fields.thaiOutfitAppearanceVersion!=='th-full-outfit-english-renderer-v6'&&keepCurrentHair&&!currentHair)return sharp(input.buffer).rotate().resize({width:1024,height:1536,fit:'inside',withoutEnlargement:true}).png().toBuffer();
  if(keepCurrentHair&&currentHair)return sharp(currentHair,{limitInputPixels:33554432}).resize({width:1024,height:1024,fit:'inside',withoutEnlargement:true}).flatten({background:'#356bd8'}).png().toBuffer();
  if(!chosen)return null;
  if(chosen.nativeFemaleGuide||maleTrialHairForId(chosen.id)||chosen.id.startsWith('seedream-')&&fields.hairReferenceVersion===HAIR_REFERENCE_VERSION)return loadCatalogueHairGuide(chosen.id,root);
  const buffer=await readFile(chosen.referenceDirectory==='hair'?path.join(root,'public/assets/hair',chosen.file):path.join(root,'public/assets/seedream-hairstyles/references',chosen.file));
  return chosen.referenceDirectory==='hair'?prepareFreePngReference(buffer,chosen.id):buffer;
 })();
 // English female AI Picks still receives the ORIGINAL uploaded hairstyle.
 const autoHairTask=templateBody&&selected.gender==='female'&&!chosen&&!keepCurrentHair
  ?sharp(input.buffer,{limitInputPixels:33554432}).rotate().resize({width:1024,height:1536,fit:'inside',withoutEnlargement:true}).png().toBuffer()
  :Promise.resolve(null);
 const identityTask=(async()=>{
  const originalIdentity=await portraitIdentityCrop(input,identityBox);
  return templateBody&&!originalIdentity
   ?sharp(input.buffer).rotate().resize({width:1536,height:1536,fit:'inside',withoutEnlargement:true}).png().toBuffer()
   :originalIdentity;
 })();
 const [outfit,hair,autoFemaleHairSource,identity]=await Promise.all([outfitTask,hairTask,autoHairTask,identityTask]);
 const [preparedVisualHairReference,hairPlacementReference]=await Promise.all([
  chosen&&!keepCurrentHair?(isThaiOutfitAi(fields)&&fields.thaiCollarlessVersion===THAI_COLLARLESS_VERSION&&fields.hairReferenceVersion===HAIR_REFERENCE_VERSION?thaiCompactHairReference({selected:chosen,hair,root}):englishSelectedHairReference({selected:chosen,hair,root})):Promise.resolve(hair||autoFemaleHairSource),
  fit&&!(isThaiOutfitAi(fields)&&fields.thaiCollarlessVersion===THAI_COLLARLESS_VERSION&&selectedHairDesign(chosen)?.kind==='long')?createEnglishHairFitGuide({fit,hair,selected:chosen,root}):Promise.resolve(null)
 ]);
 const visualHairReference=isThaiOutfitAi(fields)&&fields.thaiCollarlessVersion===THAI_COLLARLESS_VERSION&&!keepCurrentHair?await thaiRearHairReference({selected:chosen,hair:preparedVisualHairReference,root}):preparedVisualHairReference;
 const thaiCalibrated=templateBody&&!wholeHeadGuide&&!thaiEnglishMakeupHead&&!thaiSingleAi&&usesThaiCalibratedHead(fields);
 const thaiAdaptive=templateBody&&!wholeHeadGuide&&!thaiEnglishMakeupHead&&!thaiSingleAi&&usesThaiAdaptiveHead(fields);
 const thaiFace=thaiAdaptive?parseThaiAdaptiveFace(fields.thaiAdaptiveFaceGeometry,{required:true}):null;
 const identityLayout=!wholeHeadGuide&&!frontalPose&&!thaiSingleAi&&usesEnglishIdentityLayout(fields)&&Boolean(identityBox&&identity);
 const identityReference=wholeHeadGuide?(identity||input.buffer):identityLayout?null:identity;
 // Only NEW English female v2 jobs receive the better-proportioned head.
 // Existing v1 female, v9 female and all male jobs use their original guide.
 const balancedFemale=templateBody&&selected.gender==='female'&&fields.englishStudioFinishVersion===ENGLISH_FEMALE_BALANCED_PROPORTION_VERSION;
 const matchedFemale=templateBody&&selected.gender==='female'&&fields.englishStudioFinishVersion===ENGLISH_FEMALE_MATCHED_PROPORTION_VERSION;
 const legacyV9=templateBody&&fields.englishStudioFinishVersion===ENGLISH_TEMPLATE_BODY_FINISH_VERSION;
 const newEnglishProfile=balancedFemale?ENGLISH_FEMALE_BALANCED_PROPORTION_PROFILE:matchedFemale?ENGLISH_FEMALE_MATCHED_PROPORTION_PROFILE:legacyV9?(selected.gender==='male'?ENGLISH_MALE_TEMPLATE_PROPORTION_PROFILE:ENGLISH_TEMPLATE_PROPORTION_PROFILE):null;
 const legacyV8Profile=templateBody&&fields.englishStudioFinishVersion==='en-body-proportion-lock-v8'?{identityHeadScale:.84,chinToCollar:.045,neckToShoulder:.24,chestToShoulder:.42}:null;
 // V11 derives the head guide from this PHOTO's measured facial shape and
 // actual identity crop. Shoulder/collar geometry still comes from the
 // immutable native garment. Older Thai V9/V10 and English are unchanged.
 const identityCrop=thaiAdaptive&&identity?await sharp(identity).metadata():null;
 const layoutProfile=thaiAdaptive
  ?thaiAdaptiveHeadProfile(selected.gender,thaiFace,identityCrop.height/identityCrop.width)
  :thaiCalibrated?thaiOutfitCalibratedProfile(selected.gender,fields.thaiOutfitAppearanceVersion)
  :newEnglishProfile||legacyV8Profile;
 const identityHeadScale=(thaiCalibrated||thaiAdaptive)?layoutProfile.identityHeadScale:fields.englishStudioFinishVersion==='en-fixed-face-scale-pair-v6'?.70:fields.englishStudioFinishVersion==='en-outfit-proportional-head-v7'?.75:legacyV8Profile?.identityHeadScale??newEnglishProfile?.identityHeadScale??ENGLISH_TEMPLATE_PROPORTION_PROFILE.identityHeadScale;
 const frontShield=!usesThaiAiGarmentOnly(fields)&&requiresThaiNativeFrontShield(fields)&&templateBody&&!headOnly&&!thaiSingleAi;
 let layoutOptions=identityLayout?{headScale:identityHeadScale,identity,canvasWidth:1824,profile:layoutProfile,...(thaiCalibrated||thaiAdaptive?{fixedIdentityEnvelope:true}:{}),...(thaiAdaptive?{stableGarmentFrame:true}:{})}:layoutProfile?{profile:layoutProfile}:undefined;
 // Thai v7 generates a single coherent garment/neck directly from the
 // immutable uploaded photo and a separate outfit reference. No pre-AI
 // composition of a surrogate neck, copied face, or PNG clothing is sent.
 if(frontalPose)layoutOptions={headScale:identityHeadScale,identity,canvasWidth:1824,profile:layoutProfile,poseOnlyHead:true};
 if(newThaiNeck)layoutOptions={...(layoutOptions||{}),...(garmentNeck?{garmentBalancedNeck:true}:{neckHeadRatio:THAI_NEW_NECK_GAP})};
 if((selectedRearHair||wholeHeadGuide)&&chosen&&!keepCurrentHair){const rearHairGuide=await selectedRearLayoutHair({selected:chosen,hair,root});if(rearHairGuide)layoutOptions={...(layoutOptions||{}),rearHairGuide};}
 if(wholeHeadGuide)layoutOptions={...(layoutOptions||{}),identity,headScale:identityHeadScale,canvasWidth:1824,wholeHeadGuide,...(usesCropIndependentWholeHead(fields.thaiWholeHeadGuideVersion)?{fixedIdentityEnvelope:true}:{}),poseOnlyHead:true,garmentBalancedNeck:true,stableGarmentFrame:!thaiEnglishMakeupHead};
 if(usesThaiPortraitPolish(fields))layoutOptions={...(layoutOptions||{}),headOnlyScale:THAI_PORTRAIT_HEAD_SCALE};
 let measuredCollarContext=null;
 const collarContext=usesThaiCollarContext(fields)?{template:file,onMeasured:value=>{measuredCollarContext=value}}:null;
 if(collarContext)layoutOptions={...(layoutOptions||{}),collarContext};
 const layoutResult=headOnly||thaiSingleAi?null:await createEnglishBodyLayout(outfit,frontShield?{...(layoutOptions||{}),returnNativeForeground:true}:layoutOptions);
 const compositionReference=frontShield?layoutResult.composition:layoutResult;
 const nativeFrontGeometry=frontShield?layoutResult:null;
 const outfitIndex=2+Number(Boolean(visualHairReference))+Number(Boolean(identityReference)),hairFitIndex=hairPlacementReference?outfitIndex+Number(!headOnly):null;
 const refs={gender:selected.gender,keepCurrentHair,selectedHairKind:keepCurrentHair?null:chosen?selectedHairDesign(chosen)?.kind:selected.gender==='male'?'short':null,hairIndex:hair?2:null,autoHairSourceIndex:!keepCurrentHair&&!chosen&&selected.gender==='female'?(autoFemaleHairSource?2:1):null,identityIndex:identityLayout?1:identityReference?2+Number(Boolean(visualHairReference)):null,hairFitIndex,hairGuidance:(headOnly||templateBody)&&!keepCurrentHair&&chosen?(templateBody?selectedHairInstruction(chosen)+'\n':'')+catalogueHairInstruction(chosen,selectedHairDesign(chosen)?.kind)+'\n'+PICKER_HAIR_PRIORITY+'\n'+SOFT_HAIR_TEXTURE_POLICY:''};
 const makeupFinish=singlePass&&fields.femaleEyeStyle==='makeup';
 let prompt=thaiSingleAi?englishBodyPortraitPrompt({...refs,outfitIndex,layoutIndex:null,naturalSkinPolicy:makeupFinish?SINGLE_PASS_MAKEUP_APPEARANCE_CONTEXT:englishNaturalStudioSkin(),scalpFitPolicy:keepCurrentHair?'':ENGLISH_SCALP_ATTACHMENT_POLICY}):templateBody?englishTemplateBodyPrompt({...refs,outfitIndex,identityLayout,proportionLock:Boolean(layoutProfile),naturalHeadNeck:Boolean(newEnglishProfile)&&!thaiCalibrated&&!thaiAdaptive,maleBodyBalance:Boolean(legacyV9&&selected.gender==='male')&&!thaiCalibrated&&!thaiAdaptive,femaleBodyBalance:matchedFemale&&!thaiCalibrated&&!thaiAdaptive,femaleBalancedHead:balancedFemale&&!thaiCalibrated&&!thaiAdaptive,makeupFinish,wholeHeadGuide:Boolean(wholeHeadGuide)}):headOnly?englishHeadPortraitPrompt({...refs,makeupFinish}):englishBodyPortraitPrompt({...refs,outfitIndex,layoutIndex:outfitIndex+1+Number(Boolean(hairPlacementReference)),naturalSkinPolicy:makeupFinish?SINGLE_PASS_MAKEUP_APPEARANCE_CONTEXT:englishNaturalStudioSkin(),scalpFitPolicy:keepCurrentHair?'':ENGLISH_SCALP_ATTACHMENT_POLICY});
 prompt+=femaleHairLightnessInstruction(selected.gender,{keepCurrentHair});
 let outfitDetailReference=!headOnly&&fields.englishOutfitFidelityVersion===ENGLISH_OUTFIT_FIDELITY_VERSION?await createEnglishOutfitDetailReference(originalOutfit):null;
 const collarless=usesThaiCollarlessNeckline(fields);
 if(collarless&&!usesThaiAiGarmentOnly(fields))outfitDetailReference=await addThaiCollarlessReference(outfitDetailReference,root,usesThaiCollarlessPrimary(fields)?originalOutfit:null);
 const makeupStudioReference=makeupFinish?await loadMakeupStudioReference(root):null;
 if(makeupStudioReference)prompt+=makeupStudioReferenceInstruction(2+[visualHairReference,identityReference,outfit,hairPlacementReference,!templateBody&&compositionReference].filter(Boolean).length);
 if(singlePass){
  if(fields.femaleEyeStyle==='makeup')prompt+=onePassMakeupPriority(true);
  prompt+=onePassSkinQualityPriority(fields.femaleEyeStyle,true);
 }
 // Template-body already uses a face-only composition. For the head-only and
 // older non-template routes, remove obsolete source hair from Image 1 too.
 const englishGenerationInput=templateBody?input:await compactHairIdentityCanvas(input,identityBox,chosen,{keepCurrentHair});
 if(englishGenerationInput!==input)prompt+='\n'+COMPACT_IDENTITY_CANVAS_INSTRUCTION;
 // Apply the same last hair-only rule to English women/men and AI Picks.
 prompt+='\n'+VISIBLE_NAPE_BUN_PROHIBITION;
 prompt+='\n'+selectedHairBoundaryInstruction(chosen,{portraitMode:selected.gender,english:true,keepCurrentHair,referenceBoard:chosen?.interfaceLanguage==='en'&&!keepCurrentHair});
 const outfitDetailIndex=2+[visualHairReference,identityReference,outfit,hairPlacementReference,!templateBody&&compositionReference,makeupStudioReference].filter(Boolean).length;
 if(outfitDetailReference)prompt+=englishOutfitFidelityInstruction(outfitIndex,outfitDetailIndex);
 // Thai-only final priority: make the selected native garment colour the authority
 // and move genuine long hair behind the shoulders, never across the jacket.
 if(usesThaiHistoricOutfitPrompt(fields))prompt+=thaiOutfitAppearanceInstruction({outfitIndex,detailIndex:outfitDetailIndex});
 if(usesThaiEnglishParityOutfit(fields))prompt+=thaiEnglishParityRearHairInstruction();
 // Thai v9 adjusts the composition guide, not generated pixels. An additional
 // final camera instruction keeps source selfie zoom from overriding the guide.
 if(thaiCalibrated)prompt+=thaiCalibratedHeadInstruction(selected.gender,fields.thaiOutfitAppearanceVersion);
 if(thaiAdaptive)prompt+=thaiAdaptiveProportionInstruction(layoutProfile,thaiFace);
 if(usesThaiIdentityLockedHead(fields))prompt+=thaiIdentityLockInstruction();
 if(usesThaiFaceShapeLock(fields))prompt+=thaiFaceShapeLockInstruction();
 if(usesThaiSingleCollar(fields))prompt+=thaiSingleCollarInstruction(outfitIndex);
 if(thaiSingleAi)prompt+=`
 THAI FULL-OUTFIT V8 — REAL-SOURCE GEOMETRY, ONE GARMENT:
 No mannequin, composited head, scale template or separate neck photo was supplied. Any instruction above asking to copy or shrink an unseen composition guide is inapplicable. Infer a real frontal head, neck, shoulder and torso from the ORIGINAL person's identity and the selected garment; do not carry over the uploaded image's crop size or selfie perspective. The generated portrait must keep the entire real face, natural hair crown, both full shoulders and the selected garment to its lower edge, all at one camera distance.
${usesUnifiedThaiBodyGeometry(fields)?'':` PROPORTION CHECK: Measure cheek-to-cheek width against the complete clothed shoulder span IN THE FINAL OUTPUT, not against the source photo crop or empty garment margins. Target a natural photographic face-to-shoulder width around 0.34 (allow roughly 0.32 to 0.38 for individual anatomy and garment type). Maintain a natural face height and a compact supporting neck. Never enlarge just the head to fill the frame, never enlarge the garment while leaving the head tiny, and never stretch the body or face. Use the real shoulder width of the garment, not its transparent PNG canvas width. Keep shoulder ends level and body centred.`}
 NECK JOIN: The chin, visible skin neck, one inner shirt collar, one tie knot and jacket lapels belong to the SAME single finished body. No doubled collar edge, pasted neck band, old shirt remnant, second tie or repeated shirt outline. Reconstruct clothing below the chin afresh from Image ${outfitIndex}.
 THAI FULL-OUTFIT V7 — ONE GENERATED GARMENT, NO SURROGATE COLLAR:
 Image 1 is the uploaded PERSON, not a composited body or outfit. It supplies facial identity, expression and natural head/skin detail ONLY. Any shirt, collar, necktie, jacket, insignia or garment visible in Image 1 belongs to the OLD clothing and must be completely replaced below the chin; none may remain as an underlayer, double seam or extra collar.
 Image ${outfitIndex} is the sole authority for the NEW outfit. Render its jacket, shoulder boards, inner shirt collar, shirt front and necktie together as ONE continuous physical garment on the same person. Only the single shirt collar in that reference may meet the base of the natural neck; only one tie knot and one pair of lapels. Do not retain, duplicate, stack, shadow-trace or echo old necklines or lapels from Image 1 or other references. The selected new shirt collar must be the only visible shirt collar. Keep the uploaded person's face unchanged and seat a natural neck into this one garment. The hair stays behind the opaque clothing.
 Generate the COMPLETE portrait in this SINGLE AI call. Do not output separate neck, face, clothing layers, a composite, a mask or a repair instruction.
 `;
 if(!headOnly&&selected.gender==='female'&&file===ENGLISH_CIVIL_SERVICE_TEMPLATE&&fields.englishCivilServiceFabricVersion===ENGLISH_CIVIL_SERVICE_FABRIC_VERSION)prompt+=ENGLISH_CIVIL_SERVICE_FABRIC_POLICY;
 if(collarless&&!usesThaiAiGarmentOnly(fields))prompt+=usesThaiCollarlessPrimary(fields)?thaiCollarlessPrimaryInstruction(outfitIndex,outfitDetailIndex):thaiCollarlessInstruction(outfitIndex,outfitDetailIndex);
 prompt=applyThaiRealFacePolicy(prompt,fields);
 if(usesThaiAiGarmentOnly(fields))prompt+=thaiAiGarmentInstruction(outfitIndex,outfitDetailIndex,collarless,usesThaiOriginalCollar(fields),usesThaiSingleSkinCollarSeam(fields));
 if(usesThaiSingleSkinCollarSeam(fields))prompt+=thaiSingleSkinCollarSeamInstruction();
 if(usesCleanThaiNecklineReference(fields))prompt+=CLEAN_NECK_REFERENCE_POLICY;
 if(isThaiOutfitAi(fields)&&fields.thaiCollarlessVersion===THAI_COLLARLESS_VERSION&&chosen&&!keepCurrentHair){
  if(fields.hairReferenceVersion===HAIR_REFERENCE_VERSION&&!chosen?.nativeFemaleGuide&&!chosen?.sharedMale&&['short','gathered'].includes(selectedHairDesign(chosen)?.kind))prompt+='\n'+THAI_COMPACT_HAIR_REFERENCE_CONTEXT;
  prompt+='\nFINAL COMPLETE GARMENT / SELECTED HAIR CONTRACT: Removing old source hair exposes the NEW selected garment, never a hole. Reconstruct both COMPLETE shoulders, shoulder boards, collar and jacket fabric beneath every removed hair section from the real outfit reference. Background must remain OUTSIDE the true garment silhouette; never paint a blue/background notch inside either shoulder, collar or epaulette. No transparent bite, missing fabric, cut-off shoulder board or hair-shaped hole. The hair reference board supplies hairstyle and its absence only; its blue background and reference clothing never replace any garment pixels. Finish this in the SAME generation, without a pasted garment, repair mask or second AI call.\n'+selectedHairBoundaryInstruction(chosen,{portraitMode:selected.gender,english:false,referenceBoard:fields.hairReferenceVersion===HAIR_REFERENCE_VERSION&&!chosen?.sharedMale&&['short','gathered'].includes(selectedHairDesign(chosen)?.kind)});
 }

 if(isThaiOutfitAi(fields)&&fields.thaiCollarlessVersion===THAI_COLLARLESS_VERSION)prompt+='\n'+THAI_REAR_HAIR_FINAL_POLICY;
 if(!thaiEnglishMakeupHead&&usesThaiRearHairShortNeck(fields))prompt+='\n'+thaiRearHairShortNeckInstruction({gender:selected.gender,hairKind:keepCurrentHair?null:chosen?selectedHairDesign(chosen)?.kind:null,version:fields.thaiRearHairShortNeckVersion,allowWholeHeadFit:usesUnifiedThaiBodyGeometry(fields)});
 if(!thaiEnglishMakeupHead){prompt+=thaiBodyGeometryInstruction(fields,selected.gender);prompt+=thaiFinalOriginalIdentity(fields);}
 await onStage('generation');
 const adaptiveComposition=!wholeHeadGuide&&!thaiEnglishMakeupHead&&usesThaiBodyGeometry(fields)&&fields.thaiBodyGeometryVersion===THAI_BODY_GEOMETRY_VERSION?await createThaiAdaptiveComposition({outfit,identity,evidence:fields.thaiAdaptiveFaceGeometry,gender:selected.gender,smallerFemaleHead:usesThaiFemaleSmallerHead(fields,selected.gender),headOnlyScale:usesThaiPortraitPolish(fields)?THAI_PORTRAIT_HEAD_SCALE:1,collarContext}):null;
 if(adaptiveComposition)prompt+=thaiAdaptiveCompositionInstruction(2+[visualHairReference,identityReference,outfit,hairPlacementReference,makeupStudioReference,outfitDetailReference].filter(Boolean).length);
 if(adaptiveComposition&&usesThaiFemaleSmallerHead(fields,selected.gender)){prompt=prompt.replaceAll(ENGLISH_HEAD_BODY_POLICY,'').replaceAll(THAI_FEMALE_HEAD_SIZE_INSTRUCTION,'');prompt+='\n'+THAI_FEMALE_HEAD_SIZE_INSTRUCTION;}
 if(newThaiNeck)prompt=garmentNeck?applyThaiGarmentNeck(prompt):applyThaiNewNeck(prompt);
 if((frontalPose||wholeHeadGuide)&&!usesFemaleFrontalContract(fields))prompt=applyThaiFrontalPose(prompt);
 if(selectedRearHair)prompt=selectedRearHairContract(prompt,chosen,{keepCurrentHair,hairIndex:2});
 if(usesThaiPortraitPolish(fields)){prompt=prompt.replaceAll(THAI_FEMALE_HEAD_SIZE_INSTRUCTION,'').replaceAll(ENGLISH_HEAD_BODY_POLICY,'').replaceAll(thaiBodyGeometryInstruction(fields,selected.gender),'');prompt+=(wholeHeadGuide?'':thaiPortraitHeadInstruction(fields))+(usesThaiCameraPhotography(fields)?'':thaiPortraitSkinInstruction(fields));}
 prompt+=thaiCollarContextInstruction(fields,measuredCollarContext);
 prompt+=thaiWholeHeadInstruction(fields);
 prompt+=thaiSoftEyeMakeupInstruction(fields);
 prompt=applyFemaleFrontalContract(prompt,fields);
 prompt=applyThaiCameraPhotography(prompt,fields,measuredGarmentProportions);
 const result=await requestPortrait({key,prompt,...(adaptiveComposition?{adaptiveComposition}:{}),...(usesThaiBodyGeometry(fields)?{singleAttempt:true}:{}),...(usesThaiRealFace(fields)?{thaiRealFaceVersion:fields.thaiRealFaceVersion}:{}),size:PORTRAIT_AI_OUTPUT_SIZE,portrait:templateBody&&!thaiSingleAi?compositionReference:englishGenerationInput.buffer,portraitMime:templateBody&&!thaiSingleAi?'image/png':englishGenerationInput.mimetype,hair:visualHairReference,identity:identityReference,outfit,...(outfitDetailReference?{outfitDetailReference}:{}),...(hairPlacementReference?{hairPlacementReference}:{}),...(!templateBody&&compositionReference?{compositionReference}:{}),...(makeupStudioReference?{makeupStudioReference}:{})});
 await onStage('matting');const matted=await removeBackground(result.png);await onStage('edges');
 const {png:transparent,alpha}=await preserveEnglishPortraitMatte(matted);
 if(!alpha||alpha.min>=250||alpha.max<=5)throw Error('Background removal did not produce a valid portrait. Please try again.');
 const delivered=frontShield?await shieldThaiNativeUniformFront(transparent,nativeFrontGeometry,{legacy:!usesThaiShoulderAwareShield(fields),necklineProtected:usesThaiNecklineProtectedShield(fields)}):transparent;
 if(selectedSingleMakeup&&!singlePass){
  await onStage('makeup');
  return createAiMakeupVariant(delivered,{key,requestPortrait,preserveOutfit:!headOnly,englishReferenceFinish:!headOnly&&!templateBody,englishHeadFinish:headOnly,englishTemplateFinish:templateBody});
 }
 if(selected.gender==='female'&&isAiMakeupPairVersion(fields.femaleFinishPair)){
  await onStage('makeup');
  const makeup=await createAiMakeupVariant(delivered,{key,requestPortrait,preserveOutfit:!headOnly,englishReferenceFinish:!headOnly&&!templateBody,englishHeadFinish:headOnly,englishTemplateFinish:templateBody});
  if(typeof onMakeupVariant!=='function')throw Error('Paired makeup storage is unavailable.');
  await onMakeupVariant(makeup);
 }
 return delivered;
}
async function preserveEnglishPortraitMatte(input){
 // Only English RGB at blue-contaminated silhouette pixels is corrected.
 // Keep the exact MODNet alpha and all interior portrait details.
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const corrected=decontaminateEnglishBlueEdgeRgba(data,info.width,info.height);
 let min=255,max=0;
 for(let j=3;j<corrected.length;j+=4){if(corrected[j]<min)min=corrected[j];if(corrected[j]>max)max=corrected[j]}
 return {png:await sharp(corrected,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer(),alpha:{min,max}};
}
function cleanTrialAlphaPixels(pixels,width,height,alpha){
 const count=width*height;
 if(pixels.length!==count*4)throw Error('Invalid cutout pixels');
 const seen=new Uint8Array(count),queue=new Int32Array(count);let tail=0;
 // The generated temporary field is medium blue. Remove only blue regions
 // connected to canvas edges, including remaining blue garment-shaped islands.
 const blue=n=>{const i=n*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];return b>120&&b-r>65&&b-g>25&&g>45};
 const add=n=>{if(!seen[n]&&(pixels[n*4+3]<12||blue(n))){seen[n]=1;queue[tail++]=n}};
 for(let x=0;x<width;x++){add(x);add((height-1)*width+x)}
 for(let y=0;y<height;y++){add(y*width);add(y*width+width-1)}
 for(let head=0;head<tail;head++){
  const n=queue[head],x=n%width,y=Math.floor(n/width);pixels[n*4+3]=0;
  if(x>0)add(n-1);if(x+1<width)add(n+1);if(y>0)add(n-width);if(y+1<height)add(n+width);
 }
 for(let n=0;n<count;n++){
  const i=n*4+3,a=pixels[i];
  const value=a<=30?0:a>=225?255:Math.round((a-30)*255/195);
  pixels[i]=value;
  alpha.min=Math.min(alpha.min,value);alpha.max=Math.max(alpha.max,value);
 }
 return pixels;
}
async function cleanTrialCutoutEdges(input){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const alpha={min:255,max:0};
 cleanTrialAlphaPixels(data,info.width,info.height,alpha);
 // The raw alpha is already available above. Avoid decoding the just-encoded
 // full-size PNG again to compute unused RGB statistics.
 const png=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
 return {png,alpha};
}










export {preserveExactFemalePixels} from './female-exact-matting.js';
