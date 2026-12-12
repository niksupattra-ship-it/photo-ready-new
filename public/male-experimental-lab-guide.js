import {prepareCompositeSubmission as prepare} from './female-production-lab-guide.js?v=35';
export {prepareEvidence,prepareLabSubmission} from './female-production-lab-guide.js?v=35';

const hair=document.querySelector('input[name="hair"]');
const prompt=document.getElementById('prompt');
const flashPromptLink=document.getElementById('flash-prompt-link');
const is37=(id,file)=>id ? id==='seedream-37' : /^37\.png$/i.test(file?.name||'');
let revision=0;
async function refreshPrompt(){
 const current=++revision;
 const suffix=is37(hair.dataset.catalogueId,hair.files[0])?'?hairId=seedream-37':'';
 flashPromptLink.href='/api/male-production-lab/flash-prompt'+suffix;
 try{
  const response=await fetch('/api/male-production-lab/prompt'+suffix,{cache:'no-store'});
  if(!response.ok)throw Error();
  const value=await response.text();
  if(current===revision)prompt.value=value;
 }catch{if(current===revision)prompt.value='โหลดตัวอย่าง Prompt ไม่สำเร็จ';}
}
hair.addEventListener('change',()=>queueMicrotask(refreshPrompt));
export async function prepareCompositeSubmission(data){
 const selected=is37(hair.dataset.catalogueId,data.get('hair'));
 const result=await prepare(data);
 if(selected)result.set('hairId','seedream-37');
 return result;
}
