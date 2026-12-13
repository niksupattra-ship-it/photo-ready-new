import {measureFemaleReference,measureCatalogueHairReference,measureMaleCatalogueHairReference} from './female-reference-evidence-client.js?v=hair-calibration';
const form=document.getElementById('form'),panel=document.getElementById('guide-panel'),image=document.getElementById('guide-image'),status=document.getElementById('guide-status'),download=document.getElementById('guide-download');
const originalHairChoice=form.elements.useOriginalHair;
let sequence=0,controller,url,guideBlob=null,guideInputs=null,guideAcademicTemplate=null,previewPending=null;
function selectedGuideInputs(){
 const useOriginalHair=originalHairChoice?.checked===true;
 return [form.elements.person.files[0],form.elements.outfit.files[0],useOriginalHair?null:form.elements.hair.files[0],useOriginalHair];
}
export async function prepareEvidence(file){return (await measureFemaleReference(file)).evidence;}
export async function prepareLabSubmission(data){data.set('femalePreplacedFace',JSON.stringify(await prepareEvidence(data.get('person'))));}
async function preview(){
 guideBlob=null;guideInputs=null;guideAcademicTemplate=null;
 const current=++sequence;controller?.abort();controller=new AbortController();const active=controller;
 if(url)URL.revokeObjectURL(url);url=null;image.removeAttribute('src');image.hidden=true;download.removeAttribute('href');download.hidden=true;
 const inputs=selectedGuideInputs();
 const [person,outfit,hair,useOriginalHair]=inputs;panel.hidden=!person&&!outfit;
 if(!person||!outfit){status.textContent='เลือกรูปคนและชุดเพื่อดูไกด์';return;}
 status.textContent=useOriginalHair?'กำลังจัดไกด์จากทรงผมเดิม…':'กำลังจัดไกด์ใบหน้า–คอใหม่ตามชุด…';
 try{
  const root=document.documentElement.dataset;
  const endpoint=root.endpoint||'/api/female-production-lab';
  const male=endpoint==='/api/male-production-lab';
  const data=new FormData();data.set('person',person);data.set('outfit',outfit);
  if(hair){
   data.set('hair',hair);
   if(!male)data.set('hairId',form.elements.hair.dataset.catalogueId||'upload-long');
  }
  const reference=hair&&(male||endpoint==='/api/female-production-lab')?(male?measureMaleCatalogueHairReference:measureCatalogueHairReference)(form.elements.hair.dataset.catalogueId):null;
  const originalHairMask=useOriginalHair?import('./female-lab-original-hair.js?v=2').then(({measureOriginalLabHair})=>measureOriginalLabHair(person)):null;
  const [,ref,mask]=await Promise.all([prepareLabSubmission(data),reference,originalHairMask]);if(current!==sequence)return;
  if(ref)data.set('labHairReference',JSON.stringify(ref));
  if(mask)data.set('originalHairMask',mask,'original-hair-mask.png');
  const nativeHair=endpoint==='/api/female-production-lab'&&root.nativeHair==='on';
  const params=new URLSearchParams();if(nativeHair)params.set('hairPixels','native');
  const query=params.toString();
  const r=await fetch(endpoint+'/guide'+(query?'?'+query:''),{method:'POST',body:data,signal:AbortSignal.any([active.signal,AbortSignal.timeout(30000)])});
  if(!r.ok)throw Error('เตรียมไกด์ไม่สำเร็จ กรุณาเลือกรูปหน้าตรงและชุดใหม่');
  if(useOriginalHair&&r.headers.get('X-IDPROM-Hair-Fit')!=='source-original')throw Error('เซิร์ฟเวอร์ยังจัดไกด์ทรงผมเดิมไม่ได้ กรุณาลองใหม่');
  const blob=await r.blob();if(current!==sequence)return;guideBlob=blob;guideInputs=inputs;guideAcademicTemplate=r.headers.get('X-IDPROM-Academic-Uniform');url=URL.createObjectURL(blob);image.src=url;image.hidden=false;download.href=url;download.hidden=false;
  const revision=r.headers.get('X-IDPROM-Guide-Revision');
  status.textContent=useOriginalHair?'ภาพที่ส่งให้ AI · ใช้ทรงผมเดิมจากรูปต้นฉบับ':hair
   ?male?'ไกด์ชาย · ใช้วิธีจัดวางแบบหญิง · '+(r.headers.get('X-IDPROM-Hair-Fit')==='male-preview-calibrated'?'เทียบพิกเซล PNG กับภาพตัวอย่างชาย':'ใช้จุดยึด PNG ชาย')
    :revision==='lab-source-ear-skin-v8'||revision==='lab-upper-collar-v7'
    ?'จัดคอจากขอบปกด้านบน · วางผมตามตำแหน่งใบหน้า'
    :revision==='lab-pixel-calibration-v6'
    ?(r.headers.get('X-IDPROM-Hair-Fit')==='pixel-calibrated-v6'?'ภาพไกด์ V6 · เทียบขอบ PNG กับภาพตัวอย่างจริง':'ภาพไกด์ V6 · จัดจากช่องเปิด PNG (ยังไม่ได้ยืนยันพิกัดภาพตัวอย่าง)')
    :r.headers.get('X-IDPROM-Hair-Fit')==='adaptive-long-v1'
    ?'ภาพที่ส่งให้ AI · วางผมยาวหลังกรอบหน้าและคอ'
    :'ภาพที่ส่งให้ AI · ใช้ชุดและทรงผมที่เลือก'
   :'ไกด์เบื้องต้น · เลือกทรงผมเพื่อดูไกด์สุดท้าย';
 }catch(e){if(current===sequence)status.textContent=e.message;}
}
export async function prepareCompositeSubmission(data){
 const inputs=selectedGuideInputs(),[person,outfit,hair,useOriginalHair]=inputs;
 const male=document.documentElement.dataset.endpoint==='/api/male-production-lab';
 if(!person||!outfit||(!hair&&!useOriginalHair))throw Error('เลือกรูปคน ชุด และทรงผมเพื่อประกอบไกด์ก่อน');
 // Male lab must not send a guide cached before the latest server deploy.
 if(male||document.documentElement.dataset.endpoint==='/api/female-production-lab'){await preview();}
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i])){
  if(previewPending)await previewPending;
  if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))await preview();
 }
 if(!guideBlob||!guideInputs?.every((file,i)=>file===inputs[i]))throw Error('เตรียมภาพไกด์ไม่สำเร็จ');
 const result=new FormData();
 result.set('guide',guideBlob,'idprom-guide.png');
 if(guideAcademicTemplate)result.set('academicUniformTemplate',guideAcademicTemplate);
 if(/^(male-police-khaki|female-khaki-[a-z-]+)\.png$/.test(outfit.name))result.set('outfitTemplate','/assets/government-uniforms/'+outfit.name);
 result.set('key',data.get('key'));
 result.set('requestId',data.get('requestId'));
 return result;
}
const refresh=()=>{previewPending=preview();};
for(const name of ['person','outfit'])form.elements[name].addEventListener('change',refresh);
const hairInput=form.elements.hair;
function syncOriginalHairChoice(){hairInput.required=!originalHairChoice.checked;}
if(originalHairChoice){
 syncOriginalHairChoice();
 originalHairChoice.addEventListener('change',()=>{syncOriginalHairChoice();refresh();});
}
hairInput.addEventListener('change',()=>{
 if(originalHairChoice){
  if(hairInput.files.length)originalHairChoice.checked=false;
  syncOriginalHairChoice();
 }
 refresh();
});
