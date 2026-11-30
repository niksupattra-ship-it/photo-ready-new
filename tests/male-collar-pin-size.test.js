import test from 'node:test';
import assert from 'node:assert/strict';
import {collarPinSizePreset,MALE_COLLAR_PIN_SCALE,collarRenderCenterY} from '../src/male-collar-pin-size.js';
test('male collar pins retain latest size and move only vertically',()=>{
 const preset={collar:{left:.4,right:.6,y:.2,width:.07,bandFill:.85},chest:{width:.08},ribbon:{width:.2}};
 assert.equal(MALE_COLLAR_PIN_SCALE,.839325);
 assert.ok(Math.abs(MALE_COLLAR_PIN_SCALE/.8835-.95)<1e-10);
 assert.deepEqual(collarPinSizePreset('collar',preset,'male'),{...preset,collar:{...preset.collar,renderScale:.839325,renderYScale:.9215}});
 for(const kind of ['chest','ribbon'])assert.equal(collarPinSizePreset(kind,preset,'male'),preset);
 assert.equal(collarPinSizePreset('collar',preset,'unknown'),preset);
});

test('male collar center moves upward by another three percent of its garment-relative vertical position, including seam-fitted centers',()=>{
 const p={collar:{left:.4,right:.6,y:.2,width:.07}};
 const m=collarPinSizePreset('collar',p,'male').collar;
 for(const [origin,center] of [[0,200],[100,300],[100,340]]){
  assert.ok(Math.abs(collarRenderCenterY(center,origin,m)-(origin+(center-origin)*.95*.97))<1e-10);
  assert.equal(collarRenderCenterY(center,origin,p.collar),center);
 }
 assert.equal(p.collar.renderYScale,undefined);
});

test('female image-left collar alone moves inward 5% of the remaining center distance',()=>{
 for(const left of [.265,.316,.318,.4]){
  const preset={collar:{left,right:.68,y:.285,width:.054,bands:{left:{top:.2,bottom:.3},right:{top:.2,bottom:.3}}},chest:{width:.067},ribbon:{width:.204}};
  const fitted=collarPinSizePreset('collar',preset,'female');
  assert.ok(Math.abs((.5-fitted.collar.left)/(.5-left)-.95)<1e-10);
  assert.deepEqual(fitted,{...preset,collar:{...preset.collar,left:left+(.5-left)*.05}});
  assert.equal(preset.collar.left,left);
  assert.equal(fitted.chest,preset.chest);assert.equal(fitted.ribbon,preset.ribbon);
  for(const kind of ['chest','ribbon','suit'])assert.equal(collarPinSizePreset(kind,preset,'female'),preset);
 }
});
