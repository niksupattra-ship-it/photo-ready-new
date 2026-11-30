"""Paid-source replacement preserves edits; all jobs, rights and images are local fixtures."""
import os,json
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('REFIT_BASE','http://127.0.0.1:5233')
HASH="""async()=>{
 const l=protectedFixture.snapshot().layers[0],load=s=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=s});
 const im=await load(l.warpSource||l.source),c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height}),x=c.getContext('2d');x.drawImage(im,0,0);
 if(l.mask){x.globalCompositeOperation='destination-in';x.drawImage(await load(l.mask),0,0,c.width,c.height)}
 const bytes=x.getImageData(0,0,c.width,c.height).data,digest=await crypto.subtle.digest('SHA-256',bytes);
 return {hash:Array.from(new Uint8Array(digest)).map(n=>n.toString(16).padStart(2,'0')).join(''),width:c.width,height:c.height,x:l.x,y:l.y,scale:l.scale,frame:l.sourceFrame};
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 def page(query='',saved=None):
  p=b.new_page(viewport={'width':1280,'height':1000});
  if saved:p.add_init_script('window.__protectedSaved='+json.dumps(saved))
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/api/**',lambda r:r.abort());p.goto(BASE+'/scripts/fixtures/protected-output.html'+query)
  p.wait_for_function('window.protectedFixture?.snapshot()?.layers?.[0]?.source');expect(p.get_by_role('button',name='ดาวน์โหลดรูป',exact=True)).to_be_enabled();return p,errors
 def stroke(p,tool,start,end):
  p.get_by_role('button',name=tool,exact=True).click();p.get_by_role('button',name='หัว · คอ · ผม',exact=True).click()
  r=p.locator('.studio-stage canvas').bounding_box();a=(r['x']+r['width']*start[0],r['y']+r['height']*start[1]);z=(r['x']+r['width']*end[0],r['y']+r['height']*end[1])
  p.mouse.move(*a);p.mouse.down();p.mouse.move(*z);p.mouse.up();p.wait_for_timeout(80)
 trial,trial_errors=page();control,control_errors=page('?clean=1')
 for p in [trial,control]:
  stroke(p,'ยางลบ',(.28,.73),(.33,.75));stroke(p,'บรัชระบายสี',(.30,.30),(.34,.31));stroke(p,'บิดรูป',(.74,.52),(.78,.54));stroke(p,'บิดรูป',(.96,.20),(.985,.22));stroke(p,'ย้าย',(.50,.90),(.52,.91))
 events=trial.evaluate('protectedFixture.snapshot().layers[0].protectedEdits.ops.map(o=>o.type)');assert 'stroke' in events and 'warp' in events and 'expand' in events,events
 stashed=trial.evaluate('protectedFixture.snapshot()');expected=control.evaluate(HASH);trial.evaluate('protectedFixture.pay()');trial.wait_for_function('!protectedFixture.snapshot().layers[0].protectedOutput');actual=trial.evaluate(HASH)
 assert actual==expected,{'actual':actual,'expected':expected,'events':events};assert not trial_errors+control_errors,trial_errors+control_errors
 # Paid Undo/Redo must restore clean pixels as well as the old edit sequence.
 for label in ['ย้อนกลับ','ทำซ้ำ']:
  trial.get_by_role('button',name=label,exact=True).click();control.get_by_role('button',name=label,exact=True).click();trial.wait_for_function('!protectedFixture.snapshot().layers[0].protectedOutput');assert trial.evaluate(HASH)==control.evaluate(HASH),label
 print(json.dumps({'editedPreviewMatchesCleanControl':True,'erasePaintWarpExpansionAndPose':True,'paidUndoRedo':True,'recordedEvents':len(events)}),flush=True)
 reopened,reopen_errors=page(saved=stashed);reopened.evaluate('protectedFixture.pay()');reopened.wait_for_function('!protectedFixture.snapshot().layers[0].protectedOutput');assert reopened.evaluate(HASH)==expected;assert not reopen_errors,reopen_errors
 print(json.dumps({'savedProtectedEditsReopenAndUnlock':True}),flush=True)
 # File encoding uses the freshly authorized source, including PDF layout.
 def export(p,format='png'):
  count=p.evaluate('protectedFixture.exports.length');p.get_by_role('button',name='ดาวน์โหลดรูป',exact=True).click();panel=p.locator('.en-download');expect(panel).to_be_visible()
  panel.get_by_role('button',name=format.upper(),exact=True).click();panel.get_by_role('combobox',name='ขนาดรูป',exact=True).select_option('2-inch')
  if format=='pdf':panel.get_by_role('spinbutton',name='จำนวนรูป',exact=True).fill('4')
  panel.locator('.en-download-primary').click();p.wait_for_function('(n)=>protectedFixture.exports.length>n',arg=count)
  return p.evaluate("""async()=>{const e=protectedFixture.exports.at(-1),b=await e.blob.arrayBuffer(),h=await crypto.subtle.digest('SHA-256',b);return {hash:Array.from(new Uint8Array(h)).map(v=>v.toString(16).padStart(2,'0')).join(''),type:e.blob.type,size:e.blob.size,crop:e.context.crop,name:e.context.name}}""")
 for format in ['png','pdf']:
  a,z=export(trial,format),export(control,format);assert a==z,{'format':format,'actual':a,'control':z};assert a['size']>500
  if format=='pdf':assert a['crop']['copies']==4 and a['name'].endswith('-A4.pdf'),a
 print(json.dumps({'cleanPngAndPdfMatchControl':True,'cropSizeAndCopiesPreserved':True}),flush=True)
 credit,errors=page();clean_credit,clean_errors=page('?clean=1');a,z=export(credit),export(clean_credit);assert a==z,{'creditDownload':a,'control':z};assert credit.evaluate('protectedFixture.creditsRedeemed')==1;assert not errors+clean_errors
 print(json.dumps({'finalClickRedeemsOnceAndEncodesCleanSource':True}),flush=True)
 # Local skin tones replay with their existing strength, without another AI job.
 tone=control.evaluate("""async()=>{
  const m=await import('/src/protected-output-edits.js'),{mixMakeupLookSources}=await import('/src/makeup-look-tools.js');
  const decode=s=>s instanceof HTMLCanvasElement?Promise.resolve(s):new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=s});
  const copy=im=>{const c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);return c};
  const clean=await decode(protectedFixture.cleanSource),preview=await decode(protectedFixture.previewSource),mask=copy(clean);mask.getContext('2d').fillStyle='white';mask.getContext('2d').fillRect(0,0,mask.width,mask.height);
  let layer={source:protectedFixture.previewSource,protectedOutput:{version:'server-watermark-v1',jobId:'job-protected',finish:'natural'},makeupStyles:{look:'fixture-warm'},makeupIntensity:50};
  m.initializeProtectedEdits(layer,{original:preview,mask});layer={...layer,...m.protectedMakeupEdit(layer,'fixture-warm',100)};layer={...layer,...m.protectedMakeupEdit(layer,'fixture-warm',50,true)};
  let calls=0;const render=async(src)=>{calls++;const c=copy(await decode(src)),x=c.getContext('2d'),p=x.getImageData(0,0,c.width,c.height);for(let i=1;i<p.data.length;i+=4)p.data[i]=Math.min(255,p.data[i]+30);x.putImageData(p,0,0);return c.toDataURL()};
  const restored=await m.restoreProtectedLayer(layer,async()=>protectedFixture.cleanSource,{decode,renderMakeup:render,mixMakeup:mixMakeupLookSources});
  const oracle=await mixMakeupLookSources(protectedFixture.cleanSource,await render(protectedFixture.cleanSource),50),a=restored.source.getContext('2d').getImageData(0,0,clean.width,clean.height).data,z=oracle.getContext('2d').getImageData(0,0,clean.width,clean.height).data;
  if(!a.every((v,i)=>v===z[i]))throw Error('Skin strength/source mismatch');if(calls!==2)throw Error('Unexpected skin renderer calls');
  const reset={...layer,...m.resetProtectedMakeup(layer),makeupStyles:{}};const original=await m.restoreProtectedLayer(reset,async()=>protectedFixture.cleanSource,{decode});
  const p=original.source.getContext('2d').getImageData(0,0,clean.width,clean.height).data,q=copy(clean).getContext('2d').getImageData(0,0,clean.width,clean.height).data;
  if(!p.every((v,i)=>v===q[i]))throw Error('Skin reset lost clean base');return true;
 }""");assert tone
 print(json.dumps({'localSkinLookIntensityAndResetPreserved':True,'extraAiCalls':0}),flush=True)
 # A failed clean fetch preserves every edited preview pixel and retries without a purchase.
 failed,errors=page();stroke(failed,'ยางลบ',(.2,.7),(.24,.72));before=failed.evaluate(HASH);failed.evaluate('protectedFixture.fail=true;protectedFixture.pay()');failed.wait_for_timeout(300)
 assert failed.evaluate('Boolean(protectedFixture.snapshot().layers[0].protectedOutput)');assert failed.evaluate(HASH)==before
 failed.evaluate('protectedFixture.fail=false;protectedFixture.refresh()');failed.wait_for_function('!protectedFixture.snapshot().layers[0].protectedOutput');assert not failed.evaluate('Boolean(protectedFixture.purchaseRequested)');assert not errors,errors
 print(json.dumps({'failedReadPreservesEdits':True,'retryWithoutRepurchase':True}),flush=True)
 # Late clean bytes for a previous account never replace the new account's view.
 switched,errors=page();before=switched.evaluate(HASH);switched.evaluate('protectedFixture.gate=new Promise(r=>protectedFixture.release=r);protectedFixture.pay()');switched.wait_for_function('protectedFixture.loads>0');switched.evaluate('protectedFixture.switchAccount()');switched.wait_for_function("protectedFixture.renderedScope==='other-member'");switched.evaluate('protectedFixture.release()');switched.wait_for_timeout(300)
 assert switched.evaluate(HASH)==before;assert switched.evaluate('Boolean(protectedFixture.snapshot().layers[0].protectedOutput)');assert not errors,errors
 print(json.dumps({'lateOldAccountResponseIgnored':True}),flush=True)
 b.close()
