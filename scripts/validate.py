"""Six real routes: responsive layout, personal copy, header navigation and mobile menu."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.environ.get('SITE_URL','http://127.0.0.1:3007');out=Path('/workspace/artifacts/openheimer-correction');out.mkdir(exist_ok=True)
paths=['/','/sobre','/servicos','/portfolio','/planos','/contato'];results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for width in [375,430,768,1024,1440,1920]:
  page.set_viewport_size({'width':width,'height':950})
  for path in paths:
   r=page.goto(base+path,wait_until='networkidle');assert r.status==200
   assert page.locator('h1').count()==1,(path,page.locator('h1').count())
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,path)
   text=page.locator('main').inner_text().lower();meta=page.locator('meta[name=description]').get_attribute('content').lower()
   for banned in ['a openheimer','na openheimer','nossa empresa','nossa equipe','nossos especialistas','somos uma agência','vocês']:
    assert banned not in text+meta,(path,banned)
   assert page.locator('header img').first.evaluate('(i)=>i.complete && i.naturalWidth>0')
   if path=='/portfolio':assert page.locator('#portfolio').count()==1 and page.locator('#certificados').count()==1
   if path=='/planos':assert page.locator('[data-plan]').count()==3
   if width==375:
    page.get_by_role('button',name='Abrir menu').click();page.keyboard.press('Escape');assert not page.locator('#mobile-menu').count()
   if width in [375,1440] and path in ['/','/planos','/servicos','/sobre','/contato']:
    page.screenshot(path=str(out/f'{path.strip("/") or "home"}-{width}.png'))
  results.append({'width':width,'routes':paths,'status':'passed'});print(f'{width}px: six routes passed',flush=True)
 # Exercise real Next.js navigation without document reload and scroll restoration.
 page.set_viewport_size({'width':1440,'height':950});page.goto(base,wait_until='networkidle');page.evaluate('window.__routeTest=1234')
 for label,path in [('Serviços','/servicos'),('Planos','/planos'),('Sobre','/sobre'),('Projetos','/portfolio'),('Contato','/contato'),('Início','/')]:
  page.locator('.desktop-nav').get_by_role('link',name=label,exact=True).click();page.wait_for_url(base+path);assert page.evaluate('window.__routeTest')==1234
  assert page.locator('.desktop-nav a[aria-current="page"]').get_attribute('href')==path
  assert all(not href.startswith('#') for href in page.locator('.desktop-nav a').evaluate_all('(els)=>els.map(e=>e.getAttribute("href"))'))
 page.set_viewport_size({'width':375,'height':850});page.get_by_role('button',name='Abrir menu').click();page.locator('#mobile-menu').get_by_role('link',name='Planos',exact=True).click();page.wait_for_url(base+'/planos');assert not page.locator('#mobile-menu').count()
 page.goto(base+'/contato',wait_until='networkidle');q=page.get_by_role('button',name='Quanto custa criar um site?');q.click();assert q.get_attribute('aria-expanded')=='true';q.click()
 assert not errors,errors
 (out/'routes-report.json').write_text(json.dumps({'results':results,'internal_link_navigation':'passed','mobile_menu':'passed','faq':'passed','personal_copy':'passed','js_errors':errors},indent=2));browser.close()
