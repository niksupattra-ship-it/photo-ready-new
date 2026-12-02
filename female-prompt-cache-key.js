import {FEMALE_PORTRAIT_PROMPT} from './female-portrait-prompt.js';
import {FEMALE_PORTRAIT_MODEL} from './seedream-pro-payload.js';

import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';

// Browser-safe fingerprint for cache identity, not for security. Derive it from
// the actual request contract so a prompt edit cannot silently reuse old pixels.
export function femalePromptCacheKey(prompt=FEMALE_PORTRAIT_PROMPT,model=FEMALE_PORTRAIT_MODEL,size='1344x1792'){
 let hash=0xcbf29ce484222325n;
 for(const byte of new TextEncoder().encode(JSON.stringify([model,size,prompt,"composite55-native-guide-1.045-1-.162-head100611504-flash-final-frame-v9-uniform-region-lock",PRODUCTION_LAB_FLASH_PROMPT,"dola-seedream-5-0-flash-260915","1728x2304"]))){
  hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
 }
 return 'female-prompt-'+hash.toString(16).padStart(16,'0');
}
export const FEMALE_CURRENT_PROMPT_CACHE_KEY=femalePromptCacheKey();
