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

export type CertificateCategory = "security" | "dev" | "ai" | "cloud" | "data";

export type Certificate = {
  id: string;
  title: Record<string, string>;
  issuer: string;
  date?: string;
  image?: string;
  verificationUrl?: string;
  pdf?: string;
  portrait?: boolean;
  category: CertificateCategory;
  featured?: boolean;
};

export function getCertificateTitle(c: Certificate, locale?: string): string {
  if (typeof c.title === "string") return c.title;
  if (!locale) return c.title["pt-br"] || Object.values(c.title)[0] || "";
  const key = locale.toLowerCase();
  return c.title[key] || c.title["pt-br"] || Object.values(c.title)[0] || "";
}

export const certificates: Certificate[] = [
  {
    id: "cisco-cybersecurity",
    title: {
      "pt-br": "Introdução à Cibersegurança",
      en: "Introduction to Cybersecurity",
      es: "Introducción a la Ciberseguridad",
      "fr-ca": "Introduction à la cybersécurité",
    },
    issuer: "Cisco Networking Academy",
    date: "2026-11-03",
    image: "/certificates/cisco-cybersecurity.webp",
    pdf: "/certificates/cisco-cybersecurity.pdf",
    category: "security",
    featured: true,
  },
  {
    id: "front-end",
    title: {
      "pt-br": "Bibliotecas de desenvolvimento front-end V8",
      en: "Front End Development Libraries V8",
      es: "Librerías de desarrollo front-end V8",
      "fr-ca": "Bibliothèques de développement front-end V8",
    },
    issuer: "freeCodeCamp",
    date: "2026-10-23",
    image: "/certificates/front-end.webp",
    pdf: "/certificates/front-end.pdf",
    verificationUrl:
      "https://www.freecodecamp.org/certification/fcc-0369815e-8b8c-4ed5-b7dc-e3259f85f041/front-end-development-libraries",
    category: "dev",
    featured: true,
  },
  {
    id: "web-design",
    title: {
      "pt-br": "Legacy Responsive Web Design V8",
      en: "Legacy Responsive Web Design V8",
      es: "Legacy Responsive Web Design V8",
      "fr-ca": "Legacy Responsive Web Design V8",
    },
    issuer: "freeCodeCamp",
    date: "2026-10-23",
    image: "/certificates/web-design.webp",
    pdf: "/certificates/web-design.pdf",
    portrait: true,
    verificationUrl:
      "https://www.freecodecamp.org/certification/fcc-0369815e-8b8c-4ed5-b7dc-e3259f85f041/responsive-web-design",
    category: "dev",
    featured: true,
  },
  {
    id: "claude-code-101",
    title: {
      "pt-br": "Claude Code 101",
      en: "Claude Code 101",
      es: "Claude Code 101",
      "fr-ca": "Claude Code 101",
    },
    issuer: "Claude Academy",
    date: "2026-11-03",
    image: "/certificates/claude-code-101.webp",
    pdf: "/certificates/claude-code-101.pdf",
    verificationUrl:
      "https://academy.claude.com/verify/ddee57d3552257c290b780bbfa81ce61",
    category: "ai",
    featured: true,
  },
  {
    id: "claude-101",
    title: {
      "pt-br": "Claude 101",
      en: "Claude 101",
      es: "Claude 101",
      "fr-ca": "Claude 101",
    },
    issuer: "Claude Academy",
    date: "2026-10-23",
    image: "/certificates/claude-101.webp",
    pdf: "/certificates/claude-101.pdf",
    verificationUrl:
      "https://academy.claude.com/verify/909cd5c2041b4f79525dd6bc90919deb",
    category: "ai",
  },
  {
    id: "ms-ia-fundamentos-lideres",
    title: {
      "pt-br": "Entender os fundamentos da IA generativa para líderes empresariais",
      en: "Understand generative AI fundamentals for business leaders",
      es: "Comprender los aspectos básicos de la IA generativa para líderes empresariales",
      "fr-ca": "Comprendre les principes fondamentaux de l'IA générative pour les dirigeants d'entreprise",
    },
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-fundamentos-lideres.webp",
    pdf: "/certificates/ms-ia-fundamentos-lideres.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-solucoes-eficazes",
    title: {
      "pt-br": "Crie soluções eficazes de IA generativa em sua organização",
      en: "Build effective generative AI solutions in your organization",
      es: "Crear soluciones eficaces de IA generativa en su organización",
      "fr-ca": "Créer des solutions efficaces d'IA générative au sein de votre organisation",
    },
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-solucoes-eficazes.webp",
    pdf: "/certificates/ms-ia-solucoes-eficazes.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-copilot-valor-comercial",
    title: {
      "pt-br": "Aumente o valor comercial com as soluções do Microsoft Copilot",
      en: "Drive business value with Microsoft Copilot solutions",
      es: "Aumente el valor empresarial con las soluciones de Microsoft Copilot",
      "fr-ca": "Générer de la valeur commerciale grâce aux solutions Microsoft Copilot",
    },
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-copilot-valor-comercial.webp",
    pdf: "/certificates/ms-ia-copilot-valor-comercial.pdf",
    category: "ai",
  },
  {
    id: "ms-ia-ferramentas-fundicao",
    title: {
      "pt-br": "Aumente o valor comercial com IA usando as Ferramentas de Fundição da Microsoft",
      en: "Drive business value with AI using Microsoft Foundry tools",
      es: "Aumente el valor empresarial con IA mediante las herramientas de Microsoft Foundry",
      "fr-ca": "Générer de la valeur commerciale avec l'IA grâce aux outils Microsoft Foundry",
    },
    issuer: "Microsoft",
    date: "2026-11-05",
    image: "/certificates/ms-ia-ferramentas-fundicao.webp",
    pdf: "/certificates/ms-ia-ferramentas-fundicao.pdf",
    category: "ai",
  },
  {
    id: "ms-nuvem-beneficios",
    title: {
      "pt-br": "Descrever os benefícios do uso de serviços de nuvem",
      en: "Describe the benefits of using cloud services",
      es: "Describir las ventajas del uso de los servicios en la nube",
      "fr-ca": "Décrire les avantages de l'utilisation des services infonuagiques",
    },
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-beneficios.webp",
    pdf: "/certificates/ms-nuvem-beneficios.pdf",
    category: "cloud",
  },
  {
    id: "ms-nuvem-tipos-servico",
    title: {
      "pt-br": "Descrever tipos de serviço de nuvem",
      en: "Describe cloud service types",
      es: "Describir tipos de servicio en la nube",
      "fr-ca": "Décrire les types de services infonuagiques",
    },
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-tipos-servico.webp",
    pdf: "/certificates/ms-nuvem-tipos-servico.pdf",
    category: "cloud",
  },
  {
    id: "ms-nuvem-computacao",
    title: {
      "pt-br": "Descreva a computação em nuvem",
      en: "Describe cloud computing",
      es: "Describir la informática en la nube",
      "fr-ca": "Décrire l'infonuagique",
    },
    issuer: "Microsoft",
    date: "2026-10-20",
    image: "/certificates/ms-nuvem-computacao.webp",
    pdf: "/certificates/ms-nuvem-computacao.pdf",
    category: "cloud",
  },
  {
    id: "ms-dados-analise-insights",
    title: {
      "pt-br": "Explorar o processo de análise que transforma dados em insights",
      en: "Explore the analytics process that turns data into insights",
      es: "Explorar el proceso de análisis que transforma los datos en conclusiones",
      "fr-ca": "Explorer le processus d'analyse qui transforme les données en informations stratégiques",
    },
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
