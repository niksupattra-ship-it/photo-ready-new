import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {FEMALE_PORTRAIT_PROMPT,FEMALE_LAB_PROCESS_VERSION,usesFemaleExactPrompt} from '../female-portrait-prompt.js';
import {processProductionPortrait} from '../production-portrait-pipeline.js';
import {seedreamReviewPayload} from '../seedream-review-transport.js';
import {FEMALE_CURRENT_PROMPT_CACHE_KEY,femalePromptCacheKey} from '../female-prompt-cache-key.js';
import {shouldRecoverHairSubmission} from '../src/female-hair-submission.js';
import {THAI_OUTFIT_AI_VERSION} from '../thai-outfit-ai-policy.js';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
test('current female prompt, cache identity and male generator retain their approved bytes',async()=>{
 assert.equal(hash(FEMALE_PORTRAIT_PROMPT),'271d398ab10452cf2c14a1a37a380a0f5e4e44d6795fd85147d6a47aa0a7ab34','Use the exact current production-lab base prompt');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-9db379cf89c33b35');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-4685021441c27773','The replaced Flash prompt must not reuse its previous cache identity');
 const {PRODUCTION_LAB_FLASH_PROMPT}=await import('../female-lab-flash-prompt.js');
 assert.equal(PRODUCTION_LAB_FLASH_PROMPT.length,4000);
 assert(PRODUCTION_LAB_FLASH_PROMPT.length<=4000);
 assert(PRODUCTION_LAB_FLASH_PROMPT.includes('Do not regenerate the face.'));
 const {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_FEMALE_FLASH_ROSY_SOURCE,RUNWAY_MALE_FLASH_PROMPT}=await import('../runway-portrait-prompts.js');
 const {FEMALE_RUNWAY_LAB_ALIGNMENT_PROMPT}=await import('../female-runway-lab-alignment-prompt.js');
 assert.equal(RUNWAY_FEMALE_FLASH_PROMPT,PRODUCTION_LAB_FLASH_PROMPT);
 assert.equal(RUNWAY_FEMALE_FLASH_PROMPT,FEMALE_RUNWAY_LAB_ALIGNMENT_PROMPT);
 assert.equal(RUNWAY_FEMALE_FLASH_ROSY_SOURCE.length,4202);
 assert(RUNWAY_FEMALE_FLASH_PROMPT.endsWith('Preserve exact hairstyle, s'));
 assert.equal(RUNWAY_MALE_FLASH_PROMPT.length,3989);
 assert(RUNWAY_MALE_FLASH_PROMPT.length<=4000);
 const {MALE_LAB_FLASH_PROMPT,MALE_LAB_FLASH_PREVIOUS_PROMPT}=await import('../male-lab-contract.js');
 const {RUNWAY_MALE_FLASH_PREVIOUS_PROMPT}=await import('../runway-portrait-prompts.js');
 assert.equal(MALE_LAB_FLASH_PROMPT,RUNWAY_MALE_FLASH_PROMPT);
 assert.notEqual(MALE_LAB_FLASH_PREVIOUS_PROMPT,MALE_LAB_FLASH_PROMPT);
 assert.notEqual(RUNWAY_MALE_FLASH_PREVIOUS_PROMPT,RUNWAY_MALE_FLASH_PROMPT);
 assert(RUNWAY_MALE_FLASH_PROMPT.includes('HIGH-KEY SOFT FRONTAL STUDIO FLASH — HIGHEST PRIORITY'));
 assert(RUNWAY_MALE_FLASH_PROMPT.endsWith('Return exactly ONE authentic studio ID portrait with bright uniform frontal flash lighting, soft photographic diffusion, natural clean-shaven grooming, soft realistic hair and clearly defined eyebrows.'));
 const male=await readFile(new URL('../male-portrait-prompt.js',import.meta.url),'utf8');
 const originalMale=male.slice(male.indexOf("import {isThaiOutfitAi}"),male.indexOf('\n// Current English male templates')).trimEnd()+'\n';
 assert.equal(hash(originalMale),'61a4540d9d555ea9685fa2dba72d28b9219fee0c3c0d3330cfaa19d0a955c1a8');
});
test('retired female requests fail before generating, with no fallback or cross-version recovery',async()=>{
 let calls=0;
 for(let n=5;n<=13;n++){
  const version='thai-female-exact-three-ref-pro-v'+n+'-retired';
  const fields={portraitMode:'female',portraitComposition:'en-outfit-body-v1',thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,thaiWholeHeadGuideVersion:version,neckOutfitReferencePath:'/assets/government-uniforms/female-operational.png'};
  assert.equal(usesFemaleExactPrompt(fields),false);
  await assert.rejects(processProductionPortrait({fields,input:{},requestPortrait:async()=>{calls++;}}),/รีเฟรช/);
  assert.throws(()=>seedreamReviewPayload({femalePreplacedVersion:version}),/Invalid current female payload/);
  assert.equal(shouldRecoverHairSubmission(JSON.stringify([version]),JSON.stringify([FEMALE_LAB_PROCESS_VERSION]),'processing'),false);
 }
 assert.equal(calls,0);
 assert.equal(shouldRecoverHairSubmission('same-current-request','same-current-request','processing'),true);
});

test('all current English gender and finish templates retain their exact approved text',async()=>{
 const {englishHeadPortraitPrompt,englishTemplateBodyPrompt}=await import('../male-portrait-prompt.js');
 const cases=JSON.parse(await readFile(new URL('./fixtures/current-english-prompt-hashes.json',import.meta.url),'utf8'));
 for(const row of cases)assert.equal(hash((row.kind==='head'?englishHeadPortraitPrompt:englishTemplateBodyPrompt)(row.options)),row.sha256,JSON.stringify(row.options));
});

test('English creation accepts only the current contract for the selected gender',async()=>{
 const {validateEnglishStudioFinish}=await import('../english-studio-finish-policy.js');
 const {englishTemplateBodyFinishForGender}=await import('../english-template-body-policy.js');
 for(const portraitMode of ['female','male']){
  const fields={interfaceLanguage:'en',portraitComposition:'en-outfit-body-v1',portraitMode,englishStudioFinishVersion:englishTemplateBodyFinishForGender(portraitMode)};
  assert.doesNotThrow(()=>validateEnglishStudioFinish(fields));
  for(const version of ['en-female-matched-head-body-v1','en-body-proportion-lock-v8','en-template-locked-body-v3'])assert.throws(()=>validateEnglishStudioFinish({...fields,englishStudioFinishVersion:version}),/Retired English/);
 }
});

test('the composite alone supplies face, selected hair, garment and fixed framing',async()=>{
 for(const text of ['single supplied composite guide','Preserve the original face, eyebrows, eyes, gaze','original proportions, framing, and background','Do not add, extend, or create any new hair strands'])assert(FEMALE_PORTRAIT_PROMPT.includes(text));
 assert(!FEMALE_PORTRAIT_PROMPT.includes('Image 2'));
 assert(!FEMALE_PORTRAIT_PROMPT.includes('Refine only the internal photographic texture of the existing hair.'));
 assert.equal(FEMALE_PORTRAIT_PROMPT,(await import('../female-composite-prompt.js')).FEMALE_55_LAB_PROMPT);
});

test('retired Flash and four-reference contracts cannot submit or recover guide-only jobs',async()=>{
 for(const retired of ['thai-female-exact-three-ref-pro-v13-complete-lab-process','thai-female-exact-four-ref-pro-v14-pr279','thai-female-exact-three-ref-pro-v15-guide-only']){
 const fields={portraitMode:'female',portraitComposition:'en-outfit-body-v1',thaiOutfitAiVersion:THAI_OUTFIT_AI_VERSION,thaiWholeHeadGuideVersion:retired,neckOutfitReferencePath:'/assets/government-uniforms/female-operational.png'};
 let calls=0;await assert.rejects(processProductionPortrait({fields,input:{},requestPortrait:async()=>{calls++;}}),/รีเฟรช/);assert.equal(calls,0);
 assert.equal(shouldRecoverHairSubmission(JSON.stringify([retired]),JSON.stringify([FEMALE_LAB_PROCESS_VERSION]),'completed'),false);
 }
 const options={femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION,prompt:FEMALE_PORTRAIT_PROMPT};
 for(const payload of [{model:'dola-seedream-5-0-flash-260915',image:['a','b','c','d']},{model:'dola-seedream-5-0-pro-260628',image:['a','b','c','d']}])assert.throws(()=>seedreamReviewPayload({...options,preparedFemalePayload:{...payload,prompt:FEMALE_PORTRAIT_PROMPT,size:'2K'}}),/Invalid current female payload/);
});
