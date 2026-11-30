"""Compare native overlay bounds with the deployed baseline; no AI/payments."""
import os,json
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('REFIT_BASE','http://127.0.0.1:5233')
OLD=os.environ.get('PIN_BASELINE','http://127.0.0.1:5231')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 def measure(base,gender,width):
  p=b.new_page(viewport={'width':width,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/api/**',lambda r:r.abort());p.goto(base+'/scripts/fixtures/government-result-insignia.html?gender='+gender+'&fullbody=1&labComplete=1')
  if width<=720:p.get_by_role('navigation',name='เครื่องมือรูปที่เสร็จแล้ว').get_by_role('button',name='เครื่องหมาย',exact=True).click()
  panel=p.locator('.thai-mobile-result-insignia-panel')
  for tab,name,kind in [('ปกคอ','มท.','collar-left'),('เข็มติดอก','อบจ.','chest'),('แพรแถบ','2504-2514','ribbon')]:
   panel.get_by_role('button',name=tab,exact=True).click();panel.get_by_role('button',name=name,exact=True).click();expect(p.locator('[data-kind="'+kind+'"]').first).to_be_visible()
  p.wait_for_timeout(100);boxes=p.locator('.thai-result-insignia-handle').evaluate_all('(es)=>Object.fromEntries(es.map(e=>[e.dataset.kind,{x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width),h:parseFloat(e.style.height)}]))')
  assert p.evaluate('insigniaFixture.aiCalls+insigniaFixture.paymentCalls')==0;assert not errors,errors;p.close();return boxes
 for width in [390,1280]:
  for gender in ['male','female']:
   before,after=measure(OLD,gender,width),measure(BASE,gender,width)
   for kind in ['collar-left','collar-right','chest','ribbon']:
    a,z=before[kind],after[kind];factor=.95 if gender=='male' and kind.startswith('collar') else 1
    assert abs(z['w']/a['w']-factor)<.012,(width,gender,kind,a,z)
    assert abs(z['h']/a['h']-factor)<.012,(width,gender,kind,a,z)
    assert abs((z['x']+z['w']/2)-(a['x']+a['w']/2))<.08,(gender,kind,a,z)
    assert abs((z['y']+z['h']/2)-(a['y']+a['h']/2))<.08,(gender,kind,a,z)
   print(json.dumps({'width':width,'gender':gender,'maleCollarScale':.95 if gender=='male' else 1,'centresAndOtherInsigniaPreserved':True}),flush=True)
 b.close()
