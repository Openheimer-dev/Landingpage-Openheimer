"""Exact official totals, billing composition, selected-duration CTAs and stable layout."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse,parse_qs
from pathlib import Path
import os,json
out=Path('/workspace/artifacts/openheimer-pricing');out.mkdir(exist_ok=True)
expected={1:[680,850,1267],2:[990,1290,1735],3:[1290,1690,2095]}
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for width in [320,375,430,768,1024,1440,1920]:
  page.set_viewport_size({'width':width,'height':1000});page.goto(os.environ.get('SITE_URL','http://127.0.0.1:3006'),wait_until='networkidle')
  assert page.locator('#planos .plan').count()==3
  assert 'Sob consulta' not in page.locator('#planos').inner_text()
  baseline=None
  for year in [1,2,3]:
   page.get_by_role('radio',name=f'{year} '+('ano' if year==1 else 'anos'),exact=True).check()
   actual=[int(v) for v in page.locator('[data-price]').evaluate_all('(els)=>els.map(e=>e.dataset.price)')]
   assert actual==expected[year],(year,actual)
   monthly=39 if year<3 else 36
   assert 799+12*year*monthly==actual[2]
   premium=page.locator('[data-plan="premium"]');text=premium.locator('.billing-composition').inner_text()
   assert f'{year*12} × R$' in text and str(monthly) in text and '799' in text
   assert page.locator('.popular-label').inner_text()=='Mais Popular'
   for card,name in zip(page.locator('#planos .plan').all(),['Essencial','Plus','Premium SaaS']):
    msg=parse_qs(urlparse(card.locator('a[href^="https://wa.me/"]').get_attribute('href')).query)['text'][0]
    assert name in msg and f'{year} '+('ano' if year==1 else 'anos') in msg and 'Miguel de Cassio Openheimer' in msg,msg
   heights=page.locator('#planos .plan').evaluate_all('(els)=>els.map(e=>Math.round(e.getBoundingClientRect().height))')
   if baseline is None:baseline=heights
   assert heights==baseline,(width,year,baseline,heights)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  if width in [375,1440]:
   page.locator('.duration-selector').scroll_into_view_if_needed();page.screenshot(path=str(out/f'pricing-{width}.png'),full_page=False)
  print(f'{width}px: all totals, CTAs and stable heights passed',flush=True)
 # Native radio group keyboard navigation.
 radio=page.get_by_role('radio',name='1 ano',exact=True);radio.check();radio.focus();page.keyboard.press('ArrowRight');assert page.get_by_role('radio',name='2 anos',exact=True).is_checked()
 assert not errors,errors
 (out/'pricing-report.json').write_text(json.dumps({'widths':[320,375,430,768,1024,1440,1920],'nine_totals':'passed','premium_composition':'passed','messages':'passed','stable_heights':'passed','keyboard':'passed','js_errors':errors},indent=2));b.close()
