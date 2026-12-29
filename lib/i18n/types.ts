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
    services: string;
    plans: string;
    portfolio: string;
    about: string;
    contact: string;
    contactCta: string;
    faq: string;
    clientPortal: string;
    openMenu: string;
    closeMenu: string;
    mainNavAria: string;
    mobileNavAria: string;
    back: string;
  };
  languageSwitcher: {
    label: string;
    current: string;
    portuguese: string;
    english: string;
    spanish: string;
    french: string;
  };
  loader: {
    label: string;
    loading: string;
    ready: string;
  };
  transition: {
    label: string;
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
    availability: string;
    sceneLabel: string;
  };
  homePaths: {
    title: string;
    kicker: string;
    services: { title: string; desc: string; cta: string };
    portfolio: { title: string; desc: string; cta: string };
    faq: { title: string; desc: string; cta: string };
  };
  niches: {
    eyebrow: string;
    title: string;
    description: string;
    visitCta: string;
    liveLabel: string;
    ariaLabel: string;
    items: Array<{
      id: string;
      name: string;
      tagline: string;
      imageAlt: string;
    }>;
  };
  pricing: {
    eyebrow: string;
    title: string;
    description: string;
    featuredBadge: string;
    customNote: string;
    currencyNotice: string;
    conditions: string[];
    plans: Array<{
      id: string;
      name: string;
      description: string;
      pricePrefix: string;
      price: string;
      priceSuffix: string;
      priceNote: string;
      cta: string;
      message: string;
      items: string[];
    }>;
  };
  whatsappFloat: {
    label: string;
    message: string;
    ariaLabel: string;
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
    deliverablesLabel: string;
    items: Array<{
      title: string;
      tagline: string;
      description: string;
      deliverables: string[];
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
    tabsAria: string;
    tabs: {
      projects: string;
      models: string;
      about: string;
      certificates: string;
    };
    project: {
      category: string;
      description: string;
      videoLabel: string;
      playVideo: string;
      pauseVideo: string;
      liveLabel: string;
      stackLabel: string;
      stackValue: string;
      roleLabel: string;
      roleValue: string;
      statusLabel: string;
      statusValue: string;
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
      zoomIn: string;
      zoomOut: string;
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
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
    stillQuestions: string;
    contactCta: string;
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
    whatsappLabel: string;
    whatsappHint: string;
    emailLabel: string;
    emailHint: string;
    emailSubject: string;
    copyLabel: string;
    copiedLabel: string;
    copyAria: string;
    channelsAria: string;
    topicsLabel: string;
    topics: Array<{ label: string; message: string }>;
    clientAreaTitle: string;
    clientAreaDesc: string;
    clientAreaCta: string;
  };
  pageFrame: {
    ctaTitle: string;
    ctaButton: string;
  };
  pageTitles: {
    services: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    plans: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    about: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    portfolio: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    contact: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
    faq: { title: string; eyebrow: string; metaTitle: string; metaDesc: string };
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
