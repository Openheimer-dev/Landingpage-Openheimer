export type Locale = "pt-br" | "en" | "es" | "fr-ca";

export type Dictionary = {
  meta: {
    title: string;
    description: string;
    ogLocale: string;
  };
  skipLink: string;
  nav: {
    home: string;
    about: string;
    services: string;
    projects: string;
    plans: string;
    contact: string;
    clientPortal: string;
    openMenu: string;
    closeMenu: string;
    mainNavAria: string;
    mobileNavAria: string;
  };
  languageSwitcher: {
    label: string;
    current: string;
    portuguese: string;
    english: string;
    spanish: string;
    french: string;
  };
  hero: {
    eyebrow: string;
    titleLines: [string, string, string];
    description: string;
    cta: string;
    secondaryCta: string;
    microcopy: string;
    scrollHint: string;
    tagline: string;
  };
  homePaths: {
    title: string;
    services: { title: string; desc: string; cta: string };
    projects: { title: string; desc: string; cta: string };
    plans: { title: string; desc: string; cta: string };
  };
  about: {
    eyebrow: string;
    title: string;
    signature: string;
    lead: string;
    p1: string;
    p2: string;
    processLink: string;
  };
  services: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
      cta: string;
      message: string;
    }>;
  };
  portfolio: {
    eyebrow: string;
    title: string;
    description: string;
    editorialNote: string;
    featuredEyebrow: string;
    featuredTitle: string;
    visitCta: string;
    previewCta: string;
    closePreview: string;
    previewNote: string;
    project: {
      category: string;
      description: string;
    };
  };
  certificates: {
    eyebrow: string;
    title: string;
    description: string;
    statusCompleted: string;
    completedTooltip: string;
    featuredLabel: string;
    categories: {
      all: string;
      featured: string;
      security: string;
      dev: string;
      ai: string;
      cloud: string;
      data: string;
    };
    modal: {
      issuerLabel: string;
      completedAtLabel: string;
      statusLabel: string;
      verifyOnIssuer: string;
      openOriginalPdf: string;
      closeAria: string;
      zoomAria: string;
    };
  };
  process: {
    eyebrow: string;
    title: string;
    steps: Array<{
      title: string;
      description: string;
    }>;
  };
  differentials: {
    eyebrow: string;
    title: string;
    items: Array<{
      title: string;
      description: string;
    }>;
  };
  pricing: {
    eyebrow: string;
    title: string;
    description: string;
    durationLegend?: string;
    yearSingular?: string;
    yearPlural?: string;
    featuredBadge: string;
    quoteBadge: string;
    quoteDescription: string;
    perMonth?: string;
    freeMonthBadge?: string;
    currencyNotice: string;
    saasInfoTitle: string;
    plans: {
      essencial: {
        name: string;
        description: string;
        cta: string;
        items: string[];
      };
      premium: {
        name: string;
        description: string;
        cta: string;
        items: string[];
      };
    };
    conditions: string[];
    planMessage: (planName: string, duration?: number, isSingular?: boolean) => string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    emptyQuote: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    exploreProjects: string;
    microcopy: string;
    whatsappMessage: string;
    pendingConfig: string;
  };
  pageFrame: {
    ctaTitle: string;
    ctaButton: string;
  };
  pageTitles: {
    about: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    services: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    portfolio: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    plans: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    contact: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
  };
  footer: {
    tagline: string;
    servicesList: string;
    alreadyClient: string;
    certificates: string;
    copyright: string;
    bottomTagline: string;
  };
};
