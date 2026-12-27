import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {femalePromptCacheKey,femalePromptCacheKeyForOutfit,FEMALE_CURRENT_PROMPT_CACHE_KEY} from '../female-prompt-cache-key.js';
import {FEMALE_NAVY_BUTTON_UP_TEMPLATE} from '../female-guide-settings.js';
import {FEMALE_PORTRAIT_PROMPT} from '../female-portrait-prompt.js';
import {thaiFemaleGuideCacheRevision} from '../thai-whole-head-guide.js';
import {createAiResultCache} from '../src/ai-result-cache.js';
import {createStudioPortraitHairHistory} from '../src/studio-portrait-hair-history.js';
import {shouldRecoverHairSubmission} from '../src/female-hair-submission.js';

test('changed skin instructions cannot restore a completed older portrait or recover its job',async()=>{
 const old=femalePromptCacheKey('previous skin instructions'),current=FEMALE_CURRENT_PROMPT_CACHE_KEY;
 assert.notEqual(old,current);
 assert.notEqual(femalePromptCacheKey(FEMALE_PORTRAIT_PROMPT,undefined,'1344x1792'),current);
 assert.notEqual(femalePromptCacheKey(FEMALE_PORTRAIT_PROMPT+' changed'),current);
 const cache=createAiResultCache();let calls=0;
 await cache.get(old,async()=>{calls++;return new Blob(['old']);});
 const fresh=await cache.get(current,async()=>{calls++;return new Blob(['new']);});
 assert.equal(fresh.reused,false);assert.equal(await fresh.value.text(),'new');assert.equal(calls,2);
 const history=createStudioPortraitHairHistory(),query={source:{},scope:'same-account',template:'same-outfit',mode:'female',hair:'same-hair',finish:'makeup'};
 history.remember({...query,version:old,master:{pixels:'old'},lock:{},jobId:'old-job'});
 assert.equal(history.find({...query,version:current}),null);
 assert.equal(shouldRecoverHairSubmission(JSON.stringify(['same-input',old]),JSON.stringify(['same-input',current]),'completed'),false);
});

test('portrait generation, submission recovery and accepted hair history all carry the actual prompt fingerprint',()=>{
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-94e6a831ee33da58','The updated identity instructions need a new result identity');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-f9b8455a3493b13f','The approved Korean studio prompt must replace cached results from the previous finish');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-0a20e873dff767cf','The focused studio prompt needs a new result identity');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-90dd6b810bb88908','Natural-texture generations require a new prompt identity');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-b0c1be24acfd3c99','New generations must not reuse the previous Nano Banana prompt results');
 assert.notEqual(FEMALE_CURRENT_PROMPT_CACHE_KEY,'female-prompt-2c25337f361c4157','New generations must not reuse results from the previous prompt pair');
 assert(thaiFemaleGuideCacheRevision(true,'female').includes(FEMALE_CURRENT_PROMPT_CACHE_KEY));
 assert.deepEqual(thaiFemaleGuideCacheRevision(true,'male'),[]);
 assert.deepEqual(thaiFemaleGuideCacheRevision(false,'female'),[]);
 const navyKey=femalePromptCacheKeyForOutfit(FEMALE_NAVY_BUTTON_UP_TEMPLATE);
 assert.notEqual(navyKey,FEMALE_CURRENT_PROMPT_CACHE_KEY);
 assert(thaiFemaleGuideCacheRevision(true,'female',FEMALE_NAVY_BUTTON_UP_TEMPLATE).includes(navyKey));
 assert.equal(femalePromptCacheKeyForOutfit('/assets/job-uniforms/female-job-navy-notch-white-shirt.png'),FEMALE_CURRENT_PROMPT_CACHE_KEY);
 const main=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 const hair=main.slice(main.indexOf(' const hairResultKey='),main.indexOf(' const hairResultScope='));
 assert(hair.includes('...thaiFemaleGuideCacheRevision(!englishPreviewEnabled(),mode,outfitReferencePath'));
 const portrait=main.slice(main.indexOf(' const key=JSON.stringify([SINGLE_PASS_PORTRAIT_VERSION'),main.indexOf('const cached=await portraitResultCache.get'));
 assert(portrait.includes('...thaiFemaleGuideCacheRevision(thaiWholeOutfit,gender,template)'));
 const submission=main.slice(main.indexOf(' const submissionKey=JSON.stringify'),main.indexOf(' const sourceDigest=',main.indexOf(' const submissionKey=JSON.stringify')));
 assert(submission.includes('...thaiFemaleGuideCacheRevision(thaiWholeOutfit,options.portraitMode,template)'));
});
