"""Male trial guide only: real local face detection and PNG assembly, no AI calls.
Run scripts/fixtures/female-production-lab-server.mjs first.
"""
import os,json,pathlib
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE=os.environ.get('PRODUCTION_LAB_BASE','http://127.0.0.1:5215')
OUT=pathlib.Path('/tmp/male-lab-uniform');OUT.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1280,390]:
  p=b.new_page(viewport={'width':width,'height':950});errors=[];requests=[];reports=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def record(request):
   if request.method=='POST':
    assert request.url==BASE+'/api/male-production-lab/guide','Guide checks must not call AI'
    requests.append(request)
  p.on('request',record)
  p.on('response',lambda response:reports.append(response.headers) if response.url==BASE+'/api/male-production-lab/guide' else None)
  p.goto(BASE+'/male-production-lab.html');p.wait_for_function("document.querySelector('#prompt').value.length>100")
  expect(p.locator('#guide-panel h2')).to_have_text('ภาพไกด์ · ผมทับใบหน้า · X/Y สเกลเดียวกัน · เทียบหน้าผากและขมับ · ชุดอยู่บนสุด')
  p.locator('input[name=person]').set_input_files(str(ROOT/'public/assets/male-hairstyles/male-hair-05.webp'))
  def choose(kind,id):
   p.locator('[data-catalogue='+kind+']').click();p.locator('[data-catalogue-id="'+id+'"]').click();p.locator('#catalogue-dialog').wait_for(state='hidden')
  choose('outfit','male-job-navy-three-piece-burgundy-tie');choose('hair','seedream-36')
  p.wait_for_function("!document.querySelector('#guide-image').hidden",timeout=120000)
  initial=p.locator('#guide-image').get_attribute('src')
  for hair_id in ['seedream-28','seedream-29','seedream-30','seedream-31','seedream-32','seedream-33','seedream-34','seedream-37']:
   choose('hair',hair_id)
   p.wait_for_function('(old)=>{const im=document.querySelector("#guide-image");return !im.hidden&&im.src!==old}',arg=initial,timeout=90000)
   initial=p.locator('#guide-image').get_attribute('src');report=reports[-1]
   assert report['x-idprom-hair-scale']=='uniform';assert report['x-idprom-hair-scale-x']==report['x-idprom-hair-scale-y'];assert float(report['x-idprom-hair-scale-x'])>0;assert report['x-idprom-hair-fit']=='forehead-temples';assert float(report['x-idprom-anchor-error'])>=0
  for checked in [False,True]:
   p.locator('#forehead-cleanup').set_checked(checked)
   p.wait_for_function('(old)=>{const im=document.querySelector("#guide-image");return !im.hidden&&im.src!==old}',arg=initial,timeout=90000)
   initial=p.locator('#guide-image').get_attribute('src')
  with p.expect_download() as download:p.locator('#guide-download').click()
  download.value.save_as(str(OUT/(str(width)+'-guide.png')))
  p.locator('#guide-panel').screenshot(path=str(OUT/(str(width)+'-panel.png')))
  assert requests
  fields=p.evaluate("async()=>{const m=await import('/female-reference-evidence-client.js?v=male-forehead-v1');const measured=await m.measureFemaleReference(document.querySelector('input[name=person]').files[0]);return {femalePreplacedFace:JSON.stringify(measured.evidence),maleForeheadBrows:JSON.stringify(m.maleForeheadBrowEvidence(measured.landmarks))}}");(OUT/'guide-fields.json').write_text(json.dumps(fields))
  expect(p.locator('input[name=key]')).to_have_value('');assert p.request.get(BASE+'/api/test-count').json()['calls']==0
  assert not errors,errors
  print(json.dumps({'width':width,'guideBuiltAndDownloaded':True,'cleanupBothStates':True,'allVisibleStyles':9,'uniformXY':True,'providerCalls':0,'pageErrors':errors}),flush=True);p.close()
 b.close()
