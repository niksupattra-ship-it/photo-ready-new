import re,json,os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1400,390]:
  p=b.new_page(viewport={'width':width,'height':1000})
  def expose(route):
   r=route.fetch(max_retries=2);s=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{',"window.__cycle={open:kind=>{setPicker(kind);setToolRailOpen(true)},lock:()=>{state.current=state.current.map(l=>l.kind==='head'?{...l,locked:true}:l);setLayers(state.current)},hold:value=>setSuitSelecting(value),status,picker,pending:thaiPendingHair,head:state.current.find(l=>l.kind==='head'),ready:ready&&!assetBusy&&!processActive};const openBackgroundColor=()=>{",r.text(),count=1);route.fulfill(response=r,body=s)
  p.route('**/src/studio-editor.jsx*',expose);p.route('**/api/**',lambda r:r.abort())
  p.goto(os.environ.get('SELECTION_BASE','http://127.0.0.1:5247')+'/scripts/fixtures/female-outfit-guide.html?continuous=1');p.wait_for_function('__cycle?.ready');p.evaluate('__cycle.lock();__cycle.open("hair")');p.get_by_role('button',name='เลือกทรงผมหญิง ทดสอบ 6',exact=True).click()
  p.evaluate('__cycle.hold(true)')
  busy=p.locator('.english-photo-actions').get_by_role('button',name='กำลังเตรียมภาพ…',exact=True)
  busy.wait_for();assert busy.is_disabled();assert p.evaluate('guideCalls.length')==0
  p.evaluate('__cycle.hold(false)')
  ok=p.locator('.english-photo-actions').get_by_role('button',name='ตกลง',exact=True);ok.click()
  if p.get_by_role('button',name='ใส่ชุดด้วย AI job',exact=True).count():
   p.get_by_role('button',name='ใส่ชุดด้วย AI job',exact=True).click();p.wait_for_function('__cycle.ready');ok.click()
  p.wait_for_timeout(1500)
  p.wait_for_function('guideCalls.length===1&&__cycle.ready')
  assert p.evaluate('__cycle.head.locked') is True,'AI confirmation must preserve the manual movement lock'
  assert p.evaluate('guideCalls[0].hair')=='seedream-06'
  assert p.evaluate('guideCalls[0].original') is True
  print(json.dumps({'width':width,'passed':True,'requests':p.evaluate('guideCalls.length')}),flush=True)
  p.close()

 b.close()
