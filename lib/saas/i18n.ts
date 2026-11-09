/**
 * Sistema de Internacionalização Oficial da SaaS Factory OpenPage
 * Suporte completo tipado para 4 idiomas:
 * - Português do Brasil: pt-br
 * - Inglês: en (en-US)
 * - Espanhol: es (es-ES)
 * - Francês canadense: fr-ca (fr-CA)
 */

export type SaasSupportedLocale = 'pt-br' | 'en' | 'es' | 'fr-ca';

export function normalizeSaasLocale(rawLocale?: string | null): SaasSupportedLocale {
  if (!rawLocale) return 'pt-br';
  const clean = rawLocale.toLowerCase().trim();
  if (clean.startsWith('en')) return 'en';
  if (clean.startsWith('es')) return 'es';
  if (clean.startsWith('fr')) return 'fr-ca';
  return 'pt-br';
}

export function toIntlLocale(locale: SaasSupportedLocale): string {
  switch (locale) {
    case 'en':
      return 'en-US';
    case 'es':
      return 'es-ES';
    case 'fr-ca':
      return 'fr-CA';
    case 'pt-br':
    default:
      return 'pt-BR';
  }
}

/**
 * Formatação de moeda que preserva a moeda real do tenant
 * (ex: se o tenant tem moeda BRL e o usuário visualiza em inglês, formata R$ no padrão americano, sem converter arbitrariamente para USD)
 */
export function formatSaasMoney(
  cents: number,
  currency: string = 'BRL',
  locale: SaasSupportedLocale = 'pt-br'
): string {
  const intlLocale = toIntlLocale(locale);
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency,
    }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

/**
 * Formatação de data e hora respeitando fuso horário e idioma do tenant
 */
export function formatSaasDateTime(
  isoDate: string,
  locale: SaasSupportedLocale = 'pt-br',
  timezone: string = 'America/Sao_Paulo',
  includeTime = true
): string {
  const intlLocale = toIntlLocale(locale);
  try {
    const d = new Date(isoDate);
    return new Intl.DateTimeFormat(intlLocale, {
      timeZone: timezone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      ...(includeTime
        ? {
            hour: '2-digit',
            minute: '2-digit',
          }
        : {}),
    }).format(d);
  } catch {
    return isoDate;
  }
}

export const SAAS_STRINGS = {
  'pt-br': {
    kpis: {
      totalRevenue: 'Faturamento Total',
      accumulatedRevenue: 'Faturamento acumulado',
      appointmentsToday: 'Atendimentos Hoje',
      ordersToday: 'Pedidos Hoje',
      todaySuffix: 'hoje',
      completionRate: 'Taxa de Conclusão',
      pendingSuffix: 'pendentes',
      averageTicket: 'Ticket Médio',
      perUnit: 'Por atendimento/pedido',
    },
    orders: {
      nicheCoffee: 'Painel de Comandas & Cafés',
      nicheRestaurant: 'Gestão de Cozinha & Salão',
      nicheBoutique: 'Pedidos & Sacola da Boutique',
      colReceived: '1. Recebidos',
      colPreparing: '2. Em Preparo',
      colReady: '3. Pronto / Expedição',
      colCompleted: '4. Concluídos',
      newOrder: 'Novo Pedido',
      startPreparing: 'Iniciar Preparo',
      readyForDispatch: 'Pronto p/ Entrega',
      conclude: 'Concluir',
      noNewOrders: 'Nenhum pedido novo',
      kitchenFree: 'Cozinha livre',
      noWaiting: 'Nenhum pedido aguardando entrega',
      noHistory: 'Sem histórico recente',
      paid: 'Pago',
      table: 'Mesa',
    },
    scheduling: {
      nicheBarber: 'Agenda da Barbearia',
      nicheDentist: 'Agenda de Consultas Odontológicas',
      nicheClinic: 'Agenda Médica & Especialidades',
      newAppointment: 'Novo Agendamento',
      client: 'Cliente',
      phone: 'Telefone',
      time: 'Horário',
      service: 'Serviço',
      professional: 'Profissional',
      value: 'Valor',
      status: 'Status',
      actions: 'Ações',
      confirmed: 'Confirmado',
      completed: 'Concluído',
      pending: 'Pendente',
      cancelled: 'Cancelado',
      noAppointments: 'Nenhum agendamento registrado ainda.',
      activeServices: 'Serviços & Procedimentos Ativos',
    },
    hub: {
      eyebrow: 'Central OpenPage',
      hello: 'Olá',
      chooseDestination: 'Escolha o destino que deseja gerenciar hoje.',
      projectCardTitle: 'Acompanhar meu projeto',
      projectCardCategory: 'Landing page & Site sob medida',
      projectCardDesc: 'Acompanhe o cronograma, aprovações de design, etapas de entrega, suporte e faturamento.',
      accessPortal: 'Acessar portal',
      saasCardTitle: 'Meu negócio — SaaS',
      saasCardCategory: 'SaaS & Painel Operacional',
      saasCardDesc: 'Painel de gestão personalizado do seu negócio para controle de agendamentos, pedidos, equipe e catálogo.',
      accessBusiness: 'Acessar negócio',
      websiteCardTitle: 'Visitar meu site',
      websiteCardCategory: 'Presença Digital Oficial',
      websiteCardDesc: 'Abra o website oficial do seu negócio publicado em produção com alta performance e identidade visual premium.',
      accessWebsite: 'Acessar website',
      siteProducing: 'Seu site está sendo produzido',
      systemProducing: 'Seu sistema está sendo produzido',
      unavailable: 'Indisponível no momento',
      livePortal: 'Portal Ativo',
      liveSaaS: 'SaaS Operacional',
      liveWebsite: 'Site Publicado',
      building: 'Em Produção',
    },
  },
  en: {
    kpis: {
      totalRevenue: 'Total Revenue',
      accumulatedRevenue: 'Accumulated revenue',
      appointmentsToday: 'Appointments Today',
      ordersToday: 'Orders Today',
      todaySuffix: 'today',
      completionRate: 'Completion Rate',
      pendingSuffix: 'pending',
      averageTicket: 'Average Ticket',
      perUnit: 'Per appointment/order',
    },
    orders: {
      nicheCoffee: 'Coffee & Order Station',
      nicheRestaurant: 'Kitchen & Floor Operations',
      nicheBoutique: 'Boutique Orders & Bag',
      colReceived: '1. Received',
      colPreparing: '2. In Kitchen',
      colReady: '3. Ready for Pickup',
      colCompleted: '4. Completed',
      newOrder: 'New Order',
      startPreparing: 'Start Preparing',
      readyForDispatch: 'Ready for Dispatch',
      conclude: 'Complete',
      noNewOrders: 'No new orders',
      kitchenFree: 'Kitchen is clear',
      noWaiting: 'No orders awaiting pickup',
      noHistory: 'No recent history',
      paid: 'Paid',
      table: 'Table',
    },
    scheduling: {
      nicheBarber: 'Barbershop Schedule',
      nicheDentist: 'Dental Appointments',
      nicheClinic: 'Medical Schedule & Specialties',
      newAppointment: 'New Appointment',
      client: 'Client',
      phone: 'Phone',
      time: 'Time',
      service: 'Service',
      professional: 'Staff',
      value: 'Price',
      status: 'Status',
      actions: 'Actions',
      confirmed: 'Confirmed',
      completed: 'Completed',
      pending: 'Pending',
      cancelled: 'Cancelled',
      noAppointments: 'No appointments recorded yet.',
      activeServices: 'Active Services & Procedures',
    },
    hub: {
      eyebrow: 'OpenPage Central',
      hello: 'Hello',
      chooseDestination: 'Choose the destination you want to manage today.',
      projectCardTitle: 'Track my project',
      projectCardCategory: 'Bespoke Website & Landing Page',
      projectCardDesc: 'Track timeline, design approvals, delivery stages, direct support and billing.',
      accessPortal: 'Access portal',
      saasCardTitle: 'My Business — SaaS',
      saasCardCategory: 'SaaS & Operations Panel',
      saasCardDesc: 'Custom management panel for scheduling, orders, team, and catalog.',
      accessBusiness: 'Access business',
      websiteCardTitle: 'Visit my website',
      websiteCardCategory: 'Official Web Presence',
      websiteCardDesc: 'Open your business official live website with high performance and premium branding.',
      accessWebsite: 'Access website',
      siteProducing: 'Your website is being produced',
      systemProducing: 'Your system is being produced',
      unavailable: 'Currently unavailable',
      livePortal: 'Portal Active',
      liveSaaS: 'SaaS Operational',
      liveWebsite: 'Site Published',
      building: 'In Production',
    },
  },
  es: {
    kpis: {
      totalRevenue: 'Facturación Total',
      accumulatedRevenue: 'Facturación acumulada',
      appointmentsToday: 'Citas Hoy',
      ordersToday: 'Pedidos Hoy',
      todaySuffix: 'hoy',
      completionRate: 'Tasa de Finalización',
      pendingSuffix: 'pendientes',
      averageTicket: 'Ticket Promedio',
      perUnit: 'Por cita/pedido',
    },
    orders: {
      nicheCoffee: 'Panel de Comandas y Cafetería',
      nicheRestaurant: 'Gestión de Cocina y Salón',
      nicheBoutique: 'Pedidos y Bolsa de la Boutique',
      colReceived: '1. Recibidos',
      colPreparing: '2. En Preparación',
      colReady: '3. Listo / Despacho',
      colCompleted: '4. Completados',
      newOrder: 'Nuevo Pedido',
      startPreparing: 'Iniciar Preparación',
      readyForDispatch: 'Listo para Entrega',
      conclude: 'Completar',
      noNewOrders: 'Sin pedidos nuevos',
      kitchenFree: 'Cocina despejada',
      noWaiting: 'Sin pedidos en espera',
      noHistory: 'Sin historial reciente',
      paid: 'Pagado',
      table: 'Mesa',
    },
    scheduling: {
      nicheBarber: 'Agenda de la Barbería',
      nicheDentist: 'Citas Odontológicas',
      nicheClinic: 'Agenda Médica y Especialidades',
      newAppointment: 'Nueva Cita',
      client: 'Cliente',
      phone: 'Teléfono',
      time: 'Hora',
      service: 'Servicio',
      professional: 'Profesional',
      value: 'Precio',
      status: 'Estado',
      actions: 'Acciones',
      confirmed: 'Confirmado',
      completed: 'Completado',
      pending: 'Pendiente',
      cancelled: 'Cancelado',
      noAppointments: 'Aún no hay citas registradas.',
      activeServices: 'Servicios y Procedimientos Activos',
    },
    hub: {
      eyebrow: 'Central OpenPage',
      hello: 'Hola',
      chooseDestination: 'Elija el destino que desea gestionar hoy.',
      projectCardTitle: 'Acompañar mi proyecto',
      projectCardCategory: 'Landing page y Sitio a medida',
      projectCardDesc: 'Siga el cronograma, aprobaciones de diseño, etapas de entrega, soporte y facturación.',
      accessPortal: 'Acceder al portal',
      saasCardTitle: 'Mi Negocio — SaaS',
      saasCardCategory: 'SaaS y Panel Operativo',
      saasCardDesc: 'Panel de gestión personalizado para control de citas, pedidos, equipo y catálogo.',
      accessBusiness: 'Acceder al negocio',
      websiteCardTitle: 'Visitar mi sitio',
      websiteCardCategory: 'Presencia Digital Oficial',
      websiteCardDesc: 'Abra el sitio web oficial publicado en producción con alto rendimiento y diseño premium.',
      accessWebsite: 'Acceder al sitio',
      siteProducing: 'Su sitio web está en producción',
      systemProducing: 'Su sistema está en producción',
      unavailable: 'No disponible en este momento',
      livePortal: 'Portal Activo',
      liveSaaS: 'SaaS Operativo',
      liveWebsite: 'Sitio Publicado',
      building: 'En Producción',
    },
  },
  'fr-ca': {
    kpis: {
      totalRevenue: 'Revenu Total',
      accumulatedRevenue: 'Revenu cumulé',
      appointmentsToday: 'Rendez-vous Aujourd’hui',
      ordersToday: 'Commandes Aujourd’hui',
      todaySuffix: 'aujourd’hui',
      completionRate: 'Taux de Complétion',
      pendingSuffix: 'en attente',
      averageTicket: 'Panier Moyen',
      perUnit: 'Par rendez-vous/commande',
    },
    orders: {
      nicheCoffee: 'Panneau de Commandes & Café',
      nicheRestaurant: 'Gestion de Cuisine & Salle',
      nicheBoutique: 'Commandes & Sac de la Boutique',
      colReceived: '1. Reçus',
      colPreparing: '2. En Préparation',
      colReady: '3. Prêt / Expédition',
      colCompleted: '4. Terminés',
      newOrder: 'Nouvelle Commande',
      startPreparing: 'Démarrer la Préparation',
      readyForDispatch: 'Prêt pour la Livraison',
      conclude: 'Terminer',
      noNewOrders: 'Aucune nouvelle commande',
      kitchenFree: 'Cuisine disponible',
      noWaiting: 'Aucune commande en attente',
      noHistory: 'Aucun historique récent',
      paid: 'Payé',
      table: 'Table',
    },
    scheduling: {
      nicheBarber: 'Horaire de la Barbière',
      nicheDentist: 'Consultations Dentaires',
      nicheClinic: 'Horaire Médical & Spécialités',
      newAppointment: 'Nouveau Rendez-vous',
      client: 'Client',
      phone: 'Téléphone',
      time: 'Horaire',
      service: 'Service',
      professional: 'Personnel',
      value: 'Prix',
      status: 'Statut',
      actions: 'Actions',
      confirmed: 'Confirmé',
      completed: 'Complété',
      pending: 'En attente',
      cancelled: 'Annulé',
      noAppointments: 'Aucun rendez-vous enregistré pour l’instant.',
      activeServices: 'Services & Procédures Actifs',
    },
    hub: {
      eyebrow: 'Centre OpenPage',
      hello: 'Bonjour',
      chooseDestination: 'Choisissez la destination que vous souhaitez gérer aujourd’hui.',
      projectCardTitle: 'Suivre mon projet',
      projectCardCategory: 'Page d’atterrissage & Site sur mesure',
      projectCardDesc: 'Suivez le calendrier, validations de design, étapes de livraison, support et facturation.',
      accessPortal: 'Accéder au portail',
      saasCardTitle: 'Mon Entreprise — SaaS',
      saasCardCategory: 'SaaS & Panneau Opérationnel',
      saasCardDesc: 'Panneau de gestion personnalisé pour les rendez-vous, commandes, équipe et catalogue.',
      accessBusiness: 'Accéder à l’entreprise',
      websiteCardTitle: 'Visiter mon site web',
      websiteCardCategory: 'Présence Numérique Officielle',
      websiteCardDesc: 'Consultez votre site web officiel publié en production avec haute performance et design soigné.',
      accessWebsite: 'Accéder au site',
      siteProducing: 'Votre site est en cours de production',
      systemProducing: 'Votre système est en cours de production',
      unavailable: 'Non disponible pour le moment',
      livePortal: 'Portail Actif',
      liveSaaS: 'SaaS Opérationnel',
      liveWebsite: 'Site Publié',
      building: 'En Production',
    },
  },
} as const;

export function getSaasStrings(locale: SaasSupportedLocale) {
  return SAAS_STRINGS[locale] || SAAS_STRINGS['pt-br'];
}
