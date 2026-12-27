import {THAI_DAILY_TRIAL_MESSAGE,ENGLISH_DAILY_TRIAL_MESSAGE} from '../thai-daily-trial-copy.js';

// Present actionable, safe errors without exposing private server responses.
// Do not imply the customer image is bad unless validation actually failed.
export function describePortraitFailure(error,english=false){
 const code=String(error?.code||'').slice(0,70);
 const status=Number(error?.status||0);
 const message=String(error?.message||'');
 const stage=String(error?.idpromProcessStage||error?.stage||'').slice(0,40);
 const hint=(en,th)=>english?en:th;
 const make=(key,enTitle,enMessage,thTitle,thMessage)=>({
  code:key,title:hint(enTitle,thTitle),message:hint(enMessage,thMessage),
  ...(stage?{stage}:{}),...(status?{status}:{})
 });
 if(error?.idpromRecoverableJob){
  return make('recover_result','AI finished — recover your photo','The photo was generated, but Studio could not finish displaying it. Choose Recover original result to reopen the SAME job without another AI generation or credit reservation.','AI สร้างรูปเสร็จแล้ว · รับผลเดิมได้','AI สร้างรูปสำเร็จ แต่ Studio เปิดผลไม่ครบ กด “รับผลเดิม” เพื่อเปิดงานเดิม โดยไม่สร้างซ้ำหรือจองเครดิตใหม่');
 }
 if(code==='RUNWAY_ALPHA_INVALID'){
  return make('provider_output','Transparent photo not returned','Nano Banana 3 returned a photo with invalid transparency. Try again with the same source photo.','AI ส่งรูปโปร่งใสไม่สมบูรณ์','Nano Banana 3 ส่งรูปที่พื้นหลังโปร่งใสไม่สมบูรณ์ กรุณาลองอีกครั้งด้วยรูปเดิม');
 }
 const model={nano:'Nano Banana 3',base:'Seedream 5.5',flash:'Flash 5.0',muse:'Muse Image 2'}[error?.runwayStage]||'';
 if(code==='FEMALE_FACE_POSE_MISMATCH'){
  return make('quality_check','AI changed the face or head angle',`${model||'AI'} returned a face that did not match the source geometry. Your original photo is kept.`,'AI เปลี่ยนโครงหน้าหรือมุมเอียง',`${model||'AI'} ส่งรูปที่โครงหน้าหรือมุมเอียงต่างจากต้นฉบับ ระบบเก็บรูปต้นฉบับไว้ให้`);
 }
 if(code==='RUNWAY_TASK_FAILED'||code==='RUNWAY_TASK_CANCELLED'){
  const en=`${model||'The image provider'} stopped before returning a photo. Your source photo is kept. Try the same photo again.`;
  const th=`${model||'ผู้ให้บริการ AI'} หยุดประมวลผลก่อนส่งรูปกลับมา รูปต้นฉบับยังอยู่ กด “ลองอีกครั้ง” เพื่อใช้รูปเดิม`;
  return make('network','Image generation did not finish',en,'AI สร้างรูปไม่สำเร็จ',th);
 }
 if(code==='RUNWAY_MODEL_UNAVAILABLE'){
  return make('provider_unavailable','Photo model temporarily unavailable',`${model||'The AI model'} is temporarily unavailable. Your source photo is kept.`,`ระบบสร้างรูปหยุดชั่วคราว`,`${model||'ผู้ให้บริการ AI'} ยังประมวลผลไม่ได้ชั่วคราว รูปต้นฉบับยังอยู่`);
 }
 if(code==='RUNWAY_ASSET_INVALID'){
  return make('guide_preparation','Image reference rejected','The image provider rejected the reference prepared for this job. Your source photo is kept.','ผู้ให้บริการไม่รับภาพอ้างอิง','ผู้ให้บริการ AI ปฏิเสธภาพอ้างอิงที่ระบบเตรียมให้ รูปต้นฉบับยังอยู่');
 }
 if(code==='RUNWAY_INPUT_VALIDATION'){
  return make('provider_rejected','Image generation input rejected',`${model||'The image provider'} rejected the input for this job. Your source photo is kept.`,`${model||'ผู้ให้บริการ AI'} ไม่รับข้อมูลสำหรับสร้างรูป`,`ผู้ให้บริการหยุดงานตอนตรวจข้อมูลที่ส่งไป รูปต้นฉบับยังอยู่`);
 }
 if(code==='RUNWAY_QUOTA_EXHAUSTED'){
  return make('provider_unavailable','Photo generation quota reached','The image provider has reached its rolling 24-hour quota. Your source photo is kept.','โควต้าสร้างรูปชั่วคราวเต็ม','ผู้ให้บริการรับงานครบตามโควต้าย้อนหลัง 24 ชั่วโมง รูปต้นฉบับยังอยู่');
 }
 if(/\bRunway HTTP 429\b/.test(message)){
  return make('provider_unavailable','Photo service temporarily busy','The image provider temporarily declined this request. Your source photo is kept.','ระบบสร้างรูปยังรับงานเพิ่มไม่ได้','ผู้ให้บริการจำกัดการรับงานชั่วคราว รูปต้นฉบับยังอยู่');
 }
 if(code==='RUNWAY_CREDIT_UNAVAILABLE'){
  return make('provider_unavailable','Photo service temporarily unavailable','The image service cannot start new jobs right now. Your source photo is kept.','ระบบสร้างรูปหยุดชั่วคราว','ผู้ให้บริการยังรับงานใหม่ไม่ได้ รูปต้นฉบับยังอยู่ กรุณาลองอีกครั้งเมื่อระบบพร้อม');
 }
 if(['RUNWAY_REQUEST_REJECTED','RUNWAY_REFERENCE_REJECTED'].includes(code)){
  return make('network','Could not start this photo','The image provider could not start the job. Try the same photo again.','เริ่มสร้างรูปไม่ได้','ผู้ให้บริการยังเริ่มงานนี้ไม่ได้ กด “ลองอีกครั้ง” เพื่อใช้รูปเดิม');
 }
 if(code==='RUNWAY_CONTENT_REJECTED'||code==='AI_INPUT_REJECTED'||code==='AI_OUTPUT_REJECTED'||/SensitiveContentDetected/.test(message)){
  return make('provider_rejected','Image could not be generated','The image provider did not return a usable image. No photo will be substituted for a rejected output.','AI ไม่อนุญาตให้สร้างภาพนี้','ผู้ให้บริการ AI ไม่ส่งผลลัพธ์สำหรับภาพนี้ ระบบจะไม่ใช้ภาพอื่นแทน');
 }
 if(stage==='quality_check'||code==='portrait_finish_incomplete'||code==='selected_hairstyle_mismatch'){
  return make('quality_check','The AI result needs another attempt','The generated result did not pass the face, hairstyle or cutout check. The previous photo is preserved.','ผลลัพธ์ AI ยังไม่ผ่านการตรวจ','รูปที่สร้างยังไม่ตรงเงื่อนไขใบหน้า ทรงผม หรือขอบภาพ ระบบเก็บรูปเดิมไว้');
 }
 if(code==='PORTRAIT_MODEL_UNAVAILABLE'||code==='PORTRAIT_MODEL_TIMEOUT'||stage==='prepare_model'){
  return make('model_initialization','Photo tools could not start','The face-analysis tools did not finish loading. Tap Retry to prepare them again; no new AI generation was submitted.','เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ','ระบบยังโหลดเครื่องมือตรวจใบหน้าไม่ครบ กด “ลองอีกครั้ง” เพื่อเตรียมใหม่ ขั้นตอนนี้ยังไม่ได้ส่งงานสร้างภาพและยังไม่ใช้สิทธิ์');
 }
 if(status===429||code==='ACTIVE_AI_JOB'){
  return make('active_ai_job','A photo is already processing','Finish or cancel the previous AI job before starting another.','มีงาน AI กำลังประมวลผล','รอให้งานเดิมเสร็จหรือยกเลิกก่อน แล้วจึงสร้างภาพใหม่');
 }
 if(code==='thai_work_ai_exhausted'||code==='thai_work_ai_expired'){
  return make('thai_work_ai_exhausted','Automatic edits unavailable','You can still place an outfit manually in Studio.','สิทธิ์ตัดต่ออัตโนมัติของรูปนี้หมดแล้ว','ยังวางชุดและปรับรูปด้วยมือในสตูดิโอได้');
 }
 if(code==='thai_account_ai_exhausted'){
  return make(code,'No automatic edit credits remaining','You can still place an outfit manually in Studio.','เครดิตตัดต่ออัตโนมัติหมดแล้ว','ยังวางชุดและปรับรูปด้วยมือในสตูดิโอได้');
 }
 if(code==='daily_trial_limit'||code==='english_ai_daily_limit'){
  return make('daily_trial_limit','Daily free trial used',ENGLISH_DAILY_TRIAL_MESSAGE,THAI_DAILY_TRIAL_MESSAGE,'');
 }
 if(code==='trial_unavailable'){
  return make('network','Could not check free trial availability','Your current photo is still available. Try again.','ตรวจสอบสิทธิ์ทดลองใช้ฟรีไม่สำเร็จ','รูปเดิมยังอยู่ กด “ลองอีกครั้ง” เพื่อสร้างรูปทรงที่เลือก');
 }
 if(status===402||code==='credit_required'||code==='private_trial_inactive'){
  return make('credit_required','Photo credit required','Check your available photo credits before trying again.','ต้องมีสิทธิ์สร้างภาพ','ตรวจสอบสิทธิ์หรือเครดิตที่เหลือก่อนดำเนินการ');
 }
 if(code==='thai_basic_free_hair_only'){
  return make('editing_restricted','This edit is outside your package','Choose an available hairstyle or place an outfit manually in Studio.','ชุดนี้ใช้การตัดต่ออัตโนมัติไม่ได้','เลือกทรงผมที่ใช้ได้ หรือวางชุดเองใน Studio');
 }
 if(code==='premium_hair_required'||code==='premium_suit_required'){
  return make('editing_restricted','This choice requires a different package','Choose an available outfit or hairstyle and try again.','ตัวเลือกนี้ต้องใช้สิทธิ์อีกแพ็กเกจ','เลือกชุดหรือทรงผมที่ใช้ได้ แล้วลองอีกครั้ง');
 }
 if(status===401||code==='auth_required'){
  return make('auth_required','Sign in to continue','Sign in with the account you used for this photo.','เข้าสู่ระบบเพื่อเปิดรูปเดิม','ใช้บัญชีที่สร้างรูปหรือชำระเงิน แล้วกลับมาลองอีกครั้ง');
 }
 if(status===403){
  return make('photo_access_denied','Could not confirm access to this photo','Open the original photo in the account you used for it. If you already paid, check Purchased Photos.','ยังเปิดรูปนี้ไม่ได้','เปิดรูปจากบัญชีที่ใช้สร้างรูป หากชำระแล้วให้ตรวจในเมนูรูปที่ซื้อแล้ว');
 }
 if(status===413){
  return make('upload_validation','Could not complete processing','The uploaded request exceeded an upload limit. Choose another photo or try again.','ส่งรูปไม่สำเร็จ','ข้อมูลที่ส่งเกินขนาดที่ระบบรองรับ กรุณาลองอีกครั้ง');
 }
 if(code==='AI_JOB_POLL_TIMEOUT'||code==='AI_EXISTING_JOB_CHECK_FAILED'){
  return make('recover_result','Your photo job is still available','Check the same job again to receive the photo when it is ready.','ยังรับผลรูปนี้ไม่ได้','กดรับผลเดิมเพื่อตรวจงานนี้อีกครั้ง ระบบจะใช้คำขอเดิม');
 }
 if(code==='portrait_storage_busy'){
  return make('network','Photo queue temporarily busy','Try sending the same photo again.','ระบบรับรูปกำลังติดขัด','กดลองอีกครั้งเพื่อส่งรูปเดิม');
 }
 if(stage==='submit_job'&&(code==='REQUEST_TIMEOUT'||/failed to fetch|networkerror|fetch failed|load failed|network request failed/i.test(message))){
  return make('upload','Photo upload interrupted','The photo could not be uploaded or its receipt could not be confirmed. Your previous photo is kept. Check the existing job before trying again.','ส่งรูปไม่สำเร็จ','การอัปโหลดหรือการยืนยันรับรูปสะดุด รูปเดิมยังอยู่ กรุณาตรวจสอบงานเดิมก่อนลองอีกครั้ง');
 }
 if(code==='PORTRAIT_MODEL_TIMEOUT'||/timed out|timeout|หมดเวลารอ|ใช้เวลานาน/i.test(message)){
  return make('timeout','Processing timed out','Check the photo job status before starting another generation.','ประมวลผลใช้เวลานานเกินไป','ตรวจสอบสถานะงานก่อนสร้างภาพใหม่ เพื่อป้องกันการใช้สิทธิ์ซ้ำ');
 }
 if(/failed to fetch|networkerror|fetch failed|load failed|network request failed/i.test(message)||status===502||status===503||status===504){
  return make('network','Connection interrupted','The connection was interrupted. Check the current job status before retrying.','การเชื่อมต่อขัดข้อง','ตรวจสอบสถานะงานที่กำลังทำอยู่ก่อนลองอีกครั้ง');
 }
 if(code==='GUIDE_IMAGE_TOO_LARGE'||code==='GUIDE_IMAGE_UNREADABLE'){
  return make('face_validation','Could not read this photo','Choose a JPG, PNG or WebP image your device can open.','เปิดรูปสำหรับตรวจใบหน้าไม่สำเร็จ','กรุณาเลือกไฟล์ JPG, PNG หรือ WebP ที่เปิดได้บนอุปกรณ์');
 }
 if(['GUIDE_FACE_NOT_FOUND','GUIDE_MULTIPLE_FACES','GUIDE_FACE_FRAMING'].includes(code)||/ตรวจใบหน้า|ไม่พบใบหน้า|รูปหน้าตรง|แนวผม|ตำแหน่งคาง|ใบหน้าในรูปใหม่เล็ก|face.*detect|invalid image/i.test(message)){
  return make('face_validation','Could not analyze this face','Use a clear, front-facing photo showing the face and hairline.','ตรวจสอบใบหน้าในรูปไม่ได้','ลองใช้รูปหน้าตรงที่เห็นใบหน้าและแนวผมชัดเจน');
 }
 if(error?.idpromRecoverableJob||['local_finish','fetch_result','fetch_makeup','verify_rights'].includes(stage)){
  return make('recover_existing_ai','AI image created — reopening failed',
   'The AI result was completed and kept. Retry this same photo to reopen the existing result without starting another AI generation or using another credit.',
   'AI สร้างภาพสำเร็จแล้ว แต่ Studio เปิดผลไม่ได้',
   'ระบบเก็บผล AI เดิมไว้แล้ว กดประมวลผลรูปเดิมอีกครั้งเพื่อรับผลเดิม ไม่ส่งสร้างใหม่และไม่หักเครดิตซ้ำ');
 }
 if(stage==='studio_hydrate'){
  return make('studio_hydrate','Could not open the finished photo','The image generation may have succeeded, but Studio could not load it into the editor. Check the existing result before generating again.','ไม่สามารถเปิดภาพผลลัพธ์ใน Studio','AI อาจสร้างภาพสำเร็จแล้ว แต่ Studio โหลดภาพเข้าเครื่องมือไม่ได้ กรุณาตรวจสอบผลงานเดิมก่อนสร้างใหม่');
 }
 if(stage==='compose'){
  return make('compose','Could not display the generated photo','The AI output may already be complete. Check the current job before starting another generation.','ประกอบภาพไม่สำเร็จ','งาน AI อาจสร้างเสร็จแล้ว กรุณาตรวจสอบงานเดิมก่อนสร้างใหม่');
 }
 if(/XML parse error|Buffer size limit exceeded|XML_PARSE_HUGE/.test(message)){
  return make('guide_preparation','Could not prepare the face guide','The server could not prepare this image. Your original photo has been kept. Try again.','เตรียมไกด์ใบหน้าไม่สำเร็จ','ระบบเตรียมภาพขัดข้อง รูปต้นฉบับยังอยู่ กรุณาลองอีกครั้ง');
 }
 if(status>=500){
  return make('server','Photo service unavailable','The photo service encountered an error. Check the current job before trying again.','ระบบสร้างภาพขัดข้อง','ตรวจสอบสถานะงานเดิมก่อนลองอีกครั้ง');
 }
 return make('unknown','Could not complete processing','The previous photo has been kept. Try again; if the issue continues, report the error stage shown below.','ประมวลผลไม่สำเร็จ','ระบบสร้างภาพขัดข้อง กรุณาตรวจสอบงานเดิมก่อนลองอีกครั้ง');
}
