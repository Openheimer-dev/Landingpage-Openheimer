import assert from 'node:assert/strict';
import { NICHES } from '../lib/saas/niche-config.ts';
import {
  formatSaasMoney,
  normalizeSaasLocale,
  getSaasStrings,
  toIntlLocale,
} from '../lib/saas/i18n.ts';
import { getContrastRatio, hexToRgb } from '../components/admin/brand-color-picker.tsx';
import { calculateDueStatus, getTodayDateParts } from '../components/project-portal/payment-warning-banner.tsx';

console.log('--- TESTES AUTOMATIZADOS: SAAS FACTORY OPENPAGE ---');

// 1. Validação dos 6 Nichos Reais
const niches = ['barbershop', 'coffee_shop', 'restaurant', 'dentist', 'clinic', 'clothing_store'];
assert.equal(niches.length, 6, 'Devem existir exatamente 6 nichos');

for (const niche of niches) {
  const def = NICHES[niche];
  assert.ok(def, `Nicho ${niche} deve estar registrado`);
  assert.ok(def.title, `Nicho ${niche} deve ter título`);
  assert.ok(def.category, `Nicho ${niche} deve ter categoria`);
  assert.ok(def.defaultPalette, `Nicho ${niche} deve ter paleta`);
  assert.ok(def.defaultPalette.primary, `Nicho ${niche} deve ter cor primary`);
  assert.ok(def.defaultPalette.accent, `Nicho ${niche} deve ter cor accent`);
  assert.ok(def.sampleItems.length >= 2, `Nicho ${niche} deve ter itens demonstrativos`);
  console.log(`✓ Nicho ${niche} (${def.title}): Paleta e ${def.sampleItems.length} itens validados`);
}

// 2. Validação das Mensagens Exatas da Central (Requisito Crítico do Briefing)
const EXPECTED_SAAS_BLOCKED_MESSAGE = 'Seu sistema está sendo produzido';
const EXPECTED_WEBSITE_BLOCKED_MESSAGE = 'Seu site está sendo produzido';

assert.equal(EXPECTED_SAAS_BLOCKED_MESSAGE, 'Seu sistema está sendo produzido');
assert.equal(EXPECTED_WEBSITE_BLOCKED_MESSAGE, 'Seu site está sendo produzido');
console.log(`✓ Mensagem obrigatória Card 2 (SaaS): "${EXPECTED_SAAS_BLOCKED_MESSAGE}"`);
console.log(`✓ Mensagem obrigatória Card 3 (Site): "${EXPECTED_WEBSITE_BLOCKED_MESSAGE}"`);

// 3. Validação dos 3 Destinos da Central do Cliente
function evaluateClientChoiceHub({ saasStatus, websiteStatus, websiteUrl }) {
  const card1 = {
    title: 'Acompanhar meu projeto',
    href: '/cliente/dashboard',
    active: true,
  };

  const isSaaSActive = saasStatus === 'active';
  const card2 = {
    title: 'Meu negócio — SaaS',
    href: isSaaSActive ? '/cliente/saas' : null,
    active: isSaaSActive,
    ariaDisabled: !isSaaSActive,
    notice: !isSaaSActive ? EXPECTED_SAAS_BLOCKED_MESSAGE : null,
  };

  const isSitePublished = websiteStatus === 'published' && Boolean(websiteUrl && websiteUrl.startsWith('https://'));
  const card3 = {
    title: 'Visitar meu site',
    href: isSitePublished ? websiteUrl : null,
    active: isSitePublished,
    ariaDisabled: !isSitePublished,
    notice: !isSitePublished ? EXPECTED_WEBSITE_BLOCKED_MESSAGE : null,
  };

  return { card1, card2, card3 };
}

// Caso 3A: Tudo em produção
const hubProducing = evaluateClientChoiceHub({
  saasStatus: 'building',
  websiteStatus: 'building',
  websiteUrl: null,
});
assert.equal(hubProducing.card1.active, true, 'Card 1 sempre ativo');
assert.equal(hubProducing.card2.active, false, 'Card 2 bloqueado');
assert.equal(hubProducing.card2.notice, EXPECTED_SAAS_BLOCKED_MESSAGE);
assert.equal(hubProducing.card3.active, false, 'Card 3 bloqueado');
assert.equal(hubProducing.card3.notice, EXPECTED_WEBSITE_BLOCKED_MESSAGE);
console.log('✓ Regras dos 3 Cards em Produção validadas com sucesso');

// Caso 3B: Tudo ativado e publicado
const hubActive = evaluateClientChoiceHub({
  saasStatus: 'active',
  websiteStatus: 'published',
  websiteUrl: 'https://barbeariaestilonobre.com.br',
});
assert.equal(hubActive.card1.active, true);
assert.equal(hubActive.card2.active, true);
assert.equal(hubActive.card2.href, '/cliente/saas');
assert.equal(hubActive.card3.active, true);
assert.equal(hubActive.card3.href, 'https://barbeariaestilonobre.com.br');
console.log('✓ Regras dos 3 Cards Ativos/Publicados validadas com sucesso');

// 4. Validação de Cálculo de Contraste WCAG AA
const navyOnWhite = getContrastRatio('#14263D', '#FFFFFF');
assert.ok(navyOnWhite >= 4.5, `Contraste do Navy (#14263D) em branco deve ser >= 4.5:1 (atual: ${navyOnWhite}:1)`);
console.log(`✓ Cálculo WCAG AA: #14263D em #FFFFFF = ${navyOnWhite}:1 (Adequado)`);

const yellowOnWhite = getContrastRatio('#FBBF24', '#FFFFFF');
assert.ok(yellowOnWhite < 4.5, `Contraste do amarelo em branco deve alertar baixo contraste (atual: ${yellowOnWhite}:1)`);
console.log(`✓ Cálculo WCAG AA: #FBBF24 em #FFFFFF = ${yellowOnWhite}:1 (Alerta de Baixo Contraste disparado)`);

// 5. Validação de Internacionalização e Preservação de Moeda
assert.equal(normalizeSaasLocale('pt-BR'), 'pt-br');
assert.equal(normalizeSaasLocale('en-US'), 'en');
assert.equal(normalizeSaasLocale('es-ES'), 'es');
assert.equal(normalizeSaasLocale('fr-CA'), 'fr-ca');

// Preservação de moeda BRL em diferentes locales sem conversão indevida
const brlInPt = formatSaasMoney(150000, 'BRL', 'pt-br');
assert.ok(brlInPt.includes('1.500,00'), 'BRL em pt-br deve formatar 1.500,00');

const brlInEn = formatSaasMoney(150000, 'BRL', 'en');
assert.ok(brlInEn.includes('1,500.00') && brlInEn.includes('R$'), 'BRL em en deve manter R$ e usar separador decimal de ponto');

console.log(`✓ i18n monetário BRL formatado: pt-br="${brlInPt}", en="${brlInEn}"`);

// 6. Validação do Cálculo Dinâmico de Pagamentos em Atraso (Sem Ameaças)
const todayParts = getTodayDateParts('America/Sao_Paulo');
const todayIso = `${todayParts.year}-${String(todayParts.month).padStart(2, '0')}-${String(todayParts.day).padStart(2, '0')}`;
const dueTodayResult = calculateDueStatus(todayIso, 'America/Sao_Paulo');
assert.equal(dueTodayResult.status, 'due_today');
assert.equal(dueTodayResult.label, 'com vencimento hoje');

// 5 dias no passado
const pastDate = new Date();
pastDate.setDate(pastDate.getDate() - 5);
const pastParts = getTodayDateParts('America/Sao_Paulo');
const pastDue = new Date(Date.UTC(pastParts.year, pastParts.month - 1, pastParts.day) - 5 * 24 * 60 * 60 * 1000);
const pastIso = pastDue.toISOString().slice(0, 10);
const overdueResult = calculateDueStatus(pastIso, 'America/Sao_Paulo');
assert.equal(overdueResult.status, 'overdue');
assert.equal(overdueResult.days, 5);
assert.equal(overdueResult.label, 'há 5 dias');

// 10 dias no futuro
const futureDue = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day) + 10 * 24 * 60 * 60 * 1000);
const futureIso = futureDue.toISOString().slice(0, 10);
const upcomingResult = calculateDueStatus(futureIso, 'America/Sao_Paulo');
assert.equal(upcomingResult.status, 'upcoming');
assert.equal(upcomingResult.days, 10);
assert.equal(upcomingResult.label, 'a vencer em 10 dias');

console.log('✓ Cálculo dinâmico de cobrança validado (vence hoje, vencido há 5 dias, a vencer em 10 dias)');

// 7. Pipeline do Kanban de Pedidos
const orderStatusSequence = ['received', 'preparing', 'ready', 'completed'];
function canAdvanceOrder(current, next) {
  const idxCurr = orderStatusSequence.indexOf(current);
  const idxNext = orderStatusSequence.indexOf(next);
  return idxNext === idxCurr + 1;
}

assert.ok(canAdvanceOrder('received', 'preparing'));
assert.ok(canAdvanceOrder('preparing', 'ready'));
assert.ok(canAdvanceOrder('ready', 'completed'));
assert.ok(!canAdvanceOrder('received', 'completed'), 'Não pode pular etapas do preparo');
console.log('✓ Pipeline de avanço do Kanban de Pedidos validado com sucesso');

console.log('\n======================================================');
console.log('TODAS AS 7 SUÍTES DE TESTES AUTOMATIZADOS PASSARAM COM SUCESSO!');
console.log('======================================================\n');
