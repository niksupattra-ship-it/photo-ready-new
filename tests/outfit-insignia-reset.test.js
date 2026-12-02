import test from 'node:test';
import assert from 'node:assert/strict';
import {clearSwitchedOutfitInsignia} from '../src/government-insignia-retention.js';
const layers=[{kind:'head'},{kind:'suit'},{kind:'background'},{kind:'collar'},{kind:'chest'},{kind:'ribbon'},{kind:'uniform-detail'},{kind:'other',realUniformDetail:true}];
test('switching or removing a suit clears all prior accessory layers',()=>{for(const next of ['new',undefined])assert.deepEqual(clearSwitchedOutfitInsignia(layers,'old',next),layers.slice(0,3));});
test('same suit retains manually selected accessories',()=>assert.equal(clearSwitchedOutfitInsignia(layers,'old','old'),layers));
