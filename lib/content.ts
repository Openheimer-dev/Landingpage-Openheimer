export type Service = {
  title: string;
  description: string;
  cta: string;
  message: string;
};

export const services: Service[] = [
  {
    title: "Criação de Sites",
    description:
      "Sua ideia merece um espaço próprio na internet. Desenvolvo sites modernos, responsivos e personalizados, combinando performance, identidade e funcionalidade.",
    cta: "Desenvolver meu site",
    message: "Olá! Gostaria de solicitar um orçamento para criação de site.",
  },
  {
    title: "Manutenção de Sites",
    description:
      "Seu site sempre na melhor versão. Atualizações, correções e melhorias para manter sua presença digital funcional e preparada para evoluir.",
    cta: "Solicitar manutenção",
    message: "Olá! Gostaria de saber mais sobre manutenção de sites.",
  },
  {
    title: "Web Design",
    description:
      "Design que comunica antes mesmo das palavras. Crio layouts que unem identidade visual, estética e estratégia para representar sua marca.",
    cta: "Explorar web design",
    message: "Olá! Gostaria de conversar sobre web design.",
  },
  {
    title: "UI/UX Design",
    description:
      "Cada interação importa. Desenvolvo interfaces intuitivas e experiências centradas no usuário, tornando jornadas digitais mais simples e agradáveis.",
    cta: "Criar minha interface",
    message: "Olá! Gostaria de conversar sobre UI/UX design.",
  },
];

export type Project = {
  name: string;
  category: string;
  description: string;
  url: string;
  image?: string;
  video?: string;
  verified: boolean;
  // Enable only after confirming CSP/frame-ancestors and browser embedding.
  embedAllowed?: boolean;
  theme: string;
};

export const projects: Project[] = [
  {
    name: "GStudy",
    image: "/projects/gstudy-poster.webp",
    video: "/projects/gstudy-preview.mp4",
    category: "Plataforma educacional",
    description:
      "Uma experiência digital criada para tornar o estudo mais organizado, intuitivo e envolvente.",
    url: "https://gstudy.vercel.app",
    verified: false,
    embedAllowed: false,
    theme: "study",
  },
];

export type CertificateCategory = "dev" | "ai" | "cloud" | "data";

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  image?: string;
  verificationUrl?: string;
  pdf?: string;
  portrait?: boolean;
  category: CertificateCategory;
};

export const certificates: Certificate[] = [
  {
    id: "front-end",
    title: "Bibliotecas de desenvolvimento front-end V8",
    issuer: "freeCodeCamp",
    date: "2026-10-23",
    image: "/certificates/front-end.webp",
    pdf: "/certificates/front-end.pdf",
    verificationUrl:
      "https://www.freecodecamp.org/certification/fcc-0369815e-8b8c-4ed5-b7dc-e3259f85f041/front-end-development-libraries",
    category: "dev",
  },
  {
    id: "claude-101",
    title: "Claude 101",
    issuer: "Claude Academy",
    date: "2026-10-23",
    image: "/certificates/claude-101.webp",
    pdf: "/certificates/claude-101.pdf",
    verificationUrl:
      "https://academy.claude.com/verify/909cd5c2041b4f79525dd6bc90919deb",
    category: "ai",
  },
  {
    id: "web-design",
    title: "Legacy Responsive Web Design V8",
    issuer: "freeCodeCamp",
    date: "2026-10-23",
    image: "/certificates/web-design.webp",
    pdf: "/certificates/web-design.pdf",
    portrait: true,
    verificationUrl:
      "https://www.freecodecamp.org/certification/fcc-0369815e-8b8c-4ed5-b7dc-e3259f85f041/responsive-web-design",
    category: "dev",
  },
  {
    id: "ms-ia-fundamentos-lideres",
    title: "Entender os fundamentos da IA generativa para líderes empresariais",
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-fundamentos-lideres.webp",
    pdf: "/certificates/ms-ia-fundamentos-lideres.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-solucoes-eficazes",
    title: "Crie soluções eficazes de IA generativa em sua organização",
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-solucoes-eficazes.webp",
    pdf: "/certificates/ms-ia-solucoes-eficazes.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-copilot-valor-comercial",
    title: "Aumente o valor comercial com as soluções do Microsoft Copilot",
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-copilot-valor-comercial.webp",
    pdf: "/certificates/ms-ia-copilot-valor-comercial.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-ferramentas-fundicao",
    title: "Aumente o valor comercial com IA usando as Ferramentas de Fundição da Microsoft",
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-ferramentas-fundicao.webp",
    pdf: "/certificates/ms-ia-ferramentas-fundicao.pdf",
    category: "ai",
  },
  {
    id: "ms-nuvem-beneficios",
    title: "Descrever os benefícios do uso de serviços de nuvem",
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-beneficios.webp",
    pdf: "/certificates/ms-nuvem-beneficios.pdf",
    category: "cloud",
  },
  {
    id: "ms-nuvem-tipos-servico",
    title: "Descrever tipos de serviço de nuvem",
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-tipos-servico.webp",
    pdf: "/certificates/ms-nuvem-tipos-servico.pdf",
    category: "cloud",
  },
  {
    id: "ms-nuvem-computacao",
    title: "Descreva a computação em nuvem",
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-computacao.webp",
    pdf: "/certificates/ms-nuvem-computacao.pdf",
    category: "cloud",
  },
  {
    id: "ms-dados-analise-insights",
    title: "Explorar o processo de análise que transforma dados em insights",
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-dados-analise-insights.webp",
    pdf: "/certificates/ms-dados-analise-insights.pdf",
    category: "data",
  },
];

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  role?: string;
  company?: string;
  approved: boolean;
};

export const testimonials: Testimonial[] = [];

export const processSteps = [
  [
    "Descoberta",
    "Entendo sua ideia, seus objetivos e o que torna seu projeto único.",
  ],
  [
    "Planejamento",
    "Defino a estrutura, a direção visual e as funcionalidades necessárias.",
  ],
  [
    "Criação",
    "Transformo o planejamento em uma experiência digital, com atenção à estética e à usabilidade.",
  ],
  [
    "Entrega e evolução",
    "Seu projeto ganha vida, com possibilidades de manutenção, melhorias e novas funcionalidades.",
  ],
];

export const differentials = [
  [
    "Design com propósito",
    "Cada escolha visual tem uma razão. Estética e estratégia trabalham juntas para comunicar sua marca.",
  ],
  [
    "Experiências responsivas",
    "Interfaces que se adaptam a diferentes dispositivos, mantendo consistência e facilidade de uso.",
  ],
  [
    "Atenção aos detalhes",
    "Da tipografia às microinterações, cada elemento contribui para uma experiência mais refinada.",
  ],
  [
    "Soluções personalizadas",
    "Cada projeto é pensado considerando sua identidade, seus objetivos e suas necessidades.",
  ],
];

export const faqs = [
  [
    "Quanto custa criar um site?",
    "O investimento depende da estrutura, das funcionalidades e das necessidades do projeto. Entre em contato para receber uma proposta personalizada.",
  ],
  [
    "Quanto tempo leva para desenvolver um site?",
    "O prazo varia conforme a complexidade e o escopo. Após entender sua ideia, defino com você um cronograma adequado.",
  ],
  [
    "Meu site vai funcionar no celular?",
    "Sim. Planejo cada projeto para oferecer uma navegação consistente em computadores, tablets e smartphones.",
  ],
  [
    "Você também faz manutenção de sites existentes?",
    "Sim. Ofereço manutenção que pode incluir atualizações, correções e melhorias, conforme as necessidades e a tecnologia do projeto.",
  ],
  [
    "Posso solicitar alterações durante o desenvolvimento?",
    "Sim. Defino com você as etapas de revisão e as alterações previstas, conforme o escopo combinado.",
  ],
  [
    "Como posso começar um projeto?",
    "Basta entrar em contato pelo WhatsApp e compartilhar sua ideia. Depois, avalio seus objetivos e necessidades e proponho os próximos passos.",
  ],
];
