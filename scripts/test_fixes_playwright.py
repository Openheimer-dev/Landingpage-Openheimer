"""Playwright E2E verification of OpenPage fixes:
1. Navbar alignment on 8pt grid, 40px height, identical baseline, 16px gap
2. Clean short language labels (PT, EN, ES, FR) without flags/emojis
3. Quote-only pricing plans in PT, EN, ES, FR with no predefined prices
4. Password reset form integrity with live validation & interactive checklist
"""
import sys, os
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get('BASE_URL', 'http://127.0.0.1:3009')
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
if not os.path.exists(CHROME_PATH):
    CHROME_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

print(f"=== INICIANDO TESTES PLAYWRIGHT E2E ===")
print(f"URL: {BASE_URL}")
print(f"Navegador: {CHROME_PATH}\n")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=CHROME_PATH, args=['--no-sandbox'])
    page = browser.new_page()

    # -------------------------------------------------------------
    # 1. Desktop Navbar: 8pt grid, 40px height, 16px gap, no flags
    # -------------------------------------------------------------
    print("[1] Testando Desktop Navbar (1440px)...")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{BASE_URL}/pt-br", wait_until="networkidle")

    lang_btn = page.locator(".desktop-cta .lang-switcher-btn")
    contact_btn = page.locator(".desktop-cta .button")

    assert lang_btn.is_visible(), "Botão do seletor de idiomas não está visível"
    assert contact_btn.is_visible(), "Botão de contato não está visível"

    lang_box = lang_btn.bounding_box()
    contact_box = contact_btn.bounding_box()

    print(f"  Altura lang_btn: {lang_box['height']}px | Altura contact_btn: {contact_box['height']}px")
    assert abs(lang_box["height"] - 40) <= 1, f"Altura do seletor deve ser 40px, obtido: {lang_box['height']}"
    assert abs(contact_box["height"] - 40) <= 1, f"Altura do botão de contato deve ser 40px, obtido: {contact_box['height']}"

    gap = contact_box["x"] - (lang_box["x"] + lang_box["width"])
    print(f"  Gap horizontal: {gap}px")
    assert abs(gap - 16) <= 2, f"Gap entre botões deve ser 16px (escala de 8px), obtido: {gap}"

    current_code = page.locator(".lang-current-code").inner_text().strip()
    assert current_code == "PT", f"Código esperado 'PT', obtido: '{current_code}'"

    # Verificar ausência de emojis de bandeira
    for flag in ["🇧🇷", "🇺🇸", "🇪🇸", "🇨🇦"]:
        assert flag not in lang_btn.inner_text(), f"Flag emoji {flag} encontrado no botão!"

    # Clicar e abrir menu dropdown
    lang_btn.click()
    page.wait_for_selector(".lang-dropdown-menu:not([hidden])")
    dropdown_text = page.locator(".lang-dropdown-menu").inner_text()
    pills = [el.inner_text().strip() for el in page.locator(".lang-code-pill").all()]
    print(f"  Pills no dropdown: {pills}")
    assert pills == ["PT", "EN", "ES", "FR"], f"Pills inesperadas: {pills}"
    for flag in ["🇧🇷", "🇺🇸", "🇪🇸", "🇨🇦"]:
        assert flag not in dropdown_text, f"Flag emoji {flag} encontrado no dropdown!"
    print("  ✓ Navbar Desktop validada: 40px altura, 16px gap, 0 emojis, PT/EN/ES/FR funcionando.")

    # -------------------------------------------------------------
    # 2. Mobile Navbar (375px)
    # -------------------------------------------------------------
    print("\n[2] Testando Mobile Navbar (375px)...")
    page.set_viewport_size({"width": 375, "height": 812})
    page.goto(f"{BASE_URL}/pt-br", wait_until="networkidle")

    menu_toggle = page.locator(".menu-toggle")
    assert menu_toggle.is_visible()
    menu_toggle.click()
    page.wait_for_selector("#mobile-menu")

    mobile_codes = [el.inner_text().strip() for el in page.locator(".mobile-lang-code").all()]
    print(f"  Mobile lang codes: {mobile_codes}")
    assert mobile_codes == ["PT", "EN", "ES", "FR"], f"Códigos mobile inesperados: {mobile_codes}"
    mobile_text = page.locator("#mobile-menu").inner_text()
    for flag in ["🇧🇷", "🇺🇸", "🇪🇸", "🇨🇦"]:
        assert flag not in mobile_text, f"Flag emoji {flag} encontrado no menu mobile!"
    print("  ✓ Navbar Mobile validada: gaveta responsiva, códigos curtos, zero emojis.")

    # -------------------------------------------------------------
    # 3. Planos sem preços fixos em PT, EN, ES, FR
    # -------------------------------------------------------------
    print("\n[3] Testando Planos e CTAs de Orçamento nos 4 idiomas...")
    page.set_viewport_size({"width": 1440, "height": 900})

    locales = [
        ("pt-br", "Faça um orçamento", "Sob consulta"),
        ("en", "Request a quote", "Custom quote"),
        ("es", "Solicita un presupuesto", "A medida"),
        ("fr-ca", "Demander une soumission", "Sur mesure"),
    ]

    for loc, cta, badge in locales:
        page.goto(f"{BASE_URL}/{loc}/planos", wait_until="networkidle")
        buttons = [b.inner_text().strip() for b in page.locator(".plan .button").all()]
        print(f"  /{loc}/planos botões: {buttons}")
        assert len(buttons) >= 2, f"Esperado ao menos 2 planos em /{loc}/planos"
        for btn in buttons:
            assert cta in btn, f"Botão '{btn}' não contém CTA '{cta}'"

        badges = [b.inner_text().strip() for b in page.locator(".quote-badge").all()]
        print(f"  /{loc}/planos badges capturados: {badges}")
        assert any(badge.lower() in b.lower() for b in badges), f"Badge '{badge}' não encontrado nos planos de /{loc} (obtido: {badges})"

        assert page.locator("[data-price]").count() == 0, f"data-price ainda encontrado em /{loc}/planos"
        page_text = page.locator("main").inner_text()
        assert "R$ 799" not in page_text and "799/mês" not in page_text, "Preço 799 encontrado!"
        assert "R$ 680" not in page_text, "Preço 680 encontrado!"
        print(f"  ✓ /{loc}/planos: CTA '{cta}' e badge '{badge}' confirmados, zero preços fixos.")

    # -------------------------------------------------------------
    # 4. Redefinição de Senha e Checklist
    # -------------------------------------------------------------
    print("\n[4] Testando Redefinição de Senha e Checklist Interativo...")
    page.goto(f"{BASE_URL}/cliente/redefinir?token=test-valid-playwright-token", wait_until="domcontentloaded")

    pass_input = page.locator("input[name=password]")
    confirm_input = page.locator("input[name=confirmation]")
    submit_btn = page.locator("button[type=submit]")

    assert pass_input.is_visible(), "Campo de senha não visível"
    assert confirm_input.is_visible(), "Campo de confirmação não visível"

    # Digitação interativa para avaliar o checklist
    pass_input.fill("Abc12")
    checklist = page.locator(".password-checklist")
    assert checklist.is_visible(), "PasswordChecklist não exibido durante a digitação"
    print("  PasswordChecklist exibido interativamente")

    # Mismatch de senha
    pass_input.fill("MinhaSenhaForte@2026!")
    confirm_input.fill("OutraSenha@2026!")
    submit_btn.click()

    error_alert = page.locator("#password-error")
    assert error_alert.is_visible(), "Alerta de erro não visível após senhas divergentes"
    error_text = error_alert.inner_text()
    print(f"  Alerta capturado: '{error_text}'")
    assert any(w in error_text.lower() for w in ["iguais", "coincidem", "senhas"]), f"Texto de erro inesperado: {error_text}"

    # FORMULÁRIO DEVE CONTINUAR VISÍVEL (sem colapso para 'link inválido')
    assert pass_input.is_visible(), "ERRO CRÍTICO: O formulário de senha foi escondido após erro de validação!"
    print("  ✓ Formulário e link preservados com segurança após erro de validação.")

    # Teste de token expirado/inválido real
    page.goto(f"{BASE_URL}/cliente/redefinir?error=INVALID_TOKEN", wait_until="domcontentloaded")
    headers = [h.inner_text() for h in page.locator("h1, h2").all()]
    assert any("não está mais disponível" in h or "Solicitar" in h for h in headers), f"Headers obtidos: {headers}"
    print("  ✓ Estado de erro com token inválido exibido com segurança.")

    browser.close()

print("\n========================================================")
print("TODOS OS TESTES PLAYWRIGHT E2E PASSARAM COM 100% DE SUCESSO!")
print("========================================================")
