"""Change hair on an Easy result even when the read-only access endpoint fails.
When trials run out, the download dialog uses the latest successful pixels.
"""
import json,os,pathlib,re,traceback
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
from studio_navigation import enter_easy_mode
BASE=os.environ.get('EASY_HAIR_BASE','http://127.0.0.1:5247')
PAID=os.environ.get('EASY_HAIR_PAID')=='1'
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
    seed='''window.__easyHairSeed=async mode=>{const c=document.createElement('canvas');c.width=300;c.height=400;c.getContext('2d').fillStyle='#3499dd';c.getContext('2d').fillRect(0,0,300,400);const png=c.toDataURL(),file=new File([await new Promise(r=>c.toBlob(r))],'original.png',{type:'image/png'});file.idpromPortraitMode=mode;file.idpromFemaleEyeStyle=mode==='female'?'makeup':'natural';const template='/assets/government-uniforms/'+(mode==='female'?'female-academic':'interior-01')+'.png';c.getContext('2d').fillStyle='#c24929';c.getContext('2d').fillRect(0,0,300,400);const latest=c.toDataURL(),placement={W:900,H:1200};window.__easyHair={calls:[],latest,original:file,template,placement,job:()=>currentOutputJobRef.current,swapMainSource:file=>{firstUploadedPhotoRef.current=file},originalIsCurrent:()=>firstUploadedPhotoRef.current===file};firstUploadedPhotoRef.current=file;editCache.current={master:png,lock:placement};currentOutputJobRef.current='job-result';currentOutputTrialRef.current=true;currentOutputOwnerRef.current={jobId:'job-result',walletId:currentWalletId()};setRestoredSourcePhoto(file);setOutputJobId('job-result');studioOriginRef.current={starter:true,easy:false};setStudioData([{id:'easy-head',name:'หัว · คอ · ผม',kind:'head',source:png,jobId:'job-result',sourceFrame:{x:0,y:0,w:900,h:1200},portraitMode:mode,femaleEyeStyle:file.idpromFemaleEyeStyle,hairId:mode==='female'?'seedream-80':'seedream-86',generatedOutfitTemplate:template,portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',restrictedTrial:true}]);setScreen('studio')};
'''
    body=body.replace(needle,seed+needle,1)
    provider='const processStudioPhoto = async (file, template, selectedHair = "", portraitMode, requestedFinish, generationOptions = {}) => {';assert provider in body
    stub='''if(window.__easyHair){const f=window.__easyHair;f.calls.push({hair:selectedHair,mode:portraitMode,finish:file.idpromFemaleEyeStyle,template,original:file===f.original,options:generationOptions});if(f.calls.length>1)throw Object.assign(Error('Daily limit'),{status:402,code:'daily_trial_limit',idpromProcessStage:'submit_job'});return {layer:{name:'หัว · คอ · ผม',kind:'head',source:f.latest,restrictedTrial:true,jobId:'job-'+selectedHair,hairId:selectedHair,portraitMode,femaleEyeStyle:file.idpromFemaleEyeStyle,portraitComposition:ENGLISH_BODY_PORTRAIT_VERSION,portraitFramingVersion:'seedream-lab-native-frame-v1',generatedOutfitTemplate:template,sourceFrame:{x:0,y:0,w:900,h:1200}},placement:f.placement,commit:()=>{editCache.current={master:f.latest,lock:f.placement};currentOutputJobRef.current='job-'+selectedHair;setOutputJobId('job-'+selectedHair)}};}
'''
    if PAID:
     stub=stub.replace('restrictedTrial:true','restrictedTrial:false,outputUnlocked:true')
     stub=stub.replace("currentOutputJobRef.current='job-'+selectedHair", "currentOutputTrialRef.current=false;studioTrialRef.current=false;currentOutputJobRef.current='job-'+selectedHair")
    r.fulfill(response=response,body=body.replace(provider,provider+stub,1))
   p.route('**/src/main.jsx*',app)
   def editor(r):
    response=r.fetch();body=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{',"window.__easyHairState={ready:ready&&!assetBusy&&!processActive,sourceReady:compareReady,suit:currentSuit,head:state.current.find(l=>l.kind==='head'),captureTrialCard,showOlderTrial:()=>openTrialCard(trialCardsRef.current[0]),denyTrial:()=>setPortraitProcessError(describePortraitFailure({code:'daily_trial_limit'},false)),switchSource:async()=>{const file=new File([sourcePhoto],'replacement.png',{type:'image/png'});const pending=fresh({name:'รูปที่เพิ่ม',kind:'source-photo',source:state.current.find(l=>l.kind==='head').source});await hydrate([pending]);sourceLayerRef.current=pending.id;setSourcePhoto(file);window.__easyHair.swapMainSource(file);onNewSource?.();}}; const openBackgroundColor=()=>{",response.text(),count=1);r.fulfill(response=response,body=body)
   p.route('**/src/studio-editor.jsx*',editor)
   try:
    p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__easyHairSeed')
    offers=p.get_by_role('dialog',name='แพ็กเกจ IDพร้อม',exact=True)
    p.evaluate('__easyHairSeed',mode);p.wait_for_function('window.__easyHairState?.ready&&__easyHairState.sourceReady');enter_easy_mode(p);expect(p.locator('.thai-mobile-flow')).to_be_visible();assert p.evaluate('__easyHairState.suit')==''
    cards=p.get_by_role('region',name='รูปที่สร้างแล้ว')
    expect(cards.get_by_role('button',name='ดูรูปที่ 1',exact=True)).to_be_in_viewport()
    if width<600:p.locator('.thai-mobile-flow').get_by_role('button',name='ทรงผม',exact=True).click()
    gallery=p.locator('.thai-mobile-result-hair-choices');expect(gallery).to_be_visible()
    strip=gallery.get_by_role('group',name='ลองเปลี่ยนทรงผม',exact=True)
    assert strip.evaluate('el=>el.scrollWidth>el.clientWidth&&new Set([...el.children].map(tile=>tile.offsetTop)).size===1')
    target='ทรงผม 15' if mode=='female' else 'ทรงผม 33';strip.get_by_role('button',name=target,exact=True).click()
    create=p.get_by_role('button',name='สร้างรูปทรงนี้',exact=True);expect(create).to_be_enabled()
    expect(cards).to_be_in_viewport()
    assert p.evaluate('__easyHair.calls.length')==0;create.click();p.wait_for_function('__easyHair.calls.length===1&&__easyHairState.ready')
    call=p.evaluate('__easyHair.calls[0]');assert call['original'] and call['mode']==mode and call['template']==p.evaluate('__easyHair.template'),call;assert call['hair']==('seedream-15' if mode=='female' else 'seedream-33');assert call['options']['creditKind']=='hairstyle'
    second_job=p.evaluate('__easyHairState.head.jobId')
    assert second_job=='job-'+call['hair']
    previous=cards.get_by_role('button',name='ดูรูปที่ 1',exact=True)
    latest=cards.get_by_role('button',name='ดูรูปที่ 2',exact=True)
    expect(latest).to_have_attribute('aria-pressed','true')
    if PAID:
     assert p.evaluate('__easyHairState.head.restrictedTrial') is False
     p.get_by_role('button',name='ปรับในสตู' if width<600 else 'ปรับแต่งในสตูดิโอ',exact=False).click()
     expect(p.locator('.thai-mobile-flow')).to_have_count(0)
     expect(latest).to_be_in_viewport()
     previous.click();p.wait_for_function("__easyHair.job()==='job-result'")
     latest.click();p.wait_for_function('id=>__easyHair.job()===id&&__easyHairState.head.jobId===id',arg=second_job)
     enter_easy_mode(p);expect(latest).to_be_in_viewport()
     assert p.evaluate('__easyHair.calls.length')==1
    if width<600:p.locator('.thai-mobile-flow').get_by_role('button',name='ทรงผม',exact=True).click()
    alternate='ผมรวบเรียบ' if mode=='female' else 'ทรงผม 34'
    gallery.get_by_role('button',name=alternate,exact=True).click()
    expect(create).to_be_enabled();assert p.evaluate('__easyHair.calls.length')==1;create.click()
    p.wait_for_function('__easyHair.calls.length===2&&__easyHairState.ready')
    quota_heading='ทดลองใช้ฟรี 2 ครั้ง ต่อวันครบแล้ว กรุณาลองใหม่พรุ่งนี้'
    quota=offers.get_by_role('heading',name=quota_heading,exact=True)
    receive=offers.get_by_role('button',name='รับรูปนี้',exact=True)
    expect(quota).to_be_visible()
    expect(p.get_by_role('alertdialog',name=quota_heading,exact=True)).to_have_count(0)
    assert p.evaluate('__easyHairState.head.jobId')==second_job
    receive.click()
    download=p.get_by_role('dialog',name='ดาวน์โหลดรูป',exact=True)
    expected_pixels="""()=>{const c=document.querySelector('.en-download-preview canvas');if(!c?.width)return false;const [r,g,b,a]=c.getContext('2d').getImageData(c.width*.2,c.height*.2,1,1).data;return r>175&&g<115&&b<100&&a===255}"""
    expect(download).to_be_visible();p.wait_for_function(expected_pixels);download.get_by_role('button',name='ปิดหน้าดาวน์โหลด',exact=True).click()
    expect(download).to_be_hidden()
    p.evaluate('__easyHairState.showOlderTrial()')
    assert p.evaluate('__easyHairState.head.jobId')=='job-result'
    p.evaluate('__easyHairState.denyTrial()')
    receive.click();expect(download).to_be_visible();p.wait_for_function(expected_pixels)
    assert p.evaluate('__easyHair.job()')==second_job
    download.get_by_role('button',name='ปิดหน้าดาวน์โหลด',exact=True).click();expect(download).to_be_hidden()
    if width<600:
     p.evaluate('__easyHairState.switchSource()')
     p.wait_for_function('!__easyHairState.head&&__easyHairState.ready')
     p.evaluate('__easyHairState.denyTrial()')
     receive.click();expect(download).to_be_visible();p.wait_for_function(expected_pixels)
     assert p.evaluate('__easyHair.job()')==second_job and p.evaluate('__easyHair.originalIsCurrent()')
    if width<600:
     expect(download.get_by_role('button',name='ดาวน์โหลดรูป',exact=True)).to_be_enabled()
    else:
     p.evaluate('__easyHairState.denyTrial()')
     receive.click()
     expect(download).to_be_visible();p.wait_for_function(expected_pixels)
    download.get_by_role('button',name='ดาวน์โหลดรูป',exact=True).click()
    expect(offers.get_by_role('img',name='รูปที่จะซื้อ',exact=True)).to_be_visible()
    expect(offers.get_by_role('radio',name='โปร 99 บาท',exact=True)).to_be_visible()
    expect(offers.get_by_role('radio',name='โปร 159 บาท',exact=True)).to_be_visible()
    offers.get_by_role('button',name='ปิดแพ็กเกจ',exact=True).click()
    p.evaluate('__easyHairState.denyTrial()')
    expect(quota).to_be_visible()
    expect(offers.get_by_role('img',name='รูปที่จะซื้อ',exact=True)).to_be_visible()
    expect(offers.get_by_role('radio',name='โปร 99 บาท',exact=True)).to_have_count(0)
    expect(offers.get_by_text('รับรูปนี้ + ตัดต่ออัตโนมัติ 5 ครั้ง',exact=True)).to_be_visible()
    offers.get_by_role('button',name='ปิดแพ็กเกจ',exact=True).click()
    p.evaluate("dispatchEvent(new Event('idprom-buy'))")
    expect(offers.get_by_role('heading',name='เติมเครดิตตัดต่ออัตโนมัติ',exact=True)).to_be_visible()
    expect(offers.get_by_role('radio',name='โปร 159 บาท',exact=True)).to_be_checked()
    expect(offers.get_by_role('radio',name='โปร 99 บาท',exact=True)).to_have_count(0)
    expect(offers.get_by_role('img',name='รูปที่จะซื้อ',exact=True)).to_have_count(0)
    assert p.evaluate('__easyHair.calls.length')==2
    assert 'กรุณาเลือกชุดก่อนสร้างภาพ' not in p.locator('body').inner_text();assert not errors,errors
    p.screenshot(path=str(OUT/(str(width)+'-'+mode+'.png')));record={'width':width,'mode':mode,'passed':True,'suitSelectionRequired':False,'originalPreserved':True,'sameOutfit':True,'quotaDownloadUsesLatestPixels':True,'pageErrors':errors}
   except Exception as error:
    p.screenshot(path=str(OUT/(str(width)+'-'+mode+'-error.png')));record={'width':width,'mode':mode,'passed':False,'error':str(error),'pageErrors':errors,'traceback':traceback.format_exc()}
   print(json.dumps(record,ensure_ascii=False),flush=True);results.append(record);context.close()
 browser.close()
proof={'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results};(OUT/'results.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2));assert not proof['failed'],proof
