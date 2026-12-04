// Keep old payment returns and download tokens intact while retiring new English work.
export function thaiEntryRedirect(req){
 const url=new URL(req.originalUrl||req.url,'https://idpromth.com');
 if(!/^\/en(?:\/|$)/.test(url.pathname)&&url.searchParams.get('lang')!=='en')return null;
 if(/^\/en(?:\/|$)/.test(url.pathname))url.pathname='/';
 url.searchParams.delete('lang');return url.pathname+url.search+url.hash;
}
export function registerRetiredSurfaces(app){
 app.use((req,res,next)=>{
  if(req.method==='GET'||req.method==='HEAD'){const target=thaiEntryRedirect(req);if(target)return res.redirect(302,target)}
  next();
 });
 const closed=(_req,res)=>res.status(410).set('Cache-Control','no-store').json({error:'feature_retired',message:'ขณะนี้ให้บริการเฉพาะเว็บภาษาไทย กรุณาเปิด idpromth.com'});
 app.all(['/api/payments/english-checkout','/api/english-ai-outfit/access'],closed);
 app.use('/api/gpt-image-lab',closed);
}
