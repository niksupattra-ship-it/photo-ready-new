"""Verify a paid replacement through real Studio, model scanning and local rendering."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


BASE = os.environ.get('AUTO5_BASE', 'http://127.0.0.1:5211')
ASSETS = Path(__file__).resolve().parents[1] / 'public/assets'
FIXTURE = BASE + '/scripts/fixtures/auto5-portrait-replacement.html'
PORTRAIT = ASSETS / 'home-previews/easy-original-v20261031.webp'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', headless=True,
                                 args=['--no-sandbox', '--disable-dev-shm-usage'])
    for account, width in [(False, 390), (True, 1440)]:
        page = browser.new_page(viewport={'width': width, 'height': 900},
                                is_mobile=not account, has_touch=not account)
        page.set_default_timeout(40000)
        errors, submits = [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('request', lambda r: submits.append(r.url) if '/api/ai-jobs' in r.url and r.method == 'POST' else None)
        page.goto(FIXTURE + ('?account=1' if account else '?interruptDelivery=1'))
        upload = page.get_by_role('button', name='เปลี่ยนรูปต้นฉบับ' if account else 'เปลี่ยนรูป', exact=True)
        expect(upload).to_be_enabled()
        if not account:
            page.locator('.studio-bottom-choices').get_by_role('button', name='ทรงผม', exact=True).tap()
            expect(page.get_by_text('ตัดต่ออัตโนมัติคงเหลือ 5 ครั้ง', exact=True)).to_be_visible()
        scene = page.locator('.studio-stage > canvas')
        old = scene.evaluate('c => c.toDataURL()')
        with page.expect_file_chooser() as choice:
            (upload.click if account else upload.tap)()
        warning = page.get_by_role('dialog', name='เพิ่มรูปใหม่?')
        expect(warning).to_have_count(0)

        # Rejection must keep the paid portrait and all five available credits.
        choice.value.set_files(str(ASSETS / 'background.jpg'))
        photo_type = page.get_by_role('dialog', name='เลือกประเภทภาพ')
        photo_type.get_by_role('button', name='หญิง', exact=True).click()
        scan = page.locator('.photo-upload-scan')
        expect(scan).to_have_attribute('data-state', 'reject')
        assert scene.evaluate('c => c.toDataURL()') == old
        assert page.evaluate('auto5Fixture.remaining === 5 && auto5Fixture.calls.length === 0')

        with page.expect_file_chooser() as choice:
            scan.get_by_role('button', name='เปลี่ยนรูปใหม่', exact=True).click()
        choice.value.set_files(str(PORTRAIT))
        photo_type.get_by_role('button', name='หญิง', exact=True).click()
        expect(warning).to_have_count(0)
        page.wait_for_function("auto5Fixture.snapshot().layers.some(layer => layer.kind === 'source-photo')")
        assert scene.evaluate('c => c.toDataURL()') != old
        assert page.evaluate('auto5Fixture.remaining === 5 && auto5Fixture.calls.length === 0')

        page.get_by_role('button', name=re.compile('เลือก.*ผมแสกกลาง')).click()
        page.locator('.english-photo-actions').get_by_role('button', name='ตกลง', exact=True).click()
        if not account:
            page.get_by_role('button', name='รับผลเดิม', exact=True).wait_for()
            assert page.evaluate('auto5Fixture.remaining === 5 && auto5Fixture.calls.length === 1')
            assert page.evaluate("auto5Fixture.snapshot().layers.some(layer => layer.kind === 'source-photo')")
            page.get_by_role('button', name='รับผลเดิม', exact=True).click()
        page.wait_for_function('auto5Fixture.finished === 1')
        calls = page.evaluate('auto5Fixture.calls')
        assert len(calls) == (1 if account else 2), calls
        assert sum(not call['recovery'] for call in calls) == 1, calls
        for call in calls:
            assert call['filename'] == PORTRAIT.name, call
            assert call['paid'] and call['hasFace'], call
            assert call['anchor'] == (None if account else 'job_' + '1' * 36), call
            assert call['template'] == '/assets/government-uniforms/female-operational.png', call
        assert page.evaluate("auto5Fixture.remaining === 4 && auto5Fixture.snapshot().layers.some(layer => layer.jobId === 'job_' + '2'.repeat(36))")
        assert scene.evaluate('c => c.toDataURL()') != old
        assert not errors and not submits, (errors, submits)
        print(f'{width}px replacement passed with real face scan, correct source, and one credit', flush=True)
        page.close()
    for query, count in [('exhausted=1', 0), ('originalOnly=1', 5)]:
        page = browser.new_page(viewport={'width': 390, 'height': 900}, has_touch=True, is_mobile=True)
        page.goto(FIXTURE + '?' + query)
        page.locator('.studio-bottom-choices').get_by_role('button', name='ทรงผม', exact=True).tap()
        expect(page.locator('.studio-basic-ai-note')).to_contain_text(f'ตัดต่ออัตโนมัติคงเหลือ {count} ครั้ง')
        page.get_by_role('button', name='เปลี่ยนรูป', exact=True).tap()
        expect(page.get_by_role('dialog', name='เพิ่มรูปใหม่?')).to_be_visible()
        page.close()
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto(FIXTURE + '?easy=1&account=1')
    with page.expect_file_chooser() as choice:
        page.get_by_role('button', name='เปลี่ยนรูปใหม่', exact=True).click()
    expect(page.get_by_role('dialog', name='เพิ่มรูปใหม่?')).to_have_count(0)
    choice.value.set_files([])
    page.close()
    browser.close()
