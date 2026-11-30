import test from 'node:test';
import assert from 'node:assert/strict';
import {studioChoiceNext,studioChoiceStep} from '../src/studio-choice-flow.js';
for(const gender of ['female','male'])for(const first of ['hair','outfit'])test(gender+' '+first+' first requires the other selection',()=>{
 const outfit={template:'/assets/'+gender+'.png',gender},hair='seedream-82';
 const one=studioChoiceNext(null,first,first==='hair'?hair:outfit,gender);
 assert.equal(studioChoiceStep(one),first==='hair'?'suit':'hair');
 const two=studioChoiceNext(one,first==='hair'?'outfit':'hair',first==='hair'?outfit:hair,gender);
 assert.equal(studioChoiceStep(two),'ready');assert.equal(two.hair,hair);assert.equal(two.outfit,outfit);
});
test('reset and gender change never reuse an implicit selection',()=>{assert.equal(studioChoiceStep(null),'hair');const d=studioChoiceNext(null,'hair','seedream-82','male');assert.equal(studioChoiceStep(studioChoiceNext(d,'outfit',{template:'/female.png',gender:'female'},'female')),'hair');assert.throws(()=>studioChoiceNext(d,'outfit',{template:'/female.png',gender:'female'},'male'));assert.throws(()=>studioChoiceNext(null,'hair','','male'));});
