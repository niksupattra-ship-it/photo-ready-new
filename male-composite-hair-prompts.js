import {compactMaleHairForId} from './english-male-hair-catalog.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';

const hairSection=/\*\*NATURAL PHOTOREALISTIC HAIRSTYLE\*\*[\s\S]*?(?=\*\*ABSOLUTE NO EXTRA HAIR\*\*)/;

export function compactMaleBasePrompt(id){
 const hair=compactMaleHairForId(id);
 if(!hair)return;
 return MALE_LAB_PROMPT.replace(hairSection,`**COMPACT CROWN — PROTECT THE SUPPLIED HAIRSTYLE**

Match the guide: ${hair.description}. Keep its exact silhouette, hairline, part or fringe, texture and side contours. The top follows the scalp at the guide's height. No added crown height, lift, length or bulk. Preserve every existing styling detail. Fill white gaps below the hairline with matching forehead or temple skin only.

`);
}

function withCrownProtectionFlash(firstInstruction,section,closing){
 return MALE_LAB_FLASH_PROMPT.replace('Perform photographic retouching and natural facial grooming only.',firstInstruction)
  .replace(/SOFT NATURAL PHOTOREALISTIC HAIR[\s\S]*?(?=CLEAR NATURALLY DEFINED EYEBROWS)/,'')
  .replace('HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY',`${section}
HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY FOR SKIN`)
  .replace('soft realistic hair and clearly defined eyebrows',closing);
}

export function compactMaleFlashPrompt(id){
 const hair=compactMaleHairForId(id);
 if(!hair)return;
 return withCrownProtectionFlash(
  'Perform photographic retouching, natural grooming and local crown correction only.',
  `KEEP THE SELECTED SHORT CUT
Preserve ${hair.description}. Keep the hairline, part or fringe and texture. Reduce only excess lift at the crown. Fill exposed areas above the crown with matching background.`,
  'compact hair and clearly defined eyebrows',
 );
}

export function maleTrialBasePrompt(id){
 if(id!=='seedream-37')return compactMaleBasePrompt(id)??MALE_LAB_PROMPT;
 return MALE_LAB_PROMPT.replace(hairSection,`**CLOSE-CLIPPED BUZZ CUT — PROTECT THE GUIDE CROWN**

Preserve the guide's compact crown silhouette, exact height and broad hairline with rounded corners. The entire top is evenly clippered matte stubble a few millimetres long, as short as the sides and following the scalp. No lift, part, sweep or fringe. Fill white gaps under the hairline with forehead or temple skin only.

`);
}

export function maleTrialFlashPrompt(id){
 if(id!=='seedream-37')return compactMaleFlashPrompt(id);
 return withCrownProtectionFlash(
  'Perform photographic retouching, natural facial grooming and localized buzz-cut correction only.',
  `CLOSE-CLIPPED BUZZ CUT — REQUIRED BEFORE LIGHTING
Keep an existing buzz cut. If the 5.5 image has a raised, parted or swept top, clip only the scalp hair to matte stubble a few millimetres long. Follow the scalp. Replace excess above the outline with matching background. Keep hairline, ears and forehead fixed.`,
  'an evenly clipped low buzz cut and clearly defined eyebrows',
 );
}
