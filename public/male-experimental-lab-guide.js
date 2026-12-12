import {prepareCompositeSubmission as prepare} from './female-production-lab-guide.js?v=35';
export {prepareEvidence,prepareLabSubmission} from './female-production-lab-guide.js?v=35';

const hair=document.querySelector('input[name="hair"]');
const originalHair=document.querySelector('input[name="useOriginalHair"]');
const prompt=document.getElementById('prompt');
const flashPromptLink=document.getElementById('flash-prompt-link');
function selectedHairId(){
 if(originalHair?.checked||!hair.files.length)return '';
 const number=/^(\d{2,3})\.png$/i.exec(hair.files[0].name)?.[1];
 return hair.dataset.catalogueId||(number?`seedream-${number}`:'');
}
let revision=0;
async function refreshPrompt(){
 const current=++revision;
 const id=selectedHairId();
 const suffix=id?'?hairId='+encodeURIComponent(id):'';
 flashPromptLink.href='/api/male-production-lab/flash-prompt'+suffix;
 try{
  const response=await fetch('/api/male-production-lab/prompt'+suffix,{cache:'no-store'});
  if(!response.ok)throw Error();
  const value=await response.text();
  if(current===revision)prompt.value=value;
 }catch{if(current===revision)prompt.value='โหลดตัวอย่าง Prompt ไม่สำเร็จ';}
}
hair.addEventListener('change',()=>queueMicrotask(refreshPrompt));
originalHair?.addEventListener('change',refreshPrompt);
export async function prepareCompositeSubmission(data){
 const id=selectedHairId();
 const result=await prepare(data);
 if(id)result.set('hairId',id);
 return result;
}
