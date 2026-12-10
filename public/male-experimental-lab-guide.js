import {measureFemaleReference,maleForeheadBrowEvidence} from './female-reference-evidence-client.js?v=male-forehead-v1';
const form=document.getElementById('form'),panel=document.getElementById('guide-panel'),image=document.getElementById('guide-image'),status=document.getElementById('guide-status'),download=document.getElementById('guide-download');
let sequence=0,controller,url,guideBlob=null,guideInputs=null,guideAcademicTemplate=null,previewPending=null;
const selectedFiles=()=>['person','outfit','hair'].map(name=>form.elements[name].files[0]);
export async function prepareEvidence(file){return (await measureFemaleReference(file)).evidence;}
export async function prepareLabSubmission(data){data.set('femalePreplacedFace',JSON.stringify(await prepareEvidence(data.get('person'))));}
const cleanup=document.getElementById('forehead-cleanup');
const maleReferenceCache=new Map();
async function malePreviewEvidence(id){
 const number=/^seedream-([1-9][0-9]{0,2})$/.exec(id||'')?.[1];if(!number)return null;
 if(!maleReferenceCache.has(number)){
  const task=fetch('/assets/male-hairstyles/previews/'+number+'.webp',{signal:AbortSignal.timeout(6000)})
   .then(async r=>r.ok?(await measureFemaleReference(await r.blob())).evidence:null).catch(()=>null);
  maleReferenceCache.set(number,task);task.then(v=>{if(!v&&maleReferenceCache.get(number)===task)maleReferenceCache.delete(number);});
 }
 return maleReferenceCache.get(number);
}
async function preview(){
 guideBlob=null;guideInputs=null;guideAcademicTemplate=null;
 const current=++sequence;controller?.abort();controller=new AbortController();const active=controller;
 if(url)URL.revokeObjectURL(url);url=null;image.removeAttribute('src');image.hidden=true;download.removeAttribute('href');download.hidden=true;
 const person=form.elements.person.files[0],outfit=form.elements.outfit.files[0],hair=form.elements.hair.files[0];panel.hidden=!person&&!outfit;
 if(!person||!outfit){status.textContent='เลือกรูปคนและชุดเพื่อดูไกด์';return;}
 status.textContent='กำลังจัดไกด์ใบหน้า–คอใหม่ตามชุด…';
 try{
  const data=new FormData();data.set('person',person);data.set('outfit',outfit);if(hair)data.set('hair',hair);const femaleStyle=document.documentElement.dataset.maleGuideStyle==='female-v6';const [measured,ref]=await Promise.all([measureFemaleReference(person),femaleStyle&&hair?malePreviewEvidence(form.elements.hair.dataset.catalogueId):Promise.resolve(null)]);if(ref)data.set('labHairReference',JSON.stringify(ref));data.set('femalePreplacedFace',JSON.stringify(measured.evidence));if(cleanup?.checked){const brows=maleForeheadBrowEvidence(measured.landmarks);if(brows)data.set('maleForeheadBrows',JSON.stringify(brows));}if(current!==sequence)return;
  const r=await fetch((document.documentElement.dataset.endpoint||'/api/female-production-lab')+'/guide'+(femaleStyle?'?guideStyle=female-v6':''),{method:'POST',body:data,signal:AbortSignal.any([active.signal,AbortSignal.timeout(30000)])});
  if(!r.ok)throw Error('เตรียมไกด์ไม่สำเร็จ กรุณาเลือกรูปหน้าตรงและชุดใหม่');
  const changed=r.headers.get('X-IDPROM-Forehead-Changed'),reason=r.headers.get('X-IDPROM-Forehead-Reason');
  const blob=await r.blob();if(current!==sequence)return;guideBlob=blob;guideInputs=[person,outfit,hair];guideAcademicTemplate=r.headers.get('X-IDPROM-Academic-Uniform');url=URL.createObjectURL(blob);image.src=url;image.hidden=false;download.href=url;download.hidden=false;
  if(femaleStyle){status.textContent=hair?'ไกด์ชาย · ใช้วิธีจัดวางแบบหญิง · '+(r.headers.get('X-IDPROM-Hair-Fit')==='male-preview-calibrated'?'เทียบพิกเซล PNG กับภาพตัวอย่างชาย':'ใช้จุดยึด PNG ชาย'):'ไกด์เบื้องต้น · เลือกทรงผมเพื่อดูไกด์สุดท้าย';return;}
  status.textContent=(hair?'ภาพที่ 1 ที่ส่งให้ AI จริง · วางผมทับใบหน้า · ชุดอยู่บนสุด':'ไกด์เบื้องต้น · เลือกทรงผมเพื่อดูไกด์สุดท้าย')+(cleanup?.checked?' · ลบผมเดิม: '+(Number(changed)>0?'ปรับ '+changed+' พิกเซล':reason==='no_skin_reference'?'หาสีผิวอ้างอิงไม่สำเร็จ':reason==='forehead_geometry'?'พื้นที่เหนือคิ้วไม่เพียงพอ':reason==='disabled_or_missing_landmarks'?'ข้อมูลคิ้วไม่ครบ':'ไม่พบพิกเซลผมที่เข้าเงื่อนไข'):'');
 }catch(e){if(current===sequence)status.textContent=e.message;}
}
export async function prepareCompositeSubmission(data){
 const inputs=selectedFiles();
 const male=document.documentElement.dataset.endpoint==='/api/male-production-lab';
 if(inputs.some(file=>!file))throw Error('เลือกรูปคน ชุด และทรงผมเพื่อประกอบไกด์ก่อน');
 // Male lab must not send a guide cached before the latest server deploy.
 if(male){await preview();}
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i])){
  if(previewPending)await previewPending;
  if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))await preview();
 }
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))throw Error('เตรียมภาพไกด์ไม่สำเร็จ');
 const result=new FormData();
 result.set('guide',guideBlob,'idprom-guide.png');
 if(guideAcademicTemplate)result.set('academicUniformTemplate',guideAcademicTemplate);
 result.set('key',data.get('key'));
 result.set('requestId',data.get('requestId'));
 return result;
}
cleanup?.addEventListener('change',()=>{previewPending=preview();});
for(const name of ['person','outfit','hair'])form.elements[name].addEventListener('change',()=>{previewPending=preview();});
