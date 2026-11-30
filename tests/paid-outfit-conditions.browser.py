"""Actual Studio and Thai mobile controls, fixture entitlements only, no payment/AI."""
import os,json
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('REFIT_BASE','http://127.0.0.1:5237')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for plan,limit in [('basic',3),('premium',5),('unlimited',6)]:
  p=b.new_page(viewport={'width':1280,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/api/**',lambda r:r.abort())
  p.goto(BASE+'/scripts/fixtures/protected-output.html?suit-policy='+plan)
  p.wait_for_function('window.protectedFixture?.suitSelections?.length>0')
  p.get_by_role('button',name='ชุด',exact=True).click()
  for i in range(1,7):
   button=p.get_by_role('button',name='เลือกชุด ชุดทดสอบ '+str(i),exact=True)
   if i<=limit:expect(button).to_be_enabled()
   else:expect(button).to_be_disabled()
  assert not errors,errors;print(json.dumps({'surface':'studio','plan':plan,'allowedExisting':limit,'newOverLimitDisabled':plan!='unlimited'}),flush=True);p.close()
 for width in [390,1280]:
  for plan,limit in [('basic',3),('premium',5),('unlimited',6)]:
   p=b.new_page(viewport={'width':width,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/api/**',lambda r:r.abort())
   p.goto(BASE+'/scripts/fixtures/paid-outfit-policy.html?plan='+plan+('&unlimited=1' if plan=='unlimited' else ''))
   p.get_by_role('button',name='ทรงผมทดสอบ',exact=True).click()
   p.get_by_role('button',name='ดูชุดเพิ่มเติม (6)',exact=True).click()
   for i in range(1,7):
    button=p.get_by_role('button',name='ชุดทดสอบ '+str(i),exact=True)
    if i<=limit:expect(button).to_be_enabled()
    else:expect(button).to_be_disabled()
   p.get_by_role('button',name='ชุดทดสอบ 1',exact=True).click();assert p.evaluate('outfitPolicyFixture.calls')==['seedream-82','/fixture-outfit-0.png']
   assert not errors,errors;print(json.dumps({'surface':'thai-mobile-choice','width':width,'plan':plan,'reselectExistingAllowed':True}),flush=True);p.close()
 for width in [390,1280]:
  p=b.new_page(viewport={'width':width,'height':1000});p.route('**/api/**',lambda r:r.abort());p.goto(BASE+'/scripts/fixtures/paid-outfit-policy.html?result=1')
  if width==390:p.get_by_role('button',name='ทรงผม',exact=True).click()
  gallery=p.locator('.thai-mobile-result-hair-choices');expect(gallery.locator('button[aria-label]')).to_have_count(7)
  gallery.get_by_role('button',name='ทรงผม 6',exact=True).click();assert p.evaluate('outfitPolicyFixture.calls')==['seedream-87']
  print(json.dumps({'surface':'male-result-gallery','width':width,'allSevenChoices':True,'lastStyleCallback':'seedream-87'}),flush=True);p.close()
 b.close()
