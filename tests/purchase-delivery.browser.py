"""Actual editor -> offers -> login -> QR -> receipt -> account history.
All API calls are intercepted, including auth/payment/storage. No real charges.
Run PURCHASE_DELIVERY_BASE=http://127.0.0.1:5173 python3 tests/purchase-delivery.browser.py
"""
import base64, email, hashlib, io, json, os, pathlib, re, traceback
from datetime import datetime, timedelta, timezone
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE=os.environ.get('PURCHASE_DELIVERY_BASE','http://127.0.0.1:5173')
OUT=pathlib.Path('/tmp/purchase-delivery-browser');OUT.mkdir(exist_ok=True)
SEED=re.search(r'SEED="""(.*?)"""',(ROOT/'tests/account-flow-dialog.browser.py').read_text(),re.S).group(1)
png=io.BytesIO();Image.new('RGB',(60,80),'#cbe7ff').save(png,format='PNG');PNG=png.getvalue()
class Case:
 def __init__(self,browser,width,pkg,guest,block_auto=False,without_result=False):
  self.compare_results=os.environ.get('PURCHASE_COMPARE_RESULTS')=='1'
  self.paid_job='job_latest' if self.compare_results and pkg=='159' else 'job_fixture'
  self.name=f'{width}-{pkg}-'+('guest'if guest else'member')+('-blocked-auto'if block_auto else'');self.block_auto=block_auto;self.downloads=[];self.width=width;self.pkg=pkg;self.guest=guest;self.paid=False;self.started=False;self.items=[];self.files={};self.archives=[];self.defer_next_archive=False;self.deferred_archive=None;self.calls=[];self.errors=[];self.storage_error=False
  self.ctx=browser.new_context(viewport={'width':width,'height':1000 if width>1000 else 844},has_touch=width<1000,accept_downloads=True,permissions=['clipboard-read','clipboard-write']);self.p=self.ctx.new_page();self.p.set_default_timeout(15000)
  self.p.on('pageerror',lambda e:self.errors.append(str(e)));self.p.on('download',lambda d:self.downloads.append(d))
  if block_auto:self.ctx.add_init_script("document.addEventListener('click',e=>{if(e.target.closest?.('.idprom-automatic-photo-download')){e.preventDefault();window.__blockedAutoDownloads=(window.__blockedAutoDownloads||0)+1}},true)")
  self.p.route('**/*',lambda r:r.continue_()if r.request.url.startswith((BASE+'/','blob:','data:'))else r.abort())
  self.p.route('**/api/**',self.api)
  def instrument(route):
   response=route.fetch();text=response.text();needle='const easyLanding =';assert needle in text
   hook="window.__deliveryAudit={seed:async()=>{const draft=await loadPurchaseDraft();appStorage.removeItem('idprom_pending_qr_v1');studioOriginRef.current={starter:true,easy:true,placement:draft.studio.placement};firstUploadedPhotoRef.current=draft.originalFile;setRestoredSourcePhoto(draft.originalFile);setStudioData(draft.studio.layers);setOutputJobId(draft.jobId);currentOutputJobRef.current=draft.jobId;currentOutputTrialRef.current=true;currentOutputOwnerRef.current={jobId:draft.jobId,walletId:currentWalletId()};setAccountEmail('fixture@example.invalid');setScreen('studio')}};\n"
   if self.compare_results:
    hook+="window.__deliveryAudit.setOutput=(jobId,master,lock)=>{editCache.current={master,lock};currentOutputJobRef.current=jobId;setOutputJobId(jobId);currentOutputOwnerRef.current={jobId,walletId:currentWalletId()}};\n"
   if without_result:
    hook=hook.replace('setStudioData(draft.studio.layers)',"setStudioData(draft.studio.layers.map(layer=>({...layer,kind:'source-photo',name:'รูปต้นฉบับ',jobId:''})))")
    hook=hook.replace('draft.jobId', "''")
   if self.pkg=='159':hook=hook.replace('starter:true,easy:true','starter:false,easy:false')
   route.fulfill(response=response,body=text.replace(needle,hook+needle,1))
  self.p.route('**/src/main.jsx*',instrument)
  if self.compare_results or os.environ.get('PURCHASE_TRIAL_LIMIT')=='1':
   def trial_instrument(route):
    response=route.fetch();text=response.text();needle='const receiveSimplePhotoBusy =';assert needle in text
    hook="""window.__trialLimitAudit={limit:(blank)=>{const scene=historySnapshot(),saved=historyAssets.current.get(scene);const card={jobId:'job_fixture',scene,assets:saved,placement:placementRef.current,number:2,sourcePhoto,accountScope,output:{canRestore:()=>true,restore:()=>{}}};latestTrialCardRef.current=card;trialCardsRef.current=[{...card,jobId:'older_fixture',number:1},card];setTrialCards(trialCardsRef.current);if(blank){state.current=[];setLayers([]);drawNow()}setPortraitProcessError(describePortraitFailure({code:'daily_trial_limit'},false))}};\n"""
    if self.compare_results:hook+="""window.__trialLimitAudit.ready=()=>ready&&Boolean(sourcePhoto)&&outputHeads(state.current).length===1;
    window.__trialLimitAudit.addResults=async()=>{
     const head=outputHeads(state.current)[0],old=head.source;
     placementRef.current??={W:900,H:1200};
     window.__deliveryAudit.setOutput(head.jobId,old,placementRef.current);captureTrialCard();
     const sheet=document.createElement('canvas');sheet.width=900;sheet.height=1200;
     const ctx=sheet.getContext('2d');ctx.fillStyle='#ce442b';ctx.fillRect(0,0,900,1200);
     const latest=sheet.toDataURL();
     if(!await hydrate([{...head,jobId:'job_latest',source:latest}]))throw Error('Could not seed the latest portrait');
     window.__deliveryAudit.setOutput('job_latest',latest,placementRef.current);captureTrialCard();
     return trialCardsRef.current.map(card=>card.jobId)
    };
    """
    route.fulfill(response=response,body=text.replace(needle,hook+needle,1))
   self.p.route('**/src/studio-editor.jsx*',trial_instrument)

 def wallet(self):return {'walletId':'wallet_fixture','processRemaining':0,'trialRemaining':0,'canSave':False,'unlockedJobIds':[self.paid_job]if self.paid else[],'editableJobIds':[self.paid_job]if self.paid else[]}
 def payment(self):return {'paymentIntentId':'pi_fixture','walletId':'wallet_fixture','jobId':self.paid_job,'packageId':self.pkg,'amount':int(self.pkg),'status':'succeeded'if self.paid else('requires_action'if self.started else'canceled'),'ok':self.paid,'expiresAt':1999999999,'qrImage':'data:image/png;base64,'+base64.b64encode(PNG).decode()}
 def api(self,r):
  path=r.request.url.split(BASE)[-1];method=r.request.method;self.calls.append((method,path));status=200
  if path.startswith('/api/auth/'):
   assert path in ['/api/auth/login','/api/auth/register'];d={'token':'token_fixture',**self.wallet()}
  elif path.startswith('/api/wallet'):d=self.wallet()
  elif path=='/api/private-trial':d={'active':False}
  elif path=='/api/payments/promptpay'and method=='POST':
   body=json.loads(r.request.post_data);assert body['packageId']==self.pkg and body['jobId']==self.paid_job and body['exactPhoto'] is True,body;self.started=True;d=self.payment()
  elif path.endswith('/image')and path.startswith('/api/payments/'):
   r.fulfill(content_type='image/png',body=PNG);return
  elif path.startswith('/api/payments/promptpay/'):
   d=self.payment();d.update(self.wallet());d['ok']=self.paid
  elif path.endswith('/rights'):d={'checked':True,'unlocked':self.paid,'fullEdit':self.paid,'premiumHair':self.paid and self.pkg=='159'}
  elif path=='/api/purchased-photos'and method=='POST':
   assert self.paid,'Unpaid pixels must not be uploaded as a purchased file'
   if self.storage_error:r.fulfill(status=503,content_type='application/json',body=json.dumps({'message':'ยังเก็บลิงก์รับรูปไม่ได้ ยังดาวน์โหลดไฟล์ด้านบนได้'}));return
   mime=email.message_from_bytes(('Content-Type: '+r.request.headers['content-type']+'\r\nMIME-Version: 1.0\r\n\r\n').encode()+r.request.post_data_buffer)
   fields={part.get_param('name',header='content-disposition'):part.get_payload(decode=True)for part in mime.walk()if part.get_content_disposition()=='form-data'}
   assert json.loads(fields['jobIds'])==[self.paid_job];data=fields['image'];assert data.startswith(b'\x89PNG')
   now=datetime.now(timezone.utc);token=hashlib.sha256(data).hexdigest();photo_id='photo_'+token[:12];item={'id':photo_id,'jobIds':[self.paid_job],'packageId':self.pkg,'receiveUrl':'/receive/'+token,'imageUrl':'/api/purchased-photos/'+photo_id+'/image','previewUrl':'/api/purchased-photos/'+photo_id+'/preview','purchasedAt':now.isoformat(),'createdAt':now.isoformat(),'expiresAt':(now+timedelta(days=7)).isoformat(),'serverNow':now.isoformat()};self.items=[item];self.files[item['imageUrl']]=data;self.files[item['previewUrl']]=PNG;self.archives.append({'item':item,'data':data});d=item
  elif path=='/api/purchased-photos':d={'items':self.items,'serverNow':datetime.now(timezone.utc).isoformat(),'days':7}
  elif path in self.files:r.fulfill(content_type='image/png',body=self.files[path]);return
  elif path.endswith('/suits'):d={'limited':False,'choices':[]}
  elif path.startswith(('/api/ai-','/api/hairstyle/')):raise AssertionError('Download must not generate another AI image')
  else:d={'ok':True}
  if path=='/api/purchased-photos'and method=='POST'and self.defer_next_archive:self.defer_next_archive=False;self.deferred_archive=(r,d);return
  r.fulfill(status=status,content_type='application/json',body=json.dumps(d))
 def run(self):
  p=self.p;p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__deliveryAudit');p.evaluate(SEED)
  if self.compare_results and self.guest:p.evaluate("localStorage.removeItem('idprom_auth_token')")
  p.evaluate('window.__deliveryAudit.seed()');p.locator('.thai-mobile-photo canvas' if self.pkg=='99' else '.studio-stage canvas').wait_for(timeout=30000)
  if self.compare_results:
   p.wait_for_function('window.__trialLimitAudit?.ready()')
   results=p.evaluate('window.__trialLimitAudit.addResults()')
   assert results==['job_fixture','job_latest'],results
   cards=p.get_by_role('region',name='รูปที่สร้างแล้ว',exact=True)
   cards.get_by_role('button',name='ดูรูปที่ 2',exact=True).wait_for()
   cards.get_by_role('button',name='ดูรูปที่ 1',exact=True).click()
  if os.environ.get('PURCHASE_TRIAL_LIMIT')=='1':
   p.wait_for_function('window.__trialLimitAudit')
   p.evaluate('window.__trialLimitAudit.limit(true)')
   quota_offer=p.get_by_role('dialog',name='แพ็กเกจ IDพร้อม',exact=True)
   quota_offer.get_by_role('heading',name='ทดลองใช้ฟรี 2 ครั้ง ต่อวันครบแล้ว กรุณาลองใหม่พรุ่งนี้',exact=True).wait_for()
   quota_offer.get_by_role('button',name='รับรูปนี้',exact=True).click()
  else:
   result_tools=p.get_by_role('navigation',name='เครื่องมือรูปที่เสร็จแล้ว')
   if result_tools.count():result_tools.get_by_role('button',name='ดาวน์โหลด',exact=True).click()
   elif self.pkg=='99':p.locator('.thai-mobile-result-download').click()
   else:p.get_by_role('button',name='ดาวน์โหลดรูป',exact=True).filter(visible=True).first.click()
  download=p.get_by_role('dialog',name='ดาวน์โหลดรูป',exact=True);download.get_by_label('ขนาดรูป',exact=True).select_option('original');download.locator('.en-download-primary').click()
  offers=p.locator('.paired-offers');offers.wait_for();offers.locator('img[alt="รูปที่จะซื้อ"]').wait_for()
  for amount in ['99','159']:assert offers.get_by_role('radio',name='โปร '+amount+' บาท',exact=True).is_visible()
  if self.compare_results:
   preview=offers.get_by_alt_text('รูปที่จะซื้อ')
   selected=preview.get_attribute('src')
   offers.get_by_role('radio',name='โปร 159 บาท',exact=True).check()
   latest=preview.get_attribute('src')
   assert selected!=latest
   offers.get_by_role('radio',name='โปร 99 บาท',exact=True).check()
   assert preview.get_attribute('src')==selected
  if self.guest and not self.compare_results:p.evaluate("localStorage.removeItem('idprom_auth_token')")
  offers.get_by_role('radio',name='โปร '+self.pkg+' บาท',exact=True).check();offers.locator('.idprom-thai-checkout-next').click()
  if self.guest:
   p.locator('#idprom-auth-email').wait_for()
   p.get_by_label('อีเมล',exact=True).fill('fixture@example.invalid');p.get_by_label('รหัสผ่าน',exact=True).fill('fixture-password');p.locator('.idprom-auth-action-login').click()
  qr=p.locator('.idprom-qr-panel');qr.wait_for();assert qr.get_by_alt_text('QR ชำระเงิน '+self.pkg+' บาท').is_visible()
  assert len([c for c in self.calls if c==('POST','/api/payments/promptpay')])==1
  assert len(self.downloads)==0,'Unpaid work cannot download'
  self.storage_error=self.pkg=='159'and self.guest;self.paid=True;p.evaluate("window.dispatchEvent(new Event('focus'))")
  save_panel=p.get_by_role('dialog',name='บันทึกรูปของคุณ',exact=True)
  if self.width<1000:
   save_panel.wait_for();save_panel.get_by_role('link',name='บันทึกรูป',exact=True).click();save_panel.get_by_role('button',name='ปิด',exact=True).click()
  for _ in range(200):
   if self.downloads:break
   p.wait_for_timeout(50)
  assert len(self.downloads)==1,'Confirmed payment must deliver exactly one requested photo'
  target=OUT/(self.name+'-paid.png');self.downloads[0].save_as(str(target));assert Image.open(target).size==(2256,3072)
  if os.environ.get('PURCHASE_TRIAL_LIMIT')=='1':
   im=Image.open(target).convert('RGB');assert im.getpixel((1128,500))==(179,127,97) and im.getpixel((1128,2000))==(51,68,102),'Latest face and body pixels must survive restoration, not just a background'
  if self.compare_results:
   color=Image.open(target).convert('RGB').getpixel((1128,500))
   assert color==((206,68,43) if self.pkg=='159' else (179,127,97)),color
  if self.storage_error:
   retry=p.get_by_role('button',name='ลองเก็บประวัติอีกครั้ง',exact=True);retry.wait_for();self.storage_error=False;retry.click();retry.wait_for(state='hidden')
  for _ in range(100):
   if self.items:break
   p.wait_for_timeout(50)
  assert self.items,'Paid work must be retained in purchased history'
  assert target.read_bytes()==self.files[self.items[0]['imageUrl']],'History must store exactly the delivered pixels'
  before=len(self.downloads);p.evaluate("window.dispatchEvent(new Event('focus'));window.dispatchEvent(new Event('focus'))");p.wait_for_timeout(250);assert len(self.downloads)==before,'Repeated payment checks cannot redeliver'
  assert len([c for c in self.calls if c==('POST','/api/payments/promptpay')])==1
  p.reload(wait_until='domcontentloaded');p.locator('.idprom-simple-header .idprom-member-menu>button').click();p.get_by_role('button',name='รูปที่ซื้อแล้ว',exact=True).click()
  history=p.get_by_role('dialog',name='รูปที่ซื้อแล้ว',exact=True);history.wait_for();history.get_by_role('button',name='รับรูป',exact=True).click()
  receipt=p.get_by_role('dialog',name=re.compile('ชำระเงินสำเร็จ'));receipt.wait_for();receipt.get_by_label('ขนาดรูป',exact=True).select_option('original')
  with p.expect_download() as event:
   receipt.locator('.en-download-primary').click()
   if self.width<1000:
    save_panel.wait_for();save_panel.get_by_role('link',name='บันทึกรูป',exact=True).click();save_panel.get_by_role('button',name='ปิด',exact=True).click()
  recovered=OUT/(self.name+'-recovered.png');event.value.save_as(str(recovered));assert recovered.read_bytes()==target.read_bytes(),'Reopening must preserve the paid PNG'
  assert len([c for c in self.calls if c==('POST','/api/payments/promptpay')])==1;assert not self.errors,self.errors
results=[]
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,pkg,guest,block_auto in [(390,'99',True,False),(390,'159',True,False),(1440,'99',False,False),(820,'159',False,False)]:
  case=Case(browser,width,pkg,guest,block_auto)
  try:
   case.run()
   result={'case':case.name,'passed':True}
  except Exception as e:
   case.p.screenshot(path=str(OUT/(case.name+'-error.png')));result={'case':case.name,'passed':False,'error':str(e),'traceback':traceback.format_exc(),'pageErrors':case.errors}
  results.append(result);print(json.dumps(result,ensure_ascii=False),flush=True);case.ctx.close()
 browser.close()
(OUT/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));assert all(r['passed']for r in results)
