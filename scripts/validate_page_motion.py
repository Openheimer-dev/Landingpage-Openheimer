"""Exercise page/menu entries, scroll reveals, interruption and reduced motion."""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get("SITE_URL", "http://127.0.0.1:3000")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1440, "height": 950})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""
        window.entryAnimations = [];
        document.addEventListener('animationstart', e => {
            if (['route-entrance', 'menu-entrance'].includes(e.animationName))
                window.entryAnimations.push(e.animationName);
        });
    """)
    page.goto(base + "/sobre", wait_until="networkidle")
    assert "route-entrance" in page.evaluate("window.entryAnimations")
    assert page.locator(".page-intro h1").evaluate("e => getComputedStyle(e).opacity") == "1"
    page.locator(".desktop-nav").get_by_role("link", name="Início", exact=True).click()
    page.wait_for_url(base + "/")
    for selector in [".home-links", ".page-cta"]:
        # Fresh navigation prevents a nearby reveal from finishing during the prior sample.
        page.goto(base + "/", wait_until="networkidle")
        # Sample a full reveal, including intermediate frames and the settled state.
        samples = page.locator(selector).evaluate("""async el => {
            const samples = [];
            el.scrollIntoView({block: 'center', behavior: 'instant'});
            const start = performance.now();
            await new Promise(resolve => {
                function sample() {
                    samples.push([...el.children].map(child => Number(getComputedStyle(child).opacity)));
                    if (performance.now() - start < 900) requestAnimationFrame(sample);
                    else resolve();
                }
                requestAnimationFrame(sample);
            });
            return samples;
        }""")
        assert any(0 < opacity < 1 for sample in samples for opacity in sample), (selector, samples)
        assert all(opacity == 1 for opacity in samples[-1]), (selector, samples[-1])
    page.set_viewport_size({"width": 390, "height": 844})
    page.get_by_role("button", name="Abrir menu").click()
    page.wait_for_function("window.entryAnimations.includes('menu-entrance')")
    assert page.locator("#mobile-menu a").first.evaluate("e => document.activeElement === e")
    page.keyboard.press("Escape")
    assert page.locator("#mobile-menu").count() == 0
    assert page.get_by_role("button", name="Abrir menu").evaluate("e => document.activeElement === e")
    for _ in range(3):
        page.get_by_role("button", name="Abrir menu").click()
        page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="reduce")
    page.goto(base + "/sobre", wait_until="networkidle")
    assert "route-entrance" not in page.evaluate("window.entryAnimations")
    page.get_by_role("button", name="Abrir menu").click()
    assert page.locator("#mobile-menu").evaluate("e => e.getAnimations({subtree:true}).length") == 0
    page.keyboard.press("Escape")
    cta = page.locator(".page-cta")
    cta.scroll_into_view_if_needed()
    assert cta.evaluate("e => [...e.children].every(c => getComputedStyle(c).opacity === '1' && getComputedStyle(c).transform === 'none')")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("Page entries, scroll reveals, menu focus/interruption and reduced motion: passed")
