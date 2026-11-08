import { BusinessNiche, NicheDefinition } from './types';

export const NICHES: Record<BusinessNiche, NicheDefinition> = {
  barbershop: {
    type: 'barbershop',
    title: 'Barbearia Premium',
    category: 'Beleza & Cuidados Masculinos',
    headline: 'Gestão Completa de Cortes, Barbas, Barbeiros e Faturamento',
    description: 'Controle de agenda em tempo real, comissão por profissional, cálculo de buffer entre atendimentos e histórico de clientes.',
    icon: 'Scissors',
    defaultModules: ['scheduling', 'staff', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Serviços de Barbearia',
    defaultStaffLabel: 'Equipe de Barbeiros',
    defaultPalette: {
      primary: '#14263D',
      secondary: '#1E3A5F',
      accent: '#E8D8BE',
      surface: '#0B1522',
      text: '#FFFFFF',
    },
    sampleItems: [
      { name: 'Corte Degradê & Freestyle', category: 'Cabelo', priceCents: 6500, description: 'Corte com acabamento refinado na navalha e finalização com pomada matte.', durationOrOptions: 45 },
      { name: 'Barba Terapia com Toalha Quente', category: 'Barba', priceCents: 5000, description: 'Alinhamento na navalha, massagem facial e óleos essenciais hidratantes.', durationOrOptions: 35 },
      { name: 'Combo Nobre (Corte + Barba + Sobrancelha)', category: 'Combos', priceCents: 10500, description: 'Experiência completa de cuidado pessoal com café ou cerveja artesanal cortesia.', durationOrOptions: 75 },
      { name: 'Camuflagem de Fios Brancos', category: 'Tratamentos', priceCents: 5500, description: 'Pigmentação sutil para redução natural do aspecto grisalho.', durationOrOptions: 30 },
    ],
    sampleStaff: [
      { name: 'Marcos Silveira', roleTitle: 'Barbeiro Master & Visagista', specialties: 'Degradê americano, Barboterapia, Navalhado' },
      { name: 'Gabriel Santana', roleTitle: 'Especialista em Cortes Clássicos', specialties: 'Pompadour, Barba lenhador, Freestyle' },
    ],
  },

  coffee_shop: {
    type: 'coffee_shop',
    title: 'Cafeteria Especial',
    category: 'Alimentos & Bebidas Especiais',
    headline: 'Cardápio Digital, Pedidos em Balcão/Takeout e Pipeline de Cozinha',
    description: 'Gestão visual de pedidos recebidos, preparando e prontos, controle de variações (leites vegetais, xaropes, tamanhos) e faturamento diário.',
    icon: 'Coffee',
    defaultModules: ['catalog', 'orders', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Cardápio de Bebidas & Comidas',
    defaultStaffLabel: 'Baristas & Atendimento',
    defaultPalette: {
      primary: '#2B1810',
      secondary: '#4A2E1F',
      accent: '#D4A373',
      surface: '#1A0F0A',
      text: '#FAEDCD',
    },
    sampleItems: [
      { name: 'Flat White com Grãos Especiais', category: 'Cafés Quentes', priceCents: 1800, description: 'Double shot de espresso extraído de microlote da Serra da Mantiqueira com leite vaporizado sedoso.', durationOrOptions: ['Leite Integral', 'Leite de Aveia (+R$ 4)', 'Descafeinado'] },
      { name: 'Iced Vanilla Cold Brew', category: 'Cafés Gelados', priceCents: 2200, description: 'Café infusionado a frio por 18 horas, toque de baunilha de Madagascar e gelo esférico.', durationOrOptions: ['Sem Açúcar', 'Dose Extra de Café'] },
      { name: 'Croissant Artesanal de Manteiga Francesa', category: 'Panificação', priceCents: 1600, description: 'Massa folhada fermentada lentamente por 72 horas, crocante por fora e macia por dentro.', durationOrOptions: ['Puro', 'Aquecido na chapa', 'Com geleia de frutas vermelhas (+R$ 5)'] },
      { name: 'Toast de Cogumelos & Queijo de Cabra', category: 'Brunch', priceCents: 2800, description: 'Pão de fermentação natural tostado no azeite, mix de cogumelos salteados e redução balsâmica.', durationOrOptions: ['Padrão', 'Adicionar ovo pochê (+R$ 4)'] },
    ],
  },

  restaurant: {
    type: 'restaurant',
    title: 'Restaurante & Gastronomia',
    category: 'Restaurantes & Bares',
    headline: 'Cardápio Completo, Gestão de Mesas, Comandas e Cozinha (KDS)',
    description: 'Gestão ágil de pratos por categoria, opcionais por item, controle de consumo no salão e para viagem, além de ticket médio.',
    icon: 'Utensils',
    defaultModules: ['catalog', 'orders', 'tables', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Cardápio & Pratos',
    defaultStaffLabel: 'Equipe de Salão & Cozinha',
    defaultPalette: {
      primary: '#1A1C20',
      secondary: '#2C3038',
      accent: '#C59B27',
      surface: '#121417',
      text: '#F5F5F7',
    },
    sampleItems: [
      { name: 'Risoto de Frutos do Mar & Açafrão', category: 'Pratos Principais', priceCents: 7800, description: 'Arroz arbóreo italiano com camarões grelhados, lulas tenras, polvo e infusão de açafrão espanhol.', durationOrOptions: ['Ponto Al Dente', 'Sem Mariscos'] },
      { name: 'Bife Ancho Angus com Mousseline de Mandioquinha', category: 'Carnes Nobres', priceCents: 8900, description: 'Corte alto de 350g grelhado na brasa ao chimichurri fresco e farofa crocante de panko.', durationOrOptions: ['Ponto Menos', 'Ao Ponto', 'Ponto Mais'] },
      { name: 'Carpaccio Clássico com Alcaparras & Grana Padano', category: 'Entradas', priceCents: 4600, description: 'Lâminas ultrafinas de filé mignon, molho dijonese, alcaparras crocantes e torradas finas.', durationOrOptions: [] },
      { name: 'Tiramisù Tradicional com Mascarpone Italiano', category: 'Sobremesas', priceCents: 3200, description: 'Biscoitos savoiardi embebidos em espresso forte, creme aveludado de mascarpone e cacau 100%.', durationOrOptions: [] },
    ],
  },

  dentist: {
    type: 'dentist',
    title: 'Consultório Odontológico',
    category: 'Saúde & Odontologia',
    headline: 'Agenda Clínica, Procedimentos, Confirmação de Consultas e Pacientes',
    description: 'Agendamento pontual por dentista, bloqueio de horários para cirurgias, lembretes de retorno e histórico de atendimentos.',
    icon: 'Stethoscope',
    defaultModules: ['scheduling', 'staff', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Procedimentos Clínicos',
    defaultStaffLabel: 'Corpo Clínico (Dentistas)',
    defaultPalette: {
      primary: '#0B2545',
      secondary: '#134074',
      accent: '#8DA9C4',
      surface: '#071526',
      text: '#EEF4F8',
    },
    sampleItems: [
      { name: 'Consulta Diagnóstica & Checkup Digital', category: 'Prevenção', priceCents: 20000, description: 'Avaliação clínica minuciosa com câmera intraoral e plano de tratamento personalizado.', durationOrOptions: 40 },
      { name: 'Profilaxia com Ultrassom & Jato de Bicarbonato', category: 'Higiene', priceCents: 25000, description: 'Remoção de cálculo dental, polimento coronário e aplicação tópica de flúor bioativo.', durationOrOptions: 45 },
      { name: 'Clareamento Dental a Laser em Consultório', category: 'Estética', priceCents: 75000, description: 'Sessão intensiva de clareamento com barreira gengival protetora e resultado imediato.', durationOrOptions: 60 },
      { name: 'Manutenção Ortodôntica Preventiva', category: 'Ortodontia', priceCents: 18000, description: 'Ajuste de arcos, ativação de forças e avaliação periódica da evolução dentária.', durationOrOptions: 30 },
    ],
    sampleStaff: [
      { name: 'Dra. Camila Vasconcellos', roleTitle: 'Cirurgiã-Dentista (CRO-SP 114820)', specialties: 'Ortodontia, Estética Dental, Reabilitação' },
      { name: 'Dr. Rodrigo Mendes', roleTitle: 'Especialista em Implantodontia', specialties: 'Cirurgia Oral, Implantes, Prótese Fixa' },
    ],
  },

  clinic: {
    type: 'clinic',
    title: 'Clínica Integrada de Saúde',
    category: 'Saúde & Bem-Estar',
    headline: 'Agenda por Especialidade, Salas de Atendimento e Pacientes',
    description: 'Controle de consultas por profissional e sala, tempos diferenciados de primeira consulta versus retorno, e métricas de comparecimento.',
    icon: 'Activity',
    defaultModules: ['scheduling', 'staff', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Consultas por Especialidade',
    defaultStaffLabel: 'Especialistas & Terapeutas',
    defaultPalette: {
      primary: '#113537',
      secondary: '#1D5B5E',
      accent: '#7AC29A',
      surface: '#0A2022',
      text: '#F2FAF6',
    },
    sampleItems: [
      { name: 'Consulta em Clínica Geral & Medicina Integrativa', category: 'Medicina', priceCents: 28000, description: 'Atendimento humanizado, solicitação de exames de rotina e direcionamento preventivo.', durationOrOptions: 45 },
      { name: 'Sessão de Fisioterapia & Reabilitação Funcional', category: 'Fisioterapia', priceCents: 16000, description: 'Avaliação postural, terapia manual e exercícios terapêuticos direcionados.', durationOrOptions: 50 },
      { name: 'Consulta Nutricional com Bioimpedância Tetrapolar', category: 'Nutrição', priceCents: 22000, description: 'Análise de composição corporal completa e plano alimentar personalizado.', durationOrOptions: 60 },
      { name: 'Sessão de Psicoterapia Breve Individual', category: 'Psicologia', priceCents: 19000, description: 'Atendimento psicológico clínico baseado em evidências e sigilo ético absoluto.', durationOrOptions: 50 },
    ],
    sampleStaff: [
      { name: 'Dr. Leonardo Braga', roleTitle: 'Médico Clínico Geral (CRM-SP 189204)', specialties: 'Medicina Preventiva, Check-up, Longevidade' },
      { name: 'Dra. Larissa Toledo', roleTitle: 'Nutricionista Clínica & Esportiva', specialties: 'Emagrecimento Saudável, Reeducação, Performance' },
    ],
  },

  clothing_store: {
    type: 'clothing_store',
    title: 'Boutique & Loja de Roupas',
    category: 'Varejo de Moda & Vestuário',
    headline: 'Catálogo de Coleções, Grade de Tamanhos/Cores, Estoque e Pedidos WhatsApp',
    description: 'Gestão visual de peças por coleção, variações de grade (PP a GG / cores), controle básico de estoque por variante e botão de compra direta via WhatsApp.',
    icon: 'ShoppingBag',
    defaultModules: ['catalog', 'variants', 'orders', 'customers', 'analytics'],
    defaultServicesOrProductsLabel: 'Catálogo de Roupas & Acessórios',
    defaultStaffLabel: 'Consultores de Moda & Atendimento',
    defaultPalette: {
      primary: '#1E1A24',
      secondary: '#362E40',
      accent: '#E0B589',
      surface: '#141118',
      text: '#F7F4FA',
    },
    sampleItems: [
      { name: 'Blazer Estruturado em Alfaiataria Italiana', category: 'Casacos & Blazers', priceCents: 38900, description: 'Peça nobre com corte acinturado, forro em cetim e botões em madrepérola natural.', durationOrOptions: ['Tamanho P / Preto', 'Tamanho M / Preto', 'Tamanho G / Off-White'] },
      { name: 'Camisa 100% Linho Puro Amaciado', category: 'Camisaria', priceCents: 24900, description: 'Tecido respirável de alta gramatura com caimento impecável para dias quentes e noites elegantes.', durationOrOptions: ['Tamanho M / Areia', 'Tamanho G / Areia', 'Tamanho M / Azul Sereno'] },
      { name: 'Vestido Midi Fluido com Fenda Lateral', category: 'Vestidos', priceCents: 32000, description: 'Silhueta elegante em viscose sustentável, decote sutil em V e acabamento artesanal.', durationOrOptions: ['Tamanho P / Terracota', 'Tamanho M / Terracota'] },
      { name: 'Calça Wide Leg em Sarja com Cintura Alta', category: 'Calças', priceCents: 21900, description: 'Modelagem moderna que alonga a silhueta, bolsos frontais funcionais e barra limpa.', durationOrOptions: ['Tamanho 38 / Cru', 'Tamanho 40 / Cru', 'Tamanho 42 / Cru'] },
    ],
  },
};

export function getNicheDefinition(type: BusinessNiche): NicheDefinition {
  return NICHES[type] || NICHES.barbershop;
}
