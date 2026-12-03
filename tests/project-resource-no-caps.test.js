import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {createProjectResourceGuard} from '../src/project-resource-guard.js';
import {makeSavedProject,prepareSavedProject} from '../src/saved-project.js';
const base=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0X8AAAAASUVORK5CYII=','base64');
const header=(w,h,id=0)=>{const bytes=Buffer.concat([base,Buffer.from([id])]);bytes.writeUInt32BE(w,16);bytes.writeUInt32BE(h,20);return 'data:image/png;base64,'+bytes.toString('base64')};
const layer=(source,extra={})=>({name:'หัว · คอ · ผม',kind:'head',source,sourceFrame:{x:23,y:55,w:850,h:1140},x:12,y:7,scale:1.03,rotation:2,opacity:1,...extra});
const project=layers=>({format:'idprom-studio',version:1,width:900,height:1200,layers});
test('aggregate estimates exceeding the old 40MP / 320MB caps are advisory and preserve every layer',()=>{
 const p=project(Array.from({length:6},(_,i)=>layer(header(4000,3000,i))));const original=JSON.stringify(p),guard=createProjectResourceGuard(p),summary=guard.summary();
 assert(summary.uniquePixels>40_000_000);assert(summary.residentBytes>320*1024*1024);assert.equal(JSON.stringify(p),original);assert.equal(guard.checkDecoded(p.layers[0].source,4000,3000).uniqueImages,6);
});
test('large encoded canonical originals remain intact without being decoded at project open',async()=>{
 const small=header(1,1),original=header(12000,9000);const p={...project([layer(small)]),canonicalInput:original,downloadSource:small};const decoded=[];
 const restored=await prepareSavedProject(p,{fastOpen:true,decode:async src=>{decoded.push(src);return {width:1,height:1}},makeFile:blob=>blob});assert.deepEqual(decoded,[small]);assert.equal(restored.project.canonicalInput,original);assert(restored.source.idpromCanonicalInput instanceof Blob);
});
test('a real image above the old per-image cap saves and opens with identical PNG bytes and placement',async()=>{
 const png=await sharp({create:{width:4000,height:2100,channels:4,background:'#315d7b'}}).png().toBuffer(),source='data:image/png;base64,'+png.toString('base64'),l=layer(source);
 const saved=await makeSavedProject({layers:[l]});const reopened=await prepareSavedProject(saved,{decode:async src=>{const m=await sharp(Buffer.from(src.split(',')[1],'base64')).metadata();return {width:m.width,height:m.height}}});
 assert.equal(reopened.project.layers[0].source,source);assert.deepEqual(reopened.project.layers[0].sourceFrame,l.sourceFrame);assert.equal(reopened.project.layers[0].scale,l.scale);assert.deepEqual(Buffer.from(reopened.project.layers[0].source.split(',')[1],'base64'),png);
});
test('invalid dimensions and a decoded/header mismatch still reject corrupt project images',()=>{
 assert.throws(()=>createProjectResourceGuard(project([layer(header(0,1200))])),{code:'PROJECT_IMAGE_INVALID'});
 const p=project([layer(header(900,1200))]),guard=createProjectResourceGuard(p);assert.throws(()=>guard.checkDecoded(p.layers[0].source,900,1199),/ขนาดภาพ.*ไม่ตรง/);
});
