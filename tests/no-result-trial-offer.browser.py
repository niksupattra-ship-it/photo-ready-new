"""Actual popup -> source registration -> 159-only checkout -> five-edit notice.
All API/provider boundaries are local fixtures; never charge or generate live.
"""
import pathlib,os,re,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
ns={'__file__':str(ROOT/'tests/purchase-delivery.browser.py'),'__name__':'delivery_fixture'}
exec((ROOT/'tests/purchase-delivery.browser.py').read_text().split('results=[]')[0],ns)
Case=ns['Case'];BASE=ns['BASE'];SEED=ns['SEED']
class NoResultCase(Case):
 def __init__(self,browser,width,guest):
  super().__init__(browser,width,'159',guest)
  self.registrations=0;self.storage_error=False
  def instrument(route):
   response=route.fetch(max_retries=2);text=response.text();needle='const receiveSimplePhotoBusy =';assert needle in text
   hook="""window.__noResult={ready:ready&&!assetBusy&&!processActive,seed:()=>{sourcePhoto.idpromPortraitMode='female';trialCardsRef.current=[];setTrialCards([]);const old=state.current.find(l=>l.kind==='head');state.current=[{...old,kind:'source-photo',name:'รูปต้นฉบับ',jobId:'',downloadOnly:false}];sourceLayerRef.current=old.id;setLayers(state.current);setPortraitProcessError(describePortraitFailure({code:'daily_trial_limit'}))},attempt:()=>{onProcessPhoto=async file=>{window.__paidCreationWork=file.idpromDownloadWorkId;throw Error('SYNTHETIC_GENERATION_BOUNDARY')};void processPhoto({hairId:'seedream-80',portraitMode:'female',continueWithoutSave:true})}};\n"""
   route.fulfill(response=response,body=text.replace(needle,hook+needle,1))
  self.p.route('**/src/studio-editor.jsx*',instrument)
 def payment(self):
  return {**super().payment(),'packageKey':'download_159_work_auto5_v1'}
 def api(self,r):
  path=r.request.url.split(BASE)[-1]
  if path=='/api/source-downloads':
   self.registrations+=1;assert r.request.headers.get('x-idprom-source-key');r.fulfill(content_type='application/json',body=json.dumps({'jobId':'job_fixture','downloadWorkId':'dwork_source_fixture'}));return
  if path.startswith('/api/thai-outfit-ai/access'):
   r.fulfill(content_type='application/json',body=json.dumps({'allowed':self.paid,'paid':self.paid,'remaining':5 if self.paid else 0,'automaticEdits':5}));return
  return super().api(r)
 def run_no_result(self):
  p=self.p;p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__deliveryAudit');p.evaluate(SEED);p.evaluate('__deliveryAudit.seed()');p.wait_for_function('window.__noResult?.ready');p.evaluate('__noResult.seed()')
  notice=p.get_by_role('alertdialog',name='ทดลองใช้ฟรี 2 ครั้ง ต่อวันครบแล้ว',exact=True);notice.wait_for();assert notice.get_by_role('button',name='รับรูปนี้',exact=True).count()==0
  notice.get_by_role('button',name='โปร 159 บาท · ตัดต่อ 5 ครั้ง',exact=True).click()
  offers=p.locator('.paired-offers');offers.wait_for();offers.get_by_alt_text('รูปต้นฉบับสำหรับตัดต่อ').wait_for();assert self.registrations==1
  assert offers.get_by_role('radio',name='โปร 99 บาท',exact=True).count()==0
  assert offers.get_by_role('radio',name='โปร 159 บาท',exact=True).is_checked()
  assert not self.downloads
  if self.guest:p.evaluate("localStorage.removeItem('idprom_auth_token')")
  offers.locator('.idprom-thai-checkout-next').click()
  if self.guest:
   p.get_by_label('อีเมล',exact=True).fill('fixture@example.invalid');p.get_by_label('รหัสผ่าน',exact=True).fill('fixture-password');p.locator('.idprom-auth-action-login').click()
  p.locator('.idprom-qr-panel').wait_for();assert len([c for c in self.calls if c==('POST','/api/payments/promptpay')])==1
  self.paid=True;p.evaluate("dispatchEvent(new Event('focus'))")
  success=p.get_by_role('dialog',name='ได้สิทธิ์ตัดต่ออัตโนมัติ 5 ครั้ง',exact=True);success.wait_for();assert not self.downloads,'Do not deliver the unprocessed original as an AI result'
  success.get_by_role('button',name='ตกลง',exact=True).click();p.wait_for_function('__noResult.ready');p.evaluate('__noResult.attempt()');p.wait_for_function("window.__paidCreationWork==='dwork_source_fixture'")
  assert not self.errors,self.errors
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,guest in [(390,True),(1400,False)]:
  case=NoResultCase(browser,width,guest)
  try:case.run_no_result();print(json.dumps({'width':width,'guest':guest,'passed':True}),flush=True)
  except:case.p.screenshot(path='/tmp/no-result-offer-error.png');raise
  finally:case.ctx.close()
 browser.close()
