import test from 'node:test';
import assert from 'node:assert/strict';
import {collarPinSizePreset,MALE_COLLAR_PIN_SCALE} from '../src/male-collar-pin-size.js';
test('male collar pins shrink another five percent without moving their centres or other badges',()=>{
 const preset={collar:{left:.4,right:.6,y:.2,width:.07,bandFill:.85},chest:{width:.08},ribbon:{width:.2}};
 assert.equal(MALE_COLLAR_PIN_SCALE,.839325);
 assert.ok(Math.abs(MALE_COLLAR_PIN_SCALE/.8835-.95)<1e-10);
 assert.deepEqual(collarPinSizePreset('collar',preset,'male'),{...preset,collar:{...preset.collar,renderScale:.839325}});
 for(const kind of ['chest','ribbon'])assert.equal(collarPinSizePreset(kind,preset,'male'),preset);
 assert.equal(collarPinSizePreset('collar',preset,'female'),preset);
});
