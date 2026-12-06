export function unavailableOutputRights(message='ยังตรวจสอบสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองอีกครั้ง ไม่ต้องชำระเงินซ้ำ',code='rights_unavailable'){
 return {unlocked:null,fullEdit:false,checked:false,message,code};
}
export function downloadRightsFailure(status,serverCode){
 if(status===401||serverCode==='auth_required')return unavailableOutputRights('เข้าสู่ระบบด้วยบัญชีที่ใช้ชำระเงินหรือใช้โค้ด แล้วลองดาวน์โหลดรูปเดิมอีกครั้ง','auth_required');
 if(serverCode==='photo_not_unlocked')return unavailableOutputRights('ยังยืนยันสิทธิ์ของรูปนี้ไม่ได้ ลองตรวจสอบรายการเดิมอีกครั้งก่อนดาวน์โหลด','paid_output_pending');
 if(status===403||status===404)return unavailableOutputRights('เปิดรูปจากเมนูรูปที่ซื้อแล้วในบัญชีที่ใช้ชำระเงินหรือใช้โค้ด','output_not_found');
 if(status===410)return unavailableOutputRights('รูปนี้หมดระยะจัดเก็บ 7 วันแล้ว','photo_expired');
 return unavailableOutputRights();
}
export function downloadReadCanRetry(status){
 return !status||[202,408,425,429,500,502,503,504].includes(status);
}
export async function fetchOutputRights(jobId,request,headers,{retries=0,prepareCheckout=false}={}){
 if(!jobId)return unavailableOutputRights('ไม่พบรูปที่ต้องการ กรุณาเปิดงานหรือประมวลผลรูปก่อน','missing_output');
 for(let attempt=0;attempt<=retries;attempt++){
  let status=0;
  try{
   const r=await request('/api/images/'+encodeURIComponent(jobId)+'/rights'+(prepareCheckout?'?prepareCheckout=1':''),{headers,cache:'no-store'},7500);
   status=r.status;
   if(!r.ok){
    const data=await r.json?.().catch(()=>null);
    if(!downloadReadCanRetry(status))return downloadRightsFailure(status,data?.error);
   }else{
    const data=await r.json();
    if(typeof data?.unlocked==='boolean')return {...data,unlocked:data.unlocked,fullEdit:data.unlocked&&data.fullEdit===true,checked:true};
   }
  }catch(error){if(error?.name==='AbortError')return unavailableOutputRights()}
  if(attempt<retries)await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
 }
 return unavailableOutputRights();
}
// Open checkout only after an explicit successful verification of an unpaid image.
export function outputAccessResult(results,{purchaseAllowed=true}={}){
 if(!results.length)return {allowed:false,purchase:false,message:'กรุณาเพิ่มรูปและประมวลผล หรือเปิดงานที่บันทึกไว้ก่อน'};
 const unknown=results.findIndex(r=>typeof r?.unlocked!=='boolean'||r.checked===false);
 if(unknown>=0){const failure=results[unknown]||unavailableOutputRights();return {allowed:false,purchase:false,message:failure.message||unavailableOutputRights().message,code:failure.code}}
 if(results.every(r=>r.unlocked===true))return {allowed:true,purchase:false};
 if(!purchaseAllowed){const failure=downloadRightsFailure(403,'photo_not_unlocked');return {allowed:false,purchase:false,message:failure.message,code:failure.code}}
 return {allowed:false,purchase:true,message:'รูปนี้ยังไม่ได้รับเครดิตดาวน์โหลด กรุณาเลือกแพ็กเกจ'};
}
export function mergeOutputRights(previous,results){
 return Object.fromEntries(results.map(([id,right])=>[id,right?.checked===false&&right.code==='rights_unavailable'&&previous[id]?.unlocked===true?previous[id]:right]));
}
