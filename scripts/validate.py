"""Functional browser checks. Requires Python Playwright and Chromium."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('REPORT_DIR','/workspace/artifacts/openheimer-site'));out.mkdir(parents=True,exist_ok=True)
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page()
 errors=[];failed=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('requestfailed',lambda r:failed.append(r.url))
 for width in [320,375,430,768,1024,1280,1440,1920]:
  page.set_viewport_size({'width':width,'height':900})
  page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3002'),wait_until='networkidle')
  page.wait_for_timeout(1600)
  assert page.locator('h1').count()==1
  assert page.locator('body').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(232, 216, 190)'
  assert float(page.locator('h1').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)'))>=40
  assert 'Sua presença digital' in page.locator('h1').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),f'Overflow at {width}'
  assert page.locator('section').count()==11
  assert page.locator('header img').evaluate('(img)=>img.complete && img.naturalWidth>0')
  assert page.locator('a[href^="https://wa.me/"]').count()>=10
  for link in page.locator('a[href^="#"]').all():
   target=link.get_attribute('href')[1:]
   assert page.locator(f'[id="{target}"]').count()==1,target
  if width<1081:
   page.get_by_role('button',name='Abrir menu').click()
   assert page.get_by_role('button',name='Fechar menu').get_attribute('aria-expanded')=='true'
   page.keyboard.press('Escape')
   assert page.get_by_role('button',name='Abrir menu').get_attribute('aria-expanded')=='false'
   page.get_by_role('button',name='Abrir menu').click()
   page.locator('#mobile-menu').get_by_role('link',name='Serviços',exact=True).click()
   assert page.locator('#mobile-menu').count()==0
  button=page.get_by_role('button',name='Quanto custa criar um site?')
  button.click()
  assert button.get_attribute('aria-expanded')=='true'
  assert page.locator('#faq-answer-0').inner_text().startswith('O investimento depende')
  button.click();assert button.get_attribute('aria-expanded')=='false'
  for y in range(0,page.evaluate('document.body.scrollHeight'),650):
   page.evaluate('(y)=>window.scrollTo(0,y)',y);page.wait_for_timeout(90)
  page.wait_for_timeout(700)
  if width in [375,768,1440]:
   page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(500)
   page.screenshot(path=str(out/f'pagina-{width}.png'),full_page=True)
  results.append({'width':width,'functional':'passed'});print(f'{width}px passed',flush=True)
 page.emulate_media(reduced_motion='reduce')
 page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3002'),wait_until='networkidle')
 assert page.locator('video').first.evaluate('(v)=>v.paused')
 assert page.locator('h1').is_visible()
 page.screenshot(path=str(out/'hero-mobile.png'))
 assert not errors,errors
 report={'viewports':results,'reduced_motion':'passed','javascript_errors':errors,'requests_cancelled_or_failed':sorted(set(failed))}
 (out/'report.json').write_text(json.dumps(report,indent=2))
 print(json.dumps(report,indent=2))
 browser.close()
