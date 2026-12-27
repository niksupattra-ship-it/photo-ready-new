import {createCurrentFemaleGuide,currentFemaleCompositePayload,prepareFemaleGuideEarSource} from './female-current-composite.js';
import {finishFemaleLabWithFlash,PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-finish.js';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {FEMALE_PORTRAIT_PROMPT,FEMALE_LAB_PROCESS_VERSION,usesFemaleExactPrompt} from './female-portrait-prompt.js';
import {FIRST_GENERATION_FEMALE_HAIR} from './hairstyle-catalog.js';
import {loadCatalogueHairGuide} from './catalogue-hair-guide.js';
import {isThaiOutfitPath} from './thai-outfit-ai-policy.js';
import {FEMALE_CALIBRATED_GUIDE_OPTIONS} from './female-guide-settings.js';
import {SOURCE_ORIGINAL_HAIR_ID} from './source-original-hair.js';
import {readSourceOriginalHairMask} from './source-original-hair-mask.js';
import {usesOpaquePortraitGuide} from './portrait-guide-reference.js';
import {FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_PROCESS_VERSION} from './female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION,FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_FLASH_PROMPT} from './female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_PROMPT} from './female-seedream-flash-portrait.js';



export async function generateExactFemalePortrait({input,fields,root,key,chosen,currentHair,requestPortrait,onStage,removeBackground}){
 if(!usesFemaleExactPrompt(fields)||!isThaiOutfitPath(fields.neckOutfitReferencePath)||chosen&&chosen.gender!=='female')throw Error('ข้อมูลคำสั่งหรือรูปอ้างอิงผู้หญิงไม่ถูกต้อง กรุณารีเฟรชหน้าเว็บ');
 // A selected catalogue style must never fall back to a donor portrait or a
 // previous generated portrait. The default also uses a separate hair-only PNG.
 const originalHairMask=fields.hairId===SOURCE_ORIGINAL_HAIR_ID?readSourceOriginalHairMask(fields.sourceHairMask):null;
 const hairId=originalHairMask?SOURCE_ORIGINAL_HAIR_ID:chosen?.id||FIRST_GENERATION_FEMALE_HAIR;
 if(fields.keepCurrentHair==='1'||fields.preserveHairJobId)throw Error('กรุณาเลือกทรงผมจากรายการก่อนสร้างภาพ');
 const hairReference=async()=>{
  const id=hairId;
  if(chosen?.referenceDirectory==='hair'){
   if(!/^hair-\d{2}\.png$/.test(chosen.file||'')||chosen.file!==id+'.png')throw Error('Invalid hair PNG');
   return readFile(path.join(root,'public/assets/hair',chosen.file));
  }
  if(chosen?.nativeFemaleGuide)return loadCatalogueHairGuide(id,root);
  if(!/^seedream-\d{2}$/.test(id))throw Error('Invalid hairstyle ID');
  const file=String(Number(id.slice('seedream-'.length)))+'.png';
  if(chosen&&chosen.file!==file)throw Error('Invalid hairstyle PNG mapping');
  return readFile(path.join(root,'public/assets/seedream-hairstyles/references',file));
 };
 // Compose exactly the same fixed guide as the current production lab.
 const [portrait,hair,outfit]=await Promise.all([input.buffer,originalHairMask?null:hairReference(),readFile(path.join(root,'public',fields.neckOutfitReferencePath.slice(1)))]);
 await onStage('preparing');
 const earSource=removeBackground?await prepareFemaleGuideEarSource(portrait,removeBackground).catch(()=>null):null;
 const guideInputs={fields:{...fields,hairId},files:{person:[{buffer:portrait}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]}};
 const version=fields.thaiWholeHeadGuideVersion;
 if(version===FEMALE_MUSE_FLASH_PROCESS_VERSION||version===FEMALE_NANO_PROCESS_VERSION){
  const guide=await createCurrentFemaleGuide(guideInputs,undefined,undefined,undefined,undefined,undefined,
   {...FEMALE_CALIBRATED_GUIDE_OPTIONS,earSource,originalHairMask});
  await onStage('generation');
  if(version===FEMALE_NANO_PROCESS_VERSION){
   return requestPortrait({key,prompt:FEMALE_NANO_PORTRAIT_PROMPT,femaleNanoGuide:guide,singleAttempt:true});
  }
  const base=await requestPortrait({key,prompt:FEMALE_MUSE_IMAGE_PROMPT,femaleMuseGuide:guide,singleAttempt:true});
  await onStage('flash');
  return requestPortrait({key,prompt:FEMALE_MUSE_FLASH_PROMPT,femaleMuseFinish:base.png,singleAttempt:true});
 }
 const prompt=FEMALE_PORTRAIT_PROMPT,preparedFemalePayload=await currentFemaleCompositePayload({prompt,...guideInputs,earSource,originalHairMask},FEMALE_CALIBRATED_GUIDE_OPTIONS);
 await onStage('generation');
 const base=await requestPortrait({key,prompt,preparedFemalePayload,femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION,singleAttempt:true,
  ...(usesOpaquePortraitGuide(fields.neckOutfitReferencePath)?{compositeGuide:true}:{})});
 await onStage('flash');
 const current=version===FEMALE_SEEDREAM_FLASH_PROCESS_VERSION;
 const png=await finishFemaleLabWithFlash(base.png,{
  key,prompt:current?FEMALE_SEEDREAM_FLASH_PROMPT:PRODUCTION_LAB_FLASH_PROMPT,allowDifferentSize:true,requestPortrait,
  femaleFinishingVersion:current?FEMALE_SEEDREAM_FLASH_PROCESS_VERSION:FEMALE_LAB_PROCESS_VERSION
 });
 return {...base,png};
}
