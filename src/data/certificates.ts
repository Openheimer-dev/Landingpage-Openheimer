export interface Certificate {
  id: string;
  title: string;
  institution: string;
  workload?: string;
  issueDate?: string;
  category: "Front-end" | "UI/UX Design" | "Arquitetura Web" | "Especialização";
  credentialId?: string;
  description: string;
  skills: string[];
  image: string; // URL da imagem ou caminho relativo dentro de /public
}

export const CERTIFICATES_DATA: Certificate[] = [
  {
    id: "cert-nextjs-advanced",
    title: "Next.js & React Server Components Master",
    institution: "Vercel & Next.js Ecosystem",
    workload: "60 horas",
    issueDate: "2024",
    category: "Arquitetura Web",
    credentialId: "NX-89412-ADV",
    description: "Minha especialização em Server Components, caching de ponta a ponta, streaming SSR, otimização de bundle e arquitetura de aplicações de alta velocidade.",
    skills: ["Next.js", "React 19", "Turbopack", "SSR/SSG", "Edge Runtime"],
    image: "/certificates/cert-1.svg",
  },
  {
    id: "cert-ui-ux-design-systems",
    title: "Design Systems & Visual Interface Engineering",
    institution: "Interaction Design & UI Academy",
    workload: "80 horas",
    issueDate: "2024",
    category: "UI/UX Design",
    credentialId: "DS-74192-UIX",
    description: "Minha formação em criação de tokens de design, acessibilidade WCAG AAA, tipografia expressiva, hierarquia e layouts responsivos autorais.",
    skills: ["Figma", "Design Tokens", "Acessibilidade", "Micro-interações", "Color Science"],
    image: "/certificates/cert-2.svg",
  },
  {
    id: "cert-advanced-typescript",
    title: "TypeScript Enterprise & Clean Code",
    institution: "Modern Web Engineering Institute",
    workload: "45 horas",
    issueDate: "2023",
    category: "Front-end",
    credentialId: "TS-55102-ENT",
    description: "Meu aprofundamento em tipagem estática avançada, padrões de projeto funcionais, generic types complexos e boas práticas para bases de código sustentáveis.",
    skills: ["TypeScript", "Clean Architecture", "Type-safety", "Design Patterns"],
    image: "/certificates/cert-3.svg",
  },
  {
    id: "cert-framer-motion-mastery",
    title: "Motion Design & Fluid Interactions for the Web",
    institution: "Creative Motion Labs",
    workload: "40 horas",
    issueDate: "2024",
    category: "Front-end",
    credentialId: "FM-33019-MOT",
    description: "Minha capacitação em física de molas, transições de layout compartilhado, orquestração visual e animações acessíveis a 60 FPS sem travamentos.",
    skills: ["Framer Motion", "Spring Physics", "Layout Animations", "SVG Motion"],
    image: "/certificates/cert-4.svg",
  },
  {
    id: "cert-web-performance-core-vitals",
    title: "Web Performance & Core Web Vitals Optimization",
    institution: "Performance Web Alliance",
    workload: "35 horas",
    issueDate: "2023",
    category: "Arquitetura Web",
    credentialId: "PW-99014-CWV",
    description: "Meu treinamento voltado para pontuação máxima no Google PageSpeed (95+), redução drástica de LCP, eliminação de CLS e estratégias de edge caching.",
    skills: ["Core Web Vitals", "Lighthouse", "Asset Optimization", "Brotli/Gzip"],
    image: "/certificates/cert-5.svg",
  },
  {
    id: "cert-tailwind-css-pro",
    title: "Tailwind CSS & Responsive Component Design",
    institution: "Frontend Mastery",
    workload: "30 horas",
    issueDate: "2023",
    category: "UI/UX Design",
    credentialId: "TW-20419-PRO",
    description: "Minha formação na construção ágil de componentes modulares responsivos, temas customizados, dark mode refinado e CSS utilitário enxuto.",
    skills: ["Tailwind CSS", "Dark Mode", "Fluid Typography", "CSS Grid/Flexbox"],
    image: "/certificates/cert-6.svg",
  },
];
