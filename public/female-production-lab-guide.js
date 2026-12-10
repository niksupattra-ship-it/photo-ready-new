import {measureFemaleReference} from './female-reference-evidence-client.js';
const form=document.getElementById('form'),panel=document.getElementById('guide-panel'),image=document.getElementById('guide-image'),status=document.getElementById('guide-status'),download=document.getElementById('guide-download');
let sequence=0,controller,url,guideBlob=null,guideInputs=null,previewPending=null;
const selectedFiles=()=>['person','outfit','hair'].map(name=>form.elements[name].files[0]);
const legacyHairEvidenceCache=new Map();
async function legacyHairEvidence(id){
 const match=/^(?:seedream-0*|female-trial-)([1-9][0-9]*)$/.exec(id||'');
 if(!match)return null;
 const key=match[1];
 if(!legacyHairEvidenceCache.has(key)){
  const task=(async()=>{
   const response=await fetch('/assets/seedream-hairstyles/previews/'+key+'.webp',{signal:AbortSignal.timeout(6000)});
   if(!response.ok)return null;
   const blob=await response.blob();
   return (await measureFemaleReference(new File([blob],key+'.webp',{type:blob.type}))).evidence;
  })().catch(()=>null);
  legacyHairEvidenceCache.set(key,task);
  task.then(value=>{if(!value&&legacyHairEvidenceCache.get(key)===task)legacyHairEvidenceCache.delete(key);});
 }
 return legacyHairEvidenceCache.get(key);
}
export async function prepareEvidence(file){return (await measureFemaleReference(file)).evidence;}
export async function prepareLabSubmission(data){data.set('femalePreplacedFace',JSON.stringify(await prepareEvidence(data.get('person'))));}
async function preview(){
 guideBlob=null;guideInputs=null;
 const current=++sequence;controller?.abort();controller=new AbortController();const active=controller;
 if(url)URL.revokeObjectURL(url);url=null;image.removeAttribute('src');image.hidden=true;download.removeAttribute('href');download.hidden=true;
 const person=form.elements.person.files[0],outfit=form.elements.outfit.files[0],hair=form.elements.hair.files[0];panel.hidden=!person&&!outfit;
 if(!person||!outfit){status.textContent='เลือกรูปคนและชุดเพื่อดูไกด์';return;}
 status.textContent='กำลังจัดไกด์ใบหน้า–คอใหม่ตามชุด…';
 try{
  const root=document.documentElement.dataset;
  const endpoint=root.endpoint||'/api/female-production-lab';
  const data=new FormData();data.set('person',person);data.set('outfit',outfit);
  if(hair){
   data.set('hair',hair);
   if(endpoint!=='/api/male-production-lab')data.set('hairId',form.elements.hair.dataset.catalogueId||'upload-long');
  }
  const reference=endpoint==='/api/female-production-lab'&&hair?legacyHairEvidence(form.elements.hair.dataset.catalogueId):Promise.resolve(null);
  const [,ref]=await Promise.all([prepareLabSubmission(data),reference]);if(current!==sequence)return;
  if(ref)data.set('labHairReference',JSON.stringify(ref));
  const nativeHair=endpoint==='/api/female-production-lab'&&root.nativeHair==='on';
  const params=new URLSearchParams();if(nativeHair)params.set('hairPixels','native');
  const query=params.toString();
  const r=await fetch(endpoint+'/guide'+(query?'?'+query:''),{method:'POST',body:data,signal:AbortSignal.any([active.signal,AbortSignal.timeout(30000)])});
  if(!r.ok)throw Error('เตรียมไกด์ไม่สำเร็จ กรุณาเลือกรูปหน้าตรงและชุดใหม่');
  const blob=await r.blob();if(current!==sequence)return;guideBlob=blob;guideInputs=[person,outfit,hair];url=URL.createObjectURL(blob);image.src=url;image.hidden=false;download.href=url;download.hidden=false;
  status.textContent=hair
   ?r.headers.get('X-IDPROM-Guide-Revision')==='lab-legacy-hair-v5'
    ?(r.headers.get('X-IDPROM-Hair-Fit')==='legacy-preview-landmarks'?'ภาพไกด์ V5 · ระบบวาง PNG เดิม (จุดอ้างอิงจากภาพตัวอย่าง)':'ภาพไกด์ V5 · ระบบวาง PNG เดิม (ประมาณจุดจากช่องเปิด PNG)')
    :r.headers.get('X-IDPROM-Hair-Fit')==='adaptive-long-v1'
    ?'ภาพที่ส่งให้ AI · วางผมยาวหลังกรอบหน้าและคอ'
    :'ภาพที่ส่งให้ AI · ใช้ชุดและทรงผมที่เลือก'
   :'ไกด์เบื้องต้น · เลือกทรงผมเพื่อดูไกด์สุดท้าย';
 }catch(e){if(current===sequence)status.textContent=e.message;}
}
export async function prepareCompositeSubmission(data){
 const inputs=selectedFiles();
 const male=document.documentElement.dataset.endpoint==='/api/male-production-lab';
 if(inputs.some(file=>!file))throw Error('เลือกรูปคน ชุด และทรงผมเพื่อประกอบไกด์ก่อน');
 // Male lab must not send a guide cached before the latest server deploy.
 if(male||document.documentElement.dataset.endpoint==='/api/female-production-lab'){await preview();}
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i])){
  if(previewPending)await previewPending;
  if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))await preview();
 }
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))throw Error('เตรียมภาพไกด์ไม่สำเร็จ');
 const result=new FormData();
 result.set('guide',guideBlob,'idprom-guide.png');
 result.set('key',data.get('key'));
 result.set('requestId',data.get('requestId'));
 return result;
}
for(const name of ['person','outfit','hair'])form.elements[name].addEventListener('change',()=>{previewPending=preview();});
