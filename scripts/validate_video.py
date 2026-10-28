"""Real local media test: run after npm run build + npm run start -- --port 3002."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('/workspace/artifacts/openheimer-site')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':950});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3002'),wait_until='networkidle')
 page.wait_for_function('document.querySelector("video.is-active").currentTime > .5')
 assert page.locator('video').first.evaluate('(v)=>v.videoWidth')==1920
 assert page.locator('video').first.evaluate('(v)=>v.duration')>10
 page.wait_for_timeout(1500);page.screenshot(path=str(out/'desktop-hero.png'))
 initial=page.locator('video.is-active').evaluate('(v)=>Array.from(document.querySelectorAll("video")).indexOf(v)')
 page.wait_for_function('(initial)=>Array.from(document.querySelectorAll("video")).indexOf(document.querySelector("video.is-active")) !== initial',arg=initial,timeout=14000)
 page.wait_for_timeout(1000)
 assert page.locator('video').evaluate_all('(vs)=>vs.filter(v=>!v.paused).length')==1
 page.get_by_role('button',name='Pausar animação de fundo').click()
 page.wait_for_timeout(200);assert page.locator('video').evaluate_all('(vs)=>vs.every(v=>v.paused)')
 page.get_by_role('button',name='Reproduzir animação de fundo').click()
 page.wait_for_function('!document.querySelector("video.is-active").paused')
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(300)
 assert page.locator('video').evaluate_all('(vs)=>vs.every(v=>v.paused)')
 assert 'globe-poster.webp' in page.locator('.video-stack').evaluate('(v)=>getComputedStyle(v).backgroundImage')
 page.emulate_media(reduced_motion='no-preference');page.wait_for_timeout(300)
 page.locator('.home-paths').scroll_into_view_if_needed();page.wait_for_function('document.querySelector("#inicio").getBoundingClientRect().bottom <= 0');page.wait_for_timeout(300)
 assert page.locator('video').evaluate_all('(vs)=>vs.every(v=>v.paused)')
 page.set_viewport_size({'width':375,'height':850});page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3002'),wait_until='networkidle');page.wait_for_timeout(2100);page.screenshot(path=str(out/'mobile-hero.png'))
 assert not errors,errors
 result={'media':'original compacto 1920x1080 H.264, 10.04s','playback':'passed','crossfade':'passed','single_video_after_fade':'passed','pause_resume':'passed','reduced_motion_and_poster':'passed','offscreen_pause':'passed','javascript_errors':errors}
 (out/'video-report.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));b.close()
