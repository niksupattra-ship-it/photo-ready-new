"""Reload the current Thai entry with an owned checkout draft; APIs are local fixtures."""
import json,os,pathlib,re,time,traceback
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE=os.environ.get('TRIAL_UNLOCK_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/thai-checkout-resume');OUT.mkdir(exist_ok=True)
SEED=re.search(r'SEED="""(.*?)"""',(ROOT/'tests/premium-download-credits.browser.py').read_text(),re.S).group(1)
SEED=SEED.replace('restrictedTrial:true,x:0',"restrictedTrial:true,portraitMode:'female',femaleEyeStyle:'natural',hairId:'',x:0")
QR='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in ([390] if os.environ.get('TRIAL_UNLOCK_SINGLE') else [390,1440]):
  for state in (['requires_action'] if os.environ.get('TRIAL_UNLOCK_SINGLE') else ['requires_action','succeeded','canceled']):
   context=browser.new_context(viewport={'width':width,'height':950},has_touch=width<600,accept_downloads=True)
   p=context.new_page();p.set_default_timeout(15000);errors=[];calls=[];downloads=[]
   p.on('pageerror',lambda e:errors.append(str(e)));p.on('download',lambda d:downloads.append(d))
   p.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/','blob:','data:')) else r.abort())
   def api(r):
    path=urlparse(r.request.url).path;method=r.request.method;calls.append({'path':path,'method':method})
    paid=state=='succeeded';wallet={'walletId':'wallet_fixture','processRemaining':0,'generationRemaining':0,'premiumDownloadRemaining':0,'trialRemaining':2,'canSave':False,'unlockedJobIds':['job_fixture'] if paid else [],'editableJobIds':['job_fixture'] if paid else []}
    if path.startswith('/api/wallet'):data=wallet
    elif path=='/api/auth/me':data={'walletId':'wallet_fixture','email':'member@example.invalid'}
    elif path=='/api/private-trial':data={'active':False}
    elif path=='/api/payments/promptpay/pi_fixture':data={'paymentIntentId':'pi_fixture','walletId':'wallet_fixture','jobId':'job_fixture','packageId':'99','amount':99,'status':state,'ok':paid,'qrImage':QR if state=='requires_action' else None,'expiresAt':int(time.time())+3600,**wallet}
    elif path.endswith('/rights'):data={'checked':True,'unlocked':paid,'fullEdit':paid,'paidDownload':paid,'premiumHair':False}
    elif path.endswith('/suits'):data={'limited':True,'limit':3,'choices':[]}
    elif path=='/api/purchased-photos':data={'items':[]}
    else:
     assert method!='POST' or not (path.startswith('/api/payments/') or path.startswith('/api/ai') or path.endswith('/unlock')),'Recovery must not create a payment, AI job or credit debit: '+path
     data={'ok':True}
    r.fulfill(content_type='application/json',body=json.dumps(data))
   p.route('**/api/**',api)
   try:
    p.goto(BASE,wait_until='domcontentloaded');p.evaluate(SEED)
    p.evaluate('(state)=>{const v=JSON.parse(localStorage.getItem("idprom_pending_qr_v1"));v.status=state;v.packageId="99";v.amount=99;localStorage.setItem("idprom_pending_qr_v1",JSON.stringify(v))}',state)
    p.reload(wait_until='domcontentloaded');p.locator('main.idstudio .studio-stage>canvas').wait_for(state='attached')
    if state=='requires_action':expect(p.locator('.idprom-qr-panel')).to_be_visible()
    elif state=='canceled':
     notice=p.get_by_role('dialog',name='QR รายการเดิมหมดอายุหรือถูกยกเลิก',exact=True)
     expect(notice).to_be_visible()
     expect(p.locator('.paired-offers')).to_have_count(0)
     notice.get_by_role('button',name='ตกลง').click()
     expect(notice).to_have_count(0)
    else:
     expect(p.locator('.paired-offers')).to_have_count(0);expect(p.locator('.idprom-preview-watermark:visible')).to_have_count(0)
    assert any(c['path']=='/api/payments/promptpay/pi_fixture' for c in calls)
    assert not any(c['method']=='POST' and c['path'].startswith('/api/payments/') for c in calls),calls
    assert not errors,errors
    p.screenshot(path=str(OUT/(str(width)+'-'+state+'.png')))
    record={'width':width,'status':state,'passed':True,'originalDraftRestored':True,'newPayments':0,'aiRequests':0,'pageErrors':errors}
   except Exception as error:
    p.screenshot(path=str(OUT/(str(width)+'-'+state+'-error.png')))
    record={'width':width,'status':state,'passed':False,'error':str(error),'pageErrors':errors,'calls':calls}
   print(json.dumps(record,ensure_ascii=False),flush=True);results.append(record);context.close()
 browser.close()
proof={'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
(OUT/'results.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2));assert not proof['failed'],proof
