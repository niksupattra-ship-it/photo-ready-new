import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chestPinRenderScale,femaleChestPinSizePreset} from '../src/chest-pin-size.js';
test('only BMA chest badge shrinks by 15% preserving center and aspect',()=>{
 const bma={src:'/assets/government-insignia/chest-bma.png'};
 assert.equal(chestPinRenderScale('chest',bma),.85);
 for(const id of ['pao','sao','municipality'])assert.equal(chestPinRenderScale('chest',{src:'/assets/government-insignia/chest-'+id+'.png'}),1);
 for(const kind of ['collar','ribbon','suit'])assert.equal(chestPinRenderScale(kind,bma),1);
});
test('native and thumbnail render use original badge identity and centered scaled frame',async()=>{
 const s=await readFile(new URL('../src/studio-source.js',import.meta.url),'utf8');
 assert.ok(s.includes('w*=badgeScale;h*=badgeScale;'));
 assert.ok(s.includes('buildNativeAsset(kind,small,frame,preset,.5,option)'));
 assert.ok(s.includes('frame.x+frame.w*v.x-w/2'));
 assert.ok(s.includes('(centered?h/2:0)'));
});

test('female chest badge dimensions shrink 5% with center and other presets unchanged',()=>{
 for(const chest of [{x:.23,y:.525,width:.067},{x:.23,y:.525,width:.067,height:.042}]){
  const preset={chest,collar:{width:.045},ribbon:{width:.2}};
  const adjusted=femaleChestPinSizePreset('chest',preset,'female');
  const expected={...chest,width:chest.width*.95};if(Number.isFinite(chest.height))expected.height=chest.height*.95;
  assert.deepEqual(adjusted,{...preset,chest:expected});
  assert.equal(adjusted.collar,preset.collar);assert.equal(adjusted.ribbon,preset.ribbon);
  assert.equal(femaleChestPinSizePreset('chest',preset,'male'),preset);
  for(const kind of ['collar','ribbon','suit','background'])assert.equal(femaleChestPinSizePreset(kind,preset,'female'),preset);
  assert.equal(chestPinRenderScale('chest',{src:'/assets/government-insignia/chest-bma.png'}),.85);
 }
});
