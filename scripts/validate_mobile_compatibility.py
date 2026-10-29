"""Mobile Chromium checks, including missing Popover API (pre-iOS 17). Not Safari certification."""
import os
from playwright.sync_api import sync_playwright, expect
base = os.environ.get('SITE_URL', 'http://127.0.0.1:3013')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for fallback in [False, True]:
        ctx = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        if fallback:
            ctx.add_init_script('delete HTMLElement.prototype.showPopover; delete HTMLElement.prototype.hidePopover;')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for route in ['/', '/sobre', '/servicos', '/portfolio', '/planos', '/contato']:
            page.goto(base+route, wait_until='networkidle')
            expect(page.locator('h1')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.evaluate('window.scrollTo(0, 600)')
            assert page.evaluate('scrollY') > 0
            if route == '/planos':
                expect(page.locator('.plan')).to_have_count(2)
                for _ in range(2):
                    page.get_by_role('button', name='O que é SaaS?', exact=True).click()
                    expect(page.get_by_role('dialog')).to_be_visible()
                    page.get_by_role('button', name='Fechar explicação').click()
                    expect(page.get_by_role('dialog')).not_to_be_visible()
            if route == '/portfolio':
                page.locator('.certificate-open').first.click()
                expect(page.locator('.certificate-dialog')).to_be_visible()
                page.keyboard.press('Escape')
                expect(page.locator('.certificate-dialog')).not_to_be_visible()
            page.get_by_role('button',name='Abrir menu').click()
            expect(page.locator('#mobile-menu')).to_be_visible()
            page.locator('#mobile-menu a[href="/planos"]').click()
            expect(page).to_have_url(base+'/planos')
            expect(page.locator('#mobile-menu')).to_have_count(0)
        assert not errors, errors
        print(f'Mobile touch, six routes, scroll, certificates, menu, pricing, popover fallback={fallback}: passed', flush=True)
        ctx.close()
    browser.close()
