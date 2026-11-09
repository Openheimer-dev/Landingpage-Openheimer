import http from 'node:http';
import fs from 'node:fs';
import url from 'node:url';

const PORT = 3011;

// Read CSS styles
const visionCss = fs.existsSync('components/saas/vision-saas.module.css')
  ? fs.readFileSync('components/saas/vision-saas.module.css', 'utf-8')
  : '';

const NICHES = {
  coffee_shop: {
    id: 'coffee_shop',
    tradeName: 'Café Aram Especial',
    badge: 'Cafeteria Especial',
    primary: '#6F4E37',
    secondary: '#C7A17A',
    accent: '#E8D8BE',
    isOrderType: true,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 18.420,00',
      revenueTrend: '+14.2%',
      activity: '38',
      activityLabel: 'Pedidos Hoje',
      activitySub: 'R$ 1.140,00 hoje',
      rate: '94%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '2 pendentes na cozinha',
      ticket: 'R$ 32,50',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por comanda',
    },
    catalog: [
      { id: '1', name: 'Cappuccino Italiano', category: 'Bebidas Quentes', price: 'R$ 18,00', status: 'Disponível' },
      { id: '2', name: 'Cold Brew Canela', category: 'Bebidas Geladas', price: 'R$ 18,00', status: 'Disponível' },
      { id: '3', name: 'Croissant Francês Amêndoas', category: 'Confeitaria', price: 'R$ 22,00', status: 'Disponível' },
      { id: '4', name: 'Espresso Duplo Fazenda', category: 'Bebidas Quentes', price: 'R$ 12,00', status: 'Disponível' },
      { id: '5', name: 'Torta Brownie Belga', category: 'Sobremesas', price: 'R$ 24,00', status: 'Disponível' }
    ],
    timeline: [
      { title: 'Pedido #048 concluído • R$ 44,00', time: '14:28 • Mesa 03', color: '#10B981' },
      { title: 'Novo pedido recebido • 2x Cappuccino', time: '14:15 • Balcão', color: '#0075FF' },
      { title: 'Café Bourbon Amarelo reabastecido', time: '13:50 • Estoque', color: '#C7A17A' },
      { title: 'Fechamento parcial do turno matutino', time: '12:30 • Caixa', color: '#A0AEC0' }
    ]
  },
  barbershop: {
    id: 'barbershop',
    tradeName: 'Barbearia Estilo Nobre',
    badge: 'Barbearia Premium',
    primary: '#14263D',
    secondary: '#2A4365',
    accent: '#D4AF37',
    isOrderType: false,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 24.890,00',
      revenueTrend: '+18.5%',
      activity: '29',
      activityLabel: 'Atendimentos Hoje',
      activitySub: '29 agendamentos',
      rate: '96%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '1 em cadeira',
      ticket: 'R$ 85,00',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por cliente',
    },
    catalog: [
      { id: '1', name: 'Corte Degradê Navalhado', category: 'Cabelo', price: 'R$ 65,00', status: 'Ativo' },
      { id: '2', name: 'Barboterapia Toalha Quente', category: 'Barba', price: 'R$ 55,00', status: 'Ativo' },
      { id: '3', name: 'Combo Cabelo + Barba Nobre', category: 'Combos', price: 'R$ 110,00', status: 'Ativo' },
      { id: '4', name: 'Pomada Modeladora Efeito Matte', category: 'Produtos', price: 'R$ 48,00', status: 'Ativo' },
      { id: '5', name: 'Design de Sobrancelha Masculina', category: 'Estética', price: 'R$ 35,00', status: 'Ativo' }
    ],
    timeline: [
      { title: 'Atendimento concluído: Lucas Oliveira', time: '14:30 • Mestre André', color: '#10B981' },
      { title: 'Agendamento confirmado: Gabriel Mendes', time: '14:10 • App Cliente', color: '#0075FF' },
      { title: 'Avaliação 5 estrelas recebida', time: '13:45 • Google Review', color: '#D4AF37' },
      { title: 'Lâminas japonesas esterilizadas', time: '12:00 • Operacional', color: '#A0AEC0' }
    ]
  },
  restaurant: {
    id: 'restaurant',
    tradeName: 'Bistrô La Bella Tavola',
    badge: 'Restaurante & Gastronomia',
    primary: '#C0392B',
    secondary: '#E67E22',
    accent: '#F39C12',
    isOrderType: true,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 42.150,00',
      revenueTrend: '+12.8%',
      activity: '64',
      activityLabel: 'Pedidos Hoje',
      activitySub: '48 salão • 16 delivery',
      rate: '92%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '3 na cozinha',
      ticket: 'R$ 98,00',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por mesa/pedido',
    },
    catalog: [
      { id: '1', name: 'Risotto de Cogumelos Selvagens', category: 'Pratos Principais', price: 'R$ 78,00', status: 'Disponível' },
      { id: '2', name: 'Filet Mignon ao Poivre Vert', category: 'Pratos Principais', price: 'R$ 96,00', status: 'Disponível' },
      { id: '3', name: 'Ravioli Artesanal de Burrata', category: 'Massas', price: 'R$ 72,00', status: 'Disponível' },
      { id: '4', name: 'Tiramisù Clássico Italiano', category: 'Sobremesas', price: 'R$ 34,00', status: 'Disponível' },
      { id: '5', name: 'Vinho Chianti Classico DOCG', category: 'Vinhos', price: 'R$ 160,00', status: 'Disponível' }
    ],
    timeline: [
      { title: 'Mesa 12 finalizada • R$ 380,00', time: '14:40 • Salão', color: '#10B981' },
      { title: 'Comanda #104 em preparo', time: '14:25 • Cozinha', color: '#E67E22' },
      { title: 'Reserva VIP confirmada (6 pessoas)', time: '13:30 • Concierge', color: '#0075FF' },
      { title: 'Recebimento de trufas frescas', time: '11:15 • Fornecedor', color: '#A0AEC0' }
    ]
  },
  dentist: {
    id: 'dentist',
    tradeName: 'OdontoClean Estética & Implantes',
    badge: 'Consultório Odontológico',
    primary: '#008080',
    secondary: '#00A896',
    accent: '#0284C7',
    isOrderType: false,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 68.300,00',
      revenueTrend: '+22.4%',
      activity: '14',
      activityLabel: 'Consultas Hoje',
      activitySub: '14 pacientes agendados',
      rate: '98%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '0 atrasos',
      ticket: 'R$ 420,00',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por procedimento',
    },
    catalog: [
      { id: '1', name: 'Profilaxia Completa & Flúor', category: 'Prevenção', price: 'R$ 220,00', status: 'Ativo' },
      { id: '2', name: 'Clareamento a Laser em Consultório', category: 'Estética', price: 'R$ 850,00', status: 'Ativo' },
      { id: '3', name: 'Restauração Estética Resina', category: 'Dentística', price: 'R$ 340,00', status: 'Ativo' },
      { id: '4', name: 'Alinhador Invisível Ortodôntico', category: 'Ortodontia', price: 'R$ 4.500,00', status: 'Ativo' },
      { id: '5', name: 'Implante Unitário Titânio Neodent', category: 'Implantodontia', price: 'R$ 2.800,00', status: 'Ativo' }
    ],
    timeline: [
      { title: 'Procedimento concluído: Patrícia Lima', time: '14:15 • Dra. Camila', color: '#10B981' },
      { title: 'Molde 3D aprovado pelo laboratório', time: '13:50 • Ortodontia', color: '#00A896' },
      { title: 'Consulta inicial: Marcos Duarte', time: '13:00 • Dr. Rafael', color: '#0075FF' },
      { title: 'Autoclave ciclo concluído com sucesso', time: '11:45 • Biossegurança', color: '#A0AEC0' }
    ]
  },
  clinic: {
    id: 'clinic',
    tradeName: 'Clínica Integrada Santa Clara',
    badge: 'Clínica Médica & Especialidades',
    primary: '#047857',
    secondary: '#059669',
    accent: '#10B981',
    isOrderType: false,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 92.400,00',
      revenueTrend: '+16.1%',
      activity: '32',
      activityLabel: 'Atendimentos Hoje',
      activitySub: '32 consultas marcadas',
      rate: '97%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '1 em triagem',
      ticket: 'R$ 350,00',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por atendimento',
    },
    catalog: [
      { id: '1', name: 'Consulta Médica Especializada', category: 'Consultas', price: 'R$ 380,00', status: 'Ativo' },
      { id: '2', name: 'Exame Check-up Preventivo', category: 'Diagnóstico', price: 'R$ 750,00', status: 'Ativo' },
      { id: '3', name: 'Eletrocardiograma Digital (ECG)', category: 'Cardiologia', price: 'R$ 180,00', status: 'Ativo' },
      { id: '4', name: 'Ultrassonografia Geral', category: 'Imagem', price: 'R$ 420,00', status: 'Ativo' },
      { id: '5', name: 'Sessão Fisioterapia Integrativa', category: 'Reabilitação', price: 'R$ 160,00', status: 'Ativo' }
    ],
    timeline: [
      { title: 'Triagem realizada: Helena Martins', time: '14:35 • Enfermagem', color: '#10B981' },
      { title: 'Laudo de ECG liberado no sistema', time: '14:10 • Cardiologia', color: '#059669' },
      { title: 'Novo agendamento: Check-up Executivo', time: '13:40 • Recepção', color: '#0075FF' },
      { title: 'Calibração do equipamento de ultrassom', time: '11:30 • Manutenção', color: '#A0AEC0' }
    ]
  },
  clothing_store: {
    id: 'clothing_store',
    tradeName: 'Boutique Elegance & Co.',
    badge: 'Boutique & Loja de Roupas',
    primary: '#4C1D95',
    secondary: '#7C3AED',
    accent: '#DB2777',
    isOrderType: true,
    currency: 'BRL',
    kpis: {
      revenue: 'R$ 36.780,00',
      revenueTrend: '+24.0%',
      activity: '22',
      activityLabel: 'Vendas Hoje',
      activitySub: '22 pedidos faturados',
      rate: '95%',
      rateLabel: 'Taxa de Conclusão',
      rateSub: '2 em embalagem',
      ticket: 'R$ 185,00',
      ticketLabel: 'Ticket Médio',
      ticketSub: 'Por sacola/cliente',
    },
    catalog: [
      { id: '1', name: 'Blazer Alfaiataria Italiano', category: 'Alfaiataria', price: 'R$ 389,00', status: 'Disponível' },
      { id: '2', name: 'Vestido Seda Midi Sunset', category: 'Vestidos', price: 'R$ 299,00', status: 'Disponível' },
      { id: '3', name: 'Camisa Linho Puro Riviera', category: 'Camisas', price: 'R$ 249,00', status: 'Disponível' },
      { id: '4', name: 'Calça Pantalona Crepe Seda', category: 'Calças', price: 'R$ 219,00', status: 'Disponível' },
      { id: '5', name: 'Cinto Couro Legítimo Fivela Ouro', category: 'Acessórios', price: 'R$ 145,00', status: 'Disponível' }
    ],
    timeline: [
      { title: 'Pedido #082 despachado • Sedex', time: '14:30 • Logística', color: '#10B981' },
      { title: 'Venda presencial na boutique • R$ 688,00', time: '14:05 • Caixa', color: '#7C3AED' },
      { title: 'Peças da Coleção Outono adicionadas', time: '13:15 • Catálogo', color: '#0075FF' },
      { title: 'Controle de etiquetas antifurto OK', time: '10:00 • Loja', color: '#A0AEC0' }
    ]
  }
};

function renderHtml(nicheKey = 'coffee_shop', activeTab = 'dashboard', locale = 'pt-br') {
  const n = NICHES[nicheKey] || NICHES.coffee_shop;
  
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vision UI — OpenPage SaaS Factory (${n.tradeName})</title>
  <style>
    /* Reset & Base */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0F1535;
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Injected Vision UI CSS System */
    ${visionCss}

    /* Tenant Dynamic CSS Variables */
    :root {
      --vision-bg: #0F1535;
      --vision-surface: #10153B;
      --vision-surface-glow: rgba(16, 21, 59, 0.8);
      --vision-border: rgba(226, 232, 240, 0.12);
      --vision-border-light: rgba(255, 255, 255, 0.2);
      --vision-text: #FFFFFF;
      --vision-muted: #A0AEC0;
      --vision-brand-primary: ${n.primary};
      --vision-brand-secondary: ${n.secondary};
      --vision-brand-accent: ${n.accent};
      --vision-brand-gradient: linear-gradient(81.62deg, ${n.primary} 2.25%, ${n.secondary} 79.87%);
      --vision-brand-glow: rgba(0, 117, 255, 0.35);
      --vision-radius-lg: 20px;
      --vision-radius-md: 14px;
      --vision-radius-sm: 8px;
    }

    /* Fixed Topbar Bar for QA controls */
    .qa-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: rgba(6, 11, 40, 0.95);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      padding: 8px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 12px;
      backdrop-filter: blur(20px);
    }
    .qa-title {
      font-weight: 700;
      color: #0075FF;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .qa-select {
      background: #0F1535;
      color: #FFF;
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 12px;
    }

    .sidebarCloseBtn {
      position: absolute;
      top: 16px;
      right: 16px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #FFFFFF;
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 10;
    }
  </style>
</head>
<body>

  <!-- QA Fast Switcher Bar -->
  <div class="qa-bar">
    <div class="qa-title">
      <span>● Vision UI QA Matrix</span>
    </div>
    <label style="color: #A0AEC0;">Nicho:</label>
    <select class="qa-select" id="qa-niche-select" onchange="switchNiche(this.value)">
      <option value="coffee_shop" ${nicheKey === 'coffee_shop' ? 'selected' : ''}>1. Cafeteria (${NICHES.coffee_shop.tradeName})</option>
      <option value="barbershop" ${nicheKey === 'barbershop' ? 'selected' : ''}>2. Barbearia (${NICHES.barbershop.tradeName})</option>
      <option value="restaurant" ${nicheKey === 'restaurant' ? 'selected' : ''}>3. Restaurante (${NICHES.restaurant.tradeName})</option>
      <option value="dentist" ${nicheKey === 'dentist' ? 'selected' : ''}>4. Dentista (${NICHES.dentist.tradeName})</option>
      <option value="clinic" ${nicheKey === 'clinic' ? 'selected' : ''}>5. Clínica (${NICHES.clinic.tradeName})</option>
      <option value="clothing_store" ${nicheKey === 'clothing_store' ? 'selected' : ''}>6. Loja de Roupas (${NICHES.clothing_store.tradeName})</option>
    </select>

    <label style="color: #A0AEC0; margin-left: 12px;">Aba:</label>
    <select class="qa-select" id="qa-tab-select" onchange="switchTab(this.value)">
      <option value="dashboard" ${activeTab === 'dashboard' ? 'selected' : ''}>Dashboard (580:3777)</option>
      <option value="operations" ${activeTab === 'operations' ? 'selected' : ''}>Operações (${n.isOrderType ? 'Kanban Pedidos' : 'Agenda Consultas'})</option>
      <option value="catalog" ${activeTab === 'catalog' ? 'selected' : ''}>Catálogo (Tables 580:3399)</option>
      <option value="billing" ${activeTab === 'billing' ? 'selected' : ''}>Faturamento (Billing 580:3007)</option>
    </select>
  </div>

  <div class="visionRoot" id="vision-root">
    
    <!-- Mobile Backdrop -->
    <div class="mobileBackdrop" id="mobile-backdrop" onclick="toggleMobileSidebar()"></div>

    <!-- SIDEBAR (Node 580:3777 Figma) -->
    <aside class="visionSidebar" id="vision-sidebar">
      <!-- Close button on mobile -->
      <button class="sidebarCloseBtn" type="button" onclick="toggleMobileSidebar()" aria-label="Fechar menu">✕</button>

      <!-- Sidebar Header -->
      <div class="sidebarHeader">
        <div class="sidebarLogoWrapper" style="background: ${n.primary};">
          <span style="font-weight: 800; font-size: 18px; color: #FFF;">${n.tradeName.charAt(0)}</span>
        </div>
        <div class="sidebarBrandInfo">
          <span class="sidebarBrandName" title="${n.tradeName}">${n.tradeName}</span>
          <span class="sidebarNicheBadge">${n.badge}</span>
        </div>
      </div>

      <!-- Navigation Items -->
      <nav class="sidebarNav">
        <button class="navItem ${activeTab === 'dashboard' ? 'navItemActive' : ''}" onclick="switchTab('dashboard')" id="nav-dashboard">
          <div class="navIconBox">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <span>Dashboard</span>
        </button>

        <button class="navItem ${activeTab === 'operations' ? 'navItemActive' : ''}" onclick="switchTab('operations')" id="nav-operations">
          <div class="navIconBox">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          </div>
          <span>Operações</span>
        </button>

        <button class="navItem ${activeTab === 'catalog' ? 'navItemActive' : ''}" onclick="switchTab('catalog')" id="nav-catalog">
          <div class="navIconBox">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </div>
          <span>Catálogo & Serviços</span>
        </button>

        <button class="navItem ${activeTab === 'billing' ? 'navItemActive' : ''}" onclick="switchTab('billing')" id="nav-billing">
          <div class="navIconBox">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
          </div>
          <span>Faturamento</span>
        </button>
      </nav>

      <!-- Help Card (Vision UI Component) -->
      <div class="sidebarHelpCard">
        <div class="helpIconBox">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0F1535" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        <div class="helpTitle">Precisa de ajuda?</div>
        <div class="helpSubtitle">Consulte a documentação ou acione o suporte</div>
        <a href="https://wa.me/5511999999999" target="_blank" rel="noopener noreferrer" class="helpCta">Falar com suporte</a>
      </div>

      <!-- Discrete Footer -->
      <div class="sidebarFooter">
        <a href="/cliente" class="sidebarDiscreteLink">
          <span>← Central OpenPage</span>
        </a>
        <a href="/" target="_blank" rel="noopener noreferrer" class="sidebarDiscreteLink">
          <span>Site da OpenPage ↗</span>
        </a>
      </div>
    </aside>

    <!-- MAIN CONTENT WRAPPER -->
    <main class="visionMain">

      <!-- TOPBAR (Node 580:3777 Figma) -->
      <header class="visionTopbar">
        <div class="topbarLeft">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <span class="breadcrumbItem">Páginas</span>
            <span class="breadcrumbItem">/</span>
            <span class="breadcrumbCurrent" id="topbar-breadcrumb-title">
              ${activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'operations' ? 'Operações' : activeTab === 'catalog' ? 'Catálogo & Serviços' : 'Faturamento & Cobrança'}
            </span>
          </nav>
          <h1 class="topbarTitle" id="topbar-main-title">
            ${activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'operations' ? 'Operações' : activeTab === 'catalog' ? 'Catálogo & Serviços' : 'Faturamento & Cobrança'}
          </h1>
        </div>

        <div class="topbarRight">
          <!-- Glass Search -->
          <div class="glassSearchWrapper">
            <svg class="glassSearchIcon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="glassSearchInput" placeholder="Buscar pedidos, itens ou clientes..." aria-label="Buscar">
          </div>

          <!-- Actions -->
          <div class="topbarActions">
            <!-- Operational Status -->
            <div class="statusBadge">
              <span class="statusDot"></span>
              <span>SaaS Operacional</span>
            </div>

            <!-- Language Switcher (4 locales) -->
            <div class="localeSwitcher" aria-label="Seletor de idioma">
              <button type="button" class="localeBtn ${locale === 'pt-br' ? 'localeBtnActive' : ''}" onclick="switchLocale('pt-br')">PT</button>
              <button type="button" class="localeBtn ${locale === 'en' ? 'localeBtnActive' : ''}" onclick="switchLocale('en')">EN</button>
              <button type="button" class="localeBtn ${locale === 'es' ? 'localeBtnActive' : ''}" onclick="switchLocale('es')">ES</button>
              <button type="button" class="localeBtn ${locale === 'fr-ca' ? 'localeBtnActive' : ''}" onclick="switchLocale('fr-ca')">FR</button>
            </div>

            <!-- Mobile Hamburger Toggle -->
            <button class="menuToggleBtn" type="button" onclick="toggleMobileSidebar()" aria-label="Abrir menu lateral">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      </header>

      <!-- ================================================================= -->
      <!-- TAB 1: DASHBOARD VIEW (FIGMA NODE 580:3777)                       -->
      <!-- ================================================================= -->
      <section id="view-dashboard" style="display: ${activeTab === 'dashboard' ? 'block' : 'none'};">
        
        <!-- ROW 1: 4 MINI STATS CARDS -->
        <div class="kpiGrid">
          <!-- Card 1: Faturamento -->
          <div class="kpiCard">
            <div class="kpiCardGlow"></div>
            <div class="kpiContent">
              <span class="kpiLabel">Faturamento Total</span>
              <div class="kpiValueRow">
                <span class="kpiValue">${n.kpis.revenue}</span>
                <span class="kpiTrend">${n.kpis.revenueTrend}</span>
              </div>
              <span class="kpiSubtitle">Faturamento acumulado</span>
            </div>
            <div class="kpiIconBox">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            </div>
          </div>

          <!-- Card 2: Atividade Hoje -->
          <div class="kpiCard">
            <div class="kpiCardGlow"></div>
            <div class="kpiContent">
              <span class="kpiLabel">${n.kpis.activityLabel}</span>
              <div class="kpiValueRow">
                <span class="kpiValue">${n.kpis.activity}</span>
                <span class="kpiTrend" style="color: #0075FF;">hoje</span>
              </div>
              <span class="kpiSubtitle">${n.kpis.activitySub}</span>
            </div>
            <div class="kpiIconBox">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
          </div>

          <!-- Card 3: Taxa de Conclusão -->
          <div class="kpiCard">
            <div class="kpiCardGlow"></div>
            <div class="kpiContent">
              <span class="kpiLabel">${n.kpis.rateLabel}</span>
              <div class="kpiValueRow">
                <span class="kpiValue">${n.kpis.rate}</span>
                <span class="kpiTrend">+2.5%</span>
              </div>
              <span class="kpiSubtitle">${n.kpis.rateSub}</span>
            </div>
            <div class="kpiIconBox">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
          </div>

          <!-- Card 4: Ticket Médio -->
          <div class="kpiCard">
            <div class="kpiCardGlow"></div>
            <div class="kpiContent">
              <span class="kpiLabel">${n.kpis.ticketLabel}</span>
              <div class="kpiValueRow">
                <span class="kpiValue">${n.kpis.ticket}</span>
                <span class="kpiTrend">+8.1%</span>
              </div>
              <span class="kpiSubtitle">${n.kpis.ticketSub}</span>
            </div>
            <div class="kpiIconBox">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
          </div>
        </div>

        <!-- ROW 2: WELCOME CARD + RADIAL SATISFACTION GAUGE -->
        <div class="welcomeGaugeGrid">
          <!-- Welcome Card -->
          <div class="welcomeCard">
            <div class="welcomeContent">
              <span class="welcomeBadge">Visão Geral Operacional</span>
              <h2 class="welcomeTitle">Bem-vindo de volta, <br><span style="color: ${n.secondary};">${n.tradeName}</span></h2>
              <p class="welcomeText">
                Seu sistema está operando a 100% de capacidade hoje. Acompanhe os fluxos e resultados em tempo real.
              </p>
              <button type="button" class="welcomeCta" onclick="switchTab('operations')">
                <span>Toque para gerenciar</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>

          <!-- Radial Satisfaction Gauge Card -->
          <div class="gaugeCard">
            <div class="gaugeHeader">
              <h3 style="font-size: 16px; font-weight: 700; color: #FFF;">Índice de Satisfação</h3>
              <p class="gaugeSubtitle">De todos os atendimentos e pedidos</p>
            </div>

            <div class="gaugeCircleWrapper">
              <svg class="gaugeSvg" viewBox="0 0 180 180">
                <circle class="gaugeTrack" cx="90" cy="90" r="70" />
                <circle class="gaugeProgress" cx="90" cy="90" r="70" stroke-dasharray="440" stroke-dashoffset="22" stroke="url(#gaugeGradient)" />
                <defs>
                  <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#0075FF" />
                    <stop offset="100%" stop-color="#2CD9FF" />
                  </linearGradient>
                </defs>
              </svg>
              <div class="gaugeCenterText">
                <span class="gaugeCenterPercent">95%</span>
                <span class="gaugeCenterLabel">Excelente</span>
              </div>
            </div>

            <div class="gaugeCardFooter">
              <div style="font-size: 12px; color: #A0AEC0;">0%</div>
              <div style="font-size: 13px; font-weight: 700; color: #FFF; background: rgba(255,255,255,0.06); padding: 4px 12px; border-radius: 8px;">NPS 95 • 4.9 ★★★★★</div>
              <div style="font-size: 12px; color: #A0AEC0;">100%</div>
            </div>
          </div>
        </div>

        <!-- ROW 3: CHARTS GRID (WEEKLY BAR CHART + SALES SPLINE CHART) -->
        <div class="chartsGrid">
          <!-- Active Users / Weekly Bar Chart -->
          <div class="chartCard">
            <div class="chartHeader">
              <div class="chartTitleGroup">
                <h3 class="chartTitle">Desempenho Semanal</h3>
                <div class="chartTrend">
                  <span style="color: #10B981;">(+23%)</span>
                  <span class="chartSubtitle" style="margin-top: 0;">mais que na última semana</span>
                </div>
              </div>
            </div>

            <!-- SVG Bars -->
            <div class="chartWrapper">
              <svg class="svgChart" viewBox="0 0 500 160">
                <line x1="40" y1="130" x2="480" y2="130" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4" />
                <line x1="40" y1="80" x2="480" y2="80" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4" />
                <line x1="40" y1="30" x2="480" y2="30" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4" />

                <!-- 7 Bars (Seg a Dom) -->
                <rect x="70" y="55" width="16" height="75" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="130" y="35" width="16" height="95" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="190" y="70" width="16" height="60" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="250" y="20" width="16" height="110" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="310" y="45" width="16" height="85" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="370" y="15" width="16" height="115" rx="8" fill="#FFFFFF" opacity="0.9" />
                <rect x="430" y="40" width="16" height="90" rx="8" fill="#FFFFFF" opacity="0.9" />

                <text x="78" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Seg</text>
                <text x="138" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Ter</text>
                <text x="198" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Qua</text>
                <text x="258" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Qui</text>
                <text x="318" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Sex</text>
                <text x="378" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Sáb</text>
                <text x="438" y="150" font-size="11" fill="#A0AEC0" text-anchor="middle">Dom</text>
              </svg>
            </div>

            <!-- Micro Progress Bars -->
            <div class="barChartMicroStats">
              <div class="microStatItem">
                <div class="microStatHeader">
                  <span class="microStatDot" style="background: #0075FF;"></span>
                  <span class="microStatLabel">Volume</span>
                </div>
                <span class="microStatValue">3.6K</span>
                <div class="microProgressBar"><div class="microProgressFill" style="width: 72%;"></div></div>
              </div>
              <div class="microStatItem">
                <div class="microStatHeader">
                  <span class="microStatDot" style="background: #2CD9FF;"></span>
                  <span class="microStatLabel">Cliques</span>
                </div>
                <span class="microStatValue">2.4M</span>
                <div class="microProgressBar"><div class="microProgressFill" style="width: 85%;"></div></div>
              </div>
              <div class="microStatItem">
                <div class="microStatHeader">
                  <span class="microStatDot" style="background: #E31A1A;"></span>
                  <span class="microStatLabel">Vendas</span>
                </div>
                <span class="microStatValue">R$ 18K</span>
                <div class="microProgressBar"><div class="microProgressFill" style="width: 65%;"></div></div>
              </div>
              <div class="microStatItem">
                <div class="microStatHeader">
                  <span class="microStatDot" style="background: #FFB547;"></span>
                  <span class="microStatLabel">Itens</span>
                </div>
                <span class="microStatValue">320</span>
                <div class="microProgressBar"><div class="microProgressFill" style="width: 54%;"></div></div>
              </div>
            </div>
          </div>

          <!-- Sales Overview / Area Spline Chart -->
          <div class="chartCard">
            <div class="chartHeader">
              <div class="chartTitleGroup">
                <h3 class="chartTitle">Visão Geral de Vendas</h3>
                <div class="chartTrend">
                  <span style="color: #10B981;">(+5%)</span>
                  <span class="chartSubtitle" style="margin-top: 0;">mais em 2026</span>
                </div>
              </div>
              <div class="periodSelector">
                <button type="button" class="periodBtn periodBtnActive">Mês</button>
                <button type="button" class="periodBtn">Semana</button>
                <button type="button" class="periodBtn">Ano</button>
              </div>
            </div>

            <div class="chartWrapper">
              <svg class="svgChart" viewBox="0 0 500 180">
                <defs>
                  <linearGradient id="salesGrad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#0075FF" stop-opacity="0.45" />
                    <stop offset="100%" stop-color="#0075FF" stop-opacity="0.0" />
                  </linearGradient>
                  <linearGradient id="salesGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#2CD9FF" stop-opacity="0.3" />
                    <stop offset="100%" stop-color="#2CD9FF" stop-opacity="0.0" />
                  </linearGradient>
                </defs>

                <!-- Grid lines -->
                <line x1="30" y1="140" x2="490" y2="140" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3" />
                <line x1="30" y1="90" x2="490" y2="90" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3" />
                <line x1="30" y1="40" x2="490" y2="40" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3" />

                <!-- Curve 1 Area -->
                <path d="M 40 120 Q 90 70, 150 90 T 260 40 T 370 70 T 480 30 L 480 140 L 40 140 Z" fill="url(#salesGrad1)" />
                <path d="M 40 120 Q 90 70, 150 90 T 260 40 T 370 70 T 480 30" fill="none" stroke="#0075FF" stroke-width="3" />

                <!-- Curve 2 Area -->
                <path d="M 40 135 Q 90 100, 150 115 T 260 80 T 370 95 T 480 65 L 480 140 L 40 140 Z" fill="url(#salesGrad2)" />
                <path d="M 40 135 Q 90 100, 150 115 T 260 80 T 370 95 T 480 65" fill="none" stroke="#2CD9FF" stroke-width="2.5" stroke-dasharray="4" />

                <!-- Months -->
                <text x="40" y="160" font-size="10" fill="#A0AEC0">Jan</text>
                <text x="100" y="160" font-size="10" fill="#A0AEC0">Fev</text>
                <text x="160" y="160" font-size="10" fill="#A0AEC0">Mar</text>
                <text x="220" y="160" font-size="10" fill="#A0AEC0">Abr</text>
                <text x="280" y="160" font-size="10" fill="#A0AEC0">Mai</text>
                <text x="340" y="160" font-size="10" fill="#A0AEC0">Jun</text>
                <text x="400" y="160" font-size="10" fill="#A0AEC0">Jul</text>
                <text x="470" y="160" font-size="10" fill="#A0AEC0">Ago</text>
              </svg>
            </div>

            <div class="chartLegend">
              <div class="chartLegendItem">
                <span class="chartLegendDot" style="background: #0075FF;"></span>
                <span>Receita 2026</span>
              </div>
              <div class="chartLegendItem">
                <span class="chartLegendDot" style="background: #2CD9FF;"></span>
                <span>Projeção Meta</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ROW 4: RECENT TABLE + OPERATIONAL TIMELINE -->
        <div class="tablesGrid">
          <!-- Recent Orders / Appointments Table -->
          <div class="tableCard">
            <div class="cardHeader">
              <div>
                <h3 class="cardHeaderTitle">Pedidos & Atendimentos Recentes</h3>
                <p class="cardHeaderSubtitle">30 finalizados este mês</p>
              </div>
              <div class="cardActions">
                <button type="button" class="btnPrimary" onclick="switchTab('catalog')">Ver Todos</button>
              </div>
            </div>

            <div class="tableWrapper">
              <table class="visionTable">
                <thead>
                  <tr>
                    <th>Item / Procedimento</th>
                    <th>Categoria</th>
                    <th>Valor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${n.catalog.map(item => `
                    <tr>
                      <td>
                        <div class="itemCell">
                          <div class="itemAvatar" style="background: ${n.primary};">${item.name.charAt(0)}</div>
                          <div class="itemInfo">
                            <span class="itemTitle">${item.name}</span>
                            <span class="itemSub">Código #00${item.id}</span>
                          </div>
                        </div>
                      </td>
                      <td><span style="color: #A0AEC0; font-size: 13px;">${item.category}</span></td>
                      <td><span class="itemPrice">${item.price}</span></td>
                      <td><span class="itemBadge" style="background: rgba(16, 185, 129, 0.15); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.3);">${item.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Connected Operational Timeline -->
          <div class="timelineCard">
            <div class="cardHeader">
              <div>
                <h3 class="cardHeaderTitle">Linha do Tempo Operacional</h3>
                <p class="cardHeaderSubtitle">+19% este mês</p>
              </div>
            </div>

            <div class="timelineWrapper">
              ${n.timeline.map((event, idx) => `
                <div class="timelineItem">
                  <div class="timelineIconWrapper" style="border-color: ${event.color}; color: ${event.color};">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div class="timelineContent">
                    <div class="timelineTitle">${event.title}</div>
                    <div class="timelineTime">${event.time}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

      </section>

      <!-- ================================================================= -->
      <!-- TAB 2: OPERATIONS VIEW (KANBAN OR APPOINTMENTS AGENDAMENTO)       -->
      <!-- ================================================================= -->
      <section id="view-operations" style="display: ${activeTab === 'operations' ? 'block' : 'none'};">
        <div class="operationsContainer">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
            <div>
              <h2 style="font-size: 20px; font-weight: 700; color: #FFF;">
                ${n.isOrderType ? 'Gestão de Comandas & Cozinha' : 'Agenda de Atendimentos & Consultas'}
              </h2>
              <p style="font-size: 13px; color: #A0AEC0; margin-top: 2px;">
                ${n.isOrderType ? 'Controle o fluxo operacional das comandas em tempo real.' : 'Controle horários, clientes e profissionais com confirmação em tempo real.'}
              </p>
            </div>
            <button type="button" class="btnPrimary" style="background: var(--vision-brand-gradient);">
              ${n.isOrderType ? '+ Nova Comanda' : '+ Novo Agendamento'}
            </button>
          </div>

          ${n.isOrderType ? `
            <!-- KANBAN BOARD -->
            <div class="kanbanBoard">
              <div class="kanbanColumn">
                <div class="kanbanHeader">
                  <span>1. Recebidos</span>
                  <span style="background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 9999px; font-size: 11px;">1</span>
                </div>
                <div class="orderCard">
                  <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 13px;">
                    <span>#042 • Marina Souza</span>
                    <span style="color: #0075FF;">Mesa 03</span>
                  </div>
                  <div style="font-size: 12px; color: #A0AEC0; margin: 8px 0;">2x Cappuccino Italiano, 1x Croissant</div>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
                    <strong style="color: #FFF; font-size: 14px;">R$ 44,00</strong>
                    <button type="button" class="btnPrimary" style="padding: 4px 10px; font-size: 11px;">Iniciar Preparo →</button>
                  </div>
                </div>
              </div>

              <div class="kanbanColumn">
                <div class="kanbanHeader">
                  <span>2. Em Preparo</span>
                  <span style="background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 9999px; font-size: 11px;">1</span>
                </div>
                <div class="orderCard">
                  <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 13px;">
                    <span>#041 • Rodrigo Silva</span>
                    <span style="color: #0075FF;">Balcão</span>
                  </div>
                  <div style="font-size: 12px; color: #A0AEC0; margin: 8px 0;">1x Espresso Duplo Fazenda</div>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
                    <strong style="color: #FFF; font-size: 14px;">R$ 14,00</strong>
                    <button type="button" class="btnPrimary" style="padding: 4px 10px; font-size: 11px;">Pronto →</button>
                  </div>
                </div>
              </div>

              <div class="kanbanColumn">
                <div class="kanbanHeader">
                  <span>3. Pronto p/ Entrega</span>
                  <span style="background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 9999px; font-size: 11px;">1</span>
                </div>
                <div class="orderCard">
                  <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 13px;">
                    <span>#040 • Beatriz Lima</span>
                    <span style="color: #0075FF;">Mesa 07</span>
                  </div>
                  <div style="font-size: 12px; color: #A0AEC0; margin: 8px 0;">1x Cold Brew Canela</div>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
                    <strong style="color: #FFF; font-size: 14px;">R$ 18,00</strong>
                    <button type="button" class="btnPrimary" style="padding: 4px 10px; font-size: 11px;">Concluir</button>
                  </div>
                </div>
              </div>

              <div class="kanbanColumn">
                <div class="kanbanHeader">
                  <span>4. Concluídos</span>
                  <span style="background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 9999px; font-size: 11px;">12</span>
                </div>
                <div class="orderCard" style="opacity: 0.75;">
                  <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 13px;">
                    <span>#039 • Felipe Ramos</span>
                    <span style="color: #10B981;">Pago</span>
                  </div>
                  <div style="font-size: 12px; color: #A0AEC0; margin: 6px 0;">2x Espresso, 1x Torta Brownie</div>
                  <strong style="color: #FFF; font-size: 13px;">R$ 48,00</strong>
                </div>
              </div>
            </div>
          ` : `
            <!-- SCHEDULING TIMELINE TABLE -->
            <div class="tableCard">
              <div class="tableWrapper">
                <table class="visionTable">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Horário</th>
                      <th>Procedimento / Serviço</th>
                      <th>Profissional</th>
                      <th>Valor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <div class="itemCell">
                          <div class="itemAvatar" style="background: ${n.primary};">L</div>
                          <div class="itemInfo">
                            <span class="itemTitle">Lucas Oliveira</span>
                            <span class="itemSub">(11) 98452-1190</span>
                          </div>
                        </div>
                      </td>
                      <td><span style="color: #FFF; font-weight: 600;">14:30 (Hoje)</span></td>
                      <td><span style="color: #A0AEC0;">${n.catalog[0].name}</span></td>
                      <td><span style="color: #FFF;">Dr(a). Principal</span></td>
                      <td><span class="itemPrice">${n.catalog[0].price}</span></td>
                      <td><span class="itemBadge" style="background: rgba(16,185,129,0.2); color: #10B981; border: 1px solid rgba(16,185,129,0.4);">Confirmado</span></td>
                    </tr>
                    <tr>
                      <td>
                        <div class="itemCell">
                          <div class="itemAvatar" style="background: ${n.primary};">G</div>
                          <div class="itemInfo">
                            <span class="itemTitle">Gabriel Mendes</span>
                            <span class="itemSub">(11) 97120-8844</span>
                          </div>
                        </div>
                      </td>
                      <td><span style="color: #FFF; font-weight: 600;">15:15 (Hoje)</span></td>
                      <td><span style="color: #A0AEC0;">${n.catalog[1].name}</span></td>
                      <td><span style="color: #FFF;">Equipe Sênior</span></td>
                      <td><span class="itemPrice">${n.catalog[1].price}</span></td>
                      <td><span class="itemBadge" style="background: rgba(0,117,255,0.2); color: #0075FF; border: 1px solid rgba(0,117,255,0.4);">Aguardando</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          `}
        </div>
      </section>

      <!-- ================================================================= -->
      <!-- TAB 3: CATALOG & SERVICES VIEW (FIGMA NODE 580:3399)              -->
      <!-- ================================================================= -->
      <section id="view-catalog" style="display: ${activeTab === 'catalog' ? 'block' : 'none'};">
        <div class="tableCard">
          <div class="cardHeader">
            <div>
              <h2 class="cardHeaderTitle">Catálogo Oficial de Itens & Serviços</h2>
              <p class="cardHeaderSubtitle">Gerencie preços, disponibilidade e categorias do seu nicho</p>
            </div>
            <div class="cardActions">
              <button type="button" class="btnPrimary" style="background: var(--vision-brand-gradient);">
                + Adicionar Item
              </button>
            </div>
          </div>

          <div class="tableWrapper">
            <table class="visionTable">
              <thead>
                <tr>
                  <th>Item / Nome</th>
                  <th>Categoria</th>
                  <th>Preço Unitário</th>
                  <th>Disponibilidade</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${n.catalog.map(item => `
                  <tr>
                    <td>
                      <div class="itemCell">
                        <div class="itemAvatar" style="background: ${n.primary};">${item.name.charAt(0)}</div>
                        <div class="itemInfo">
                          <span class="itemTitle">${item.name}</span>
                          <span class="itemSub">SKU-00${item.id}</span>
                        </div>
                      </div>
                    </td>
                    <td><span style="color: #A0AEC0; font-size: 13px;">${item.category}</span></td>
                    <td><span class="itemPrice">${item.price}</span></td>
                    <td><span class="itemBadge" style="background: rgba(16, 185, 129, 0.15); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.3);">${item.status}</span></td>
                    <td>
                      <button type="button" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: #FFF; padding: 4px 10px; border-radius: 6px; font-size: 11px; cursor: pointer;">Editar</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ================================================================= -->
      <!-- TAB 4: BILLING VIEW (FIGMA NODE 580:3007)                         -->
      <!-- ================================================================= -->
      <section id="view-billing" style="display: ${activeTab === 'billing' ? 'block' : 'none'};">
        <div class="billingContainer">
          
          <div class="billingTopGrid">
            <!-- Corporate Holographic Credit Card -->
            <div class="creditCard" style="background: linear-gradient(135deg, rgba(6, 11, 40, 0.95) 0%, rgba(10, 14, 35, 0.95) 100%), linear-gradient(81.62deg, ${n.primary} 2.25%, ${n.secondary} 79.87%);">
              <div class="cardChipWrapper">
                <div class="cardChip"></div>
                <span class="cardBrand">VISION PLATINUM</span>
              </div>
              <div class="cardNumber">7812 2139 0823 7916</div>
              <div class="cardFooter">
                <div>
                  <span class="cardLabel">Titular da Conta</span>
                  <span class="cardHolder">${n.tradeName.toUpperCase()}</span>
                </div>
                <div>
                  <span class="cardLabel">Expira em</span>
                  <span class="cardHolder">05/29</span>
                </div>
              </div>
            </div>

            <!-- Invoices List Card -->
            <div class="invoicesCard">
              <div class="invoicesHeader">
                <h3 style="font-size: 16px; font-weight: 700; color: #FFF;">Faturas & Recibos</h3>
                <button type="button" class="btnPrimary" style="padding: 4px 12px; font-size: 11px;">Ver Todas</button>
              </div>
              <div class="invoicesList">
                <div class="invoiceItem">
                  <div>
                    <div style="font-weight: 700; font-size: 13px; color: #FFF;">Fatura #MS-415646</div>
                    <div style="font-size: 11px; color: #A0AEC0;">01 de Março, 2026</div>
                  </div>
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <strong style="color: #FFF; font-size: 13px;">R$ 1.800,00</strong>
                    <span style="font-size: 12px; color: #0075FF; cursor: pointer; font-weight: 600;">PDF ↗</span>
                  </div>
                </div>
                <div class="invoiceItem">
                  <div>
                    <div style="font-weight: 700; font-size: 13px; color: #FFF;">Fatura #MS-415645</div>
                    <div style="font-size: 11px; color: #A0AEC0;">01 de Fevereiro, 2026</div>
                  </div>
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <strong style="color: #FFF; font-size: 13px;">R$ 1.800,00</strong>
                    <span style="font-size: 12px; color: #0075FF; cursor: pointer; font-weight: 600;">PDF ↗</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Payment Methods & Transaction History -->
          <div class="billingBottomGrid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px;">
            <!-- Payment Methods Card -->
            <div class="paymentMethodsCard">
              <h3 style="font-size: 16px; font-weight: 700; color: #FFF; margin-bottom: 16px;">Métodos de Pagamento Aceitos</h3>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div style="padding: 14px; border-radius: 12px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 10px;">
                  <span style="font-size: 20px;">💳</span>
                  <div>
                    <div style="font-size: 12px; font-weight: 700; color: #FFF;">Mastercard **** 7916</div>
                    <div style="font-size: 11px; color: #A0AEC0;">Principal</div>
                  </div>
                </div>
                <div style="padding: 14px; border-radius: 12px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 10px;">
                  <span style="font-size: 20px;">⚡</span>
                  <div>
                    <div style="font-size: 12px; font-weight: 700; color: #FFF;">Pix Instantâneo</div>
                    <div style="font-size: 11px; color: #10B981;">Ativo</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Transaction History -->
            <div class="paymentMethodsCard">
              <h3 style="font-size: 16px; font-weight: 700; color: #FFF; margin-bottom: 16px;">Histórico de Transações</h3>
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06);">
                  <div>
                    <div style="font-size: 13px; font-weight: 700; color: #FFF;">Servidor & Nuvem Vercel</div>
                    <div style="font-size: 11px; color: #A0AEC0;">27 Março 2026, 12:30</div>
                  </div>
                  <strong style="color: #E53E3E; font-size: 13px;">- R$ 120,00</strong>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0;">
                  <div>
                    <div style="font-size: 13px; font-weight: 700; color: #FFF;">Recebimento de Comandas / Serviços</div>
                    <div style="font-size: 11px; color: #A0AEC0;">27 Março 2026, 14:00</div>
                  </div>
                  <strong style="color: #10B981; font-size: 13px;">+ R$ 2.450,00</strong>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

    </main>
  </div>

  <!-- Interactive JavaScript -->
  <script>
    function switchTab(tabId) {
      const views = ['dashboard', 'operations', 'catalog', 'billing'];
      views.forEach(v => {
        const el = document.getElementById('view-' + v);
        if (el) el.style.display = (v === tabId) ? 'block' : 'none';
        const nav = document.getElementById('nav-' + v);
        if (nav) {
          if (v === tabId) nav.classList.add('navItemActive');
          else nav.classList.remove('navItemActive');
        }
      });
      const tabSelect = document.getElementById('qa-tab-select');
      if (tabSelect) tabSelect.value = tabId;

      const titles = {
        dashboard: 'Dashboard',
        operations: 'Operações',
        catalog: 'Catálogo & Serviços',
        billing: 'Faturamento & Cobrança'
      };
      document.getElementById('topbar-breadcrumb-title').innerText = titles[tabId] || 'Dashboard';
      document.getElementById('topbar-main-title').innerText = titles[tabId] || 'Dashboard';
    }

    function switchNiche(nicheKey) {
      window.location.href = '?niche=' + nicheKey + '&tab=' + (document.getElementById('qa-tab-select').value || 'dashboard');
    }

    function switchLocale(loc) {
      document.querySelectorAll('.localeBtn').forEach(b => b.classList.remove('localeBtnActive'));
      event.target.classList.add('localeBtnActive');
    }

    function toggleMobileSidebar() {
      const sb = document.getElementById('vision-sidebar');
      const bd = document.getElementById('mobile-backdrop');
      if (sb.classList.contains('drawerOpen')) {
        sb.classList.remove('drawerOpen');
        bd.classList.remove('backdropOpen');
      } else {
        sb.classList.add('drawerOpen');
        bd.classList.add('backdropOpen');
      }
    }
  </script>
</body>
</html>
`;
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const niche = parsedUrl.query.niche || 'coffee_shop';
  const tab = parsedUrl.query.tab || 'dashboard';
  const locale = parsedUrl.query.locale || 'pt-br';

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderHtml(niche, tab, locale));
});

server.listen(PORT, () => {
  console.log(`Vision UI Showcase running at http://localhost:${PORT}`);
});
