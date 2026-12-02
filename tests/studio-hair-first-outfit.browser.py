"""Real Thai Studio controls: hair → acknowledgement → automatic outfit → one create.
Synthetic provider boundary; no real AI, payments or accounts are contacted.
"""
import os,re,json,pathlib
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('SELECTION_BASE','http://127.0.0.1:5247')
OUT=pathlib.Path('/tmp/studio-hair-first-outfit');OUT.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1280,390]:
  p=b.new_page(viewport={'width':width,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def expose(route):
   r=route.fetch();s=re.sub(r'const openBackgroundColor\s*=\s*\(\)\s*=>\s*\{'," window.__cycle={open:kind=>{setPicker(kind);setToolRailOpen(true)},picker,pending:thaiPendingHair,draft:thaiOutfitAiDraft,ready:ready&&!assetBusy&&!processActive,head:state.current.find(l=>l.kind==='head')};\n const openBackgroundColor=()=>{",r.text(),count=1);route.fulfill(response=r,body=s)
  p.route('**/src/studio-editor.jsx*',expose);p.route('**/api/**',lambda r:r.abort())
  p.goto(BASE+'/scripts/fixtures/female-outfit-guide.html?continuous=1&cached-hair=1');p.wait_for_function('window.__cycle?.ready');p.wait_for_timeout(400)
  def hair(number):
   p.evaluate("__cycle.open('hair')");p.get_by_role('button',name='เลือกทรงผมหญิง ทดสอบ '+str(number),exact=True).click()
  hair(6)
  hint=p.locator('.english-photo-actions-message');expect(hint).to_have_text('กรุณาเลือกชุด แล้วเลือกใส่ชุดอัตโนมัติ');expect(hint).to_be_visible();ok=p.locator('.english-photo-actions').get_by_role('button',name='ตกลง',exact=True);expect(ok).to_be_visible()
  assert p.evaluate('guideCalls.length+restoredHairCalls.length')==0
  p.screenshot(path=str(OUT/(str(width)+'-hair-hint.png')))
  ok.click();p.wait_for_function("__cycle.picker==='suit'");assert p.evaluate('__cycle.pending.hairId')=='seedream-06';assert p.evaluate('guideCalls.length+restoredHairCalls.length')==0
  p.get_by_role('button',name='ใส่ชุดด้วย AI job',exact=True).click();expect(hint).to_have_count(0);expect(ok).to_be_visible();assert p.evaluate('__cycle.pending.hairId')=='seedream-06';assert p.evaluate('guideCalls.length+restoredHairCalls.length')==0
  ok.click();p.wait_for_function('guideCalls.length===1&&__cycle.ready');call=p.evaluate('guideCalls[0]');assert call['original'] and call['hair']=='seedream-06' and call['template']=='/assets/job-uniforms/female-job-navy-notch-white-shirt.png',call
  # Outfit-first retains its existing selection order. Cancel never generates.
  p.evaluate("__cycle.open('suit')");p.get_by_role('button',name='ใส่ชุดด้วย AI student',exact=True).click();assert p.evaluate('__cycle.pending') is None;expect(ok).to_have_count(0)
  hair(5);expect(hint).to_have_count(0);expect(ok).to_be_visible();p.locator('.english-photo-actions').get_by_role('button',name='ยกเลิก',exact=True).click();assert p.evaluate('__cycle.pending') is None;assert p.evaluate('guideCalls.length')==1
  # Cached hair also follows the acknowledgement, without a restore or request.
  hair(5);expect(hint).to_be_visible();assert p.evaluate('guideCalls.length')==1;assert p.evaluate('restoredHairCalls.length')==0
  box=hint.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width+1,box
  assert not errors,errors
  print(json.dumps({'width':width,'hairAcknowledgement':True,'outfitSelectionPreservesHair':True,'finalCreates':1,'outfitFirstAndCancel':True,'realProviderCalls':0,'pageErrors':errors}),flush=True);p.close()
 b.close()
