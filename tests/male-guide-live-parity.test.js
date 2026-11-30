import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {captureFemaleFaceEvidence,FEMALE_FACE_OUTLINE} from '../female-preplaced-face-contract.js';
import {maleForeheadBrowEvidence} from '../female-reference-evidence-client.js';
import {BROW_IDS} from '../male-lab-forehead-pixels.js';
import {createExperimentalMaleGuide} from '../male-lab-forehead-guide.js';
import {createCurrentMaleGuide,currentMaleCompositePayload} from '../male-current-composite.js';
test('shared brow evidence is complete and rejects incomplete coordinates',()=>{
 const landmarks=[];for(const id of BROW_IDS)landmarks[id]={x:.4,y:.3};
 assert.deepEqual(maleForeheadBrowEvidence(landmarks),BROW_IDS.map(()=>({x:.4,y:.3})));
 assert.equal(maleForeheadBrowEvidence([]),null);
 landmarks[BROW_IDS[0]].x=2;assert.equal(maleForeheadBrowEvidence(landmarks),null);
});
test('male lab and production payload use identical guide bytes for same source, hair and garment',async()=>{
 const landmarks=[];for(const [i,id] of FEMALE_FACE_OUTLINE.entries()){const a=2*Math.PI*i/FEMALE_FACE_OUTLINE.length;landmarks[id]={x:.5+.22*Math.sin(a),y:.475-.275*Math.cos(a)};}
 for(const [id,x,y] of [[33,.35,.4],[263,.65,.4],[1,.5,.55],[152,.5,.75],[234,.28,.5],[454,.72,.5]])landmarks[id]={x,y};
 BROW_IDS.forEach((id,i)=>{landmarks[id]={x:i<10?.37:.63,y:.35};});
 const person=await sharp({create:{width:480,height:640,channels:3,background:'#ae806a'}}).composite([{input:await sharp({create:{width:100,height:70,channels:3,background:'#282322'}}).png().toBuffer(),left:190,top:110}]).png().toBuffer();
 const outfit=await readFile(new URL('../public/assets/government-uniforms/female-operational.png',import.meta.url));
 const hair=await readFile(new URL('../public/assets/seedream-hairstyles/references/82.png',import.meta.url));
 const options={files:{person:[{buffer:person}],outfit:[{buffer:outfit}],hair:[{buffer:hair}]},fields:{femalePreplacedFace:JSON.stringify(captureFemaleFaceEvidence(landmarks,480,640)),maleForeheadBrows:JSON.stringify(maleForeheadBrowEvidence(landmarks))}};
 assert.equal(createCurrentMaleGuide,createExperimentalMaleGuide);
 const guide=await createCurrentMaleGuide(options),payload=await currentMaleCompositePayload(options);
 assert.deepEqual(payload.image,['data:image/png;base64,'+guide.toString('base64')]);
 assert.deepEqual(await createExperimentalMaleGuide(options),guide);
});
test('production and lab send the shared eyebrow field from original landmark analysis',async()=>{
 const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),lab=await readFile(new URL('../public/male-experimental-lab-guide.js',import.meta.url),'utf8');
 assert.ok(main.includes('includeMaleForehead:maleLab'));
 assert.ok(main.includes("if(maleLab&&measured.maleForeheadBrows)fd.append('maleForeheadBrows'"));
 assert.ok(lab.includes('maleForeheadBrowEvidence(measured.landmarks)'));
});
