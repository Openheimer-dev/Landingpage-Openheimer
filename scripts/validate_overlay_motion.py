"""Measure actual top-layer entry/exit animations and reduced-motion alternatives."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
base=os.environ.get('SITE_URL','http://127.0.0.1:3010');out=Path('/workspace/artifacts/openheimer-animate');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base+'/portfolio',wait_until='networkidle');page.locator('.certificate-grid').scroll_into_view_if_needed();page.wait_for_timeout(800);page.screenshot(path=str(out/'certificate-frames.png'))
 for i in range(3):
  page.locator('.certificate-open').nth(i).evaluate('(e)=>e.click()');page.wait_for_function('document.querySelector(".certificate-dialog").open');
  durations=page.locator('.certificate-dialog').evaluate('(e)=>e.getAnimations().map(a=>a.effect.getTiming().duration)');assert 360 in durations,durations
  page.wait_for_timeout(400);assert page.locator('.certificate-large').evaluate('(e)=>getComputedStyle(e).overflow')=='hidden'
  assert page.locator('.certificate-large img').evaluate('(e)=>getComputedStyle(e).position')=='absolute'
  page.screenshot(path=str(out/f'certificate-{i}.png'))
  page.keyboard.press('Escape');assert page.locator('.certificate-dialog').evaluate('(e)=>e.open');page.wait_for_function('!document.querySelector(".certificate-dialog").open && !document.querySelector(".certificate-large")')
 # Repeated toggles must not leave ghost focus or an open empty modal.
 for _ in range(3):
  page.locator('.certificate-open').first.click();page.get_by_role('button',name='Fechar certificado').click();page.wait_for_function('!document.querySelector(".certificate-dialog").open && !document.querySelector(".certificate-large")')
 assert page.locator('.certificate-open').first.evaluate('(e)=>document.activeElement===e')
 page.goto(base+'/planos',wait_until='networkidle');button=page.get_by_role('button',name='O que é SaaS?',exact=True);button.evaluate('(e)=>e.click()');page.wait_for_function('document.querySelector(".saas-popover").matches(":popover-open")');assert 360 in page.locator('.saas-popover').evaluate('(e)=>e.getAnimations().map(a=>a.effect.getTiming().duration)');page.wait_for_timeout(400);page.screenshot(path=str(out/'popover.png'));page.keyboard.press('Escape');assert page.locator('.saas-popover').evaluate('(e)=>e.matches(":popover-open")');page.wait_for_function('!document.querySelector(".saas-popover").matches(":popover-open")');assert button.evaluate('(e)=>document.activeElement===e')
 button.click();page.mouse.click(5,400);page.wait_for_function('!document.querySelector(".saas-popover").matches(":popover-open")')
 # Reduced motion uses a short fade, not spatial movement.
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(200);button.evaluate('(e)=>e.click()');page.wait_for_function('document.querySelector(".saas-popover").matches(":popover-open")');frames=page.locator('.saas-popover').evaluate('(e)=>e.getAnimations().flatMap(a=>a.effect.getKeyframes())');assert not any(f.get('transform') for f in frames),frames;page.keyboard.press('Escape');page.wait_for_function('!document.querySelector(".saas-popover").matches(":popover-open")')
 page.set_viewport_size({'width':375,'height':850});page.goto(base+'/portfolio',wait_until='networkidle');page.locator('.certificate-open').nth(2).click();page.wait_for_timeout(150);page.screenshot(path=str(out/'certificate-mobile.png'));assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.keyboard.press('Escape');page.wait_for_function('!document.querySelector(".certificate-dialog").open')
 assert not errors,errors
 result={'entry_360ms':'passed','exit_finishes_before_native_close':'passed','frames_filled_css':'passed','repeated_open_close':'passed','escape_outside_focus':'passed','reduced_motion_fade_only':'passed','mobile_no_overflow':'passed','js_errors':errors};(out/'report.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));b.close()
