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
export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  image?: string;
  verificationUrl?: string;
};
export const certificates: Certificate[] = [];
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
export const pricingConfig = { showPrices: false, currency: "BRL" };
export type Plan = {
  name: string;
  description: string;
  items: string[];
  cta: string;
  price?: number;
};
export const plans: Plan[] = [
  {
    name: "Essencial",
    description:
      "Para quem precisa começar com uma presença digital profissional.",
    items: [
      "Página responsiva",
      "Layout personalizado",
      "Navegação intuitiva",
      "Integração com canais de contato",
      "Preparação para publicação",
    ],
    cta: "Solicitar orçamento",
  },
  {
    name: "Profissional",
    description:
      "Para negócios que precisam de uma experiência digital mais completa.",
    items: [
      "Site com múltiplas seções ou páginas",
      "Web design personalizado",
      "Organização da experiência do usuário",
      "Funcionalidades acordadas no escopo",
      "Otimizações iniciais",
    ],
    cta: "Conhecer possibilidades",
  },
  {
    name: "Evolução",
    description: "Para quem já possui um site e deseja mantê-lo atualizado.",
    items: [
      "Manutenção",
      "Correções",
      "Atualizações de conteúdo",
      "Melhorias de interface",
      "Suporte conforme contratação",
    ],
    cta: "Conversar sobre manutenção",
  },
];
export const faqs = [
  [
    "Quanto custa criar um site?",
    "O investimento depende da estrutura, das funcionalidades e das necessidades do projeto. Entre em contato para receber uma proposta personalizada.",
  ],
  [
    "Quanto tempo leva para desenvolver um site?",
    "O prazo varia conforme a complexidade e o escopo. Após entender sua ideia, podemos definir um cronograma adequado.",
  ],
  [
    "Meu site vai funcionar no celular?",
    "Sim. Os projetos são planejados para oferecer uma navegação consistente em computadores, tablets e smartphones.",
  ],
  [
    "Vocês também fazem manutenção de sites existentes?",
    "Sim. A manutenção pode incluir atualizações, correções e melhorias, conforme as necessidades e a tecnologia do projeto.",
  ],
  [
    "Posso solicitar alterações durante o desenvolvimento?",
    "Sim. As etapas de revisão e as alterações previstas serão definidas conforme o escopo combinado.",
  ],
  [
    "Como posso começar um projeto?",
    "Basta entrar em contato pelo WhatsApp e compartilhar sua ideia. A partir disso, conversamos sobre objetivos, necessidades e próximos passos.",
  ],
];
