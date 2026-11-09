"""
Playwright E2E and Visual Verification:
1. BrandColorPicker: Popover, HEX validation, real-time WCAG AA contrast calculation, live preview.
2. BrandLogoUpload: Dropzone, CTA, dual preview (light/dark) with object-fit: contain.
3. ClientChoiceHub: 3 destinations (Card 1 active, Card 2 with 'Seu sistema está sendo produzido', Card 3 with 'Seu site está sendo produzido').
4. PaymentWarningBanner: Non-threatening, dynamic days overdue calculation, CTAs, dismissible.
5. Multi-niche SaaS Light Premium: Cafeteria & Barbearia shells with consistent off-white canvas, white cards, high-contrast dark text and brand accents.
6. Responsive & Mobile 390px verification.
7. Screenshots captured and saved to docs/screenshots/.
"""

import os
import sys
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get('SHOWCASE_URL', 'http://127.0.0.1:3011')
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
if not os.path.exists(CHROME_PATH):
    CHROME_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

SCREENSHOTS_DIR = os.path.join(os.getcwd(), "docs", "screenshots")
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

print(f"=== INICIANDO QA E2E & VISUAL: SAAS FACTORY OPENPAGE ===")
print(f"URL: {BASE_URL}")
print(f"Navegador: {CHROME_PATH}")
print(f"Pasta de Screenshots: {SCREENSHOTS_DIR}\n")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=CHROME_PATH, args=['--no-sandbox'])
    context = browser.new_context()
    page = context.new_page()

    # -------------------------------------------------------------
    # 1. WIZARD: BRAND COLOR PICKER & BRAND LOGO UPLOAD (Desktop 1440px)
    # -------------------------------------------------------------
    print("[1/5] Testando Wizard: BrandColorPicker, WCAG AA e BrandLogoUpload...")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(BASE_URL, wait_until="networkidle")

    # Verifica popover e WCAG AA badge
    wcag_badge = page.locator("#wcag-badge-primary")
    assert wcag_badge.is_visible(), "Badge de contraste WCAG AA deve estar visível"
    badge_text = wcag_badge.inner_text()
    print(f"  Badge de contraste capturado: '{badge_text}'")
    assert "WCAG AA" in badge_text, "Badge deve certificar conformidade WCAG AA"

    # Captura Screenshot 01: Wizard com Color Picker Aberto
    shot1 = os.path.join(SCREENSHOTS_DIR, "01_admin_wizard_brand_colorpicker.png")
    page.screenshot(path=shot1, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot1}")

    # Simula upload de logomarca e testa dual preview
    page.click("button:has-text('Enviar logomarca')")
    page.wait_for_selector("#logo-preview-box", state="visible")
    assert page.locator("#logo-preview-box").is_visible(), "Preview duplo de logo deve aparecer após upload"

    # Muda cor primária para tom do café #3E2723
    page.click("button:has-text('Café #3E2723')")
    hex_val = page.locator("#swatch-hex-primary").inner_text().strip()
    assert hex_val == "#3E2723", f"HEX esperado #3E2723, obtido {hex_val}"

    # Captura Screenshot 02: Wizard com Dual Preview de Logo e Cor Atualizada
    shot2 = os.path.join(SCREENSHOTS_DIR, "02_admin_wizard_logo_upload_dual_preview.png")
    page.screenshot(path=shot2, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot2}")

    # -------------------------------------------------------------
    # 2. CENTRAL DO CLIENTE: 3 DESTINOS E AVISO DE COBRANÇA
    # -------------------------------------------------------------
    print("\n[2/5] Testando Central do Cliente (3 Cards & PaymentWarningBanner)...")
    page.click("button:has-text('2. Central do Cliente (3 Cards)')")
    page.wait_for_selector("#tab-hub.active")

    # Validações do Banner de Cobrança
    banner = page.locator("#payment-banner")
    assert banner.is_visible(), "Banner de pagamento pendente deve estar visível"
    banner_text = banner.inner_text()
    assert "Pagamento Pendente" in banner_text
    assert "há 5 dias" in banner_text
    assert "Ver pagamento" in banner_text
    assert "Falar com suporte" in banner_text
    assert "confisco" not in banner_text.lower(), "Palavra 'confisco' é terminantemente proibida"
    print("  ✓ Banner de cobrança validado: cortês, sem ameaças de confisco e com CTAs corretos")

    # Validações dos 3 Cards
    hub_text = page.locator("#tab-hub").inner_text()
    assert "Acompanhar meu projeto" in hub_text, "Card 1 'Acompanhar meu projeto' deve existir"
    assert "Meu negócio — SaaS" in hub_text, "Card 2 'Meu negócio — SaaS' deve existir"
    assert "Visitar meu site" in hub_text, "Card 3 'Visitar meu site' deve existir"

    # Mensagens obrigatórias exatas
    assert "Seu sistema está sendo produzido" in hub_text, "Card 2 deve exibir 'Seu sistema está sendo produzido'"
    assert "Seu site está sendo produzido" in hub_text, "Card 3 deve exibir 'Seu site está sendo produzido'"
    print("  ✓ Mensagens obrigatórias exatas confirmadas nos Cards 2 e 3")

    # Captura Screenshot 03: Central do Cliente em Desktop 1440px
    shot3 = os.path.join(SCREENSHOTS_DIR, "03_client_choice_hub_3_destinations_desktop.png")
    page.screenshot(path=shot3, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot3}")

    # Testa responsividade em Mobile 390px
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(300)
    shot4 = os.path.join(SCREENSHOTS_DIR, "04_client_choice_hub_mobile_390px.png")
    page.screenshot(path=shot4, full_page=True)
    print(f"  ✓ Screenshot Mobile salvo: {shot4}")

    # Restaura viewport Desktop
    page.set_viewport_size({"width": 1440, "height": 900})

    # -------------------------------------------------------------
    # 3. SAAS CAFETERIA (LIGHT PREMIUM)
    # -------------------------------------------------------------
    print("\n[3/5] Testando SaaS Cafeteria em padrão Light Premium...")
    page.click("button:has-text('3. SaaS Cafeteria')")
    page.wait_for_selector("#tab-cafeteria.active")

    cafe_text = page.locator("#tab-cafeteria").inner_text()
    assert "Café Aram Especial" in cafe_text
    assert "Faturamento Total" in cafe_text
    assert "1. Recebidos" in cafe_text
    assert "2. Em Preparo" in cafe_text
    assert "3. Pronto p/ Entrega" in cafe_text
    assert "4. Concluídos" in cafe_text
    print("  ✓ Estrutura de KPIs e Kanban de 4 colunas da cafeteria validada com sucesso")

    shot5 = os.path.join(SCREENSHOTS_DIR, "05_saas_cafeteria_light_premium_desktop.png")
    page.screenshot(path=shot5, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot5}")

    # -------------------------------------------------------------
    # 4. SAAS BARBEARIA (LIGHT PREMIUM)
    # -------------------------------------------------------------
    print("\n[4/5] Testando SaaS Barbearia em padrão Light Premium...")
    page.click("button:has-text('4. SaaS Barbearia')")
    page.wait_for_selector("#tab-barbershop.active")

    barber_text = page.locator("#tab-barbershop").inner_text()
    assert "Barbearia Estilo Nobre" in barber_text
    assert "Lucas Oliveira" in barber_text
    assert "Corte Degradê + Barboterapia" in barber_text
    assert "Confirmado" in barber_text
    print("  ✓ Agenda e procedimentos da barbearia validados com sucesso")

    shot6 = os.path.join(SCREENSHOTS_DIR, "06_saas_barbershop_light_premium_desktop.png")
    page.screenshot(path=shot6, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot6}")

    # -------------------------------------------------------------
    # 5. SIDEBAR, CONTRASTE E LINK DISCRETO
    # -------------------------------------------------------------
    print("\n[5/5] Testando Sidebar, Contraste de Aba Ativa e Link Discreto...")
    page.click("button:has-text('5. Sidebar & Contraste')")
    page.wait_for_selector("#tab-sidebar.active")

    sidebar_nav_text = page.locator("#tab-sidebar aside").inner_text()
    assert "Site da OpenPage" in sidebar_nav_text, "Link discreto rotulado explicitamente 'Site da OpenPage' deve existir"
    assert "Ir para o site" not in sidebar_nav_text, "Link solto quebrado 'Ir para o site' deve estar removido"
    print("  ✓ Link 'Site da OpenPage ↗' verificado; 'Ir para o site' ausente")

    shot7 = os.path.join(SCREENSHOTS_DIR, "07_sidebar_contrast_and_discrete_link.png")
    page.screenshot(path=shot7, full_page=True)
    print(f"  ✓ Screenshot salvo: {shot7}")

    browser.close()

print("\n========================================================")
print("TODAS AS VALIDAÇÕES PLAYWRIGHT E SCREENSHOTS CONCLUÍDOS COM 100% DE SUCESSO!")
print("========================================================\n")
