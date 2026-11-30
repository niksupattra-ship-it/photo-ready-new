import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {StudioEditor} from '../../src/studio-editor.jsx';
import '../../src/style.css';
const make=()=>Object.assign(document.createElement('canvas'),{width:256,height:384});
const clean=make(),x=clean.getContext('2d');
x.fillStyle='#89aac2';x.fillRect(0,0,256,384);
for(let y=0;y<384;y+=16)for(let z=0;z<256;z+=16){x.fillStyle=(y+z)%32?'#e6d9bd':'#526a75';x.fillRect(z,y,16,16)}
const preview=make();preview.getContext('2d').drawImage(clean,0,0);preview.getContext('2d').fillStyle='#ff00ff';preview.getContext('2d').fillRect(96,144,64,32);
const cleanSource=clean.toDataURL(),previewSource=preview.toDataURL(),snapshot={current:null};
const params=new URLSearchParams(location.search),control=params.has('clean');
const suitMode=params.get('suit-policy'),suitLimit=suitMode==='premium'?5:3;
const suitFixtures=Array.from({length:6},(_,i)=>({id:'fixture-outfit-'+i,name:'ชุดทดสอบ '+(i+1),template:'/fixture-outfit-'+i+'.png',preview:cleanSource,gender:'male',group:'สมัครงาน'}));
const suitPolicy={limited:suitMode!=='unlimited',limit:suitLimit,choices:suitFixtures.slice(0,suitLimit).map(t=>t.template)};
const f=window.protectedFixture={paid:control||Boolean(suitMode),suitSelections:[],loads:0,exports:[],fail:false,scope:'fixture-member',snapshot:()=>snapshot.current?.(),cleanSource,previewSource};
const layer={id:'protected-head',name:'หัว · คอ · ผม',kind:'head',source:control?cleanSource:previewSource,sourceFrame:{x:0,y:0,w:900,h:1200},jobId:'job-protected',portraitMode:'male',femaleEyeStyle:'natural',restrictedTrial:true,...(suitMode?{hairId:'seedream-82',generatedOutfitTemplate:suitFixtures[0].template}:{}),protectedOutput:control||params.has('legacy')?null:{version:'server-watermark-v1',jobId:'job-protected',finish:'natural'}};
function App(){
 const [revision,setRevision]=useState(0);f.renderedScope=f.scope;
 const paid=f.paid&&f.scope==='fixture-member';
 f.pay=()=>{f.paid=true;setRevision(n=>n+1)};f.refresh=()=>setRevision(n=>n+1);f.switchAccount=()=>{f.scope='other-member';setRevision(n=>n+1)};
 return <StudioEditor initialLayers={window.__protectedSaved?.layers||[layer]} initialEasy={params.has('easy')} accountScope={f.scope} templates={suitMode?suitFixtures:params.has('watermark-ui')?[{id:'fixture-outfit',name:'ชุดตัวอย่าง',template:cleanSource,gender:'male'}]:[]} backgrounds={[]}
  onSelectSuit={suitMode?async(jobId,templates)=>{f.suitSelections.push({jobId,templates});return suitPolicy}:undefined}
  paidOutputIds={paid?['job-protected']:[]} editableOutputIds={paid?['job-protected']:[]} hasCredits={false}
  purchaseSnapshotRef={snapshot} onClose={()=>{}} onRequestUnlock={()=>{f.purchaseRequested=true}}
  onLoadCleanOutput={async()=>{const scope=f.scope;f.loads++;if(f.gate)await f.gate;if(scope!==f.scope)throw Error('FIXTURE_ACCOUNT_CHANGED');if(f.fail)throw Error('FIXTURE_CLEAN_UNAVAILABLE');return cleanSource}}
  onVerifyOutput={async()=>({checked:true,unlocked:f.paid&&f.scope==='fixture-member',fullEdit:f.paid&&f.scope==='fixture-member',premiumHair:false,paidDownload:f.paid&&f.scope==='fixture-member'})}
  onUseDownloadCredit={async()=>{f.creditsRedeemed=(f.creditsRedeemed||0)+1;f.paid=true;setRevision(n=>n+1);return {available:true,unlocked:true}}}
  onReceiveImage={async(blob,context)=>{f.exports.push({blob,context,url:URL.createObjectURL(blob)});return {delivery:'fixture'}}}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
