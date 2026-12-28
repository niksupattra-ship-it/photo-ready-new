import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {FEMALE_PORTRAIT_MODEL,NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';
import {FEMALE_CALIBRATED_GUIDE_REVISION,FEMALE_NAVY_BUTTON_UP_TEMPLATE,FEMALE_NAVY_BUTTON_UP_PROPORTIONS,FEMALE_WIDE_ROUND_NECK_HEAD_RISE,usesFemaleWideRoundNeckFit} from './female-guide-settings.js';
import {academicUniformDetailsRevision} from './academic-uniform-templates.js';
import {FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_PROCESS_VERSION,FEMALE_NANO_RUNWAY_SETTINGS} from './female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION,FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_FLASH_PROMPT,FEMALE_MUSE_IMAGE_SETTINGS,FEMALE_MUSE_FLASH_SETTINGS} from './female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_PROMPT,FEMALE_SEEDREAM_FLASH_SETTINGS} from './female-seedream-flash-portrait.js';

import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {RUNWAY_FEMALE_FLASH_PROMPT} from './runway-portrait-prompts.js';

// Browser-safe fingerprint for cache identity, not for security. Derive it from
// the actual request contract so a prompt edit cannot silently reuse old pixels.
export function femalePromptCacheKey(prompt=FEMALE_PORTRAIT_PROMPT,model=FEMALE_PORTRAIT_MODEL,size=NATIVE_PORTRAIT_OUTPUT_SIZE,settings=null){
 const contract=[model,size,prompt,FEMALE_CALIBRATED_GUIDE_REVISION];
 if(settings)contract.push(settings);
 else contract.push(PRODUCTION_LAB_FLASH_PROMPT,RUNWAY_FEMALE_FLASH_PROMPT,'dola-seedream-5-0-flash-260915',NATIVE_PORTRAIT_OUTPUT_SIZE);
 let hash=0xcbf29ce484222325n;
 for(const byte of new TextEncoder().encode(JSON.stringify(contract))){
  hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
 }
 return 'female-prompt-'+hash.toString(16).padStart(16,'0');
}
const legacyPromptCacheKey=femalePromptCacheKey();
const nanoPromptCacheKey=femalePromptCacheKey(FEMALE_NANO_PORTRAIT_PROMPT,FEMALE_NANO_RUNWAY_SETTINGS.model,FEMALE_NANO_RUNWAY_SETTINGS.ratio,FEMALE_NANO_RUNWAY_SETTINGS);
const musePromptCacheKey=femalePromptCacheKey(FEMALE_MUSE_IMAGE_PROMPT,FEMALE_MUSE_IMAGE_SETTINGS.model,FEMALE_MUSE_IMAGE_SETTINGS.ratio,{
 base:FEMALE_MUSE_IMAGE_SETTINGS,finish:FEMALE_MUSE_FLASH_SETTINGS,finishPrompt:FEMALE_MUSE_FLASH_PROMPT,version:FEMALE_MUSE_FLASH_PROCESS_VERSION
});
export const FEMALE_CURRENT_PROMPT_CACHE_KEY=femalePromptCacheKey(FEMALE_PORTRAIT_PROMPT,'seedream5.5','1344:1792',{
 finish:FEMALE_SEEDREAM_FLASH_SETTINGS,finishPrompt:FEMALE_SEEDREAM_FLASH_PROMPT,version:FEMALE_SEEDREAM_FLASH_PROCESS_VERSION
});
const promptCacheKeys=new Map([
 [FEMALE_SEEDREAM_FLASH_PROCESS_VERSION,FEMALE_CURRENT_PROMPT_CACHE_KEY],
 [FEMALE_MUSE_FLASH_PROCESS_VERSION,musePromptCacheKey],
 [FEMALE_NANO_PROCESS_VERSION,nanoPromptCacheKey]
]);
export function femalePromptCacheKeyForOutfit(templatePath,version=FEMALE_SEEDREAM_FLASH_PROCESS_VERSION){
 const key=promptCacheKeys.get(version)??legacyPromptCacheKey;
 const [academicRevision]=academicUniformDetailsRevision(templatePath);
 if(academicRevision)return key+':'+academicRevision;
 if(usesFemaleWideRoundNeckFit(templatePath))return `${key}:upright-round-neck-${FEMALE_WIDE_ROUND_NECK_HEAD_RISE}`;
 if(templatePath!==FEMALE_NAVY_BUTTON_UP_TEMPLATE)return key;
 const {headScale,neckWidth}=FEMALE_NAVY_BUTTON_UP_PROPORTIONS;
 return `${key}:navy-button-up-${headScale}-${neckWidth}`;
}
