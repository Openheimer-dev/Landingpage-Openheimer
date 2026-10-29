"""Official pricing, native accessible SaaS popover and recurring billing."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse,parse_qs
from pathlib import Path
import os,json
out=Path('/workspace/artifacts/openheimer-correction');out.mkdir(parents=True,exist_ok=True)
expected={1:680,2:990,3:1290};monthly={1:"49,99",2:"44,99",3:"39,99"};base=os.environ.get('SITE_URL','http://127.0.0.1:3007')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for width in [375,430,768,1024,1440,1920]:
  page.set_viewport_size({'width':width,'height':1000});page.goto(base+'/planos',wait_until='networkidle');baseline=None
  for year in [1,2,3]:
   page.get_by_role('radio',name=f'{year} '+('ano' if year==1 else 'anos'),exact=True).check()
   actual=[float(v) for v in page.locator('[data-price]').evaluate_all('(els)=>els.map(e=>e.dataset.price)')];assert actual==[expected[year],799],actual
   assert page.locator('[data-total]').count()==0
   assert 'Total durante' not in page.locator('#planos').inner_text()
   assert ' × ' not in page.locator('[data-plan=premium] .billing-composition').inner_text()
   assert page.locator('.plan-featured').get_attribute('data-plan')=='premium'
   assert page.locator('.free-month-badge').inner_text()=='Primeiro mês grátis'
   assert monthly[year] in page.locator('.monthly-price').inner_text() and '/mês' in page.locator('.monthly-price').inner_text()
   composition=page.locator('[data-plan=premium] .billing-composition').inner_text()
   assert monthly[year] in composition and '799' in composition,composition
   for other in monthly.values():
    if other!=monthly[year]: assert other not in composition
   conditions=' '.join(page.locator('.pricing-conditions').inner_text().split())
   for term,price in monthly.items():
    assert f'{term} '+('ano' if term==1 else 'anos')+f': R$ {price}/mês' in conditions
   assert page.locator('[data-plan]').count()==2
   assert 'segundo mês' in page.locator('[data-plan=premium] .billing-composition').inner_text()
   font=page.locator('[data-price]').evaluate_all('(els)=>els.map(e=>getComputedStyle(e).fontSize)');assert len(set(font))==1,font
   for card,name in zip(page.locator('.plan').all(),['Essencial','Premium SaaS']):
    msg=parse_qs(urlparse(card.locator('a[href^="https://wa.me/"]').get_attribute('href')).query)['text'][0];assert name in msg and f'{year} '+('ano' if year==1 else 'anos') in msg and 'da Openheimer' not in msg
   height=page.locator('.plan').evaluate_all('(els)=>els.map(e=>Math.round(e.getBoundingClientRect().height))');baseline=baseline or height;assert height==baseline,(width,baseline,height)
  info=page.get_by_role('button',name='O que é SaaS?',exact=True);info.click();assert page.locator('#saas-explanation').evaluate('(e)=>e.matches(":popover-open")');page.keyboard.press('Escape');page.wait_for_function('!document.querySelector("#saas-explanation").matches(":popover-open")')
  info.focus();page.keyboard.press('Enter');assert page.locator('#saas-explanation').evaluate('(e)=>e.matches(":popover-open")');page.get_by_role('button',name='Fechar explicação').click();info.click();page.mouse.click(5,300);page.wait_for_function('!document.querySelector("#saas-explanation").matches(":popover-open")')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if width in [375,1440]:page.locator('.price-block').first.scroll_into_view_if_needed();page.screenshot(path=str(out/f'prices-{width}.png'))
  print(f'{width}px: prices, recurring billing, popover and stable layout passed',flush=True)
 radio=page.get_by_role('radio',name='1 ano',exact=True);radio.check();radio.focus();page.keyboard.press('ArrowRight');assert page.get_by_role('radio',name='2 anos',exact=True).is_checked()
 assert not errors,errors
 (out/'prices-report.json').write_text(json.dumps({'widths':[375,430,768,1024,1440,1920],'essential_prices':'passed','premium_setup_without_totals':'passed','first_month_free':'passed','monthly_by_duration':monthly,'commercial_conditions':'passed','premium_setup_hierarchy':'passed','popover_click_keyboard_escape_outside':'passed','whatsapp':'passed','stable_layout':'passed','keyboard_selector':'passed','js_errors':errors},indent=2));b.close()
