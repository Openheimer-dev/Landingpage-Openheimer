export interface Plan {
  id: "plus" | "pro";
  name: string;
  tagline: string;
  badge?: string;
  isPopular?: boolean;
  pricing: Record<1 | 2 | 3, number>;
  features: string[];
  highlightFeatures?: string[];
  ctaText: string;
}

export const SITE_CONFIG = {
  name: "Miguel de Cassio Openheimer",
  shortName: "Miguel Openheimer",
  brandMark: "OP",
  slogan: "Be creative",
  tagline: "Desenvolvimento web de alta performance & design refinado.",
  description:
    "Criação, manutenção e upgrade de sites com design sob medida. Conheça meus serviços, planos e certificados.",
  // Altere aqui para o seu número oficial (formato 55DDDNÚMERO sem espaços ou caracteres especiais)
  whatsappNumber: "5519991292235",
  whatsappDefaultMessage:
    "Olá, Miguel! Vim pelo seu site e gostaria de conversar sobre a criação de um projeto.",
  author: {
    name: "Miguel de Cassio Openheimer",
    role: "Engenheiro Front-end & UI/UX Designer",
    experience: "Foco em arquitetura web moderna, performance extrema e interfaces autorais.",
    location: "Brasil",
  },
  social: {
    github: "https://github.com/MIGUEL484",
    linkedin: "https://linkedin.com",
    instagram: "https://www.instagram.com/mi.op3n/",
  },
};

export const PLANS: Plan[] = [
  {
    id: "plus",
    name: "Plus",
    tagline: "A presença digital essencial com acabamento profissional e carregamento veloz.",
    badge: "Essencial",
    pricing: {
      1: 500,
      2: 600,
      3: 700,
    },
    features: [
      "Site moderno de alta conversão e 100% responsivo",
      "Meu suporte técnico dedicado e acompanhamento direto comigo",
      "Registro e hospedagem de domínio inclusos pelo período",
      "Design personalizado com a identidade visual da sua marca",
      "Otimização para mecanismos de busca (SEO básico e avançado)",
      "Carregamento ultra-rápido em CDN global",
      "Integração direta com WhatsApp e canais de contato",
    ],
    ctaText: "Escolher Plano Plus",
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "A solução completa para marcas que exigem impacto visual e presença física.",
    badge: "Mais Completo",
    isPopular: true,
    pricing: {
      1: 580,
      2: 680,
      3: 780,
    },
    features: [
            "Site moderno de alta conversão e 100% responsivo",
      "Meu suporte técnico dedicado e acompanhamento direto comigo",
      "Registro e hospedagem de domínio inclusos pelo período",
      "Design personalizado com a identidade visual da sua marca",
      "Otimização para mecanismos de busca (SEO básico e avançado)",
      "Carregamento ultra-rápido em CDN global",
      "Integração direta com WhatsApp e canais de contato",
      "Plaquinha física premium com a logo da sua empresa em Impressão 3D",
      "QR Code inteligente direcionando direto para o seu site",
      "Paleta de cores e acabamento tridimensional personalizado",
      "Arquitetura de componentes premium e animações fluidas sob medida",
      "Integração com analytics para acompanhamento de visitas",
      "Prioridade máxima no meu atendimento e implementação",
    ],
    highlightFeatures: [
      "Plaquinha 3D exclusiva com QR Code para seu balcão",
    ],
    ctaText: "Escolher Plano Pro Completo",
  },
];

export const SERVICES = [
  {
    id: "criacao",
    title: "Criação de sites",
    description: "Desenvolvo sites institucionais, landing pages e portfólios únicos, com layout autoral e velocidade extrema.",
    metric: "01",
    tag: "Design & Código",
    details: [
      "Estrutura otimizada para vendas e captação de clientes",
      "Carregamento instantâneo no celular e desktop",
      "Integração nativa de formulários e WhatsApp direto",
    ],
  },
  {
    id: "manutencao",
    title: "Manutenção de sites",
    description: "Cuido do seu site com monitoramento contínuo, correção ágil de bugs, atualizações de segurança e estabilidade.",
    metric: "02",
    tag: "Confiabilidade",
    details: [
      "Backups regulares e prevenção proativa de falhas",
      "Atualizações de segurança contínuas",
      "Meu suporte pessoal para alterações e novidades",
    ],
  },
  {
    id: "upgrades",
    title: "Upgrades",
    description: "Modernizo seu site legado, acelerando drasticamente a velocidade de carregamento e elevando o design.",
    metric: "03",
    tag: "Performance",
    details: [
      "Redesign visual completo eliminando layouts ultrapassados",
      "Otimização cirúrgica de Core Web Vitals (Lighthouse 95+)",
      "Adaptação responsiva fluida para todos os tamanhos de tela",
    ],
  },
  {
    id: "design",
    title: "Design",
    description: "Crio a direção de arte da sua marca na web, com prototipagem interativa, tipografia cuidada e micro-interações.",
    metric: "04",
    tag: "UI / UX",
    details: [
      "Interfaces desenhadas sob medida sem templates prontos",
      "Hierarquia visual clara e contraste rigoroso",
      "Micro-interações que encantam e guiam o usuário",
    ],
  },
];

export const GSTUDY_PROJECT = {
  title: "GStudy",
  subtitle: "Espaço de Estudo · Seu ritmo. Sua jornada.",
  category: "Plataforma Web com IA Pedagógica & Gestão Acadêmica",
  tag: "Site em Destaque",
  url: "https://gstudy.vercel.app",
  displayUrl: "gstudy.vercel.app",
  description:
    "Desenvolvi o GStudy como um ecossistema completo para estudantes que reúne organização acadêmica, inteligência artificial pedagógica (tutor socrático Sócrates) e metodologias ativas como active recall, flashcards e leitura inteligente de boletins via OCR.",
  highlights: [
    "Tutor Socrático 'Sócrates' com suporte multimodal a imagens e PDFs",
    "Método Active Recall com avaliação de respostas discursivas por IA",
    "Controle inteligente de frequência escolar (LDB) e notas por bimestre",
    "Integração direta com o Notion e sincronização contínua na nuvem",
  ],
  technologies: ["React", "TypeScript", "Tailwind CSS", "Supabase", "IA Multimodal", "Vercel"],
};
