"""Current real auth buttons/autofill/QR flow; every API and payment is a local fixture."""
import json,os,re,time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('AUTH_PAYMENT_BASE','http://127.0.0.1:5247')
QR='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for language in ['th','en']:
  for width in [390,1440]:
   for mode in ['login','register']:
    context=browser.new_context(viewport={'width':width,'height':1000},has_touch=width<600);context.add_init_script("localStorage.setItem('idprom_wallet_id','guest_fixture')")
    page=context.new_page();page.set_default_timeout(15000);errors=[];auth=[];payments=[];failed_once=False;offer=('99' if mode=='login' else '159') if language=='th' else ('usd_single_690_v2' if mode=='login' else 'usd_premium_1490_v2')
    page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
     req=route.request;path=urlparse(req.url).path;member=bool(req.headers.get('authorization'))
     wallet={'walletId':'member_fixture' if member else 'guest_fixture','processRemaining':0,'generationRemaining':0,'trialRemaining':3,'canSave':True,'unlockedJobIds':[],'editableJobIds':[]}
     if path in ['/api/auth/login','/api/auth/register']:
      auth.append({'path':path,'body':json.loads(req.post_data),'headers':req.headers})
      if language=='th' and width==390 and mode=='register' and len(auth)==1:
       route.fulfill(status=503,content_type='application/json',body=json.dumps({'error':'register_failed','message':'fixture retryable registration failure'}));return
      data={'token':'member_fixture_token','walletId':'member_fixture','email':'browser@example.invalid'}
     elif path.startswith('/api/auth/me'):data={'walletId':'member_fixture','email':'browser@example.invalid'}
     elif path.startswith('/api/wallet'):data=wallet
     elif path=='/api/private-trial':data={'active':False}
     elif path.endswith('/rights'):data={'checked':True,'unlocked':False,'fullEdit':False,'paidDownload':False,'premiumHair':False}
     elif path=='/api/payments/english-checkout':
      payments.append(json.loads(req.post_data));data={'url':'https://checkout.stripe.com/c/pay/cs_fixture123','currency':'usd'}
     elif path=='/api/payments/promptpay':
      payments.append(json.loads(req.post_data));data={'paymentIntentId':'pi_fixture123','status':'requires_action','ok':False,'amount':int(offer),'packageId':offer,'jobId':'job_fixture','qrImage':QR,'expiresAt':int(time.time())+3600}
     elif path.startswith('/api/payments/promptpay/'):
      data={'paymentIntentId':'pi_fixture123','status':'requires_action','ok':False,'amount':int(offer),'packageId':offer,'jobId':'job_fixture','qrImage':QR,'expiresAt':int(time.time())+3600}
     else:
      assert not (path.startswith('/api/ai') and req.method=='POST'),'No AI request may run in this audit';data={'ok':True}
     route.fulfill(content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.route('https://checkout.stripe.com/**',lambda route:route.fulfill(content_type='text/html',body='<html><body>Inert Stripe redirect fixture</body></html>'))
    def instrument(route):
     response=route.fetch();text=response.text();needle='const easyLanding =';assert needle in text
     hook='window.__authPaymentAudit={job:outputJobId,seed:()=>{const c=document.createElement("canvas");c.width=300;c.height=400;c.getContext("2d").fillRect(0,0,300,400);setScreen("studio");setStudioData([{id:"audit-head",name:"หัว · คอ · ผม",kind:"head",source:c.toDataURL(),jobId:"job_fixture",restrictedTrial:true,portraitMode:"female"}]);setOutputJobId("job_fixture");currentOutputJobRef.current="job_fixture";currentOutputTrialRef.current=true;currentOutputOwnerRef.current={jobId:"job_fixture",walletId:currentWalletId()}},startCheckout};\n'
     route.fulfill(response=response,body=text.replace(needle,hook+needle,1))
    page.route('**/src/main.jsx*',instrument)
    page.goto(BASE+'/?lang='+language,wait_until='domcontentloaded');page.wait_for_function('window.__authPaymentAudit')
    page.evaluate('window.__authPaymentAudit.seed()');page.wait_for_function('window.__authPaymentAudit.job==="job_fixture"');page.locator('.studio-stage canvas').wait_for();page.evaluate('(offer)=>window.__authPaymentAudit.startCheckout(offer)',offer)
    panel=page.locator('dialog.idprom-account-flow-dialog:modal');expect(panel).to_be_visible();expect(page.locator('.idprom-auth-action-login')).to_be_visible();expect(page.locator('.idprom-auth-action-register')).to_be_visible()
    # Fill the native DOM exactly as a password manager can, without React change events.
    def autofill():
     for selector,value in [('#idprom-auth-email','browser@example.invalid'),('#idprom-auth-password','fixture-password-123')]:
      page.locator(selector).evaluate('(el,value)=>Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,value)',value)
    autofill();button=page.locator('.idprom-auth-action-'+mode);button.evaluate('el=>{el.click();el.dispatchEvent(new MouseEvent("click",{bubbles:true}))}')
    if language=='th' and width==390 and mode=='register':
     page.get_by_text('fixture retryable registration failure',exact=True).wait_for();assert not page.evaluate('localStorage.getItem("idprom_auth_token")');expect(button).to_be_enabled();autofill();button.click()
    if language=='th':
     page.locator('.idprom-qr-panel').wait_for();assert page.locator('#idprom-auth-email').count()==0
    else:expect(page).to_have_url(re.compile(r'^https://checkout\.stripe\.com/'))
    assert len(auth)==(2 if language=='th' and width==390 and mode=='register' else 1),auth
    assert all(r['path']=='/api/auth/'+mode and r['body']['email']=='browser@example.invalid' and r['body']['password']=='fixture-password-123' for r in auth),auth
    if mode=='login':assert auth[0]['body']['sessionOnly'] is True
    assert all(not r['headers'].get('authorization') for r in auth),'Authentication must not carry a stale token'
    assert len(payments)==1 and payments[0]['packageId']==offer and payments[0]['jobId']=='job_fixture',payments
    stored=next(origin for origin in context.storage_state()['origins'] if origin['origin']==BASE.rstrip('/'))
    assert {entry['name']:entry['value'] for entry in stored['localStorage']}['idprom_auth_token']=='member_fixture_token';assert not errors,errors
    results.append({'language':language,'width':width,'mode':mode,'offer':offer,'autofillSubmitted':True,'duplicateClickDeduplicated':True,'checkoutCreatedOnce':True,'channel':'promptpay' if language=='th' else 'stripe-usd','retryAfterFailure':language=='th' and width==390 and mode=='register'})
    print(json.dumps(results[-1]),flush=True);context.close()
 browser.close()
print(json.dumps({'passed':len(results),'realAccountsCreated':0,'realCharges':0,'results':results}))
