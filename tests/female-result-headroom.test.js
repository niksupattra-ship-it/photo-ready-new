import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {planFemaleResultHeadroom} from '../src/female-result-headroom.js';
import {planGuideEditLabFrame,portraitCanvasSize} from '../src/portrait-full-frame.js';
function portrait(w,h,top,bottom){const p=new Uint8ClampedArray(w*h*4);for(let y=top;y<bottom;y++)for(let x=w*.3|0;x<w*.7;x++)p[(y*w+x)*4+3]=255;return p;}
test('different source crops get 7% crown clearance and bottom contact with one uniform corner-style scale',()=>{
 for(const [w,h,top,bottom] of [[300,400,8,400],[300,400,90,370],[900,1200,75,1200],[1536,2048,250,2010]]){
  const pixels=portrait(w,h,top,bottom),before=pixels.slice(),p=planFemaleResultHeadroom(pixels,w,h);
  assert(p.applied);assert(Math.abs(p.y+top*p.scale-84)<1e-8);assert(Math.abs(p.y+bottom*p.scale-1200)<1e-8);
  assert(Math.abs(p.x+w*p.scale/2-450)<1e-8);assert(p.scale>0);assert.deepEqual(pixels,before);
  const face=60,neck=20,shoulders=150;assert(Math.abs((face*p.scale)/(shoulders*p.scale)-face/shoulders)<1e-12);assert(Math.abs((neck*p.scale)/(face*p.scale)-neck/face)<1e-12);
 }
});
test('isolated alpha specks do not replace the hair crown; uncertain masks retain a safe placement',()=>{
 const pixels=portrait(300,400,40,400);pixels[(2*300+100)*4+3]=255;const p=planFemaleResultHeadroom(pixels,300,400);assert.equal(p.crown,40);
 assert.equal(planFemaleResultHeadroom(new Uint8Array(300*400*4),300,400).applied,false);
});
test('actual female and male compose/render keep the native blob and complete Studio source frame without cropping',async()=>{
 const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),start=source.indexOf('async function composePortrait('),end=source.indexOf('\nasync function ',start+30),code=source.slice(start,end);
 const renderStart=source.indexOf('async function renderAdjustedFinal('),renderEnd=source.indexOf(' // V80 MASTER-RESOLUTION COMPOSITE:',renderStart),renderCode=source.slice(renderStart,renderEnd)+'\n}';
 const pixels=portrait(300,400,20,400),image={naturalWidth:300,naturalHeight:400};
 const env={ENGLISH_HEAD_PORTRAIT_VERSION:'head',ENGLISH_BODY_PORTRAIT_VERSION:'body',FEMALE_EXACT_PROMPT_VERSION:'current',FEMALE_LAB_PROCESS_VERSION:'previous',FEMALE_NANO_PROCESS_VERSION:'nano',FEMALE_MUSE_FLASH_PROCESS_VERSION:'muse',MALE_LAB_PROCESS_VERSION:'male-current',decodedPortraitImage:async()=>image,canvasFor:(width,height)=>({width,height,getContext:()=>({drawImage(){},getImageData:()=>({data:pixels}),setTransform(){},translate(){},rotate(){}})}),canvasPng:async c=>({width:c.width,height:c.height}),planFemaleResultHeadroom,planGuideEditLabFrame,portraitCanvasSize,blobDataURL:async()=> 'data:image/png;base64,complete-native-source',protectedPreviewMetadata:()=>({}),naturalStudioSkinMetadata:()=>({}),studioSkinWorkflowMetadata:()=>({})};
 const compose=Function('env','with(env){'+code+';return composePortrait}')(env),render=Function('env','with(env){'+renderCode+';return renderAdjustedFinal}')(env);
 for(const mode of ['female','male']){
  const blob={idpromPortraitComposition:'body',idpromEnglishFramingVersion:'seedream-lab-native-frame-v1',...(mode==='female'?{idpromMakeupPolicyVersion:'current'}:{idpromMaleLabProcessVersion:'male-current'})},result=await compose(blob),native=planGuideEditLabFrame(pixels,300,400);
  const expected={scale:native.scale*3,x:Math.round(native.x)*3,y:Math.round(native.y)*3};
  assert.equal(result.blob,blob);assert.equal(result.lock.scale,expected.scale);assert.equal(result.lock.hX,expected.x);assert.equal(result.lock.hY,expected.y);assert.equal(result.lock.headW,300);assert.equal(result.lock.headH,400);assert(Math.abs(result.lock.hY+20*result.lock.scale-84)<=1.5);
  const layers=[],args=[blob,result.lock,{scale:1}];args[15]=layers;await render(...args);
  assert.equal(layers.length,1);assert.equal(layers[0].source,'data:image/png;base64,complete-native-source');assert.deepEqual(layers[0].sourceFrame,{x:expected.x,y:expected.y,w:300*expected.scale,h:400*expected.scale});
  const out=await render(blob,result.lock,{},0,undefined,null);
  assert.deepEqual(out,{width:300,height:400});
 }
});

test('server preframed female and male results use identity placement, full native output and no second frame fit',async()=>{
 const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8'),start=source.indexOf('async function composePortrait('),end=source.indexOf('\nasync function ',start+30);
 const image={naturalWidth:1728,naturalHeight:2304},env={ENGLISH_HEAD_PORTRAIT_VERSION:'head',ENGLISH_BODY_PORTRAIT_VERSION:'body',FEMALE_EXACT_PROMPT_VERSION:'current',FEMALE_LAB_PROCESS_VERSION:'previous',MALE_LAB_PROCESS_VERSION:'male-current',decodedPortraitImage:async()=>image,canvasFor:()=>assert.fail('A preframed image must not be re-fitted')};
 const compose=Function('env','with(env){'+source.slice(start,end)+';return composePortrait}')(env);
 for(const mode of ['female','male']){
 const blob={idpromPortraitComposition:'body',idpromEnglishFramingVersion:'seedream-lab-preframed-v1',...(mode==='female'?{idpromMakeupPolicyVersion:'current'}:{idpromMaleLabProcessVersion:'male-current'})};
 const result=await compose(blob);assert.equal(result.blob,blob);assert(Math.abs(result.lock.hX)<1e-10);assert(Math.abs(result.lock.hY)<1e-10);assert(Math.abs(result.lock.scale-900/1728)<1e-12);assert.equal(result.lock.headW,1728);assert.equal(result.lock.headH,2304);
 }
});
