"""Move the native image back into view: no image generation, payment or account API."""
import os,json
from playwright.sync_api import sync_playwright
BASE=os.environ.get('REFIT_BASE','http://127.0.0.1:5237')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':1000});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/api/**',lambda r:r.abort())
 page.goto(BASE+'/scripts/fixtures/proportional-full-frame.html')
 page.wait_for_function('frameFixture?.snapshot()?.layers?.length===1')
 page.get_by_role('button',name='ย้าย',exact=True).click();page.get_by_role('button',name='หัว · คอ · ผม',exact=True).click()
 before=page.evaluate('frameFixture.snapshot().layers[0]');plan=page.evaluate('frameFixture.plan')
 assert before['source']==page.evaluate('frameFixture.nativeSource')
 assert abs(before['sourceFrame']['w']/before['sourceFrame']['h']-.75)<1e-12
 assert abs(plan['y']+36*plan['scale']-84)<1e-8
 assert before['sourceFrame']['y']+before['sourceFrame']['h']>1200
 count="""()=>{const c=document.querySelector('.studio-stage canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>210&&d[i+1]<30&&d[i+2]>180&&d[i+3]>240)n++;return n}"""
 assert page.evaluate(count)==0,'Lower marker starts beyond the visible frame'
 r=page.locator('.studio-stage canvas').bounding_box();page.mouse.move(r['x']+r['width']*.5,r['y']+r['height']*.85);page.mouse.down();page.mouse.move(r['x']+r['width']*.5,r['y']+r['height']*.45,steps=8);page.mouse.up()
 page.wait_for_function('frameFixture.snapshot().layers[0].y< -100')
 page.wait_for_function(count.replace('return n}','return n>0}'))
 after=page.evaluate('frameFixture.snapshot().layers[0]');assert after['source']==before['source'];assert after['sourceFrame']==before['sourceFrame'];assert after['scale']==before['scale']
 page.get_by_role('button',name='ย้อนกลับ',exact=True).click();page.wait_for_function('Math.abs(frameFixture.snapshot().layers[0].y)<1');assert page.evaluate(count)==0
 page.get_by_role('button',name='ทำซ้ำ',exact=True).click();page.wait_for_function(count.replace('return n}','return n>0}'))
 assert not errors,errors
 print(json.dumps({'headroomSevenPercent':True,'uniformScale':True,'fullSourceRetained':True,'lowerOverflowRecoveredByDragging':True,'undoRedoPreserved':True}))
 browser.close()
