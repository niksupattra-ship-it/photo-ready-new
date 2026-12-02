"""Real Easy editor tool dismissal and exit protection; no provider/payment APIs."""
import os,json,pathlib
from playwright.sync_api import sync_playwright,expect,Error
BASE=os.environ.get('EASY_EXIT_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/easy-result-tools-exit');OUT.mkdir(exist_ok=True)
results=[]
def tap(locator,position=None):
 locator.scroll_into_view_if_needed();box=locator.bounding_box();x=box['x']+(position['x'] if position else box['width']/2);y=box['y']+(position['y'] if position else box['height']/2)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [390,768,1024,1366]:
  for unpaid in [False,True]:
   context=browser.new_context(viewport={'width':width,'height':1000 if width>600 else 844},has_touch=True)
   page=context.new_page();cdp=context.new_cdp_session(page);page.set_default_timeout(15000);errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/api/**',lambda route:route.abort())
   page.goto(BASE+'/scripts/fixtures/government-result-insignia.html?fullbody=1&labComplete=1&backgrounds=1'+('&unpaid=1' if unpaid else '')+('&gender=male' if unpaid and width>390 else ''))
   photo=page.get_by_label('รูปติดบัตรที่สร้างแล้ว',exact=True);expect(photo).to_be_visible()
   row=page.get_by_role('navigation',name='เครื่องมือรูปที่เสร็จแล้ว');expect(row).to_be_visible()
   page.wait_for_function('''()=>{const c=document.querySelector('[aria-label="รูปติดบัตรที่สร้างแล้ว"]');if(!c?.width)return false;const p=c.getContext('2d').getImageData(c.width/2,c.height*.85,1,1).data;return p[0]>150&&p[1]>150&&p[3]===255}''')
   before=photo.evaluate('e=>e.toDataURL()')
   for tool in ['ทรงผม','พื้นหลัง','เครื่องหมาย']:
    tap(row.get_by_role('button',name=tool,exact=True))
    panel=page.locator('.thai-mobile-result-tool-panel')
    expect(panel).to_be_visible()
    tap(panel.locator('.thai-mobile-result-tool-grip'));expect(panel).to_be_visible()
    # A point outside the box, not the photo's existing close callback.
    tap(page.locator('.thai-mobile-result-photo-summary'),position={'x':8,'y':8})
    expect(panel).to_have_count(0);expect(row).to_be_visible()
    page.wait_for_function('!history.state?.idpromResultPanel')
    tap(row.get_by_role('button',name=tool,exact=True));expect(panel).to_be_visible()
    panel.scroll_into_view_if_needed();box=panel.locator('.thai-mobile-result-background-panel' if tool=='พื้นหลัง' else '.thai-mobile-result-tool-grip').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for dy in [18,38,62,85]:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+dy}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    expect(panel).to_have_count(0);expect(row).to_be_visible();page.wait_for_function('!history.state?.idpromResultPanel')
   tap(row.get_by_role('button',name='ทรงผม',exact=True));tap(page.get_by_role('button',name='ปิดเครื่องมือ',exact=True));expect(panel).to_have_count(0);page.wait_for_function('!history.state?.idpromResultPanel')
   assert photo.evaluate('e=>e.toDataURL()')==before,'Closing a tool must not change photo pixels'
   assert page.evaluate('insigniaFixture.aiCalls+insigniaFixture.paymentCalls')==0
   # A genuine browser reload must raise the native warning and be cancellable.
   native=[]
   def cancel_reload(dialog):native.append(dialog.type);dialog.dismiss()
   page.on('dialog',cancel_reload)
   try:page.reload(wait_until='domcontentloaded',timeout=2500)
   except Error:pass
   page.remove_listener('dialog',cancel_reload)
   assert native==['beforeunload'],native;expect(photo).to_be_visible()
   assert photo.evaluate('e=>e.toDataURL()')==before
   page.evaluate('history.back()')
   prompt=page.get_by_role('dialog',name='รับรูปนี้ก่อนออกหรือไม่',exact=True);expect(prompt).to_be_visible()
   box=prompt.locator('.easy-result-exit-prompt').bounding_box();assert abs(box['x']+box['width']/2-width/2)<2;assert box['y']>100
   expect(prompt.get_by_role('button',name='รับรูปนี้',exact=True)).to_be_enabled();expect(prompt.get_by_role('button',name='ออก',exact=True)).to_be_enabled()
   page.keyboard.press('Escape');expect(prompt).to_have_count(0);expect(photo).to_be_visible()
   page.keyboard.press('F5');expect(prompt).to_be_visible();tap(prompt.get_by_role('button',name='รับรูปนี้',exact=True))
   download=page.get_by_role('dialog',name='ดาวน์โหลดรูป',exact=True);expect(download).to_be_visible();page.keyboard.press('Escape')
   assert page.evaluate('insigniaFixture.aiCalls+insigniaFixture.paymentCalls')==0,'Receiving must keep the existing download flow'
   page.evaluate('history.back()');expect(prompt).to_be_visible();prompt.screenshot(path=str(OUT/f'{width}-{unpaid}-exit.png'))
   tap(prompt.get_by_role('button',name='ออก',exact=True));expect(page.get_by_test_id('fixture-editor-closed')).to_be_visible()
   assert page.evaluate('insigniaFixture.exits')==1
   assert page.evaluate("(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented})()") is False
   assert not errors,errors
   result={'width':width,'unpaid':unpaid,'outsideAndNativeSwipeAllTools':True,'nativeReloadCancelled':True,'backAndKeyboardRefreshPrompt':True,'receiveUsesExistingFlow':True,'exitAndCleanup':True,'pageErrors':errors};results.append(result);print(json.dumps(result),flush=True);context.close()
 # Desktop remains on its existing result layout, without the new trial guard.
 for unpaid in [False,True]:
  page=browser.new_page(viewport={'width':1440,'height':1000});page.route('**/api/**',lambda r:r.abort())
  page.goto(BASE+'/scripts/fixtures/government-result-insignia.html?fullbody=1&labComplete=1'+('&unpaid=1' if unpaid else ''))
  expect(page.get_by_label('รูปติดบัตรที่สร้างแล้ว',exact=True)).to_be_visible()
  expect(page.locator('.thai-mobile-result-tool-slot')).to_have_count(0)
  blocked=page.evaluate("(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented})()")
  assert blocked is (not unpaid);page.close()
 # A source upload, full Studio and English Easy keep the existing unpaid behavior.
 for suffix in ['&femaleSuits=1&fresh=1','&studio=1','&lang=en']:
  context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
  page=context.new_page();page.route('**/api/**',lambda r:r.abort())
  page.goto(BASE+'/scripts/fixtures/government-result-insignia.html?fullbody=1&labComplete=1&unpaid=1'+suffix)
  page.wait_for_function('Boolean(window.insigniaFixture?.snapshot())')
  assert page.evaluate("(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented})()") is False
  expect(page.get_by_role('dialog',name='รับรูปนี้ก่อนออกหรือไม่',exact=True)).to_have_count(0)
  context.close()
 browser.close()
proof={'passed':len(results),'desktopOriginalPaidGuardPreserved':True,'realCharges':0,'realProviderCalls':0,'results':results};(OUT/'results.json').write_text(json.dumps(proof,indent=2));print(json.dumps({'passed':len(results),'desktopOriginalPaidGuardPreserved':True}))
