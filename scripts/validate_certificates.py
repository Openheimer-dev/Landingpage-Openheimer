"""Real certificate previews, dates/issuers, focus and source PDF delivery."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
base=os.environ.get('SITE_URL','http://127.0.0.1:3009');out=Path('/workspace/artifacts/openheimer-certificates');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for width in [375,768,1440]:
  page.set_viewport_size({'width':width,'height':950});page.goto(base+'/portfolio',wait_until='networkidle');buttons=page.locator('.certificate-open');assert buttons.count()==3
  for i,issuer in enumerate(['freeCodeCamp','Claude Academy','freeCodeCamp']):
   btn=buttons.nth(i);btn.click();box=page.locator('.certificate-dialog');assert box.evaluate('(e)=>e.open');assert box.locator('.certificate-details').get_by_text(issuer,exact=True).count()==1
   assert box.locator('time').inner_text()=='23/10/2026';assert box.get_by_text('Válido',exact=True).count()==1
   page.wait_for_function('document.querySelector(".certificate-large img").naturalWidth>0')
   assert box.locator('.certificate-large').bounding_box()['width']>200
   pdf=box.get_by_role('link',name='Abrir PDF original').get_attribute('href');response=page.request.get(base+pdf);assert response.status==200 and response.body().startswith(b'%PDF')
   assert box.get_by_role('link',name='Verificar no emissor').get_attribute('href').startswith('https://')
   if i==0:page.screenshot(path=str(out/f'certificate-modal-{width}.png'))
   page.keyboard.press('Escape');page.wait_for_function('!document.querySelector(".certificate-dialog").open && !document.querySelector(".certificate-large")');assert btn.evaluate('(e)=>document.activeElement===e')
  buttons.nth(1).focus();page.keyboard.press('Enter');page.get_by_role('button',name='Fechar certificado').click();page.wait_for_function('!document.querySelector(".certificate-dialog").open && !document.querySelector(".certificate-large")')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print(f'{width}px: three documents, dates/issuers, PDFs and keyboard passed',flush=True)
 assert not errors,errors
 (out/'report.json').write_text(json.dumps({'widths':[375,768,1440],'three_real_certificates':'passed','date_issuer':'passed','enlarged_modal_keyboard_focus':'passed','pdf_sources':'passed','online_validation':'blocked by proxy, badge based on supplied completion documents','js_errors':errors},indent=2));b.close()
