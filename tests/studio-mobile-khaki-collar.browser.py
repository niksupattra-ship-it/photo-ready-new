"""Khaki collar pins stay tappable when the same Studio drawer has a nameplate."""
import os

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('GOVERNMENT_INSIGNIA_BASE', 'http://127.0.0.1:5198')
FIXTURE = BASE + '/scripts/fixtures/government-result-insignia.html?studio=1'
PINS = [('เลือกเข็มปกคอ มหาดไทย', 'khaki-interior-pair'),
        ('เลือกเข็มปกคอ ศธ.', 'khaki-education-pair')]
HIT_TEST = '''button => {
 const {x, y, width, height} = button.getBoundingClientRect();
 return button.contains(document.elementFromPoint(x + width/2, y + height/2));
}'''


def open_collar(page, url, mobile):
    page.goto(url, wait_until='domcontentloaded')
    collar = page.locator('.studio-bottom-choices').get_by_role(
        'button', name='เข็มปกคอ', exact=True)
    (collar.tap if mobile else collar.click)()
    return page.locator('.studio-picker-drawer')


def swipe_up_from(page, box):
    session = page.context.new_cdp_session(page)
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    session.send('Input.dispatchTouchEvent', {
        'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': 1}]})
    for step in range(1, 9):
        session.send('Input.dispatchTouchEvent', {
            'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y - 12 * step, 'id': 1}]})
    session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    session.detach()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', headless=True,
                                 args=['--no-sandbox', '--disable-dev-shm-usage'])
    for width, height, fullbody, pin_index in [(360, 740, True, 0), (390, 844, False, 1)]:
        page = browser.new_page(viewport={'width': width, 'height': height},
                                is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        drawer = open_collar(page, FIXTURE + '&khaki=1' + ('&fullbody=1' if fullbody else ''), True)
        form = drawer.get_by_role('form', name='แก้ไขป้ายชื่อ')
        for label, _ in PINS:
            pin = drawer.get_by_role('button', name=label, exact=True)
            expect(pin).to_be_enabled()
            assert pin.evaluate(HIT_TEST), f'{label} is clipped by the drawer at {width}x{height}'
        assert drawer.evaluate('drawer => drawer.scrollTop') == 0

        # A real upward touch scroll reaches the nameplate without moving the photo.
        swipe_up_from(page, form.get_by_text('ชื่อ', exact=True).bounding_box())
        page.wait_for_function('document.querySelector(".studio-picker-drawer").scrollTop > 0')
        name = form.get_by_role('textbox', name='ชื่อ', exact=True)
        name.fill('สมหญิง ทดสอบ')
        form.get_by_role('textbox', name='ตำแหน่ง (ไม่บังคับ)').fill('เจ้าพนักงาน')
        form.get_by_role('button', name='ตกลง', exact=True).tap()
        page.wait_for_function('''insigniaFixture.snapshot().layers.some(
            layer => layer.khakiNameplate?.name === 'สมหญิง ทดสอบ'
                && layer.khakiNameplate?.position === 'เจ้าพนักงาน')''')

        before = page.evaluate('insigniaLayers()')
        drawer.evaluate('drawer => drawer.scrollTop = 0')
        label, asset_id = PINS[pin_index]
        drawer.get_by_role('button', name=label, exact=True).tap()
        page.wait_for_function('''id => insigniaLayers().some(
            layer => layer.kind === 'collar' && layer.assetId === id && layer.hasCollarParts)''', arg=asset_id)
        assert page.evaluate("insigniaLayers().filter(layer => layer.kind !== 'collar')") == before
        assert page.evaluate('''insigniaFixture.snapshot().layers.some(
            layer => layer.khakiNameplate?.name === 'สมหญิง ทดสอบ'
                && layer.khakiNameplate?.position === 'เจ้าพนักงาน')''')
        assert page.evaluate('insigniaFixture.aiCalls === 0 && insigniaFixture.paymentCalls === 0')
        assert not errors, errors
        page.close()

    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    drawer = open_collar(page, FIXTURE, True)
    assert drawer.get_by_role('button', name='เลือกเข็มปกคอ มท.', exact=True).evaluate(HIT_TEST)
    expect(drawer.get_by_role('form', name='แก้ไขป้ายชื่อ')).to_have_count(0)
    assert drawer.evaluate('drawer => getComputedStyle(drawer).touchAction') == 'pan-x'
    page.close()

    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    drawer = open_collar(page, FIXTURE + '&khaki=1', False)
    form = drawer.get_by_role('form', name='แก้ไขป้ายชื่อ')
    expect(form).to_be_visible()
    expect(drawer.get_by_role('button', name=PINS[0][0], exact=True)).to_be_visible()
    assert form.evaluate('''form => Boolean(form.compareDocumentPosition(
        form.parentElement.querySelector('.studio-catalog-grid')) & Node.DOCUMENT_POSITION_FOLLOWING)''')
    page.close()

    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    drawer = open_collar(page, FIXTURE + '&khaki=1&fullbody=1&missingNameplate=1', False)
    page.wait_for_function('window.missingKhakiPlate && readKhakiPlate()')
    plate, expected = page.evaluate('[readKhakiPlate(),missingKhakiPlate]')
    assert abs(plate['x'] - expected['x'] * 2 / 3) < 10, plate
    assert abs(plate['y'] - expected['y'] * 2 / 3) < 12, plate
    form = drawer.get_by_role('form', name='แก้ไขป้ายชื่อ')
    form.get_by_role('textbox', name='ชื่อ', exact=True).fill('สมหญิง ทดสอบ')
    form.get_by_role('button', name='ตกลง', exact=True).click()
    page.wait_for_function('insigniaFixture.snapshot().layers.some(l => l.khakiNameplate?.name === "สมหญิง ทดสอบ")')
    assert page.evaluate('insigniaFixture.aiCalls === 0 && insigniaFixture.paymentCalls === 0')
    browser.close()

print('Khaki collar selection, nameplate scroll, layer isolation, and existing layouts passed.')
