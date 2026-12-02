"""Actual App and Studio hair controls with a restored original but no classic cache.
Only the provider boundary returns synthetic PNGs; no AI, money or customer writes.
"""
import json,os,pathlib,re,traceback
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('MALE_HAIR_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/male-hair-restored-source');OUT.mkdir(exist_ok=True)
TEMPLATE='/assets/government-uniforms/interior-01.png'
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in ([1280] if os.environ.get('MALE_HAIR_SINGLE') else [1280,390]):
  for premium in ([False] if os.environ.get('MALE_HAIR_SINGLE') else [False,True]):
   context=browser.new_context(viewport={'width':width,'height':1000},has_touch=width<600)
   context.add_init_script("localStorage.setItem('idprom_wallet_id','male-fixture')")
   p=context.new_page();p.set_default_timeout(12000);errors=[];requests=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/','blob:','data:')) else r.abort())
   def api(r):
    path=urlparse(r.request.url).path;requests.append({'path':path,'method':r.request.method})
    assert not (r.request.method=='POST' and (path.startswith('/api/ai') or path.startswith('/api/payments'))),'No real AI or payment request in this test'
    if path.startswith('/api/wallet'):data={'walletId':'male-fixture','processRemaining':0,'generationRemaining':0,'trialRemaining':2,'premiumDownloadRemaining':1 if premium else 0,'canSave':False,'unlockedJobIds':[],'editableJobIds':[]}
    elif path.endswith('/rights'):data={'checked':True,'unlocked':False,'fullEdit':False,'premiumHair':premium,'paidDownload':False}
    elif path.endswith('/suits'):data={'limited':True,'limit':5 if premium else 3,'choices':[]}
    elif path=='/api/private-trial':data={'active':False}
    else:data={'ok':True,'allowed':True,'unlimited':True}
    r.fulfill(content_type='application/json',body=json.dumps(data))
   p.route('**/api/**',api)
   def app(r):
    response=r.fetch();body=response.text();needle='const easyLanding =';assert needle in body
    seed='''window.__maleApp={seed:async()=>{const c=document.createElement('canvas');c.width=300;c.height=400;c.getContext('2d').fillStyle='#3499dd';c.getContext('2d').fillRect(0,0,300,400);const png=c.toDataURL(),file=new File([await new Promise(r=>c.toBlob(r))],'original.png',{type:'image/png'});file.idpromPortraitMode='male';file.idpromFemaleEyeStyle='natural';window.__maleNative={calls:[],source:png,original:file,template:'/assets/government-uniforms/interior-01.png'};firstUploadedPhotoRef.current=file;editCache.current=null;currentOutputJobRef.current='job-restored';currentOutputTrialRef.current=true;currentOutputOwnerRef.current={jobId:'job-restored',walletId:currentWalletId()};setOutputJobId('job-restored');setRestoredSourcePhoto(file);studioOriginRef.current={starter:true,easy:false};setStudioData([{id:'restored-head',name:'หัว · คอ · ผม',kind:'head',source:png,jobId:'job-restored',hairId:'seedream-82',portraitMode:'male',femaleEyeStyle:'natural',portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',generatedOutfitTemplate:window.__maleNative.template,restrictedTrial:true,sourceFrame:{x:0,y:0,w:900,h:1200}},{id:'existing-decoration',name:'เครื่องหมายเดิม',kind:'paint',source:png,x:20,y:30,scale:.1}]);setScreen('studio')}};
'''
    body=body.replace(needle,seed+needle,1)
    provider='const processStudioPhoto = async (file, template, selectedHair = "", portraitMode, requestedFinish, generationOptions = {}) => {'
    assert provider in body
    stub='''if(window.__maleNative){const f=window.__maleNative;f.calls.push({hair:selectedHair,mode:portraitMode,finish:requestedFinish,template,original:file===f.original,options:generationOptions});return {layer:{source:f.source,jobId:'job-'+selectedHair,hairId:selectedHair,portraitMode:'male',femaleEyeStyle:'natural',portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',generatedOutfitTemplate:template,sourceFrame:{x:0,y:0,w:900,h:1200}},commit:()=>{currentOutputJobRef.current='job-'+selectedHair;setOutputJobId('job-'+selectedHair)}};}
'''
    body=body.replace(provider,provider+stub,1);r.fulfill(response=response,body=body)
   p.route('**/src/main.jsx*',app)
   def editor(r):
    response=r.fetch();body=response.text();body=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{',"window.__maleEditor={open:()=>{setPicker('hair');setToolRailOpen(true)},ready:ready&&!assetBusy&&!processActive,head:state.current.find(l=>l.kind==='head'),layers:state.current}; const openBackgroundColor=()=>{",body,count=1);r.fulfill(response=response,body=body)
   p.route('**/src/studio-editor.jsx*',editor)
   try:
    p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__maleApp');p.evaluate('__maleApp.seed()');p.wait_for_function('window.__maleEditor?.ready');decoration=p.evaluate('__maleEditor.layers.find(l=>l.id==="existing-decoration")')
    p.evaluate('__maleEditor.open()');choices=p.locator('button[aria-label^="เลือกทรงผมชาย "]');assert choices.count()==6
    assert choices.first.get_attribute('aria-label')=='เลือกทรงผมชาย ทรงผม 5';assert p.get_by_role('button',name='เลือกทรงผมชาย ทรงผม 1',exact=True).count()==0
    assert choices.nth(0).locator('svg[role="img"]').count()==0;assert choices.nth(1).locator('svg[role="img"]').count()==0
    for index,number in enumerate([7,2,3,4,6,5] if premium else [7,5]):
     p.evaluate('__maleEditor.open()');button=p.get_by_role('button',name='เลือกทรงผมชาย ทรงผม '+str(number),exact=True);expect(button).to_be_enabled();button.click();p.wait_for_function('(n)=>__maleNative.calls.length===n&&__maleEditor.ready',arg=index+1)
     p.evaluate('__maleEditor.open()');expect(p.get_by_role('button',name='เลือกทรงผมชาย ทรงผม '+str(number),exact=True)).to_have_attribute('aria-pressed','true')
    calls=p.evaluate('__maleNative.calls');assert all(c['original'] and c['template']==TEMPLATE and c['mode']=='male' and c['finish']=='natural' and c['options']['creditKind']=='hairstyle' for c in calls),calls
    assert p.evaluate('__maleEditor.layers.find(l=>l.id==="existing-decoration")')==decoration
    if not premium:
     p.evaluate('__maleEditor.open()');p.get_by_role('button',name='เลือกทรงผมชาย ทรงผม 2',exact=True).click();expect(p.locator('dialog.idprom-account-flow-dialog:modal')).to_be_visible();assert len(p.evaluate('__maleNative.calls'))==2
    assert not errors,errors;p.screenshot(path=str(OUT/(str(width)+'-'+str(premium)+'.png')))
    record={'width':width,'premium':premium,'passed':True,'changes':len(calls),'originalPreserved':True,'outfitPreserved':True,'decorationsPreserved':True,'paidGatePreserved':not premium,'pageErrors':errors}
   except Exception as error:
    p.screenshot(path=str(OUT/(str(width)+'-'+str(premium)+'-error.png')));record={'width':width,'premium':premium,'passed':False,'error':str(error),'pageErrors':errors,'traceback':traceback.format_exc()}
   print(json.dumps(record,ensure_ascii=False),flush=True);results.append(record);context.close()
 browser.close()
proof={'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
(OUT/'results.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2));assert not proof['failed'],proof
