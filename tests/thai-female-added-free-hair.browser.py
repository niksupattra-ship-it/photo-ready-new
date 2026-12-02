"""Real App picker verifies the added free female tile and unchanged premium gate."""
import json,os,pathlib,re
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('FREE_HAIR_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/thai-added-free-hair');OUT.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [390,1280]:
  context=browser.new_context(viewport={'width':width,'height':1000},has_touch=width<600);context.add_init_script("localStorage.setItem('idprom_wallet_id','female-fixture')")
  p=context.new_page();p.set_default_timeout(15000);errors=[];writes=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/','blob:','data:')) else r.abort())
  def api(r):
   path=urlparse(r.request.url).path
   if r.request.method=='POST':writes.append(path);assert not path.startswith(('/api/ai','/api/payments')),'Picker must not generate or pay'
   if path.startswith('/api/wallet'):data={'walletId':'female-fixture','processRemaining':0,'generationRemaining':0,'premiumDownloadRemaining':0,'trialRemaining':2,'unlockedJobIds':[],'editableJobIds':[],'canSave':False}
   elif path.endswith('/rights'):data={'checked':True,'unlocked':False,'fullEdit':False,'premiumHair':False,'paidDownload':False}
   elif path=='/api/private-trial':data={'active':False}
   else:data={'ok':True,'allowed':True}
   r.fulfill(content_type='application/json',body=json.dumps(data))
  p.route('**/api/**',api)
  def app(r):
   response=r.fetch();body=response.text();needle='const easyLanding =';assert needle in body
   seed='''window.__femaleFreeSeed=async()=>{const c=document.createElement('canvas');c.width=300;c.height=400;c.getContext('2d').fillStyle='#3499dd';c.getContext('2d').fillRect(0,0,300,400);const png=c.toDataURL(),file=new File([await new Promise(r=>c.toBlob(r))],'original.png',{type:'image/png'});file.idpromPortraitMode='female';file.idpromFemaleEyeStyle='makeup';firstUploadedPhotoRef.current=file;currentOutputJobRef.current='job-female';currentOutputOwnerRef.current={jobId:'job-female',walletId:currentWalletId()};setRestoredSourcePhoto(file);studioOriginRef.current={starter:true,easy:false};setStudioData([{name:'หัว · คอ · ผม',kind:'head',source:png,sourceFrame:{x:0,y:0,w:900,h:1200},hairId:'seedream-80',jobId:'job-female',portraitMode:'female',femaleEyeStyle:'makeup',generatedOutfitTemplate:'/assets/government-uniforms/female-academic.png',portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,restrictedTrial:true}]);setOutputJobId('job-female');setScreen('studio')};
'''
   r.fulfill(response=response,body=body.replace(needle,seed+needle,1))
  p.route('**/src/main.jsx*',app)
  def editor(r):
   response=r.fetch();body=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{',"window.__freeFemale={open:()=>{setPicker('hair');setToolRailOpen(true)},ready:ready&&!assetBusy&&!processActive}; const openBackgroundColor=()=>{",response.text(),count=1);r.fulfill(response=response,body=body)
  p.route('**/src/studio-editor.jsx*',editor)
  p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__femaleFreeSeed');p.evaluate('__femaleFreeSeed()');p.wait_for_function('window.__freeFemale?.ready');p.evaluate('__freeFemale.open()')
  free=p.get_by_role('button',name='เลือกทรงผมหญิง ทรงผม 14',exact=True);expect(free).to_have_count(1);expect(free).to_be_enabled();assert free.locator('svg[role="img"]').count()==0
  for name in ['ผมยาวแสกกลางใหม่','ผมรวบเรียบ']:assert p.get_by_role('button',name='เลือกทรงผมหญิง '+name,exact=True).locator('svg[role="img"]').count()==0
  premium=p.get_by_role('button',name='เลือกทรงผมหญิง ทรงผมหญิง 3',exact=True);assert premium.locator('svg[role="img"]').count()==1
  free.click();expect(free).to_have_attribute('aria-pressed','true');expect(p.locator('dialog.idprom-account-flow-dialog:modal')).to_have_count(0)
  p.screenshot(path=str(OUT/(str(width)+'-female-free.png')));premium.click();expect(p.locator('dialog.idprom-account-flow-dialog:modal')).to_be_visible()
  assert not errors,errors;assert not any(path.startswith(('/api/ai','/api/payments')) for path in writes)
  record={'width':width,'addedFreeHair':'seedream-14','duplicateTiles':0,'existingFreePreserved':True,'otherPremiumPreserved':True,'aiOrPaymentWrites':0,'pageErrors':errors};results.append(record);print(json.dumps(record),flush=True);context.close()
 browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2));print(json.dumps({'passed':len(results)}))
