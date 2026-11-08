"""Real certificate previews, dates/issuers, focus, categories, and source PDF delivery."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os

base = os.environ.get('SITE_URL', 'http://127.0.0.1:3008')
out = Path('artifacts/openheimer-certificates')
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--no-sandbox'])
    page = b.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for width in [375, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 950})
        page.goto(base + '/pt-br/portfolio', wait_until='networkidle')
        buttons = page.locator('.certificate-open')
        assert buttons.count() == 13, f"Expected 13 certificates, got {buttons.count()}"

        # Test first certificate
        btn = buttons.nth(0)
        btn.click()
        box = page.locator('.certificate-dialog')
        assert box.evaluate('(e)=>e.open')
        assert box.get_by_text('Concluído', exact=True).count() >= 1
        page.wait_for_function('document.querySelector(".certificate-large img")?.naturalWidth > 0')
        assert box.locator('.certificate-large').bounding_box()['width'] > 200
        pdf = box.get_by_role('link', name='Abrir PDF original').get_attribute('href')
        response = page.request.get(base + pdf)
        assert response.status == 200 and response.body().startswith(b'%PDF')
        page.screenshot(path=str(out / f'certificate-modal-{width}.png'))
        page.keyboard.press('Escape')
        page.wait_for_function('!document.querySelector(".certificate-dialog")?.open')
        assert btn.evaluate('(e)=>document.activeElement===e')

        # Test Microsoft certificate (no verification link)
        ms_btn = page.locator('.certificate-open').filter(has_text='Microsoft').first
        ms_btn.click()
        assert box.evaluate('(e)=>e.open')
        assert box.get_by_role('link', name='Verificar no emissor').count() == 0, "Microsoft certificates should not have verification link"
        ms_pdf = box.get_by_role('link', name='Abrir PDF original').get_attribute('href')
        ms_res = page.request.get(base + ms_pdf)
        assert ms_res.status == 200 and ms_res.body().startswith(b'%PDF')
        page.keyboard.press('Escape')
        page.wait_for_function('!document.querySelector(".certificate-dialog")?.open')

        # Test category filter tabs
        tab_ai = page.locator('.certificate-tab-btn').filter(has_text='Inteligência Artificial')
        tab_ai.click()
        assert page.locator('.certificate-open').count() == 6, "Expected 6 AI certificates"
        tab_sec = page.locator('.certificate-tab-btn').filter(has_text='Cibersegurança')
        tab_sec.click()
        assert page.locator('.certificate-open').count() == 1, "Expected 1 Cybersecurity certificate"
        tab_dest = page.locator('.certificate-tab-btn').filter(has_text='Destaques')
        tab_dest.click()
        assert page.locator('.certificate-open').count() == 4, "Expected 4 Featured certificates"
        tab_all = page.locator('.certificate-tab-btn').filter(has_text='Todos')
        tab_all.click()
        assert page.locator('.certificate-open').count() == 13, "Expected 13 certificates after resetting filter"

        print(f'{width}px: 13 certificates, categories, PDFs and keyboard passed', flush=True)

    assert not errors, errors
    (out / 'report.json').write_text(json.dumps({
        'widths': [375, 768, 1440],
        'thirteen_real_certificates': 'passed',
        'status_concluido': 'passed',
        'featured_badges': 'passed',
        'category_tabs': 'passed',
        'enlarged_modal_keyboard_focus': 'passed',
        'pdf_sources': 'passed',
        'conditional_verification_urls': 'passed',
        'js_errors': errors
    }, indent=2))
    b.close()
