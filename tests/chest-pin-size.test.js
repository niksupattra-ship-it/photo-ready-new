import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chestPinRenderScale} from '../src/chest-pin-size.js';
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
