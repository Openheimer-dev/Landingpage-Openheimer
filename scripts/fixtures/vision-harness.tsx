import React from "react";
import type { AutomationData } from "../../lib/saas/automation/types";
import {regionalSettings} from '../../lib/saas/regional-settings';
import {countryDefaults} from '../../lib/saas/regional-settings';
import { SiteChrome } from "../../components/site-chrome";
import { ClientePortalShell } from "../../components/project-portal/portal-shell";
import { createRoot } from "react-dom/client";
import { SaasShell } from "../../components/saas/saas-shell";
import { NICHES } from "../../lib/saas/niche-config";
import type { BusinessNiche, SaasOperationalData } from "../../lib/saas/types";
const niche = (new URLSearchParams(location.search).get("niche") ||
  "coffee_shop") as BusinessNiche;
const def = NICHES[niche];
const data = {
  tenant: {
    id: "00000000-0000-4000-8000-000000000001",
    client_id: "fixture",
    project_id: null,
    slug: "fixture",
    trade_name: "Empresa de teste",
    tagline: "Ambiente de teste isolado",
    logo_url: null,
    country_code: new URLSearchParams(location.search).get('country') || 'BR',
    brandTheme: {...def.defaultPalette,primary:new URLSearchParams(location.search).get('primary')||def.defaultPalette.primary},
    timezone: "America/Sao_Paulo",
    ...regionalSettings(new URLSearchParams(location.search).get('locale')),
    currency: countryDefaults(new URLSearchParams(location.search).get('country') || 'BR').currency,
    phone: null,
    email: null,
    address: null,
    businessType: niche,
    status: "active",
    created_at: "2026-11-01T12:00:00Z",
    updated_at: "2026-11-01T12:00:00Z",
    activated_at: null,
  },
  enabledModules: def.defaultModules,
  nicheDef: def,
  operatingHours: [],
  appointments: [],
  services: [],
  professionals: [],
  products: [],
  orders: [],
  kpis: {
    totalRevenueCents: 0,
    todayCount: 0,
    todayRevenueCents: 0,
    pendingCount: 0,
    completedRate: 0,
    averageTicketCents: 0,
  },
} as SaasOperationalData;
if (new URLSearchParams(location.search).has("populated")) {
  const id = "00000000-0000-4000-8000-000000000002";
  data.products = [
    {
      id,
      tenantId: data.tenant.id,
      name: "Produto de teste",
      description: "Fixture",
      category: "Teste",
      priceCents: 2500,
      sku: "TEST",
      isAvailable: true,
      options: ["Pequeno", "Grande"],
    },
  ];
  data.services = [
    {
      id,
      tenantId: data.tenant.id,
      name: "Serviço de teste",
      description: "Fixture",
      category: "Teste",
      priceCents: 5000,
      durationMinutes: 30,
      bufferMinutes: 10,
      active: true,
    },
  ];
  data.professionals = [
    {
      id,
      tenantId: data.tenant.id,
      name: "Profissional de teste",
      roleTitle: "Teste",
      specialties: "",
      active: true,
    },
  ];
  data.orders = [
    {
      id,
      tenantId: data.tenant.id,
      orderNumber: 1,
      customerName: "Cliente de teste",
      customerPhone: "",
      orderType: "takeout",
      status: "completed",
      items: [{ name: "Produto de teste", quantity: 1, unitPriceCents: 2500 }],
      totalCents: 2500,
      paymentMethod: "pix",
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  data.appointments = [
    {
      id,
      tenantId: data.tenant.id,
      serviceId: id,
      professionalId: id,
      professionalName: "Profissional de teste",
      serviceName: "Serviço de teste",
      customerName: "Cliente de teste",
      customerPhone: "",
      scheduledAt: new Date().toISOString(),
      durationMinutes: 30,
      totalPriceCents: 5000,
      status: "completed",
      notes: "",
    },
  ];
}
if (new URLSearchParams(location.search).has("automation")) {
  const day=new Date().toISOString().slice(0,10);
  (data as SaasOperationalData & {automation?:AutomationData}).automation={day,shifts:[],blocks:[],entries:[],consents:[],queue:[],reports:[],bookings:[],hours:Array.from({length:7},(_,day_of_week)=>({day_of_week,open_time:"09:00",close_time:"18:00",is_closed:false})),settings:{dailyGoalCents:50000,lowOccupancyPercent:40,depositPercent:0,cancelHours:24,reportsEnabled:false,briefingTime:"08:00",closingTime:"20:00"}};
}
createRoot(document.getElementById("root")!).render(
  <SiteChrome>
    <ClientePortalShell>
      <SaasShell data={data} notifications={{
        events: new URLSearchParams(location.search).has('populated') ? [{ key: `fixture:${niche}`, category: 'operations', severity: 'high', kind: ['barbershop','dentist','clinic'].includes(niche) ? 'appointment' : 'order', createdAt: '2026-11-12T12:00:00.000Z', tab: 'operations', read: false }] : [],
        preferences: { operations: true, insights: true, reports: true },
        availableCategories: ['operations', 'insights', 'reports'],
      }} />
    </ClientePortalShell>
  </SiteChrome>,
);
