import multer from 'multer';
import sharp from 'sharp';
import {randomUUID,timingSafeEqual} from 'node:crypto';
import {FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {PRODUCTION_LAB_FLASH_PROMPT} from './female-lab-flash-prompt.js';
import {MALE_LAB_PROMPT,MALE_LAB_FLASH_PROMPT} from './male-lab-contract.js';
import {completeCurrentFemaleResult} from './female-current-output.js';
import {apimartPayload,requestApimart} from './apimart-lab-transport.js';
const route='/api/apimart-lab';
const prompts={female:{base:FEMALE_55_LAB_PROMPT,flash:PRODUCTION_LAB_FLASH_PROMPT,size:'1728x2304'},male:{base:MALE_LAB_PROMPT,flash:MALE_LAB_FLASH_PROMPT,size:'1344x1792'}};
export function registerApimartLab(app,{removeBackground,generate=requestApimart}={}){
 const jobs=new Map();let running=false;
 function gate(req,res,next){
  res.set('Cache-Control','no-store');
  const expected=String(process.env.IDPROM_PRIVATE_TRIAL_KEY||''),supplied=String(req.get('X-Lab-Access')||'');
  if(!expected||!process.env.APIMART_API_KEY)return res.status(503).json({error:'Lab not configured'});
  if(!supplied||Buffer.byteLength(supplied)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(supplied),Buffer.from(expected)))return res.status(403).json({error:'Invalid private lab access key'});
  next();
 }
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:1,fields:2,parts:3,fieldSize:40}}).single('image');
 app.get(route+'/config',gate,(_req,res)=>res.json({ready:true,prompts}));
 app.post(route,gate,(req,res)=>upload(req,res,async error=>{
  if(error||!req.file)return res.status(400).json({error:'กรุณาเลือกภาพ ไม่เกิน 20 MB'});
  const gender=req.body.gender,mode=req.body.mode;
  if(!Object.hasOwn(prompts,gender)||!['base','flash','both'].includes(mode))return res.status(400).json({error:'Invalid mode'});
  if(running)return res.status(429).json({error:'มีงานกำลังทำอยู่ กรุณาตรวจผลก่อน'});
  running=true;
  let png;
  try{
   const meta=await sharp(req.file.buffer,{limitInputPixels:16777216}).metadata();
   if(!['png','jpeg','webp'].includes(meta.format))throw Error('Invalid image');
   if(mode!=='flash'&&(meta.format!=='png'||meta.width!==1536||meta.height!==2048))throw Error('ต้องใช้ไกด์ PNG 1536 × 2048 จากหน้าทดลองเดิม');
   png=meta.format==='png'?req.file.buffer:await sharp(req.file.buffer,{limitInputPixels:16777216}).png().toBuffer();
  }catch(e){running=false;return res.status(400).json({error:mode==='flash'?'Invalid portrait':'ต้องใช้ไกด์ PNG 1536 × 2048 จากหน้าทดลองเดิม'});}
  for(const [id,j] of jobs)if(Date.now()-j.created>900000)jobs.delete(id);
  if(jobs.size>=5){running=false;return res.status(429).json({error:'Lab result storage full; wait for expiry'});}
  const id=randomUUID(),job={created:Date.now(),phase:mode==='flash'?'flash':'base'};jobs.set(id,job);
  setTimeout(()=>jobs.delete(id),900000).unref();
  res.status(202).json({id});
  void(async()=>{try{
   const cfg=prompts[gender],key=process.env.APIMART_API_KEY;
   if(mode!=='flash'){png=await generate({key,payload:apimartPayload({model:'seedream-5-5',prompt:cfg.base,png,size:cfg.size})});job.base=png;}
   if(mode!=='base'){job.phase='flash';png=await generate({key,payload:apimartPayload({model:'seedream-5-0-flash',prompt:cfg.flash,png,size:'1728x2304'})});job.flash=png;}
   if(mode==='both'){job.phase='postprocess';png=await completeCurrentFemaleResult(png,removeBackground);}
   job.result=png;job.phase='completed';
  }catch(e){job.phase='failed';job.error='APIMart '+(e?.name==='TimeoutError'||e?.name==='AbortError'?'timeout':/^(APIMart HTTP \d+|APIMart code \d+|APIMart task failed: [a-zA-Z0-9_-]+|Image download HTTP \d+|APIMart returned no image|APIMart did not return task ID)$/.test(e?.message||'')?e.message:'generation or postprocessing failed');}
  finally{running=false;}})();
 }));
 app.get(route+'/:id',gate,(req,res)=>{const j=jobs.get(req.params.id);if(!j)return res.status(404).json({error:'งานหมดอายุ'});res.json({phase:j.phase,error:j.error,base:!!j.base,flash:!!j.flash,result:!!j.result});});
 app.get(route+'/:id/:kind',gate,(req,res)=>{const j=jobs.get(req.params.id),kind=req.params.kind;if(!j||!['base','flash','result'].includes(kind)||!j[kind])return res.status(404).json({error:'Image unavailable'});res.type('png').send(j[kind]);});
}
