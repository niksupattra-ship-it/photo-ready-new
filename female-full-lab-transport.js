import multer from 'multer';
import {RUNWAY_FEMALE_FLASH_PROMPT,RUNWAY_MALE_FLASH_PROMPT,requestRunwayFemaleImage} from './runway-female-lab-transport.js';
import {createHash} from 'node:crypto';
import {femaleRequestProof,logFemaleRequestProof} from './female-request-proof.js';

import {finishFemaleLabWithFlash,LAB_FLASH_MODEL,PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-finish.js';
import {requestReviewSeedream} from './seedream-review-transport.js';
import {runMaleCompositeGeneration} from './male-current-composite.js';
import {FEMALE_LAB_PROCESS_VERSION} from './female-portrait-prompt.js';
import {proLabPayload} from './seedream-pro-lab.js';
const endpoint='https://ark.ap-southeast.bytepluses.com/api/v3/images/generations';

// Separate BYOK experiment: never touches production prompts, wallet or matting.
export function registerFemaleLabTransport(app,{fetchImpl=fetch,timeoutMs=240000,ttlMs=600000,route='/api/seedream-pro-lab',payloadFor=proLabPayload,extraFiles=[],fieldLimit=4,flashFinish=false,flashPrompt=PRODUCTION_LAB_FLASH_PROMPT,processResult=async png=>png,runwayFemaleOwner=null,runwayMaleOwner=null,runwayGenerate=requestRunwayFemaleImage}={}){
 const jobs=new Map();
 const runwayOwner=route==='/api/female-production-lab'?runwayFemaleOwner:route==='/api/male-production-lab'?runwayMaleOwner:null;
 const runway=typeof runwayOwner==='function';
 if(runway){
  flashPrompt=route==='/api/male-production-lab'?RUNWAY_MALE_FLASH_PROMPT:RUNWAY_FEMALE_FLASH_PROMPT;
  app.use(route,(req,res,next)=>{if(!runwayOwner(req))return res.status(403).json({error:'เข้าสู่ระบบด้วยบัญชีเจ้าของเว็บไซต์ก่อนทดลอง Runway'});next();});
 }
 const compositeOnly=['/api/female-production-lab','/api/female-guide-edit-lab','/api/male-production-lab'].includes(route);
 const flashEnabled=flashFinish===true&&compositeOnly;
 if(flashEnabled){
  app.get(route+'/flash-prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(flashPrompt));
  app.get(route+'/:id/base',(req,res)=>{res.set('Cache-Control','no-store');const job=jobs.get(req.params.id);if(!job?.basePng)return res.status(404).json({error:'ยังไม่มีภาพ V6 หรืองานหมดอายุ'});res.type('png').send(job.basePng);});
 }
 // Owner-only native Flash proof: keep original bytes for this lab job's existing TTL.
 if(runway&&flashEnabled)app.get(route+'/:id/flash-original',(req,res)=>{res.set('Cache-Control','no-store');const job=jobs.get(req.params.id);if(!job?.flashOriginal)return res.status(404).json({error:'ภาพ Flash ต้นฉบับยังไม่พร้อมหรือหมดอายุ'});return res.type('png').send(job.flashOriginal);});
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:3+extraFiles.length,fields:fieldLimit,parts:3+fieldLimit+extraFiles.length,fieldSize:64*1024}}).fields([{name:'outfit',maxCount:1},{name:'person',maxCount:1},{name:'hair',maxCount:1},...extraFiles.map(name=>({name,maxCount:1}))]);
 app.get(route+'/:id',(req,res)=>{
  res.set('Cache-Control','no-store');
  const job=jobs.get(req.params.id);
  if(!job)return res.status(404).json({error:'งานหมดอายุหรือเซิร์ฟเวอร์เริ่มใหม่'});
  if(job.png){if(job.flashStatus)res.set('X-Lab-Flash-Status',job.flashStatus);return res.type('png').send(job.png);}
  if(job.error)return res.status(502).json({error:job.error});
  res.status(202).json({status:'processing',...(job.phase?{phase:job.phase}:{})});
 });
 app.post(route,(req,res)=>upload(req,res,async uploadError=>{
  res.set('Cache-Control','no-store');
  if(uploadError)return res.status(400).json({error:'ไฟล์ไม่ถูกต้องหรือใหญ่เกิน 20 MB ต่อรูป'});
  try{
   const key=runway?String(process.env.RUNWAYML_API_SECRET||'').trim():String(req.body?.key||'').trim(),id=String(req.body?.requestId||'');
   if(!key)return res.status(runway?503:400).json({error:runway?'ยังไม่ได้ตั้งค่า Runway API Key บน Railway':'กรุณากรอก API key สำหรับทดลอง'});
   if(!/^[a-f0-9-]{36}$/.test(id))return res.status(400).json({error:'กรุณาโหลดหน้าทดลองใหม่'});
   const originalPayload=await payloadFor({prompt:req.body?.prompt,order:req.body?.order,files:req.files,fields:req.body});
   const experimental=['/api/female-production-lab','/api/female-guide-edit-lab'].includes(route);
   const payload=experimental?{...originalPayload,model:'dola-seedream-5-5-261028'}:originalPayload;
   const body=JSON.stringify(payload),fingerprint=createHash('sha256').update(key).update(body).digest('hex');
   const proof=['/api/female-production-lab','/api/female-guide-edit-lab'].includes(route)?femaleRequestProof(payload,{allowSingleGuide:experimental}):null;
   const prior=jobs.get(id);
   if(prior){if(prior.fingerprint!==fingerprint)return res.status(409).json({error:'ข้อมูลไม่ตรงกับงานเดิม กรุณาเริ่มงานใหม่'});return res.status(202).json({id});}
   if(jobs.size>=20)return res.status(503).json({error:'หน้าทดลองเต็ม กรุณารอสักครู่'});
   const job={fingerprint};jobs.set(id,job);setTimeout(()=>jobs.delete(id),flashEnabled?Math.max(ttlMs,900000):ttlMs).unref();
   if(proof)logFemaleRequestProof('lab',proof,{requestId:id});
   res.status(202).json({id});
   void(async()=>{try{
    if(runway){
     job.phase='base';
     const guide=Buffer.from(payload.image[0].split(',')[1],'base64');
     const base=await runwayGenerate({key,prompt:payload.prompt,png:guide,stage:'base',fetchImpl,timeoutMs});
     job.basePng=base;
     job.phase='flash';
     const edited=await runwayGenerate({key,prompt:flashPrompt,png:base,stage:'flash',fetchImpl,timeoutMs});
     job.flashOriginal=edited;
     job.phase='postprocess';
     job.png=await processResult(edited,{files:req.files,fields:req.body,payload});
     job.flashStatus='success';
     console.info('Runway portrait lab complete:',JSON.stringify({route,requestId:id,providerCalls:2}));
     return;
    }
    if(route==='/api/male-production-lab'){
     const result=await runMaleCompositeGeneration({preparedMalePayload:payload,key,requestPortrait:args=>requestReviewSeedream(args,{fetchImpl,timeoutMs}),onStage:async stage=>{job.phase=stage},onBase:async png=>{job.basePng=png}});
     job.phase='postprocess';
     job.png=await processResult(result.png,{files:req.files,fields:req.body,payload});
     job.flashStatus='success';
     return;
    }
    if(proof&&!experimental){
     // Both current female labs and production use exactly one provider transport.
     // Lab credentials and jobs remain isolated from production wallet data.
     const {png}=await requestReviewSeedream({key,prompt:payload.prompt,preparedFemalePayload:payload,femalePreplacedVersion:FEMALE_LAB_PROCESS_VERSION,singleAttempt:true},{fetchImpl,timeoutMs,logProof:false});
     job.png=await processResult(png,{files:req.files,fields:req.body,payload});
     logFemaleRequestProof('lab',proof,{phase:'result',requestId:id,png,delivered:job.png});
     return;
    }
    const response=await fetchImpl(endpoint,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body,signal:AbortSignal.timeout(timeoutMs)});
    const result=await response.json();
    // Provider errors may echo input. Never include credentials in responses/logs.
    if(!response.ok)throw Error(String(result?.error?.message||'AI ประมวลผลไม่สำเร็จ').replaceAll(key,'[redacted]').slice(0,800));
    const encoded=result?.data?.[0]?.b64_json;
    if(typeof encoded!=='string')throw Error('AI ไม่ได้ส่งภาพ PNG กลับมา');
    const png=Buffer.from(encoded,'base64');
    if(!png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('AI ส่งไฟล์ภาพไม่สมบูรณ์');
    const directFlash=flashEnabled&&['/api/female-production-lab','/api/male-production-lab'].includes(route);
    const basePng=directFlash?png:await processResult(png,{files:req.files,fields:req.body,payload});
    if(proof)logFemaleRequestProof('lab',proof,{phase:'result',requestId:id,png,delivered:basePng});
    if(!flashEnabled){job.png=basePng;return;}
    job.basePng=basePng;job.phase='flash';
    try{
     const edited=await finishFemaleLabWithFlash(basePng,{key,fetchImpl,timeoutMs,prompt:flashPrompt,allowDifferentSize:directFlash});
     job.phase='postprocess';
     const finalPng=directFlash?await processResult(edited,{files:req.files,fields:req.body,payload}):edited;
     job.flashStatus='success';job.png=finalPng;
    }catch(error){if(directFlash){job.error='Flash 5.0 ไม่สำเร็จ: '+String(error?.message||'ไม่พบผลลัพธ์').replaceAll(key,'[redacted]').slice(0,500);console.warn('Production lab Flash failed:',route,job.error);return;}job.flashStatus='fallback';job.png=basePng;}
    console.info('Lab Flash finish:',JSON.stringify({route,requestId:id,model:LAB_FLASH_MODEL,status:job.flashStatus,baseSha256:createHash('sha256').update(basePng).digest('hex'),finalSha256:createHash('sha256').update(job.png).digest('hex')}));
   }catch(error){job.error=runway?('Runway '+(error?.name==='TimeoutError'||error?.name==='AbortError'?'timeout':/^(Runway HTTP \d+|Runway image HTTP \d+|Runway task (FAILED|CANCELED|CANCELLED)|Runway missing task ID|Runway invalid output URL|Runway image too large|Runway reference exceeds 5 MB|Runway timeout)$/.test(error?.message||'')?error.message:'generation failed')):error?.name==='TimeoutError'?'AI ใช้เวลาเกิน 4 นาที':String(error?.message||'เชื่อมต่อ AI ไม่สำเร็จ').replaceAll(key,'[redacted]').slice(0,800);}})();
  }catch(error){
   if(compositeOnly){
    const reason=error?.message;
    const detail=reason==='Prompt does not match current 5.5 experiment'?'หน้าเว็บใช้ Prompt เก่า กรุณาโหลดหน้าใหม่':reason==='Expected complete 1536×2048 PNG guide'?'ภาพไกด์ต้องเป็น PNG 1536 × 2048 พิกเซล':reason==='Composite guide must be the only uploaded image'?'ส่งเฉพาะภาพไกด์ 1 รูปเท่านั้น':'เตรียมภาพไกด์ไม่สำเร็จ กรุณาเลือกภาพใหม่';
    console.warn('Composite lab validation rejected:',JSON.stringify({route,reason:detail}));
    return res.status(400).json({error:detail});
   }
   res.status(400).json({error:'กรุณาตรวจ Prompt ลำดับภาพ และไฟล์ภาพทั้ง 3 รูป'});
  }
 }));
}
