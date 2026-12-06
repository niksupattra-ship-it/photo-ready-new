
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('English and Thai share the daily ledger and free failures can release slots',async()=>{
 const p=await read('payment-store.js');
 for(const x of ['DAILY_TRIAL_LIMIT=1','SELECT id FROM wallets WHERE id=$1 FOR UPDATE','(wallet_id=$1 OR fingerprint=$2)',"AT TIME ZONE 'Asia/Bangkok'",'if(trial.remaining<1)','DELETE FROM trial_previews'])assert.ok(p.includes(x),x);
});
test('server gates unpaid automatic processing in both languages while preserving Premium credits',async()=>{
 const s=await read('server.js');
 for(const x of ["app.get('/api/english-ai-outfit/access'","app.get('/api/thai-outfit-ai/access'",'reserveTrialPreview(wid,fingerprint)',"englishRequest?'english_ai_daily_limit':'daily_trial_limit'",'reserveUsdPremiumCredit(wid,kind)'])assert.ok(s.includes(x),x);
});
test('English manual PNG suits remain selectable and Edit with AI offers packages after the trial',async()=>{
 const e=await read('src/studio-editor.jsx'),m=await read('src/main.jsx');
 for(const x of ["const manualSuit=englishFlow&&kind==='suit'&&!aiSetup","if(!await englishOutfitAiAllowed()","if(access?.allowed===false)onRequestUnlock?.()"])assert.ok(e.includes(x),x);
 assert.ok(m.includes("onCheckEnglishOutfitAi={async()=>{"));
 assert.ok(m.includes('/api/english-ai-outfit/access'));
});

test('English free hairstyle ids match server credit gate for both genders, Thai remains independent',async()=>{
 const server=await read('server.js');
 const policy=await read('src/english-studio-hair-policy.js');
 assert.match(server,/import \{isEnglishStudioFreeHair\} from '\.\/src\/english-studio-hair-policy\.js'/);
 assert.match(server,/englishRequest&&chosen&&!isEnglishStudioFreeHair\(chosen.id,chosen.gender\)/);
 assert.match(server,/if\(!englishRequest&&req.body\?\.downloadWorkId&&uploaded\?\.buffer\)/);
 for(const id of ['seedream-49','seedream-53','seedream-33','seedream-34'])assert.ok(policy.includes(id),id);
 const {PRODUCTION_HAIR_CATALOG,downloadHairAllowed}=await import('../hairstyle-catalog.js');
 const {isEnglishStudioFreeHair}=await import('../src/english-studio-hair-policy.js');
 for(const [gender,ids] of Object.entries({female:['seedream-49','seedream-53'],male:['seedream-33','seedream-34']})){
  for(const id of ids){
   const item=PRODUCTION_HAIR_CATALOG.find(h=>h.id===id);
   assert.equal(item?.gender,gender,id+' must be in current provider catalogue');
   assert.equal(downloadHairAllowed(id),true);
   assert.equal(isEnglishStudioFreeHair(item.id,item.gender),true);
  }
 }
 assert.equal(isEnglishStudioFreeHair('seedream-42','female'),false,'English Diamond stays paid');
 assert.equal(isEnglishStudioFreeHair('seedream-37','male'),false,'English Diamond stays paid');
});
test('retired English generation exits before reserving a daily or paid credit',async()=>{
 const server=await read('server.js');
 const first=server.indexOf('async function requireCredit(req,res,kind){');
 const last=server.indexOf('\nconst upload=multer(',first);
 assert.ok(first>=0&&last>first);
 const requireCredit=new Function(server.slice(first,last)+';return requireCredit;')();
 const res={statusCode:200,status(n){this.statusCode=n;return this},json(body){this.body=body;return this}};
 assert.equal(await requireCredit({body:{interfaceLanguage:'en',hairId:'seedream-49'}},res,'hairstyle'),null);
 assert.equal(res.statusCode,410);
 assert.equal(res.body.error,'feature_retired');
});

test('English hairstyle cards no longer show a Free caption, without changing hair permissions or Thai label',async()=>{
 const editor=await read('src/studio-editor.jsx');
 assert.ok(editor.includes("{!englishFlow&&isFreeFemaleHair(h.id)&&<small>ฟรี</small>}"));
 assert.ok(!editor.includes("englishFlow?'Free':'ฟรี'"));
 assert.ok(editor.includes("isEnglishStudioDiamondHair(id,femaleHair.some(h=>h.id===id)?'female':'male')"));
 const policy=await read('src/english-studio-hair-policy.js');
 assert.ok(policy.includes("female:Object.freeze(['seedream-49','seedream-53'])"));
 assert.ok(policy.includes("male:Object.freeze(['seedream-33','seedream-34'])"));
});
