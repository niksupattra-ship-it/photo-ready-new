import test from 'node:test';
import assert from 'node:assert/strict';
import {insigniaContactLight,drawInsigniaWithContactLight} from '../src/insignia-contact-light.js';
test('only selected insignia get subtle scale-aware shadow',()=>{
 for(const kind of ['collar','chest','ribbon']){
  const a=insigniaContactLight(kind,1),b=insigniaContactLight(kind,3);
  assert.equal(b.blur,a.blur*3);assert.equal(b.offsetY,a.offsetY*3);assert.equal(b.offsetX,0);assert.equal(a.color,b.color);
 }
 for(const kind of ['head','suit','background','button','shoulder','toString',undefined])assert.equal(insigniaContactLight(kind),null);
});
test('render preserves source geometry and restores context; other layers unmodified',()=>{
 const img={},args=[img,10,20,30,40],calls=[];
 const ctx={filter:'none',getTransform:()=>({a:2,b:0,c:0,d:2}),save(){calls.push('save')},restore(){calls.push('restore')},drawImage(...a){calls.push(a)}};
 for(const kind of ['collar','chest','ribbon']){
  calls.length=0;drawInsigniaWithContactLight(ctx,kind,...args);
  assert.deepEqual(calls,['save',args,'restore']);assert.equal(ctx.shadowBlur,insigniaContactLight(kind,2).blur);
 }
 calls.length=0;drawInsigniaWithContactLight(ctx,'head',...args);assert.deepEqual(calls,[args]);
});
