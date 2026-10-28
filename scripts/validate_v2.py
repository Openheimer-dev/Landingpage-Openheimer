"""Motion, pointer and route cleanup regression on the personal multi-page site."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.environ.get('SITE_URL','http://127.0.0.1:3007');out=Path('/workspace/artifacts/openheimer-correction');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':950});errors=[];warnings=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:warnings.append(m.text) if m.type in ['error','warning'] else None)
 page.goto(base,wait_until='networkidle');page.wait_for_timeout(1800)
 button=page.locator('.hero-actions .glass-button');r=button.bounding_box();page.mouse.move(r['x']+r['width']*.8,r['y']+r['height']*.5);page.wait_for_timeout(400)
 assert button.evaluate('(e)=>getComputedStyle(e).translate') not in ['none','0px','0px 0px']
 page.mouse.move(2,300)
 page.get_by_role('button',name='Pausar animação de fundo').click();before=page.locator('video.is-active').evaluate('(v)=>v.currentTime')
 page.evaluate('window.scrollTo(0,350)');page.wait_for_timeout(1100)
 scale=page.locator('.hero h1').evaluate('(e)=>new DOMMatrix(getComputedStyle(e).transform).a');opacity=float(page.locator('.hero h1').evaluate('(e)=>getComputedStyle(e).opacity'));overlay=float(page.locator('.hero-overlay').evaluate('(e)=>getComputedStyle(e).opacity'))
 assert scale<.98 and opacity<.9 and overlay>.72,(scale,opacity,overlay)
 assert abs(page.locator('video.is-active').evaluate('(v)=>v.currentTime')-before)<.1
 page.screenshot(path=str(out/'home-scroll.png'))
 page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(1100);assert page.locator('.hero h1').evaluate('(e)=>new DOMMatrix(getComputedStyle(e).transform).a')>scale+.025
 page.get_by_role('button',name='Reproduzir animação de fundo').click()
 # Route without reload; test cursor response and return to rest.
 page.locator('.desktop-nav').get_by_role('link',name='Serviços',exact=True).click();page.wait_for_url(base+'/servicos');page.wait_for_timeout(600)
 card=page.locator('.service-card').first;card.scroll_into_view_if_needed();page.wait_for_timeout(800);r=card.bounding_box();page.mouse.move(r['x']+r['width']*.9,r['y']+r['height']*.4);page.wait_for_timeout(600)
 assert card.evaluate('(e)=>parseFloat(e.style.getPropertyValue("--mouse-x"))')>0
 assert card.evaluate('(e)=>parseFloat(getComputedStyle(e).rotate)')>1
 assert card.evaluate('(e)=>parseFloat(getComputedStyle(e,":before").opacity)')>.5
 assert 'blur' in card.evaluate('(e)=>getComputedStyle(e).backdropFilter')
 page.mouse.move(2,300);page.wait_for_timeout(700);assert card.evaluate('(e)=>getComputedStyle(e).rotate') in ['none','0deg']
 # Native reduced motion disables animated styles and pointer responses.
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(400);r=card.bounding_box();page.mouse.move(r['x']+r['width']*.6,r['y']+40);page.wait_for_timeout(100);assert card.evaluate('(e)=>getComputedStyle(e).rotate')=='none'
 page.emulate_media(reduced_motion='no-preference')
 page.locator('.desktop-nav').get_by_role('link',name='Projetos',exact=True).click();page.wait_for_url(base+'/portfolio');page.get_by_role('link',name='Pré-visualizar projeto').click();v=page.locator('dialog video');v.evaluate('(v)=>v.play()');page.wait_for_function('document.querySelector("dialog video").currentTime>.2');page.keyboard.press('Escape');page.wait_for_function('!document.querySelector("dialog").open && !document.querySelector("dialog video")');assert page.locator('iframe').count()==0;assert page.locator('#certificados').count()==1
 # Count listeners after warm-up and repeated client navigation.
 cdp=page.context.new_cdp_session(page)
 def listeners():return cdp.send('Runtime.evaluate',{'expression':'Object.fromEntries(Object.entries(getEventListeners(window)).map(([k,v])=>[k,v.length]))','includeCommandLineAPI':True,'returnByValue':True})['result']['value']
 for path in ['Planos','Sobre','Serviços']:
  page.locator('.desktop-nav').get_by_role('link',name=path,exact=True).click();page.wait_for_timeout(600)
 baseline=listeners()
 for label in ['Planos','Sobre','Serviços']*2:
  page.locator('.desktop-nav').get_by_role('link',name=label,exact=True).click();page.wait_for_timeout(600)
 after=listeners()
 for event in ['scroll','wheel','touchmove','resize']:assert after.get(event,0)<=baseline.get(event,0)+1,(event,baseline,after)
 assert not errors,errors
 assert not warnings,warnings
 result={'hero_scroll_and_reverse':'passed','video_not_reset_by_scroll':'passed','pointer_reflection_tilt_return':'passed','reduced_motion':'passed','glass_backdrop':'passed','gstudy_recording_and_close':'passed','no_listener_growth':{'baseline':baseline,'after':after},'console_errors_warnings':warnings,'js_errors':errors}
 (out/'motion-report.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));b.close()
