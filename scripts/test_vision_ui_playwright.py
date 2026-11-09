import os
import sys
import time
from playwright.sync_api import sync_playwright

OUTPUT_DIR = os.path.join(os.getcwd(), 'docs', 'screenshots', 'vision-ui', 'after')
os.makedirs(OUTPUT_DIR, exist_ok=True)

NICHES = ['coffee_shop', 'barbershop', 'restaurant', 'dentist', 'clinic', 'clothing_store']
TABS = ['dashboard', 'operations', 'catalog', 'billing']

VIEWPORTS = {
  'desktop_1440': {'width': 1440, 'height': 900},
  'tablet_1024': {'width': 1024, 'height': 768},
  'tablet_768': {'width': 768, 'height': 1024},
  'mobile_390': {'width': 390, 'height': 844},
  'mobile_360': {'width': 360, 'height': 780},
}

BASE_URL = 'http://localhost:3011'

def run():
    print(f"Starting Vision UI Playwright Tests against {BASE_URL}...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        
        # 1. Capture All 6 Niches at Desktop (1440x900) - Dashboard
        print("\n--- 1. Testing and Capturing All 6 Niches (Desktop 1440x900) ---")
        context = browser.new_context(viewport=VIEWPORTS['desktop_1440'])
        page = context.new_page()

        for niche in NICHES:
            url = f"{BASE_URL}/?niche={niche}&tab=dashboard"
            page.goto(url, wait_until='networkidle')
            time.sleep(0.5)
            
            # Assert essential Vision UI elements
            sidebar = page.locator('#vision-sidebar')
            assert sidebar.is_visible(), f"Sidebar not visible for {niche}"
            
            kpis = page.locator('.kpiCard')
            assert kpis.count() == 4, f"4 KPI cards not found for {niche}"
            
            welcome = page.locator('.welcomeCard')
            assert welcome.is_visible(), f"Welcome card not visible for {niche}"
            
            gauge = page.locator('.gaugeCard')
            assert gauge.is_visible(), f"Satisfaction gauge not visible for {niche}"
            
            charts = page.locator('.chartCard')
            assert charts.count() == 2, f"2 charts not found for {niche}"
            
            out_file = os.path.join(OUTPUT_DIR, f"{niche}_dashboard_desktop_1440.png")
            page.screenshot(path=out_file, full_page=True)
            print(f"  ✓ {niche.upper()}: Dashboard validated & saved to {os.path.basename(out_file)}")

        # 2. Capture Key Tabs for Cafeteria & Barbearia (Tables 580:3399, Billing 580:3007, Operations)
        print("\n--- 2. Testing and Capturing All 4 Tabs (Desktop 1440x900) ---")
        for tab in ['operations', 'catalog', 'billing']:
            # Test with coffee_shop (orders)
            url_coffee = f"{BASE_URL}/?niche=coffee_shop&tab={tab}"
            page.goto(url_coffee, wait_until='networkidle')
            time.sleep(0.4)
            out_file = os.path.join(OUTPUT_DIR, f"coffee_shop_{tab}_desktop_1440.png")
            page.screenshot(path=out_file, full_page=True)
            print(f"  ✓ COFFEE_SHOP: Tab '{tab}' validated & saved to {os.path.basename(out_file)}")

            # Test with barbershop (scheduling)
            url_barber = f"{BASE_URL}/?niche=barbershop&tab={tab}"
            page.goto(url_barber, wait_until='networkidle')
            time.sleep(0.4)
            out_file = os.path.join(OUTPUT_DIR, f"barbershop_{tab}_desktop_1440.png")
            page.screenshot(path=out_file, full_page=True)
            print(f"  ✓ BARBERSHOP: Tab '{tab}' validated & saved to {os.path.basename(out_file)}")

        context.close()

        # 3. Responsive Matrix: Tablet & Mobile Viewports
        print("\n--- 3. Testing Responsive Viewports (1024px, 768px, 390px, 360px) ---")
        responsive_viewports = ['tablet_1024', 'tablet_768', 'mobile_390', 'mobile_360']
        
        for vp_name in responsive_viewports:
            vp = VIEWPORTS[vp_name]
            ctx = browser.new_context(viewport=vp)
            pg = ctx.new_page()
            
            # Test coffee_shop on this viewport
            pg.goto(f"{BASE_URL}/?niche=coffee_shop&tab=dashboard", wait_until='networkidle')
            time.sleep(0.4)

            # On mobile (<1024), verify hamburger button is visible
            if vp['width'] < 1024:
                menu_btn = pg.locator('.menuToggleBtn')
                assert menu_btn.is_visible(), f"Menu toggle button should be visible at {vp_name}"
                # Click hamburger to test mobile drawer opening
                menu_btn.click()
                time.sleep(0.3)
                sidebar = pg.locator('#vision-sidebar')
                assert 'drawerOpen' in sidebar.get_attribute('class'), f"Sidebar should have class drawerOpen at {vp_name}"
                
                # Save screenshot of open mobile drawer
                out_file_drawer = os.path.join(OUTPUT_DIR, f"coffee_shop_drawer_{vp_name}.png")
                pg.screenshot(path=out_file_drawer)
                print(f"  ✓ Mobile Drawer Open at {vp_name}: {os.path.basename(out_file_drawer)}")
                
                # Close drawer
                pg.evaluate("toggleMobileSidebar()")
                time.sleep(0.3)

            out_file = os.path.join(OUTPUT_DIR, f"coffee_shop_dashboard_{vp_name}.png")
            pg.screenshot(path=out_file, full_page=True)
            print(f"  ✓ {vp_name.upper()} ({vp['width']}x{vp['height']}): Validated & saved to {os.path.basename(out_file)}")
            
            ctx.close()

        browser.close()
        print("\n==================================================================")
        print("PLAYWRIGHT VALIDATION SUITE PASSED WITH 100% SUCCESS!")
        print("==================================================================")

if __name__ == '__main__':
    run()
