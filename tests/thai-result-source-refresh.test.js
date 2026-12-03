import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/thai-mobile-journey.jsx',import.meta.url),'utf8'),a=source.indexOf(' useEffect(()=>{\n  if(srcRef.current!==sourcePreview)'),b=source.indexOf(' },[sourcePreview]);',a);
assert(a>0&&b>a);
function refresh(hasResult,previous,next){let effect,section='result';const calls=[];const env={hasResult,srcRef:{current:previous},sourcePreview:next,useEffect:fn=>{effect=fn},setSection:value=>{section=value;calls.push(value)}};
 for(const key of ['setDraftHair','setSelectedStyle','setOutfitChosen','setChosenOutfitTemplate','setDraftBackground','setNotice','setMoreSuits','setMoreHair','setResultInsigniaOpen','setResultHairOpen'])env[key]=()=>{};
 Function('env','with(env){'+source.slice(a,b+' },[sourcePreview]);'.length)+'}')(env);effect();return {section,calls};}
test('late original preview loading after paid restoration keeps the completed result and download tools',()=>{assert.equal(refresh(true,undefined,'blob:restored-original').section,'result');assert.equal(refresh(true,'blob:old','blob:reloaded').section,'result')});
test('a new unprocessed source still starts the choose flow; an identical preview does not reset the section',()=>{assert.equal(refresh(false,'blob:old','blob:new').section,'choose');assert.deepEqual(refresh(true,'blob:same','blob:same').calls,[])});
