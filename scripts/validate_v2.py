"""V2 regression: named WhatsApp messages, single project, dialog and scroll motion."""
import json,os
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
out=Path('/workspace/artifacts/openheimer-v2');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':950});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3003'),wait_until='networkidle');page.wait_for_timeout(2000)
 for a in page.locator('a[href^="https://wa.me/"]').all():
  message=parse_qs(urlparse(a.get_attribute('href')).query)['text'][0]
  assert 'Miguel de Cassio Openheimer' in message,message
  assert 'a Openheimer' not in message
 assert page.locator('#portfolio').count()==1
 assert page.locator('a[href*="template-barbearia"], a[href*="openpage-blush"]').count()==0
 page.screenshot(path=str(out/'hero-desktop.png'))
 page.evaluate('window.scrollTo(0,300)');page.wait_for_timeout(1200)
 assert page.locator('.video-stack').evaluate('(e)=>new DOMMatrix(getComputedStyle(e).transform).a')>1
 assert 0.6<float(page.locator('.hero-content').evaluate('(e)=>getComputedStyle(e).opacity'))<1
 page.locator('#portfolio').scroll_into_view_if_needed();page.wait_for_timeout(1200)
 page.get_by_role('link',name='Pré-visualizar projeto').click()
 assert page.locator('dialog').evaluate('(e)=>e.open')
 assert page.locator('iframe').count()==0 # Remote headers could not be verified; use external fallback.
 assert page.locator('dialog video source').get_attribute('src')=='/projects/gstudy-preview.mp4'
 page.locator('dialog video').evaluate('(v)=>v.play()')
 page.wait_for_function('document.querySelector("dialog video").currentTime>.2')
 page.keyboard.press('Escape');page.wait_for_function('!document.querySelector("dialog").open && (!document.querySelector("dialog video") || document.querySelector("dialog video").paused)')
 assert page.get_by_role('link',name='Pré-visualizar projeto').evaluate('(e)=>document.activeElement===e')
 page.screenshot(path=str(out/'portfolio-desktop.png'))
 page.locator('#servicos').scroll_into_view_if_needed();page.wait_for_timeout(1000)
 card=page.locator('.service-card').first;card.hover();page.mouse.move(card.bounding_box()['x']+80,card.bounding_box()['y']+100);page.wait_for_timeout(250)
 assert card.evaluate('(e)=>e.style.getPropertyValue("--light-x")')
 page.screenshot(path=str(out/'services-desktop.png'))
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(250)
 assert page.locator('video').evaluate_all('(vs)=>vs.every(v=>v.paused)')
 assert page.locator('.video-stack').evaluate('(e)=>getComputedStyle(e).transform')=='none'
 page.emulate_media(reduced_motion='no-preference')
 page.set_viewport_size({'width':375,'height':850});page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3003'),wait_until='networkidle');page.wait_for_timeout(2000)
 assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
 page.screenshot(path=str(out/'hero-mobile.png'))
 assert not errors,errors
 result={'whatsapp_named_ctas':'passed','single_project':'passed','local_recording_preview':'passed','dialog_keyboard_focus':'passed','hero_scroll_zoom_and_depth':'passed','mouse_reflection':'passed','reduced_motion':'passed','js_errors':errors}
 (out/'report-v2.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));b.close()
