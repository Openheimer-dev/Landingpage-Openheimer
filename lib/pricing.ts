export const durations = [1, 2, 3] as const;
export type Duration = (typeof durations)[number];
export type PlanId = "essencial" | "premium";

export const planPrices: Record<
  Exclude<PlanId, "premium">,
  Record<Duration, number>
> = {
  essencial: { 1: 680, 2: 990, 3: 1290 },
};

export const premiumBilling = {
  setup: 799,
  freeMonths: 1,
  monthly: { 1: 49.99, 2: 44.99, 3: 39.99 },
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
    cta: "Faça um orçamento",
    items: [
      "Site profissional e responsivo.",
      "Design personalizado com identidade visual exclusiva.",
      "Domínio .com.br incluído na proposta.",
      "Hospedagem de alta performance e certificado SSL (HTTPS).",
      "Integração com WhatsApp e redes sociais.",
      "Manutenção contínua e suporte técnico.",
      "Otimização inicial para mecanismos de busca (SEO).",
      "Plaquinha 3D personalizada com logo e QR Code.",
    ],
  },
  {
    id: "premium",
    popular: true,
    name: "Premium SaaS",
    description:
      "Um site completo com sistema inteligente para administrar seu negócio.",
    cta: "Faça um orçamento",
    items: [
      "Site profissional personalizado de alto padrão.",
      "Domínio .com.br e infraestrutura de nuvem gerenciada.",
      "Certificado SSL (HTTPS) e segurança de dados.",
      "Sistema de agendamentos online e gestão de horários.",
      "Painel administrativo exclusivo para o proprietário.",
      "Gerenciamento completo de clientes e serviços.",
      "Cadastro e gerenciamento de equipe e profissionais.",
      "Banco de dados PostgreSQL com autenticação segura.",
      "Relatórios e métricas de desempenho do negócio.",
      "Manutenção evolutiva e suporte técnico prioritário.",
      "Plaquinha 3D personalizada com logo e QR Code.",
    ],
  },
];

export const pricingConditions = [
  "Todos os planos incluem uma plaquinha 3D personalizada com logo e QR Code.",
  "Domínio, hospedagem gerenciada e manutenção incluídos na proposta acordada.",
  "O desenvolvimento é planejado e executado conforme o escopo personalizado aprovado.",
  "Funcionalidades adicionais podem ser integradas sob demanda em propostas sob medida.",
  "Proposta comercial personalizada sem compromisso com análise detalhada do seu negócio.",
];

export function planMessage(id: PlanId, duration?: Duration) {
  const plan = commercialPlans.find((p) => p.id === id)!;
  if (duration) {
    return `Olá, Miguel de Cassio Openheimer! Gostaria de solicitar um orçamento para o Plano ${plan.name}, com previsão de ${duration} ${duration === 1 ? "ano" : "anos"}.`;
  }
  return `Olá, Miguel de Cassio Openheimer! Gostaria de solicitar um orçamento para o Plano ${plan.name}.`;
}
