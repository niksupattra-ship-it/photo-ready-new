import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';
import {MALE_BUZZ_CUT_ID,MALE_CREW_CUT_ID} from './hairstyle-catalog.js';

const hairSection=/\*\*NATURAL PHOTOREALISTIC HAIRSTYLE\*\*[\s\S]*?(?=\*\*ABSOLUTE NO EXTRA HAIR\*\*)/;

function withCrownProtectionFlash(firstInstruction,section,closing){
 return MALE_LAB_FLASH_PROMPT.replace('Perform photographic retouching and natural facial grooming only.',firstInstruction)
  .replace(/SOFT NATURAL PHOTOREALISTIC HAIR[\s\S]*?(?=CLEAR NATURALLY DEFINED EYEBROWS)/,'')
  .replace('HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY',`${section}
HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY FOR SKIN`)
  .replace('soft realistic hair and clearly defined eyebrows',closing);
}

export const MALE_BUZZ_CUT_BASE_PROMPT=MALE_LAB_PROMPT.replace(hairSection,`**CLOSE-CLIPPED BUZZ CUT — PROTECT THE GUIDE CROWN**

Preserve the guide's compact crown silhouette, exact height and broad hairline with rounded corners. The entire top is evenly clippered matte stubble a few millimetres long, as short as the sides and following the scalp. No lift, part, sweep or fringe. Fill white gaps under the hairline with forehead or temple skin only.

`);

export const MALE_BUZZ_CUT_FLASH_PROMPT=withCrownProtectionFlash(
  'Perform photographic retouching, natural facial grooming and localized buzz-cut correction only.',
  `CLOSE-CLIPPED BUZZ CUT — REQUIRED BEFORE LIGHTING
Keep an existing buzz cut. If the 5.5 image has a raised, parted or swept top, clip only the scalp hair to matte stubble a few millimetres long. Follow the scalp. Replace excess above the outline with matching background. Keep hairline, ears and forehead fixed.`,
  'an evenly clipped low buzz cut and clearly defined eyebrows',
);

export const MALE_CREW_CUT_BASE_PROMPT=MALE_LAB_PROMPT.replace(hairSection,`**SHORT CREW CUT — PROTECT THE GUIDE CROWN**

Match the guide's close-cropped crew cut: a short, low top slightly longer than the tapered sides, with a nearly straight front hairline. Keep the exact height, outline and short texture. Do not create a part, fringe, sweep, raised quiff or uniform stubble. Fill gaps below the hairline with matching forehead or temple skin only.

`);

export const MALE_CREW_CUT_FLASH_PROMPT=withCrownProtectionFlash(
 'Perform photographic retouching, natural grooming and local crown correction only.',
 `KEEP THE LOW CREW CUT
Preserve the low top slightly longer than the tapered sides and its nearly straight hairline. Remove excess volume, parting or sweep only within the scalp hair. Fill exposed areas above the crown with matching background. Keep the forehead and ears fixed.`,
 'a low crew cut and clearly defined eyebrows',
);

const promptsByHair=new Map([
 [MALE_BUZZ_CUT_ID,{base:MALE_BUZZ_CUT_BASE_PROMPT,flash:MALE_BUZZ_CUT_FLASH_PROMPT}],
 [MALE_CREW_CUT_ID,{base:MALE_CREW_CUT_BASE_PROMPT,flash:MALE_CREW_CUT_FLASH_PROMPT}]
]);
const flashByBase=new Map([[MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT],...Array.from(promptsByHair.values(),({base,flash})=>[base,flash])]);
const flashPrompts=new Set(flashByBase.values());
export const maleTrialBasePrompt=id=>promptsByHair.get(id)?.base??MALE_LAB_PROMPT;
export const maleTrialFlashPrompt=id=>promptsByHair.get(id)?.flash;
export const maleFlashPromptForBase=prompt=>flashByBase.get(prompt)??MALE_LAB_FLASH_PROMPT;
export const isMaleCompositeBasePrompt=prompt=>flashByBase.has(prompt);
export const isMaleCompositeFlashPrompt=prompt=>flashPrompts.has(prompt);
