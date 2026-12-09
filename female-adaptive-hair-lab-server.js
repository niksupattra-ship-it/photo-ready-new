import express from 'express';
import multer from 'multer';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createCurrentFemaleGuide} from './female-current-composite.js';
import {makeAdaptiveLongHairFitter} from './female-adaptive-long-hair-experiment.js';
import {productionHair,selectedHairDesign} from './hairstyle-catalog.js';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const app=express(),route='/api/female-production-lab';
app.disable('x-powered-by');
app.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
app.get('/health',(_req,res)=>res.json({ok:true,scope:'isolated-guide-preview',ai:false,payment:false,database:false}));
app.get('/female-reference-evidence-client.js',(_req,res)=>res.type('application/javascript').sendFile(here('./female-reference-evidence-client.js')));
app.get(route+'/face-contract.js',(_req,res)=>res.type('application/javascript').sendFile(here('./female-preplaced-face-contract.js')));
const catalogue=JSON.parse(await readFile(here('./public/seedream-pro-lab-catalogue.json'),'utf8'));
const extras=JSON.parse(await readFile(here('./public/female-trial-hair-catalogue.json'),'utf8'));
const hairs=[...extras.hairs,...catalogue.hairs.filter(x=>x.gender==='female'&&!extras.hairs.some(e=>e.reference===x.reference))].map(x=>{
 const id='seedream-'+x.reference.split('/').at(-1).replace('.png','').padStart(2,'0');
 const design=selectedHairDesign(productionHair(id)||{id,gender:'female'});
 return {...x,kind:design?.kind||'unknown',fringe:/fringe|bangs|wisps/.test(design?.description||'')};
});
app.get('/catalogue',(_req,res)=>res.json({hairs,outfits:catalogue.outfits.filter(x=>x.gender==='female'||x.gender==='all')}));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:12*1024*1024,files:3,fields:3,fieldSize:12000}}).fields(['person','outfit','hair'].map(name=>({name,maxCount:1})));
let active=0;
app.post(route+'/guide',(req,res,next)=>{if(active>=2)return res.status(503).json({error:'Lab busy'});active++;res.once('finish',()=>active--);next();},upload,async(req,res)=>{
 try{
  if(!['person','outfit','hair'].every(n=>req.files?.[n]?.length===1))return res.status(400).json({error:'กรุณาเลือกรูปคน ชุด และผม'});
  const matched=hairs.find(h=>h.id===req.body.hairId);
  const adaptive=req.query.fit==='adaptive'&&(matched?matched.kind==='long':req.body.hairId==='upload-long');
  let details={method:'original'};
  const fitter=adaptive?makeAdaptiveLongHairFitter({fringe:matched?.fringe===true,onFit:x=>{details=x;}}):undefined;
  const png=await createCurrentFemaleGuide({files:req.files,fields:req.body},undefined,undefined,undefined,undefined,fitter);
  res.set('X-IDPROM-Hair-Fit',details.method).type('png').send(png);
 }catch(e){res.status(400).json({error:'เตรียมไกด์ไม่ได้: '+String(e.message).slice(0,180)});}
});
app.use('/assets',express.static(here('./public/assets'),{index:false}));
app.get('/female-face-worker.js',(_req,res)=>res.sendFile(here('./public/female-face-worker.js')));
app.get(['/','/female-production-lab.html'],(_req,res)=>res.sendFile(here('./female-adaptive-hair-lab.html')));
app.use((err,_req,res,_next)=>res.status(400).json({error:'ไฟล์หรือข้อมูลไม่ถูกต้อง'}));
app.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Isolated female adaptive guide lab ready'));
