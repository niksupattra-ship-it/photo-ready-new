"""Keep the Studio picker usable while full-size assets are held by the browser."""
import os

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('SELECTION_BASE', 'http://127.0.0.1:5189')
SUIT_ID = 'female-job-navy-suit-gathered-cream-blouse'
ASSETS = {
    'old': '/assets/ribbons/2504-2514.png',
    'new': '/assets/ribbons/2515.png',
    'old_suit': '/assets/job-uniforms/female-job-navy-notch-white-shirt.png',
    'new_suit': '/assets/job-uniforms/' + SUIT_ID + '.png',
}

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path='/usr/bin/chromium',
        headless=True,
        args=['--no-sandbox', '--disable-dev-shm-usage'],
    )
    for width in [390, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 1000}, has_touch=width < 600)
        held = {}
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))

        def route(request):
            url = request.request.url.split('?')[0]
            if not url.startswith(BASE + '/') or '/api/' in url:
                request.abort()
            elif url.removeprefix(BASE) in ASSETS.values():
                held[url.removeprefix(BASE)] = request
            else:
                request.continue_()

        def wait_pending():
            expect(page.locator('.idstudio')).to_have_attribute('data-suit-pending', 'true')

        def wait_for_request(name):
            for _ in range(60):
                if ASSETS[name] in held:
                    return held[ASSETS[name]]
                page.wait_for_timeout(50)
            raise AssertionError(f'Asset request did not arrive: {name}')

        def wait_asset(kind, asset_id):
            page.wait_for_function(
                "([kind,id])=>selectionSnapshot.current().layers.some(l=>l.kind===kind&&l.assetId===id)",
                arg=[kind, asset_id],
            )

        page.route('**/*', route)
        page.goto(BASE + '/scripts/fixtures/selection-response.html')
        tabs = page.locator('.studio-bottom-choices')
        tabs.get_by_role('button', name='แพรแถบ', exact=True).click()
        old = page.get_by_role('button', name='เลือกแพรแถบ 2504-2514', exact=True)
        new = page.get_by_role('button', name='เลือกแพรแถบ 2515', exact=True)
        expect(new).to_be_enabled()
        opacity = new.evaluate('node=>getComputedStyle(node).opacity')
        old.click()
        wait_pending()
        expect(new).to_be_enabled()
        assert new.evaluate('node=>getComputedStyle(node).opacity') == opacity
        new.click()
        expect(new).to_have_attribute('aria-busy', 'true')
        wait_for_request('new').continue_()
        wait_asset('ribbon', '2515')
        wait_for_request('old').continue_()
        expect(page.locator('.idstudio')).to_have_attribute('data-suit-pending', 'false')

        tabs.get_by_role('button', name='ชุด', exact=True).click()
        old_suit = page.get_by_role('button', name='เลือกชุด สูทหญิงกรมท่า เชิ้ตขาว', exact=True)
        new_suit = page.get_by_role('button', name='เลือกชุด สูทหญิงกรมท่า เสื้อในครีมคอจีบ', exact=True).first
        old_suit.click()
        wait_pending()
        wait_for_request('old_suit')
        expect(new_suit).to_be_enabled()
        new_suit.click()
        expect(new_suit).to_have_attribute('aria-busy', 'true')
        tabs.get_by_role('button', name='เข็มติดอก', exact=True).click()
        chest_pin = page.get_by_role('button', name='เลือกเข็มติดอก อบจ.', exact=True)
        expect(chest_pin).to_be_enabled()
        chest_pin.click()
        wait_for_request('new_suit').continue_()
        wait_asset('suit', SUIT_ID)
        wait_asset('chest', 'pao')
        wait_for_request('old_suit').continue_()
        expect(page.locator('.idstudio')).to_have_attribute('data-suit-pending', 'false')
        assert not errors, errors

        committed = page.evaluate("selectionSnapshot.current().layers.filter(l=>['chest','suit'].includes(l.kind)).map(l=>l.assetId)")
        assert sorted(committed) == sorted(['pao', SUIT_ID]), committed
        if width == 1440:
            thumbnail = page.get_by_role('button', name='เข็มติดอก', exact=True).and_(
                page.locator('.studio-design-layer-section button')
            ).locator('img')
            expect(thumbnail).to_be_visible()
            thumbnail.evaluate('image=>image.decode()')
        print(f'{width}px: newest ribbon and suit won, picker stayed enabled, queued chest pin applied.', flush=True)
        page.close()
    browser.close()
