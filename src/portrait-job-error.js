// Preserve provider failure details without replacing a failed result with an image.
export function portraitJobError(raw){
 const detail=String(raw||'ประมวลผลไม่สำเร็จ');
 let body=null;try{body=JSON.parse(detail.slice(detail.indexOf('{')))}catch{}
 const pose=detail.match(/\bFEMALE_FACE_POSE_MISMATCH \[(muse|flash)\]/);
 if(pose)return Object.assign(Error(detail),{code:'FEMALE_FACE_POSE_MISMATCH',runwayStage:pose[1]});
 const runway=detail.match(/\b(RUNWAY_(?:CREDIT_UNAVAILABLE|CONTENT_REJECTED|REQUEST_REJECTED|REFERENCE_REJECTED|QUOTA_EXHAUSTED|TASK_FAILED|TASK_CANCELLED|MODEL_UNAVAILABLE|ASSET_INVALID|INPUT_VALIDATION|ALPHA_INVALID))\b(?: \[(base|flash|nano|muse)\])?/);
 if(runway)return Object.assign(Error(detail),{code:runway[1],...(runway[2]?{runwayStage:runway[2]}:{})});
 const oldTaskStatus=detail.match(/\bRunway task (FAILED|CANCELED|CANCELLED)\b/)?.[1];
 if(oldTaskStatus)return Object.assign(Error(detail),{code:oldTaskStatus==='FAILED'?'RUNWAY_TASK_FAILED':'RUNWAY_TASK_CANCELLED'});
 const providerCode=body?.error?.code||body?.code||detail.match(/(?:Output|Input)ImageSensitiveContentDetected/)?.[0];
 if(providerCode==='OutputImageSensitiveContentDetected')return Object.assign(Error('ผู้ให้บริการ AI ปฏิเสธภาพผลลัพธ์ จึงไม่สามารถส่งภาพกลับมาได้ กรุณาเลือกภาพบุคคลที่เหมาะสมใหม่'),{code:'AI_OUTPUT_REJECTED',providerCode});
 if(providerCode==='InputImageSensitiveContentDetected')return Object.assign(Error('ผู้ให้บริการ AI ปฏิเสธรูปที่ส่งไป กรุณาเลือกภาพบุคคลที่เหมาะสมใหม่'),{code:'AI_INPUT_REJECTED',providerCode});
 return Error(detail);
}
