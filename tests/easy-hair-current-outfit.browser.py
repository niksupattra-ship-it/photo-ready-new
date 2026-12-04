"""Change hair on an Easy result even when the read-only access endpoint fails.
The second generated photo uses the last trial. Denial preserves that photo.
"""
import json,os,pathlib,re,traceback
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
from studio_navigation import enter_easy_mode
BASE=os.environ.get('EASY_HAIR_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/easy-hair-current-outfit');OUT.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1280,390]:
  for mode in ['female','male']:
   context=browser.new_context(viewport={'width':width,'height':1000},has_touch=width<600);context.add_init_script("localStorage.setItem('idprom_wallet_id','easy-hair-fixture')")
   p=context.new_page();p.set_default_timeout(15000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/','blob:','data:')) else r.abort())
   def api(r):
    path=urlparse(r.request.url).path;assert not (r.request.method=='POST' and path.startswith(('/api/ai','/api/payments'))),'No real AI or payment calls'
    if path=='/api/thai-outfit-ai/access':
     r.fulfill(status=503,content_type='application/json',body='{"allowed":false,"remaining":0}');return
    if path.startswith('/api/wallet'):data={'walletId':'easy-hair-fixture','processRemaining':0,'generationRemaining':0,'premiumDownloadRemaining':0,'trialRemaining':1,'canSave':False,'unlockedJobIds':[],'editableJobIds':[]}
    elif path.endswith('/rights'):data={'checked':True,'unlocked':False,'fullEdit':False,'premiumHair':False,'paidDownload':False}
    elif path=='/api/private-trial':data={'active':False}
    else:data={'ok':True,'allowed':True,'unlimited':True}
    r.fulfill(content_type='application/json',body=json.dumps(data))
   p.route('**/api/**',api)
   def app(r):
    response=r.fetch();body=response.text();needle='const easyLanding =';assert needle in body
    seed='''window.__easyHairSeed=async mode=>{const c=document.createElement('canvas');c.width=300;c.height=400;c.getContext('2d').fillStyle='#3499dd';c.getContext('2d').fillRect(0,0,300,400);const png=c.toDataURL(),file=new File([await new Promise(r=>c.toBlob(r))],'original.png',{type:'image/png'});file.idpromPortraitMode=mode;file.idpromFemaleEyeStyle=mode==='female'?'makeup':'natural';const template='/assets/government-uniforms/'+(mode==='female'?'female-academic':'interior-01')+'.png';window.__easyHair={calls:[],source:png,original:file,template};firstUploadedPhotoRef.current=file;editCache.current=null;currentOutputJobRef.current='job-result';currentOutputTrialRef.current=true;currentOutputOwnerRef.current={jobId:'job-result',walletId:currentWalletId()};setRestoredSourcePhoto(file);setOutputJobId('job-result');studioOriginRef.current={starter:true,easy:false};setStudioData([{id:'easy-head',name:'หัว · คอ · ผม',kind:'head',source:png,jobId:'job-result',sourceFrame:{x:0,y:0,w:900,h:1200},portraitMode:mode,femaleEyeStyle:file.idpromFemaleEyeStyle,hairId:mode==='female'?'seedream-80':'seedream-86',generatedOutfitTemplate:template,portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',restrictedTrial:true}]);setScreen('studio')};
'''
    body=body.replace(needle,seed+needle,1)
    provider='const processStudioPhoto = async (file, template, selectedHair = "", portraitMode, requestedFinish, generationOptions = {}) => {';assert provider in body
    stub='''if(window.__easyHair){const f=window.__easyHair;f.calls.push({hair:selectedHair,mode:portraitMode,finish:file.idpromFemaleEyeStyle,template,original:file===f.original,options:generationOptions});if(f.calls.length>1)throw Object.assign(Error('Daily limit'),{status:402,code:'daily_trial_limit',idpromProcessStage:'submit_job'});return {layer:{name:'หัว · คอ · ผม',kind:'head',source:f.source,jobId:'job-'+selectedHair,hairId:selectedHair,portraitMode,femaleEyeStyle:file.idpromFemaleEyeStyle,portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',generatedOutfitTemplate:template,sourceFrame:{x:0,y:0,w:900,h:1200}},commit:()=>{currentOutputJobRef.current='job-'+selectedHair;setOutputJobId('job-'+selectedHair)}};}
'''
    r.fulfill(response=response,body=body.replace(provider,provider+stub,1))
   p.route('**/src/main.jsx*',app)
   def editor(r):
    response=r.fetch();body=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{',"window.__easyHairState={ready:ready&&!assetBusy&&!processActive,sourceReady:compareReady,suit:currentSuit,head:state.current.find(l=>l.kind==='head')}; const openBackgroundColor=()=>{",response.text(),count=1);r.fulfill(response=response,body=body)
   p.route('**/src/studio-editor.jsx*',editor)
   try:
    p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__easyHairSeed');p.evaluate('__easyHairSeed',mode);p.wait_for_function('window.__easyHairState?.ready&&__easyHairState.sourceReady');enter_easy_mode(p);expect(p.locator('.thai-mobile-flow')).to_be_visible();assert p.evaluate('__easyHairState.suit')==''
    if width<600:p.locator('.thai-mobile-flow').get_by_role('button',name='ทรงผม',exact=True).click()
    gallery=p.locator('.thai-mobile-result-hair-choices');expect(gallery).to_be_visible();target='ทรงผม 15' if mode=='female' else 'ทรงผม 33';gallery.get_by_role('button',name=target,exact=True).click()
    create=p.get_by_role('button',name='สร้างรูปทรงนี้',exact=True);expect(create).to_be_enabled();assert p.evaluate('__easyHair.calls.length')==0;create.click();p.wait_for_function('__easyHair.calls.length===1&&__easyHairState.ready')
    call=p.evaluate('__easyHair.calls[0]');assert call['original'] and call['mode']==mode and call['template']==p.evaluate('__easyHair.template'),call;assert call['hair']==('seedream-15' if mode=='female' else 'seedream-33');assert call['options']['creditKind']=='hairstyle'
    second_job=p.evaluate('__easyHairState.head.jobId')
    assert second_job=='job-'+call['hair']
    if width<600:p.locator('.thai-mobile-flow').get_by_role('button',name='ทรงผม',exact=True).click()
    alternate='ผมรวบเรียบ' if mode=='female' else 'ทรงผม 34'
    gallery.get_by_role('button',name=alternate,exact=True).click()
    expect(create).to_be_enabled();assert p.evaluate('__easyHair.calls.length')==1;create.click()
    p.wait_for_function('__easyHair.calls.length===2&&__easyHairState.ready')
    expect(p.get_by_text('สิทธิ์ทดลองใช้ฟรีจะเริ่มใหม่ตอนเที่ยงคืนตามเวลาไทย').first).to_be_visible()
    assert p.evaluate('__easyHairState.head.jobId')==second_job
    assert 'กรุณาเลือกชุดก่อนสร้างภาพ' not in p.locator('body').inner_text();assert not errors,errors
    p.screenshot(path=str(OUT/(str(width)+'-'+mode+'.png')));record={'width':width,'mode':mode,'passed':True,'suitSelectionRequired':False,'originalPreserved':True,'sameOutfit':True,'dailyLimitPreservedPhoto':True,'pageErrors':errors}
   except Exception as error:
    p.screenshot(path=str(OUT/(str(width)+'-'+mode+'-error.png')));record={'width':width,'mode':mode,'passed':False,'error':str(error),'pageErrors':errors,'traceback':traceback.format_exc()}
   print(json.dumps(record,ensure_ascii=False),flush=True);results.append(record);context.close()
 browser.close()
proof={'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results};(OUT/'results.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2));assert not proof['failed'],proof
