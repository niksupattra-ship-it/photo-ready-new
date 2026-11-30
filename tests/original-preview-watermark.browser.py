"""Original Thai mark appears once: protected pixels vs legacy DOM, Easy/Studio."""
import os,json
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('REFIT_BASE','http://127.0.0.1:5235')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for width in [390,1280]:
  for easy in [False,True]:
   for legacy in [False,True]:
    p=browser.new_page(viewport={'width':width,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/api/**',lambda r:r.abort())
    p.goto(BASE+'/scripts/fixtures/protected-output.html?watermark-ui=1'+('&easy=1' if easy else '')+('&legacy=1' if legacy else ''))
    p.wait_for_function('window.protectedFixture?.snapshot()?.layers?.[0]?.source')
    expect(p.locator('.idprom-preview-watermark:visible')).to_have_count(1 if legacy else 0)
    if legacy:expect(p.locator('.idprom-preview-watermark:visible span').first).to_have_text('ตัวอย่าง IDพร้อม')
    if easy:expect(p.locator('.thai-mobile-photo canvas')).to_be_visible()
    else:
     p.get_by_role('button',name='ดาวน์โหลดรูป',exact=True).click();expect(p.locator('.en-download')).to_be_visible()
     expect(p.locator('.en-download-preview canvas')).to_have_attribute('data-watermarked','true' if legacy else 'false')
    assert not errors,errors
    print(json.dumps({'width':width,'mode':'easy' if easy else 'studio','source':'legacy' if legacy else 'server-protected','thaiDomMarks':1 if legacy else 0,'noDuplicateWatermark':True}),flush=True);p.close()
 browser.close()
