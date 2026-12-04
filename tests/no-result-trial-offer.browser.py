"""Thai trial limit -> account top-up -> PromptPay confirmation, without an output job."""
import pathlib,json
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parent.parent
ns={'__file__':str(ROOT/'tests/purchase-delivery.browser.py'),'__name__':'delivery_fixture'}
exec((ROOT/'tests/purchase-delivery.browser.py').read_text().split('results=[]')[0],ns)
Case,BASE,SEED=ns['Case'],ns['BASE'],ns['SEED']
PACKAGE_KEY='thai_159_account_auto5_v1'

class NoResultCase(Case):
 def __init__(self,browser,width,guest):
  super().__init__(browser,width,'159',guest)
  self.top_ups=[]
  def instrument(route):
   response=route.fetch(max_retries=2);text=response.text();needle='const receiveSimplePhotoBusy =';assert needle in text
   hook="""window.__noResult={ready:ready&&!assetBusy&&!processActive,seed:()=>{const old=state.current.find(l=>l.kind==='head');state.current=[{...old,kind:'source-photo',name:'รูปต้นฉบับ',jobId:''}];sourceLayerRef.current=old.id;setLayers(state.current);setPortraitProcessError(describePortraitFailure({code:'daily_trial_limit'},false))}};"""
   route.fulfill(response=response,body=text.replace(needle,hook+needle,1))
  self.p.route('**/src/studio-editor.jsx*',instrument)
 def wallet(self):
  return {**super().wallet(),'thaiAutoRemaining':5 if self.paid else 0,'unlockedJobIds':[],'editableJobIds':[]}
 def payment(self):
  return {**super().payment(),'packageKey':PACKAGE_KEY,'jobId':''}
 def api(self,r):
  path=r.request.url.split(BASE)[-1]
  assert path!='/api/source-downloads','A top-up must not register or sell the original upload'
  if path=='/api/payments/promptpay' and r.request.method=='POST':
   body=json.loads(r.request.post_data)
   assert body=={'packageId':PACKAGE_KEY,'jobId':''},body
   self.top_ups.append(body);self.started=True
   r.fulfill(content_type='application/json',body=json.dumps(self.payment()));return
  return super().api(r)
 def run_no_result(self):
  p=self.p;p.goto(BASE,wait_until='domcontentloaded');p.wait_for_function('window.__deliveryAudit');p.evaluate(SEED);p.evaluate('__deliveryAudit.seed()');p.wait_for_function('window.__noResult?.ready');p.evaluate('__noResult.seed()')
  offers=p.get_by_role('dialog',name='แพ็กเกจ IDพร้อม',exact=True)
  heading='ทดลองใช้ฟรี 2 ครั้ง ต่อวันครบแล้ว กรุณาลองใหม่พรุ่งนี้'
  offers.get_by_role('heading',name=heading,exact=True).wait_for()
  assert not p.get_by_role('alertdialog',name=heading,exact=True).count()
  assert not offers.get_by_role('button',name='รับรูปนี้',exact=True).count()
  assert not self.top_ups,'Showing the offer must wait for Continue before starting payment'
  assert not offers.locator('img[alt="รูปที่จะซื้อ"]').count()
  assert offers.get_by_role('radio',name='โปร 99 บาท',exact=True).count()==0
  assert offers.get_by_role('radio',name='โปร 159 บาท',exact=True).is_checked()
  if self.guest:p.evaluate("localStorage.removeItem('idprom_auth_token')")
  offers.locator('.idprom-thai-checkout-next').click()
  if self.guest:
   p.get_by_label('อีเมล',exact=True).fill('fixture@example.invalid');p.get_by_label('รหัสผ่าน',exact=True).fill('fixture-password');p.locator('.idprom-auth-action-login').click()
  p.locator('.idprom-qr-panel').wait_for();assert len(self.top_ups)==1
  self.paid=True;p.evaluate("dispatchEvent(new Event('focus'))")
  success=p.get_by_role('alertdialog',name='เติมเครดิตสำเร็จ',exact=True);success.wait_for()
  assert 'เติมเครดิตตัดต่ออัตโนมัติ 5 ครั้งแล้ว' in success.inner_text()
  success.get_by_role('button',name='ตกลง',exact=True).click()
  assert not self.downloads and not self.errors,self.errors

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,guest in [(390,True),(1400,False)]:
  case=NoResultCase(browser,width,guest)
  try:
   case.run_no_result()
   print(json.dumps({'width':width,'guest':guest,'accountTopUpWithoutPhoto':True}),flush=True)
  except:
   case.p.screenshot(path='/tmp/no-result-offer-error.png')
   raise
  finally:case.ctx.close()
 browser.close()
