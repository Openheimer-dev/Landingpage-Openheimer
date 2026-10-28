export const durations = [1, 2, 3] as const;
export type Duration = (typeof durations)[number];
export type PlanId = "essencial" | "plus" | "premium";
export const planPrices: Record<
  Exclude<PlanId, "premium">,
  Record<Duration, number>
> = {
  essencial: { 1: 680, 2: 990, 3: 1290 },
  plus: { 1: 850, 2: 1290, 3: 1690 },
};
export const premiumBilling = {
  setup: 799,
  freeMonths: 1,
  monthly: { 1: 39.99, 2: 39.99, 3: 39.99 },
} as const;
export const formatPrice = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    value,
  );
export type CommercialPlan = {
  id: PlanId;
  name: string;
  description: string;
  popular?: boolean;
  items: string[];
  cta: string;
};
export const commercialPlans: CommercialPlan[] = [
  {
    id: "essencial",
    name: "Essencial",
    description:
      "Sua empresa na internet com uma presença digital profissional.",
    cta: "Escolher Essencial",
    items: [
      "Site profissional e responsivo.",
      "Design personalizado a partir de template.",
      "Domínio .com.br incluído.",
      "Hospedagem e certificado SSL (HTTPS).",
      "Integração com WhatsApp e redes sociais.",
      "Manutenção corretiva.",
      "Suporte técnico básico.",
      "Plaquinha 3D personalizada com logo e QR Code.",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description:
      "Mais funcionalidades para destacar sua empresa e conquistar clientes.",
    cta: "Escolher Plus",
    items: [
      "Tudo do Plano Essencial.",
      "Até 5 páginas personalizadas.",
      "Catálogo de produtos ou serviços.",
      "Formulário de contato personalizado.",
      "Otimização básica para mecanismos de busca (SEO).",
      "Integração com Google Maps.",
      "Pequenas atualizações de conteúdo, conforme o contrato.",
      "Plaquinha 3D personalizada com logo e QR Code.",
    ],
  },
  {
    id: "premium",
    popular: true,
    name: "Premium SaaS",
    description:
      "Um site completo com sistema inteligente para administrar seu negócio.",
    cta: "Escolher Premium SaaS",
    items: [
      "Site profissional personalizado.",
      "Domínio .com.br e hospedagem.",
      "Certificado SSL (HTTPS).",
      "Sistema de agendamentos online.",
      "Painel administrativo exclusivo para o proprietário.",
      "Gerenciamento de clientes, serviços e horários.",
      "Cadastro e gerenciamento de profissionais.",
      "Banco de dados e autenticação segura.",
      "Relatórios básicos de agendamentos.",
      "Manutenção do sistema.",
      "Suporte técnico durante a contratação.",
      "Plaquinha 3D personalizada com logo e QR Code.",
    ],
  },
];
export const pricingConditions = [
  "Todos os planos incluem uma plaquinha 3D personalizada.",
  "Domínio, hospedagem e manutenção estão incluídos durante o período contratado.",
  "O desenvolvimento é realizado conforme as funcionalidades e os limites de cada plano.",
  "Funcionalidades adicionais e grandes modificações podem ter custos extras.",
  "O Premium SaaS possui implantação única de R$ 799 e mensalidade de R$ 39,99, com o primeiro mês grátis. A cobrança mensal começa no segundo mês.",
  "As funcionalidades do SaaS dependem da disponibilidade e da compatibilidade do sistema com o tipo de negócio.",
  "Os valores são promocionais de lançamento e estão sujeitos às condições do contrato.",
];
export function planMessage(id: PlanId, duration: Duration) {
  const plan = commercialPlans.find((p) => p.id === id)!;
  return `Olá, Miguel de Cassio Openheimer! Tenho interesse no Plano ${plan.name}, com duração de ${duration} ${duration === 1 ? "ano" : "anos"}. Gostaria de saber como contratar.`;
}
