import {createMaleFemaleStyleGuide} from './male-lab-female-style-guide.js';
import {prepareFemaleGuideEarSource} from './female-current-composite.js';
import {maleTrialCatalogue,maleTrialHairForId,maleHairReferencePath} from './male-trial-catalogue.js';
import {female55LabPayloadFrom,FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {MALE_LAB_FLASH_PROMPT,usesMaleLabProcess} from './male-lab-contract.js';
import {MALE_BUZZ_CUT_BASE_PROMPT,MALE_BUZZ_CUT_FLASH_PROMPT,maleTrialBasePrompt} from './male-composite-hair-prompts.js';
import {finishFemaleLabWithFlash} from './female-lab-flash-finish.js';
import {productionHair,THAI_FREE_MALE_HAIR_IDS} from './hairstyle-catalog.js';
import {ENGLISH_STUDIO_FREE_HAIR_IDS} from './src/english-studio-hair-policy.js';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SOURCE_ORIGINAL_HAIR_ID} from './source-original-hair.js';
import {readSourceOriginalHairMask} from './source-original-hair-mask.js';
import {usesOpaquePortraitGuide} from './portrait-guide-reference.js';
const sha256=value=>createHash('sha256').update(value).digest('hex');
import path from 'node:path';

export const createCurrentMaleGuide=createMaleFemaleStyleGuide;
const fromGuide=female55LabPayloadFrom(()=>{throw Error('Missing complete guide');},FEMALE_55_LAB_PROMPT,'1344x1792');
export async function currentMaleCompositePayload(options,{hairId}={}){
 const guide=options.files?.guide?.[0]?.buffer;
 const payload=await fromGuide(guide?options:{files:{guide:[{buffer:await createCurrentMaleGuide(options)}]}});
 return {...payload,prompt:maleTrialBasePrompt(hairId)};
}
export function resolveMaleCompositeHair(chosen,fields={}){
 const english=fields.interfaceLanguage==='en'&&fields.thaiOutfitAiVersion!=='th-full-outfit-ai-v1';
 const selected=chosen||productionHair(english?ENGLISH_STUDIO_FREE_HAIR_IDS.male[0]:THAI_FREE_MALE_HAIR_IDS[0]);
 const reference=maleTrialHairForId(selected?.id)?.item.reference;
 if(!selected?.sharedMale||selected.hidden||reference!==maleHairReferencePath(selected.file))throw Error('กรุณาเลือกทรงผมชายจากรายการล่าสุด');
 return selected;
}
// The live worker and BYOK lab execute the same two provider requests.
export async function runMaleCompositeGeneration({preparedMalePayload,key,requestPortrait,compositeGuide=false,onStage=async()=>{},onBase=async()=>{}}){
 const requestSha256=sha256(JSON.stringify(preparedMalePayload));
 await onStage('generation');
 const base=await requestPortrait({key,prompt:preparedMalePayload.prompt,preparedMalePayload,singleAttempt:true,...(compositeGuide?{compositeGuide}:{})});
 await onBase(base.png);
 await onStage('flash');
 const flashPrompt=preparedMalePayload.prompt===MALE_BUZZ_CUT_BASE_PROMPT?MALE_BUZZ_CUT_FLASH_PROMPT:MALE_LAB_FLASH_PROMPT;
 const png=await finishFemaleLabWithFlash(base.png,{key,prompt:flashPrompt,allowDifferentSize:true,requestPortrait});
 console.info('Male lab/live generation proof:',JSON.stringify({requestSha256,model:preparedMalePayload.model,guideSha256:sha256(Buffer.from(preparedMalePayload.image[0].split(',')[1],'base64')),baseSha256:sha256(base.png),flashSha256:sha256(png)}));
 return {...base,png};
}
export async function generateExactMalePortrait({input,fields,root,key,chosen,requestPortrait,onStage,removeBackground}){
 if(!usesMaleLabProcess(fields)||chosen&&chosen.gender!=='male')throw Error('Invalid male composite request');
 // Default is the first free catalogue style, never an unselected donor portrait.
 const originalHairMask=fields.hairId===SOURCE_ORIGINAL_HAIR_ID?readSourceOriginalHairMask(fields.sourceHairMask):null;
 const selected=originalHairMask?null:resolveMaleCompositeHair(chosen,fields);
 await onStage('preparing');
 const reference=selected?(await maleTrialCatalogue()).hairs.find(h=>h.id===selected.id)?.reference:null;
 if(selected&&!reference)throw Error('Missing current male hairstyle reference');
 const [outfit,hair]=await Promise.all([readFile(path.join(root,'public',fields.neckOutfitReferencePath.slice(1))),reference?readFile(path.join(root,'public',reference.slice(1))):null]);
 const earSource=removeBackground?await prepareFemaleGuideEarSource(input.buffer,removeBackground).catch(()=>null):null;
 const preparedMalePayload=await currentMaleCompositePayload({
  earSource,originalHairMask,files:{person:[input],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields
 },{hairId:selected?.id});
 const compositeGuide=usesOpaquePortraitGuide(fields.neckOutfitReferencePath,selected?.id);
 return runMaleCompositeGeneration({preparedMalePayload,key,requestPortrait,compositeGuide,onStage});
}
