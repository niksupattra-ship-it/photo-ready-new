import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {FEMALE_PORTRAIT_MODEL,NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';
import {FEMALE_CALIBRATED_GUIDE_REVISION,FEMALE_NAVY_BUTTON_UP_TEMPLATE,FEMALE_NAVY_BUTTON_UP_PROPORTIONS} from './female-guide-settings.js';
import {academicUniformDetailsRevision} from './academic-uniform-templates.js';

import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {RUNWAY_FEMALE_FLASH_PROMPT} from './runway-portrait-prompts.js';

// Browser-safe fingerprint for cache identity, not for security. Derive it from
// the actual request contract so a prompt edit cannot silently reuse old pixels.
export function femalePromptCacheKey(prompt=FEMALE_PORTRAIT_PROMPT,model=FEMALE_PORTRAIT_MODEL,size=NATIVE_PORTRAIT_OUTPUT_SIZE){
 let hash=0xcbf29ce484222325n;
 for(const byte of new TextEncoder().encode(JSON.stringify([model,size,prompt,FEMALE_CALIBRATED_GUIDE_REVISION,PRODUCTION_LAB_FLASH_PROMPT,RUNWAY_FEMALE_FLASH_PROMPT,"dola-seedream-5-0-flash-260915",NATIVE_PORTRAIT_OUTPUT_SIZE]))){
  hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
 }
 return 'female-prompt-'+hash.toString(16).padStart(16,'0');
}
export const FEMALE_CURRENT_PROMPT_CACHE_KEY=femalePromptCacheKey();
export function femalePromptCacheKeyForOutfit(templatePath){
 const [academicRevision]=academicUniformDetailsRevision(templatePath);
 if(academicRevision)return FEMALE_CURRENT_PROMPT_CACHE_KEY+':'+academicRevision;
 if(templatePath!==FEMALE_NAVY_BUTTON_UP_TEMPLATE)return FEMALE_CURRENT_PROMPT_CACHE_KEY;
 const {headScale,neckWidth}=FEMALE_NAVY_BUTTON_UP_PROPORTIONS;
 return `${FEMALE_CURRENT_PROMPT_CACHE_KEY}:navy-button-up-${headScale}-${neckWidth}`;
}
