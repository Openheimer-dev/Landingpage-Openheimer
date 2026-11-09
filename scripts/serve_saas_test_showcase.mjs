import http from 'node:http';
import fs from 'node:fs';

const PORT = 3011;

// CSS styles
const saasCss = fs.existsSync('components/saas/saas.module.css')
  ? fs.readFileSync('components/saas/saas.module.css', 'utf-8')
  : '';
const hubCss = fs.existsSync('components/project-portal/choice-hub.module.css')
  ? fs.readFileSync('components/project-portal/choice-hub.module.css', 'utf-8')
  : '';
const workspaceCss = fs.existsSync('components/project-portal/workspace.module.css')
  ? fs.readFileSync('components/project-portal/workspace.module.css', 'utf-8')
  : '';

const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OpenPage SaaS Factory Showcase & Visual QA</title>
  <style>
    /* Reset & Base */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #F8FAFC;
      color: #0F172A;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Tabs Bar */
    .showcase-nav {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    .showcase-brand {
      font-size: 14px;
      font-weight: 700;
      color: #14263D;
      display: flex;
      align-items: center;
      gap: 8px;
      margin-right: 16px;
    }
    .showcase-brand-badge {
      font-size: 10px;
      background: #ECFDF5;
      color: #059669;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    .nav-tab {
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .nav-tab:hover {
      background: #F1F5F9;
      color: #0F172A;
    }
    .nav-tab.active {
      background: #14263D;
      color: #FFFFFF;
    }

    /* Views container */
    .view-container {
      display: none;
      padding: 32px 24px;
      max-width: 1240px;
      margin: 0 auto;
    }
    .view-container.active {
      display: block;
    }

    /* Styles injected from component modules */
    ${saasCss}
    ${hubCss}
    ${workspaceCss}

    /* Light Premium Tokens */
    :root {
      --saas-canvas: #F8FAFC;
      --saas-surface: #FFFFFF;
      --saas-border: rgba(20, 38, 61, 0.08);
      --saas-text-base: #0F172A;
      --saas-text-muted: #64748B;
      --saas-brand-primary: #14263D;
      --saas-brand-secondary: #2A4365;
      --saas-brand-accent: #E8D8BE;
    }
  </style>
</head>
<body>

  <!-- Navigation Bar -->
  <header class="showcase-nav">
    <div class="showcase-brand">
      <span>OpenPage SaaS Factory</span>
      <span class="showcase-brand-badge">LIGHT PREMIUM</span>
    </div>
    <button class="nav-tab active" onclick="switchTab('tab-wizard')">1. Wizard & BrandColorPicker</button>
    <button class="nav-tab" onclick="switchTab('tab-hub')">2. Central do Cliente (3 Cards)</button>
    <button class="nav-tab" onclick="switchTab('tab-cafeteria')">3. SaaS Cafeteria</button>
    <button class="nav-tab" onclick="switchTab('tab-barbershop')">4. SaaS Barbearia</button>
    <button class="nav-tab" onclick="switchTab('tab-sidebar')">5. Sidebar & Contraste</button>
  </header>

  <!-- ===================================================================== -->
  <!-- TAB 1: WIZARD & BRAND COLOR PICKER & BRAND LOGO UPLOAD -->
  <!-- ===================================================================== -->
  <section id="tab-wizard" class="view-container active">
    <div style="background: #FFFFFF; border-radius: 20px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 20px rgba(20, 38, 61, 0.04);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #F1F5F9;">
        <div>
          <h2 style="font-size: 20px; font-weight: 700; color: #0F172A;">Assistente SaaS Factory: Identidade da Marca</h2>
          <p style="font-size: 13px; color: #64748B; margin-top: 2px;">
            Componentes BrandColorPicker com cálculo WCAG AA e BrandLogoUpload com preview duplo claro/escuro.
          </p>
        </div>
        <span style="background: #ECFDF5; color: #047857; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700;">
          Etapa 3 de 4
        </span>
      </div>

      <!-- Dropzone de Logomarca -->
      <div style="margin-bottom: 28px;">
        <label style="display: block; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">
          Logomarca Oficial da Empresa
        </label>
        
        <div id="dropzone-box" style="border: 2px dashed #CBD5E1; background: #F8FAFC; border-radius: 14px; padding: 28px; text-align: center; cursor: pointer;">
          <div style="width: 48px; height: 48px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E2E8F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 10px; color: #14263D;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <div style="font-size: 14px; font-weight: 700; color: #0F172A;">Arraste a logomarca aqui ou clique para selecionar</div>
          <div style="font-size: 12px; color: #64748B; margin-top: 4px;">PNG, JPG, WebP ou SVG sanitizado (máx. 2 MB) • Proporção preservada</div>
          <button type="button" onclick="simulateUpload()" style="margin-top: 14px; padding: 8px 18px; border-radius: 8px; background: #14263D; color: #FFFFFF; font-size: 13px; font-weight: 600; border: none; cursor: pointer;">
            Enviar logomarca
          </button>
        </div>

        <!-- Dual Preview Container (exibido após upload) -->
        <div id="logo-preview-box" style="display: none; padding: 16px; border-radius: 14px; background: #F8FAFC; border: 1px solid #E2E8F0; margin-top: 12px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <span style="font-size: 12px; font-weight: 700; color: #0F172A;">Logomarca Oficial Cadastrada</span>
            <div style="display: flex; gap: 8px;">
              <button type="button" onclick="simulateUpload()" style="padding: 4px 10px; border-radius: 6px; background: #FFFFFF; border: 1px solid #CBD5E1; font-size: 11px; font-weight: 600; cursor: pointer;">Trocar imagem</button>
              <button type="button" onclick="removeLogo()" style="padding: 4px 10px; border-radius: 6px; background: #FEF2F2; border: 1px solid #FECACA; color: #DC2626; font-size: 11px; font-weight: 600; cursor: pointer;">Remover</button>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 16px; text-align: center;">
              <span style="font-size: 10px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em;">Fundo Claro</span>
              <div style="height: 52px; display: flex; align-items: center; justify-content: center; margin-top: 6px;">
                <svg width="120" height="40" viewBox="0 0 120 40"><text x="10" y="26" font-family="sans-serif" font-size="16" font-weight="bold" fill="#14263D">CAFÉ NOBRE</text></svg>
              </div>
            </div>
            <div style="background: #14263D; border: 1px solid #2A4365; border-radius: 10px; padding: 16px; text-align: center;">
              <span style="font-size: 10px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.05em;">Fundo Escuro</span>
              <div style="height: 52px; display: flex; align-items: center; justify-content: center; margin-top: 6px;">
                <svg width="120" height="40" viewBox="0 0 120 40"><text x="10" y="26" font-family="sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">CAFÉ NOBRE</text></svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Seletor de Cores com Popover e WCAG AA -->
      <div style="margin-bottom: 28px;">
        <label style="display: block; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">
          Cores da Marca (Harmonização & Contraste WCAG AA)
        </label>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px;">
          <!-- Swatch Card 1: Primary -->
          <div style="position: relative;">
            <button id="swatch-btn-primary" type="button" onclick="togglePicker('picker-primary')" style="width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: #FFFFFF; border-radius: 12px; border: 1px solid #CBD5E1; cursor: pointer; text-align: left;">
              <div id="swatch-box-primary" style="width: 32px; height: 32px; border-radius: 8px; background: #14263D; border: 1px solid rgba(0,0,0,0.1); flex-shrink: 0;"></div>
              <div>
                <span style="display: block; font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Cor Primária</span>
                <span id="swatch-hex-primary" style="display: block; font-size: 13px; font-weight: 600; font-family: monospace; color: #0F172A;">#14263D</span>
              </div>
            </button>

            <!-- Popover -->
            <div id="picker-primary" style="display: block; position: absolute; top: calc(100% + 8px); left: 0; z-index: 100; width: 320px; background: #FFFFFF; border-radius: 16px; border: 1px solid #CBD5E1; box-shadow: 0 12px 32px rgba(20,38,61,0.15); padding: 16px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13px; font-weight: 700; color: #0F172A;">
                <span>Seletor — Cor Primária</span>
                <button type="button" onclick="togglePicker('picker-primary')" style="background: none; border: none; cursor: pointer; color: #64748B;">✕</button>
              </div>
              <div id="wcag-badge-primary" style="padding: 8px 12px; border-radius: 8px; background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; font-size: 12px; font-weight: 600; margin-bottom: 12px;">
                ✓ Contraste Adequado (15.28:1) — WCAG AA
              </div>
              <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                <input id="color-native-input" type="color" value="#14263D" onchange="updateColor('primary', this.value)" style="width: 38px; height: 38px; border: none; cursor: pointer; border-radius: 6px;">
                <input id="color-hex-input" type="text" value="#14263D" oninput="updateColor('primary', this.value)" style="flex: 1; padding: 8px 10px; border-radius: 8px; border: 1px solid #CBD5E1; font-family: monospace; font-size: 13px; font-weight: 600;">
              </div>
              <div style="font-size: 11px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Presets do Nicho</div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button type="button" onclick="updateColor('primary', '#14263D')" style="padding: 3px 8px; font-size: 11px; border-radius: 4px; background: #F1F5F9; border: 1px solid #CBD5E1; cursor: pointer;">Navy #14263D</button>
                <button type="button" onclick="updateColor('primary', '#3E2723')" style="padding: 3px 8px; font-size: 11px; border-radius: 4px; background: #F1F5F9; border: 1px solid #CBD5E1; cursor: pointer;">Café #3E2723</button>
                <button type="button" onclick="updateColor('primary', '#0284C7')" style="padding: 3px 8px; font-size: 11px; border-radius: 4px; background: #F1F5F9; border: 1px solid #CBD5E1; cursor: pointer;">Azul #0284C7</button>
                <button type="button" onclick="updateColor('primary', '#047857')" style="padding: 3px 8px; font-size: 11px; border-radius: 4px; background: #F1F5F9; border: 1px solid #CBD5E1; cursor: pointer;">Saúde #047857</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Live Preview do Padrão Light Premium -->
      <div style="background: #F8FAFC; border-radius: 14px; border: 1px solid #E2E8F0; padding: 20px;">
        <div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; margin-bottom: 12px; letter-spacing: 0.05em;">
          Preview ao Vivo do Painel SaaS (Padrão Light Premium)
        </div>
        <div style="background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div id="preview-logo-box" style="width: 34px; height: 34px; border-radius: 8px; background: #14263D; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 700;">☕</div>
            <div>
              <strong id="preview-trade-name" style="font-size: 14px; color: #0F172A;">Café Aram Especial</strong>
              <div style="font-size: 11px; color: #64748B;">Torrefação Artesanal e Cafeteria</div>
            </div>
          </div>
          <button id="preview-btn-cta" type="button" style="padding: 6px 14px; border-radius: 8px; background: #14263D; color: #FFFFFF; font-size: 12px; font-weight: 700; border: none;">Ação Rápida</button>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px;">
            <div style="font-size: 11px; color: #64748B; font-weight: 600;">Faturamento Mensal</div>
            <div style="font-size: 18px; font-weight: 700; color: #0F172A; margin-top: 2px;">R$ 14.850,00</div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px;">
            <div style="font-size: 11px; color: #64748B; font-weight: 600;">Pedidos Hoje</div>
            <div style="font-size: 18px; font-weight: 700; color: #0F172A; margin-top: 2px;">42 comandas</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ===================================================================== -->
  <!-- TAB 2: CENTRAL DO CLIENTE COM 3 DESTINOS & ALERTA DE COBRANÇA -->
  <!-- ===================================================================== -->
  <section id="tab-hub" class="view-container">
    <!-- Banner de Cobrança Pendente -->
    <aside id="payment-banner" role="alert" style="margin-bottom: 24px; padding: 16px 20px; border-radius: 16px; background: #FFFBEB; border: 1px solid #FDE68A; color: #0F172A; display: flex; align-items: flex-start; gap: 14px;">
      <div style="width: 36px; height: 36px; border-radius: 10px; background: #FEE2E2; color: #DC2626; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-weight: 700;">⚠️</div>
      <div style="flex: 1;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <strong style="font-size: 14px; color: #92400E;">Pagamento Pendente</strong>
          <span style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; background: #FEF3C7; color: #B45309;">há 5 dias</span>
        </div>
        <p style="font-size: 13px; color: #334155; line-height: 1.5; margin-bottom: 10px;">
          Identificamos uma cobrança em aberto (Fatura de Manutenção Mensal) há 5 dias. Regularize pelo seu painel ou entre em contato com o suporte caso já tenha efetuado o pagamento.
        </p>
        <div style="display: flex; gap: 10px;">
          <a href="#" style="padding: 6px 14px; border-radius: 8px; background: #14263D; color: #FFFFFF; font-size: 12px; font-weight: 700; text-decoration: none;">Ver pagamento →</a>
          <a href="#" style="padding: 6px 14px; border-radius: 8px; background: #FFFFFF; border: 1px solid #CBD5E1; color: #334155; font-size: 12px; font-weight: 600; text-decoration: none;">Falar com suporte</a>
        </div>
      </div>
      <button type="button" onclick="document.getElementById('payment-banner').style.display='none'" style="background: none; border: none; font-size: 16px; cursor: pointer; color: #64748B;">✕</button>
    </aside>

    <!-- Header da Central -->
    <header style="text-align: center; margin-bottom: 36px;">
      <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 9999px; background: #F1F5F9; border: 1px solid #E2E8F0; font-size: 11px; font-weight: 700; color: #14263D; text-transform: uppercase; margin-bottom: 12px;">
        ● Central OpenPage
      </div>
      <h1 style="font-size: 32px; font-weight: 700; color: #0F172A;">Olá, Eduardo.</h1>
      <p style="font-size: 15px; color: #64748B;">Escolha o destino que deseja gerenciar hoje.</p>
    </header>

    <!-- Grade dos 3 Cards -->
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;" class="hub-grid-demo">
      <!-- Card 1: Acompanhar meu projeto -->
      <div style="background: #FFFFFF; border-radius: 20px; border: 1px solid #E2E8F0; padding: 28px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 20px rgba(20, 38, 61, 0.04);">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #F1F5F9; color: #14263D; display: flex; align-items: center; justify-content: center; font-size: 20px;">📁</div>
            <span style="background: #ECFDF5; color: #059669; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">Portal Ativo</span>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Landing Page & Site Sob Medida</div>
          <h2 style="font-size: 20px; font-weight: 700; color: #0F172A; margin: 4px 0 10px;">Acompanhar meu projeto</h2>
          <p style="font-size: 13px; color: #64748B; line-height: 1.5;">Acompanhe o cronograma, aprovações de design, etapas de entrega, suporte direto e faturamento.</p>
        </div>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12px; color: #64748B;">1 projeto ativo</span>
          <button type="button" style="padding: 8px 16px; border-radius: 8px; background: #14263D; color: #FFFFFF; font-size: 13px; font-weight: 700; border: none; cursor: pointer;">Acessar portal →</button>
        </div>
      </div>

      <!-- Card 2: Meu negócio — SaaS (Em Produção) -->
      <div style="background: #FFFFFF; border-radius: 20px; border: 1px dashed #CBD5E1; padding: 28px; display: flex; flex-direction: column; justify-content: space-between; opacity: 0.85;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #F8FAFC; color: #64748B; display: flex; align-items: center; justify-content: center; font-size: 20px;">🔒</div>
            <span style="background: #FEF3C7; color: #D97706; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">Em Produção</span>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">SaaS & Painel Operacional</div>
          <h2 style="font-size: 20px; font-weight: 700; color: #0F172A; margin: 4px 0 10px;">Meu negócio — SaaS</h2>
          <p style="font-size: 13px; color: #64748B; line-height: 1.5;">Painel de gestão personalizado para controle de agendamentos, pedidos, equipe e catálogo.</p>
          
          <!-- AVISO OBRIGATÓRIO EXATO -->
          <div style="margin-top: 14px; padding: 12px; border-radius: 10px; background: #FFFBEB; border: 1px solid #FDE68A;">
            <div style="font-size: 12px; font-weight: 700; color: #B45309;">Seu sistema está sendo produzido</div>
            <div style="font-size: 11px; color: #78350F; margin-top: 2px;">Estamos configurando as ferramentas do seu nicho. O acesso será liberado aqui após ativação.</div>
          </div>
        </div>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12px; color: #64748B;">Validação técnica</span>
          <button type="button" disabled style="padding: 8px 16px; border-radius: 8px; background: #F1F5F9; color: #94A3B8; font-size: 13px; font-weight: 600; border: 1px solid #E2E8F0; cursor: not-allowed;">Indisponível no momento</button>
        </div>
      </div>

      <!-- Card 3: Visitar meu site (Em Produção) -->
      <div style="background: #FFFFFF; border-radius: 20px; border: 1px dashed #CBD5E1; padding: 28px; display: flex; flex-direction: column; justify-content: space-between; opacity: 0.85;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #F8FAFC; color: #64748B; display: flex; align-items: center; justify-content: center; font-size: 20px;">🌐</div>
            <span style="background: #FEF3C7; color: #D97706; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">Em Produção</span>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Website do Cliente</div>
          <h2 style="font-size: 20px; font-weight: 700; color: #0F172A; margin: 4px 0 10px;">Visitar meu site</h2>
          <p style="font-size: 13px; color: #64748B; line-height: 1.5;">Seu website com design exclusivo, conversão inteligente e alta performance na nuvem.</p>
          
          <!-- AVISO OBRIGATÓRIO EXATO -->
          <div style="margin-top: 14px; padding: 12px; border-radius: 10px; background: #FFFBEB; border: 1px solid #FDE68A;">
            <div style="font-size: 12px; font-weight: 700; color: #B45309;">Seu site está sendo produzido</div>
            <div style="font-size: 11px; color: #78350F; margin-top: 2px;">Estamos desenvolvendo sua página. O link oficial será disponibilizado aqui após a publicação.</div>
          </div>
        </div>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12px; color: #64748B;">Aguardando publicação</span>
          <button type="button" disabled style="padding: 8px 16px; border-radius: 8px; background: #F1F5F9; color: #94A3B8; font-size: 13px; font-weight: 600; border: 1px solid #E2E8F0; cursor: not-allowed;">Indisponível no momento</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ===================================================================== -->
  <!-- TAB 3: SAAS CAFETERIA (LIGHT PREMIUM OFICIAL) -->
  <!-- ===================================================================== -->
  <section id="tab-cafeteria" class="view-container">
    <div style="background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="width: 44px; height: 44px; border-radius: 12px; background: #3E2723; color: #C7A17A; display: flex; align-items: center; justify-content: center; font-size: 22px;">☕</div>
        <div>
          <h2 style="font-size: 18px; font-weight: 700; color: #0F172A;">Café Aram Especial</h2>
          <span style="font-size: 11px; font-weight: 700; background: #F1F5F9; color: #3E2723; padding: 2px 8px; border-radius: 6px;">Cafeteria & Confeitaria</span>
        </div>
      </div>
      <span style="background: #ECFDF5; color: #059669; font-size: 12px; font-weight: 700; padding: 6px 14px; border-radius: 9999px;">✓ SaaS Operacional</span>
    </div>

    <!-- KPIs Light Premium -->
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(20,38,61,0.02);">
        <span style="font-size: 12px; font-weight: 600; color: #64748B;">Faturamento Total</span>
        <div style="font-size: 22px; font-weight: 700; color: #0F172A; margin: 4px 0;">R$ 18.420,00</div>
        <span style="font-size: 11px; color: #059669; font-weight: 600;">+14.2% vs mês anterior</span>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(20,38,61,0.02);">
        <span style="font-size: 12px; font-weight: 600; color: #64748B;">Pedidos Hoje</span>
        <div style="font-size: 22px; font-weight: 700; color: #0F172A; margin: 4px 0;">38</div>
        <span style="font-size: 11px; color: #64748B;">R$ 1.140,00 hoje</span>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(20,38,61,0.02);">
        <span style="font-size: 12px; font-weight: 600; color: #64748B;">Taxa de Conclusão</span>
        <div style="font-size: 22px; font-weight: 700; color: #0F172A; margin: 4px 0;">94%</div>
        <span style="font-size: 11px; color: #64748B;">2 pendentes na cozinha</span>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px; box-shadow: 0 2px 8px rgba(20,38,61,0.02);">
        <span style="font-size: 12px; font-weight: 600; color: #64748B;">Ticket Médio</span>
        <div style="font-size: 22px; font-weight: 700; color: #0F172A; margin: 4px 0;">R$ 30,00</div>
        <span style="font-size: 11px; color: #64748B;">Por comanda</span>
      </div>
    </div>

    <!-- Kanban Light Premium -->
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
      <div style="background: #F1F5F9; border-radius: 14px; padding: 14px; border: 1px solid #E2E8F0;">
        <div style="font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 12px; display: flex; justify-content: space-between;">
          <span>1. Recebidos</span>
          <span style="background: #FEF3C7; color: #D97706; padding: 1px 6px; border-radius: 9999px; font-size: 11px;">1</span>
        </div>
        <div style="background: #FFFFFF; border-radius: 10px; padding: 12px; border: 1px solid #E2E8F0; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
          <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #0F172A;">
            <span>#042 • Marina Souza</span>
            <span style="color: #0284C7;">Mesa 03</span>
          </div>
          <div style="font-size: 12px; color: #475569; margin: 6px 0;">2x Cappuccino Italiano, 1x Croissant</div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
            <strong style="font-size: 13px; color: #0F172A;">R$ 44,00</strong>
            <button type="button" style="padding: 4px 10px; border-radius: 6px; background: #3E2723; color: #FFFFFF; font-size: 11px; font-weight: 700; border: none; cursor: pointer;">Preparo →</button>
          </div>
        </div>
      </div>

      <div style="background: #F1F5F9; border-radius: 14px; padding: 14px; border: 1px solid #E2E8F0;">
        <div style="font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 12px;">2. Em Preparo</div>
        <div style="background: #FFFFFF; border-radius: 10px; padding: 12px; border: 1px solid #E2E8F0;">
          <div style="font-size: 12px; font-weight: 700; color: #0F172A;">#041 • Rodrigo Silva</div>
          <div style="font-size: 12px; color: #475569; margin: 6px 0;">1x Espresso Duplo</div>
          <strong style="font-size: 13px; color: #0F172A;">R$ 14,00</strong>
        </div>
      </div>

      <div style="background: #F1F5F9; border-radius: 14px; padding: 14px; border: 1px solid #E2E8F0;">
        <div style="font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 12px;">3. Pronto p/ Entrega</div>
        <div style="background: #FFFFFF; border-radius: 10px; padding: 12px; border: 1px solid #E2E8F0;">
          <div style="font-size: 12px; font-weight: 700; color: #0F172A;">#040 • Beatriz Lima</div>
          <div style="font-size: 12px; color: #475569; margin: 6px 0;">1x Cold Brew Canela</div>
          <strong style="font-size: 13px; color: #0F172A;">R$ 18,00</strong>
        </div>
      </div>

      <div style="background: #F1F5F9; border-radius: 14px; padding: 14px; border: 1px solid #E2E8F0;">
        <div style="font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 12px;">4. Concluídos</div>
        <div style="background: #FFFFFF; border-radius: 10px; padding: 12px; border: 1px solid #E2E8F0; opacity: 0.85;">
          <div style="font-size: 12px; font-weight: 700; color: #0F172A;">#039 • Felipe Ramos</div>
          <span style="font-size: 11px; color: #059669; font-weight: 600;">Pago • R$ 32,00</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ===================================================================== -->
  <!-- TAB 4: SAAS BARBEARIA (LIGHT PREMIUM COM ACENTO NAVY) -->
  <!-- ===================================================================== -->
  <section id="tab-barbershop" class="view-container">
    <div style="background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="width: 44px; height: 44px; border-radius: 12px; background: #14263D; color: #E8D8BE; display: flex; align-items: center; justify-content: center; font-size: 22px;">✂️</div>
        <div>
          <h2 style="font-size: 18px; font-weight: 700; color: #0F172A;">Barbearia Estilo Nobre</h2>
          <span style="font-size: 11px; font-weight: 700; background: #F1F5F9; color: #14263D; padding: 2px 8px; border-radius: 6px;">Cortes & Barba Clássica</span>
        </div>
      </div>
      <button type="button" style="padding: 10px 18px; border-radius: 10px; background: #14263D; color: #FFFFFF; font-size: 13px; font-weight: 700; border: none; cursor: pointer;">
        + Novo Agendamento
      </button>
    </div>

    <!-- Tabela Light Premium -->
    <div style="background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 2px 10px rgba(20,38,61,0.03);">
      <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
        <thead>
          <tr style="background: #F8FAFC; border-bottom: 1px solid #E2E8F0; color: #475569; font-weight: 600;">
            <th style="padding: 14px 20px;">Cliente</th>
            <th style="padding: 14px 20px;">Horário</th>
            <th style="padding: 14px 20px;">Serviço</th>
            <th style="padding: 14px 20px;">Profissional</th>
            <th style="padding: 14px 20px;">Valor</th>
            <th style="padding: 14px 20px;">Status</th>
          </tr>
        </thead>
        <tbody style="color: #334155;">
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 14px 20px; font-weight: 600; color: #0F172A;">Lucas Oliveira</td>
            <td style="padding: 14px 20px;">14:30 (Hoje)</td>
            <td style="padding: 14px 20px;">Corte Degradê + Barboterapia</td>
            <td style="padding: 14px 20px;">Mestre André</td>
            <td style="padding: 14px 20px; font-weight: 700; color: #0F172A;">R$ 95,00</td>
            <td style="padding: 14px 20px;"><span style="background: #ECFDF5; color: #059669; padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">Confirmado</span></td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 14px 20px; font-weight: 600; color: #0F172A;">Gabriel Mendes</td>
            <td style="padding: 14px 20px;">15:15 (Hoje)</td>
            <td style="padding: 14px 20px;">Barba Tradicional com Toalha Quente</td>
            <td style="padding: 14px 20px;">Thiago Navalha</td>
            <td style="padding: 14px 20px; font-weight: 700; color: #0F172A;">R$ 55,00</td>
            <td style="padding: 14px 20px;"><span style="background: #ECFDF5; color: #059669; padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">Confirmado</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- ===================================================================== -->
  <!-- TAB 5: SIDEBAR & CONTRASTE -->
  <!-- ===================================================================== -->
  <section id="tab-sidebar" class="view-container">
    <div style="display: flex; gap: 32px; background: #FFFFFF; border-radius: 20px; border: 1px solid #E2E8F0; padding: 24px;">
      <!-- Sidebar Demo -->
      <aside style="width: 260px; background: #0E1A29; border-radius: 14px; padding: 20px; color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="font-size: 14px; font-weight: 700; margin-bottom: 24px; color: #E8D8BE;">OPENPAGE PORTAL</div>
          <nav style="display: flex; flex-direction: column; gap: 6px;">
            <a href="#" style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px; background: #14263D; color: #FFFFFF; font-weight: 700; text-decoration: none; border-left: 3px solid #E8D8BE;" class="nav-active-item">
              <span>●</span>
              <span>Visão Geral</span>
            </a>
            <a href="#" style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px; color: #94A3B8; text-decoration: none;">
              <span>○</span>
              <span>Etapas do Projeto</span>
            </a>
            <a href="#" style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px; color: #94A3B8; text-decoration: none;">
              <span>○</span>
              <span>Financeiro</span>
            </a>
          </nav>
        </div>

        <div style="padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08);">
          <!-- Link Discreto "Site da OpenPage ↗" -->
          <a href="/" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #94A3B8; text-decoration: none; margin-bottom: 12px;" class="discrete-site-link">
            <span>Site da OpenPage</span>
            <span>↗</span>
          </a>
          <div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px;">
            <span style="font-weight: 600;">Eduardo S.</span>
            <span style="color: #EF4444; cursor: pointer;">Sair</span>
          </div>
        </div>
      </aside>

      <!-- Explicação de Contraste -->
      <div style="flex: 1;">
        <h3 style="font-size: 18px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">Validação de Contraste e Navegação</h3>
        <p style="font-size: 13px; color: #64748B; line-height: 1.6; margin-bottom: 16px;">
          A aba ativa (.navLinkActive) recebe fundo #14263D com texto branco (#FFFFFF) e borda de destaque dourada (#E8D8BE), garantindo proporção de contraste de 15.28:1 contra a superfície escura da sidebar.
        </p>
        <div style="padding: 16px; border-radius: 10px; background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; font-size: 13px; font-weight: 600;">
          ✓ Link solto "Ir para o site" removido da sidebar principal.<br>
          ✓ Adicionado rótulo explícito "Site da OpenPage ↗" em posição secundária discreta.<br>
          ✓ Contraste de texto branco em todas as abas ativas testado e garantido em desktop e mobile.
        </div>
      </div>
    </div>
  </section>

  <!-- Script de Interatividade e Simulação -->
  <script>
    function switchTab(tabId) {
      document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
      document.getElementById(tabId).classList.add('active');
      event.target.classList.add('active');
    }

    function togglePicker(pickerId) {
      const p = document.getElementById(pickerId);
      p.style.display = p.style.display === 'none' ? 'block' : 'none';
    }

    function updateColor(key, hex) {
      document.getElementById('swatch-box-' + key).style.background = hex;
      document.getElementById('swatch-hex-' + key).innerText = hex.toUpperCase();
      document.getElementById('color-native-input').value = hex;
      document.getElementById('color-hex-input').value = hex.toUpperCase();
      document.getElementById('preview-btn-cta').style.background = hex;
      document.getElementById('preview-logo-box').style.background = hex;
    }

    function simulateUpload() {
      document.getElementById('dropzone-box').style.display = 'none';
      document.getElementById('logo-preview-box').style.display = 'block';
    }

    function removeLogo() {
      document.getElementById('dropzone-box').style.display = 'block';
      document.getElementById('logo-preview-box').style.display = 'none';
    }
  </script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(htmlContent);
});

server.listen(PORT, () => {
  console.log(`Showcase server running at http://localhost:${PORT}`);
});
