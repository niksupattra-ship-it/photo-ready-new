import React from 'react';
import {createRoot} from 'react-dom/client';
import {StudioEditor} from '../../src/studio-editor.jsx';
import {readScannedPortraitFace} from '../../src/photo-upload-scan.js';
import '../../src/style.css';

const query=new URLSearchParams(location.search),account=query.has('account');
let interruptDelivery=query.has('interruptDelivery');
const jobId='job_'+'1'.repeat(36),resultId='job_'+'2'.repeat(36);
const outfit='/assets/government-uniforms/female-operational.png';
const frame={W:900,H:1200,uX:0,uY:600,uW:900,uH:600,templatePath:outfit};
const source=document.createElement('canvas');
source.width=900;source.height=1200;
source.getContext('2d').fillStyle='#1256af';source.getContext('2d').fillRect(0,0,900,1200);
const original=source.toDataURL();
const file=new File([await (await fetch(original)).blob()],'original.png',{type:'image/png'});
const rights={checked:true,unlocked:true,fullEdit:true,paidDownload:!account};
const snapshot={current:null};
const state=window.auto5Fixture={calls:[],remaining:5,finished:0,snapshot:()=>snapshot.current()};
const hair=[{id:'seedream-05',name:'ผมแสกกลาง',gender:'female',src:'/assets/seedream-hairstyles/previews/5.webp'}];
const assets=[];
createRoot(document.getElementById('root')).render(<StudioEditor initialSourcePhoto={file}
 initialLayers={[{name:'หัว · คอ · ผม',kind:'head',jobId,source:original,portraitMode:'female',generatedOutfitTemplate:outfit}]}
 placement={frame} femaleHair={hair} maleHair={assets} collarPins={assets} chestPins={assets} ribbons={assets} backgrounds={assets}
 templates={[{id:'female-operational',name:'ข้าราชการหญิง',template:outfit,gender:'female',cat:'government',group:'ข้าราชการ'}]}
 freeTemplatePaths={[outfit]} allOptionsAvailable paidHairAccess
 paidOutputIds={account?assets:[jobId]} editableOutputIds={[jobId]} onVerifyOutput={async()=>rights}
 thaiAccountRemaining={account?5:0} onCheckThaiOutfitAi={async()=>account?{accountCredits:true,remaining:state.remaining}:{paid:true,automaticEdits:5,remaining:state.remaining,replaceSource:true,workId:'fixture-work'}}
 purchaseSnapshotRef={snapshot} onBeforeProcess={async()=>true}
 onProcessPhoto={async (input,template,hairId,gender,finish,options)=>{
  state.calls.push({filename:input.name,template,hairId,gender,paid:input.idpromPaidPhotoReplacement,
   anchor:input.idpromReplacementAnchor||null,hasFace:Boolean(readScannedPortraitFace(input)),recovery:options.recoverExistingJob===true});
  const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(input)});
  return {layer:{name:'หัว · คอ · ผม',kind:'head',jobId:resultId,source:src,outputUnlocked:true,
   portraitComposition:'en-outfit-body-v1',portraitFramingVersion:'seedream-lab-native-frame-v1',generatedOutfitTemplate:outfit},
   placement:frame,commit:()=>{state.remaining--;state.finished++}};
 }}
 onFinishProcess={async(success,render)=>{if(success){
  const result=await render();
  if(!result?.size)throw Error('Missing rendered portrait');
  if(interruptDelivery){interruptDelivery=false;throw Error('Fixture delivery interrupted')}
 }}}
 onClose={()=>{}}/>);
