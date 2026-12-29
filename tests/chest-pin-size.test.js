import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {POLICE_CHEST_SELECTIONS,POLICE_KHAKI_ANCHORS,policeChestPinFrames} from '../src/police-insignia.js';
import {chestPinRenderScale,chestRibbonSizePreset} from '../src/chest-pin-size.js';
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
  const adjusted=chestRibbonSizePreset('chest',preset,'female');
  const expected={...chest,width:chest.width*.95};if(Number.isFinite(chest.height))expected.height=chest.height*.95;
  assert.deepEqual(adjusted,{...preset,chest:expected});
  assert.equal(adjusted.collar,preset.collar);assert.equal(adjusted.ribbon,preset.ribbon);
  for(const kind of ['collar','ribbon','suit','background'])assert.equal(chestRibbonSizePreset(kind,preset,'female'),preset);
  assert.equal(chestPinRenderScale('chest',{src:'/assets/government-insignia/chest-bma.png'}),.85);
 }
});

test('male chest badges and ribbon bars are 7% smaller at their fitted anchors',()=>{
 const preset={collar:{width:.045},chest:{x:.23,y:.525,width:.067,height:.042},ribbon:{x:.76,top:.49,centerY:.52,width:.204}};
 for(const kind of ['chest','ribbon']){
  const adjusted=chestRibbonSizePreset(kind,preset,'male');
  const badge=preset[kind],expected={...badge,width:badge.width*.93};
  if(Number.isFinite(badge.height))expected.height=badge.height*.93;
  assert.deepEqual(adjusted,{...preset,[kind]:expected});
 }
 for(const kind of ['collar','rank','suit'])assert.equal(chestRibbonSizePreset(kind,preset,'male'),preset);
 assert.equal(chestRibbonSizePreset('ribbon',preset,null),preset);
 assert.equal(chestRibbonSizePreset('chest',null,'male'),null);
});

test('male police pin sizes shrink in both rows while the gap and nameplate clearance stay fixed',()=>{
 const frame={x:0,y:0,w:1504,h:1285};
 const placement=chestRibbonSizePreset('chest',POLICE_KHAKI_ANCHORS,'male').chest;
 for(const option of POLICE_CHEST_SELECTIONS){
  const before=policeChestPinFrames(frame,POLICE_KHAKI_ANCHORS.chest,option,.38,1.05);
  const after=policeChestPinFrames(frame,placement,option,.38,1.05);
  for(const [i,rect] of after.entries()){
   assert(Math.abs(rect.w-before[i].w*.93)<1e-9);
   assert(Math.abs(rect.h-before[i].h*.93)<1e-9);
  }
  assert(Math.abs(after[0].y+after[0].h-746)<1e-9);
  if(after[1]){
   assert(Math.abs(after[0].y-(after[1].y+after[1].h)-16)<1e-9);
   assert(after[1].x+after[1].w<=514+1e-9);
  }
 }
});
