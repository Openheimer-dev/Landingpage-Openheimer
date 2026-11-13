"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { eq, and, or, desc, sql, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  saasTenants,
  saasMemberships,
  saasModules,
  saasServices,
  saasProfessionals,
  saasAppointments,
  saasProducts,
  saasVariants,
  saasOrders,
  saasCustomers,
  saasOperatingHours,
  saasAudit,
  clients,
  projects,
} from "@/lib/db/schema";
import { requireUser, currentUser } from "@/lib/auth/server";
import { countryDefaults, regionalLocale, isSupportedSaasCurrency, isValidSaasLocale, isValidSaasTimezone } from "./regional-settings";
import { NICHES, getNicheDefinition } from "./niche-config";
import {
  BusinessNiche,
  TenantStatus,
  SaasTenantSummary,
  BrandPalette,
  SaasKPIs,
  AppointmentRecord,
  OrderRecord,
  ProductRecord,
  ModuleKey,
} from "./types";

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Valida o acesso do usuário logado ao tenant especificado.
 * Permite administradores globais ou clientes membros ativos do tenant.
 * Bloqueia e lança erro caso não esteja autorizado.
 */
export async function verifyTenantAccess(tenantId: string): Promise<{
  tenant: typeof saasTenants.$inferSelect;
  role: "admin" | "owner" | "manager" | "staff";
}> {
  const user = await currentUser();
  if (!user) {
    throw new Error("Sessão expirada. Faça login para continuar.");
  }

  const database = db();
  const [tenant] = await database
    .select()
    .from(saasTenants)
    .where(eq(saasTenants.id, tenantId))
    .limit(1);

  if (!tenant) {
    throw new Error("Empresa SaaS não encontrada.");
  }

  if (user.admin) {
    return { tenant, role: "admin" };
  }
  if (tenant.status !== "active") throw new Error("Empresa SaaS indisponível.");

  // Verifica se o usuário autenticado possui vínculo ativo de membership ou é o dono do client_id
  const [membership] = await database
    .select()
    .from(saasMemberships)
    .where(
      and(
        eq(saasMemberships.tenant_id, tenantId),
        eq(saasMemberships.user_id, user.id),
        eq(saasMemberships.status, "active"),
      ),
    )
    .limit(1);

  if (membership) {
    return { tenant, role: membership.role as "owner" | "manager" | "staff" };
  }

  // Fallback: verificar se o usuário é o client associado por id/email
  const [clientRecord] = await database
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.id, tenant.client_id),
        or(
          eq(clients.email, user.email.toLowerCase()),
          user.id ? eq(clients.user_id, user.id) : sql`false`,
        ),
        eq(clients.enabled, true),
      ),
    )
    .limit(1);

  if (clientRecord) {
    return { tenant, role: "owner" };
  }

  throw new Error("Acesso não autorizado a esta empresa.");
}

/**
 * Retorna todos os tenants cadastrados para o painel administrativo.
 */
export async function listAdminTenants(): Promise<SaasTenantSummary[]> {
  await requireUser(true);
  const database = db();

  const rows = await database
    .select({
      id: saasTenants.id,
      clientId: saasTenants.client_id,
      clientName: clients.name,
      clientEmail: clients.email,
      projectId: saasTenants.project_id,
      projectName: projects.name,
      slug: saasTenants.slug,
      businessType: saasTenants.business_type,
      tradeName: saasTenants.trade_name,
      tagline: saasTenants.tagline,
      logoUrl: saasTenants.logo_url,
      brandTheme: saasTenants.brand_theme,
      countryCode: saasTenants.country_code,
      timezone: saasTenants.timezone,
      locale: saasTenants.locale,
      currency: saasTenants.currency,
      phone: saasTenants.phone,
      status: saasTenants.status,
      createdAt: saasTenants.created_at,
      updatedAt: saasTenants.updated_at,
      activatedAt: saasTenants.activated_at,
    })
    .from(saasTenants)
    .innerJoin(clients, eq(saasTenants.client_id, clients.id))
    .leftJoin(projects, eq(saasTenants.project_id, projects.id))
    .orderBy(desc(saasTenants.created_at));

  return rows.map((r) => ({
    ...r,
    businessType: r.businessType as BusinessNiche,
    status: r.status as TenantStatus,
    brandTheme: (typeof r.brandTheme === "string"
      ? JSON.parse(r.brandTheme)
      : r.brandTheme) as BrandPalette,
  }));
}

/**
 * Retorna os dados resumidos dos SaaS vinculados ao cliente autenticado atual.
 */
export async function getClientSaaSTenants(): Promise<SaasTenantSummary[]> {
  const user = await currentUser();
  if (!user) return [];

  const database = db();

  // 1. Obter client_id do usuário atual
  const [clientRecord] = await database
    .select()
    .from(clients)
    .where(
      and(
        or(
          eq(clients.email, user.email.toLowerCase()),
          user.id ? eq(clients.user_id, user.id) : sql`false`,
        ),
        eq(clients.enabled, true),
      ),
    )
    .limit(1);

  if (!clientRecord) return [];

  // 2. Buscar tenants onde o client_id seja o mesmo OU onde haja membership
  const rows = await database
    .select({
      id: saasTenants.id,
      clientId: saasTenants.client_id,
      clientName: clients.name,
      clientEmail: clients.email,
      projectId: saasTenants.project_id,
      projectName: projects.name,
      slug: saasTenants.slug,
      businessType: saasTenants.business_type,
      tradeName: saasTenants.trade_name,
      tagline: saasTenants.tagline,
      logoUrl: saasTenants.logo_url,
      brandTheme: saasTenants.brand_theme,
      countryCode: saasTenants.country_code,
      timezone: saasTenants.timezone,
      locale: saasTenants.locale,
      currency: saasTenants.currency,
      phone: saasTenants.phone,
      status: saasTenants.status,
      createdAt: saasTenants.created_at,
      updatedAt: saasTenants.updated_at,
      activatedAt: saasTenants.activated_at,
    })
    .from(saasTenants)
    .innerJoin(clients, eq(saasTenants.client_id, clients.id))
    .leftJoin(projects, eq(saasTenants.project_id, projects.id))
    .where(eq(saasTenants.client_id, clientRecord.id))
    .orderBy(desc(saasTenants.created_at));

  return rows.map((r) => ({
    ...r,
    businessType: r.businessType as BusinessNiche,
    status: r.status as TenantStatus,
    brandTheme: (typeof r.brandTheme === "string"
      ? JSON.parse(r.brandTheme)
      : r.brandTheme) as BrandPalette,
  }));
}

/**
 * Criação assistida de um novo SaaS Tenant pelo Administrador.
 * Gera tenant, módulos selecionados, vínculo de membership e seeds iniciais coerentes.
 */
export async function createSaaS({
  clientId,
  projectId,
  businessType,
  tradeName,
  tagline,
  logoUrl,
  brandTheme,
  timezone,
  locale,
  currency,
  phone,
  email,
  address,
  selectedModules,
}: {
  clientId: string;
  projectId?: string | null;
  businessType: BusinessNiche;
  tradeName: string;
  tagline?: string;
  logoUrl?: string;
  brandTheme: BrandPalette;
  timezone?: string;
  locale?: string;
  currency?: string;
  phone?: string;
  email?: string;
  address?: string;
  selectedModules?: ModuleKey[];
}): Promise<{ success: boolean; tenantId?: string; error?: string }> {
  const actor = await requireUser(true);
  const database = db();

  const nicheDef = getNicheDefinition(businessType);
  const baseSlug = slugify(tradeName) || businessType;
  const uniqueSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;

  try {
    const result = await database.transaction(async (tx) => {
      // 1. Country supplies defaults once; a user's display language cannot relabel money.
      const [clientRecord] = await tx
        .select()
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1);

      if (!clientRecord || !clientRecord.enabled) throw new Error("Cliente indisponível.");
      const defaults = countryDefaults(clientRecord.country_code);
      const chosenLocale = locale || regionalLocale(defaults.country, clientRecord.preferred_locale || defaults.locale);
      const chosenCurrency = (currency || (defaults.known ? defaults.currency : "")).toUpperCase();
      const chosenTimezone = timezone || (defaults.known ? defaults.timezone : "");
      if (!isValidSaasLocale(chosenLocale) || !isSupportedSaasCurrency(chosenCurrency) || !isValidSaasTimezone(chosenTimezone))
        throw new Error("Confira idioma regional, moeda de duas casas e fuso IANA antes de criar o SaaS.");

      // Inserir Tenant com o locale herdado do cliente
      const [newTenant] = await tx
        .insert(saasTenants)
        .values({
          client_id: clientId,
          project_id: projectId || null,
          slug: uniqueSlug,
          business_type: businessType,
          trade_name: tradeName,
          tagline: tagline || nicheDef.description,
          logo_url: logoUrl || null,
          brand_theme: JSON.stringify(brandTheme),
          country_code: defaults.country || "BR",
          timezone: chosenTimezone,
          locale: chosenLocale,
          currency: chosenCurrency,
          phone: phone || null,
          email: email || null,
          address: address || null,
          status: "building", // Inicia em produção
        })
        .returning();

      // 2. Criar Membership de Dono para o cliente vinculado

      if (clientRecord?.user_id) {
        await tx.insert(saasMemberships).values({
          tenant_id: newTenant.id,
          user_id: clientRecord.user_id,
          client_id: clientId,
          role: "owner",
          status: "active",
        });
      }

      // 3. Habilitar Módulos
      const modulesToEnable = selectedModules || nicheDef.defaultModules;
      for (const modKey of modulesToEnable) {
        await tx.insert(saasModules).values({
          tenant_id: newTenant.id,
          module_key: modKey,
          enabled: true,
        });
      }

      // 4. Horários de Funcionamento Padrão
      for (let day = 0; day <= 6; day++) {
        const isClosed = day === 0; // Domingo fechado
        await tx.insert(saasOperatingHours).values({
          tenant_id: newTenant.id,
          day_of_week: day,
          open_time: "09:00",
          close_time: day === 6 ? "18:00" : "20:00",
          is_closed: isClosed,
        });
      }

      // 5. Seed de Serviços / Profissionais (se for nicho de agendamento)
      if (["barbershop", "dentist", "clinic"].includes(businessType)) {
        const staffMap = new Map<string, string>();
        if (nicheDef.sampleStaff) {
          for (const s of nicheDef.sampleStaff) {
            const [createdProf] = await tx
              .insert(saasProfessionals)
              .values({
                tenant_id: newTenant.id,
                name: s.name,
                role_title: s.roleTitle || "Profissional",
                specialties: s.specialties || "",
                active: true,
              })
              .returning();
            staffMap.set(s.name, createdProf.id);
          }
        }

        const serviceMap = new Map<string, string>();
        for (const item of nicheDef.sampleItems) {
          const duration =
            typeof item.durationOrOptions === "number"
              ? item.durationOrOptions
              : 30;
          const [createdServ] = await tx
            .insert(saasServices)
            .values({
              tenant_id: newTenant.id,
              name: item.name,
              category: item.category,
              description: item.description,
              price_cents: item.priceCents,
              duration_minutes: duration,
              buffer_minutes: 5,
            })
            .returning();
          serviceMap.set(item.name, createdServ.id);
        }

        // Criar 2 agendamentos demonstrativos
        const profId = staffMap.values().next().value;
        const servId = serviceMap.values().next().value;
        if (profId && servId) {
          const today = new Date();
          today.setHours(14, 0, 0, 0);

          await tx.insert(saasAppointments).values({
            tenant_id: newTenant.id,
            professional_id: profId,
            service_id: servId,
            customer_name: "Lucas Ferreira",
            customer_phone: "+5511988887777",
            scheduled_at: today.toISOString(),
            duration_minutes: 45,
            total_price_cents: 6500,
            status: "confirmed",
            notes: "Primeiro atendimento agendado pelo sistema.",
          });
        }
      }

      // 6. Seed de Produtos / Variantes / Pedidos (se for nicho de catálogo/pedidos)
      if (
        ["coffee_shop", "restaurant", "clothing_store"].includes(businessType)
      ) {
        for (const item of nicheDef.sampleItems) {
          const options = Array.isArray(item.durationOrOptions)
            ? item.durationOrOptions
            : [];
          const [createdProduct] = await tx
            .insert(saasProducts)
            .values({
              tenant_id: newTenant.id,
              name: item.name,
              category: item.category,
              description: item.description,
              price_cents: item.priceCents,
              sku: `${baseSlug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
              options_json: JSON.stringify(options),
              is_available: true,
            })
            .returning();

          if (businessType === "clothing_store") {
            const sizes = ["P", "M", "G"];
            for (const s of sizes) {
              await tx.insert(saasVariants).values({
                tenant_id: newTenant.id,
                product_id: createdProduct.id,
                variant_type: "size",
                name: `Tamanho ${s}`,
                sku: `${createdProduct.sku}-${s}`,
                price_delta_cents: 0,
                stock_quantity: 10,
              });
            }
          }
        }

        // Criar pedido demonstrativo
        const sampleItems = nicheDef.sampleItems.slice(0, 2).map((i) => ({
          name: i.name,
          quantity: 1,
          unitPriceCents: i.priceCents,
        }));
        const total = sampleItems.reduce(
          (acc, curr) => acc + curr.unitPriceCents * curr.quantity,
          0,
        );

        await tx.insert(saasOrders).values({
          tenant_id: newTenant.id,
          customer_name: "Ana Beatriz Souza",
          customer_phone: "+5511977776666",
          order_type: businessType === "restaurant" ? "dine_in" : "takeout",
          table_number: businessType === "restaurant" ? "Mesa 04" : null,
          status: "preparing",
          items_json: JSON.stringify(sampleItems),
          total_cents: total,
          payment_method: "pix",
          notes: "Cliente pediu atenção especial ao preparo.",
        });
      }

      // 7. Auditoria de criação
      await tx.insert(saasAudit).values({
        tenant_id: newTenant.id,
        actor_id: actor.id,
        action: "tenant_created",
        details: `SaaS ${tradeName} criado com nicho ${businessType}`,
      });

      return newTenant.id;
    });

    return { success: true, tenantId: result };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[createSaaS] Erro na criação:", msg);
    return { success: false, error: "Falha ao salvar tenant SaaS no banco." };
  }
}

/**
 * Ativa o SaaS do cliente, liberando o acesso imediato no card da central.
 * Somente administradores autorizados.
 */
export async function activateSaaS(
  tenantId: string,
): Promise<{ success: boolean; error?: string }> {
  const actor = await requireUser(true);
  const database = db();

  const [tenant] = await database
    .select()
    .from(saasTenants)
    .where(eq(saasTenants.id, tenantId))
    .limit(1);

  if (!tenant) {
    return { success: false, error: "Tenant não encontrado." };
  }

  // Obter o cliente vinculado
  const [clientRecord] = await database
    .select()
    .from(clients)
    .where(eq(clients.id, tenant.client_id))
    .limit(1);

  await database.transaction(async (tx) => {
    // 1. Atualizar status do tenant para active
    await tx
      .update(saasTenants)
      .set({
        status: "active",
        activated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .where(eq(saasTenants.id, tenantId));

    // 2. Garantir que a membership existe para o user_id do cliente
    if (clientRecord?.user_id) {
      const [existingMem] = await tx
        .select()
        .from(saasMemberships)
        .where(
          and(
            eq(saasMemberships.tenant_id, tenantId),
            eq(saasMemberships.user_id, clientRecord.user_id),
          ),
        )
        .limit(1);

      if (!existingMem) {
        await tx.insert(saasMemberships).values({
          tenant_id: tenantId,
          user_id: clientRecord.user_id,
          client_id: clientRecord.id,
          role: "owner",
          status: "active",
        });
      } else {
        await tx
          .update(saasMemberships)
          .set({ status: "active" })
          .where(eq(saasMemberships.id, existingMem.id));
      }
    }

    // 3. Auditoria
    await tx.insert(saasAudit).values({
      tenant_id: tenantId,
      actor_id: actor.id,
      action: "tenant_activated",
      details: `SaaS ${tenant.trade_name} ativado com sucesso para o cliente ${tenant.client_id}`,
    });
  });

  return { success: true };
}

/**
 * Atualiza status do tenant (ex: suspender, pausar, voltar a building).
 */
export async function updateTenantStatus(
  tenantId: string,
  newStatus: TenantStatus,
): Promise<{ success: boolean; error?: string }> {
  const actor = await requireUser(true);
  const database = db();

  await database.transaction(async (tx) => {
    await tx
      .update(saasTenants)
      .set({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .where(eq(saasTenants.id, tenantId));

    await tx.insert(saasAudit).values({
      tenant_id: tenantId,
      actor_id: actor.id,
      action: "tenant_status_updated",
      details: `Status alterado para ${newStatus}`,
    });
  });

  return { success: true };
}

/**
 * Carrega a visão operacional completa do tenant:
 * Retorna tenant, módulos, agendamentos OU pedidos, produtos OU serviços, e KPIs.
 */
export async function getTenantOperationalData(tenantId: string) {
  const { tenant } = await verifyTenantAccess(tenantId);
  const database = db();

  // 1. Módulos
  const modulesRows = await database
    .select()
    .from(saasModules)
    .where(
      and(eq(saasModules.tenant_id, tenantId), eq(saasModules.enabled, true)),
    );
  const enabledModules = new Set(modulesRows.map((m) => m.module_key));

  // 2. Horários
  const hoursRows = await database
    .select()
    .from(saasOperatingHours)
    .where(eq(saasOperatingHours.tenant_id, tenantId))
    .orderBy(saasOperatingHours.day_of_week);

  const dayNames = [
    "Domingo",
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
  ];
  const operatingHours = hoursRows.map((h) => ({
    dayOfWeek: h.day_of_week,
    dayName: dayNames[h.day_of_week] || "Dia",
    openTime: h.open_time,
    closeTime: h.close_time,
    isOpen: !h.is_closed,
  }));

  // 3. Serviços e Profissionais
  const servicesRows = await database
    .select()
    .from(saasServices)
    .where(
      and(eq(saasServices.tenant_id, tenantId), eq(saasServices.active, true)),
    )
    .orderBy(desc(saasServices.created_at));

  const services = servicesRows.map((s) => ({
    id: s.id,
    tenantId: s.tenant_id,
    name: s.name,
    description: s.description || "",
    category: s.category || "Geral",
    priceCents: s.price_cents,
    durationMinutes: s.duration_minutes,
    bufferMinutes: s.buffer_minutes,
    active: s.active,
  }));

  const profRows = await database
    .select()
    .from(saasProfessionals)
    .where(
      and(
        eq(saasProfessionals.tenant_id, tenantId),
        eq(saasProfessionals.active, true),
      ),
    );

  const professionals = profRows.map((p) => ({
    id: p.id,
    tenantId: p.tenant_id,
    name: p.name,
    roleTitle: p.role_title || "Profissional",
    specialties: p.specialties || "",
    active: p.active,
  }));

  // 4. Agendamentos
  const apptRows = await database
    .select({
      id: saasAppointments.id,
      tenantId: saasAppointments.tenant_id,
      professionalId: saasAppointments.professional_id,
      professionalName: saasProfessionals.name,
      serviceId: saasAppointments.service_id,
      serviceName: saasServices.name,
      customerName: saasAppointments.customer_name,
      customerPhone: saasAppointments.customer_phone,
      customerEmail: saasAppointments.customer_email,
      scheduledAt: saasAppointments.scheduled_at,
      durationMinutes: saasAppointments.duration_minutes,
      totalPriceCents: saasAppointments.total_price_cents,
      status: saasAppointments.status,
      notes: saasAppointments.notes,
    })
    .from(saasAppointments)
    .leftJoin(
      saasProfessionals,
      eq(saasAppointments.professional_id, saasProfessionals.id),
    )
    .leftJoin(saasServices, eq(saasAppointments.service_id, saasServices.id))
    .where(eq(saasAppointments.tenant_id, tenantId))
    .orderBy(desc(saasAppointments.scheduled_at))
    .limit(50);

  const appointments: AppointmentRecord[] = apptRows.map((a) => ({
    id: a.id,
    tenantId: a.tenantId,
    professionalId: a.professionalId,
    professionalName: a.professionalName || "Qualquer profissional",
    serviceId: a.serviceId,
    serviceName: a.serviceName || "Serviço",
    customerName: a.customerName,
    customerPhone: a.customerPhone,
    customerEmail: a.customerEmail,
    scheduledAt: a.scheduledAt,
    durationMinutes: a.durationMinutes,
    totalPriceCents: a.totalPriceCents,
    status: a.status as AppointmentRecord["status"],
    notes: a.notes || "",
  }));

  // 5. Produtos
  const productRows = await database
    .select()
    .from(saasProducts)
    .where(eq(saasProducts.tenant_id, tenantId))
    .orderBy(desc(saasProducts.created_at));

  const products: ProductRecord[] = productRows.map((p) => ({
    id: p.id,
    tenantId: p.tenant_id,
    name: p.name,
    description: p.description || "",
    category: p.category || "Geral",
    priceCents: p.price_cents,
    sku: p.sku || "",
    imageUrl: p.image_url,
    isAvailable: p.is_available,
    options:
      typeof p.options_json === "string"
        ? JSON.parse(p.options_json)
        : p.options_json || [],
  }));

  const variantRows = await database
    .select()
    .from(saasVariants)
    .where(eq(saasVariants.tenant_id, tenantId));
  const variants = variantRows.map((v) => ({
    id: v.id,
    tenantId: v.tenant_id,
    productId: v.product_id,
    variantType: v.variant_type as "size" | "color" | "size_color" | "portion",
    name: v.name,
    sku: v.sku,
    priceDeltaCents: v.price_delta_cents,
    stockQuantity: v.stock_quantity,
  }));

  const customersRows = await database
    .select({
      id: saasCustomers.id,
      name: saasCustomers.name,
      phone: saasCustomers.phone,
      email: saasCustomers.email,
      notes: saasCustomers.notes,
    })
    .from(saasCustomers)
    .where(eq(saasCustomers.tenant_id, tenantId));

  // 6. Pedidos
  const orderRows = await database
    .select()
    .from(saasOrders)
    .where(eq(saasOrders.tenant_id, tenantId))
    .orderBy(desc(saasOrders.created_at))
    .limit(50);

  const orders: OrderRecord[] = orderRows.map((o) => ({
    id: o.id,
    tenantId: o.tenant_id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    orderType: o.order_type as OrderRecord["orderType"],
    tableNumber: o.table_number,
    status: o.status as OrderRecord["status"],
    items:
      typeof o.items_json === "string"
        ? JSON.parse(o.items_json)
        : o.items_json || [],
    totalCents: o.total_cents,
    paymentMethod: o.payment_method || "pix",
    notes: o.notes || "",
    createdAt: o.created_at,
    updatedAt: o.updated_at,
  }));

  // 7. KPIs
  let totalRevenueCents = 0;
  let todayRevenueCents = 0;
  let todayCount = 0;
  let pendingCount = 0;
  let completedCount = 0;
  let totalCount = 0;

  const todayStr = new Date().toISOString().slice(0, 10);

  if (appointments.length > 0) {
    totalCount = appointments.length;
    for (const a of appointments) {
      if (a.status === "completed") {
        totalRevenueCents += a.totalPriceCents;
      }
      if (a.scheduledAt.startsWith(todayStr)) {
        todayCount++;
        if (a.status === "completed") todayRevenueCents += a.totalPriceCents;
      }
      if (a.status === "pending") pendingCount++;
      if (a.status === "completed") completedCount++;
    }
  } else if (orders.length > 0) {
    totalCount = orders.length;
    for (const o of orders) {
      if (o.status === "completed") {
        totalRevenueCents += o.totalCents;
      }
      if (o.createdAt.startsWith(todayStr)) {
        todayCount++;
        if (o.status === "completed") todayRevenueCents += o.totalCents;
      }
      if (o.status === "received" || o.status === "preparing") pendingCount++;
      if (o.status === "completed") completedCount++;
    }
  }

  const kpis: SaasKPIs = {
    totalRevenueCents,
    todayCount,
    todayRevenueCents,
    pendingCount,
    completedRate:
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
    averageTicketCents:
      totalCount > 0
        ? Math.round(totalRevenueCents / (completedCount || 1))
        : 0,
  };

  const parsedBrandTheme: BrandPalette =
    typeof tenant.brand_theme === "string"
      ? JSON.parse(tenant.brand_theme)
      : tenant.brand_theme;

  return {
    tenant: {
      ...tenant,
      businessType: tenant.business_type as BusinessNiche,
      status: tenant.status as TenantStatus,
      brandTheme: parsedBrandTheme,
    },
    enabledModules: Array.from(enabledModules) as ModuleKey[],
    nicheDef: getNicheDefinition(tenant.business_type as BusinessNiche),
    operatingHours,
    automation: await (await import("./automation/actions")).getAutomationData(tenantId),
    appointments,
    services,
    professionals,
    products,
    variants,
    customers: customersRows,
    orders,
    kpis,
  };
}

/**
 * Atualiza status de um agendamento com isolamento de tenant.
 */
export async function updateAppointmentStatusAction({
  tenantId,
  appointmentId,
  newStatus,
}: {
  tenantId: string;
  appointmentId: string;
  newStatus: AppointmentRecord["status"];
}) {
  const { tenant } = await verifyTenantAccess(tenantId);
  if (!["pending", "confirmed", "completed", "cancelled", "no_show"].includes(newStatus)) throw new Error("Invalid status");
  await db().transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${tenantId},0))`);
    const [appointment] = await tx.select().from(saasAppointments).where(and(eq(saasAppointments.id,appointmentId),eq(saasAppointments.tenant_id,tenantId))).for("update");
    if (!appointment) throw new Error("Appointment not found");
    if (appointment.hold_expires_at && newStatus !== "cancelled") throw new Error("Confirm this reservation through the waitlist before expiry");
    if (["cancelled", "no_show"].includes(appointment.status) && !["cancelled", "no_show"].includes(newStatus)) {
      if (!appointment.professional_id) throw new Error("Assign a professional before reopening");
      await (await import("./automation/booking")).assertSlot(tx,tenant,appointment.professional_id,Date.parse(appointment.scheduled_at),appointment.duration_minutes+appointment.buffer_minutes,appointment.id);
    }
    await tx.update(saasAppointments).set({status:newStatus}).where(and(eq(saasAppointments.id,appointmentId),eq(saasAppointments.tenant_id,tenantId)));
  });
  revalidatePath("/cliente/saas");

  return { success: true };
}

/**
 * Atualiza status de um pedido com isolamento de tenant.
 */
export async function updateOrderStatusAction({
  tenantId,
  orderId,
  newStatus,
}: {
  tenantId: string;
  orderId: string;
  newStatus: OrderRecord["status"];
}) {
  await verifyTenantAccess(tenantId);
  if (
    !["received", "preparing", "ready", "completed", "cancelled"].includes(
      newStatus,
    )
  )
    throw new Error("Invalid status");
  const database = db();

  await database
    .update(saasOrders)
    .set({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .where(and(eq(saasOrders.id, orderId), eq(saasOrders.tenant_id, tenantId)));

  return { success: true };
}

/**
 * Criação rápida de agendamento no painel operacional.
 */
export async function createAppointmentAction({
  tenantId,
  customerName,
  customerPhone,
  serviceId,
  professionalId,
  scheduledAt,
  notes = "",
}: {
  tenantId: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  professionalId?: string;
  scheduledAt: string;
  notes?: string;
}) {
  const { tenant } = await verifyTenantAccess(tenantId);
  if (!customerName.trim() || customerName.length > 160 || customerPhone.length > 30 || notes.length > 1000)
    throw new Error("Invalid appointment");
  await (await import("./automation/booking")).reserveAppointment({tenant,customerName,customerPhone,serviceId,professionalId,scheduledAt,notes});
  revalidatePath("/cliente/saas");

  return { success: true };
}

/**
 * Criação rápida de pedido no painel operacional.
 */
export async function createOrderAction({
  tenantId,
  customerName,
  customerPhone,
  orderType = "takeout",
  tableNumber,
  items,
  notes = "",
}: {
  tenantId: string;
  customerName: string;
  customerPhone: string;
  orderType?: OrderRecord["orderType"];
  tableNumber?: string;
  items: {
    name: string;
    quantity: number;
    unitPriceCents: number;
    productId?: string;
  }[];
  notes?: string;
}) {
  await verifyTenantAccess(tenantId);
  const database = db();

  if (
    !customerName.trim() ||
    customerName.length > 160 ||
    customerPhone.length > 30 ||
    !["takeout", "dine_in", "whatsapp", "delivery"].includes(orderType) ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 50
  )
    throw new Error("Invalid order");
  for (const item of items) {
    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100 ||
      !Number.isSafeInteger(item.unitPriceCents) ||
      item.unitPriceCents < 0
    )
      throw new Error("Invalid item");
    if (item.productId) {
      const [product] = await database
        .select()
        .from(saasProducts)
        .where(
          and(
            eq(saasProducts.id, item.productId),
            eq(saasProducts.tenant_id, tenantId),
            eq(saasProducts.is_available, true),
          ),
        )
        .limit(1);
      if (!product) throw new Error("Product not found");
      item.name = product.name;
      item.unitPriceCents = product.price_cents;
    }
  }
  const total = items.reduce(
    (acc, curr) => acc + curr.unitPriceCents * curr.quantity,
    0,
  );

  await database.insert(saasOrders).values({
    tenant_id: tenantId,
    customer_name: customerName,
    customer_phone: customerPhone,
    order_type: orderType,
    table_number: tableNumber || null,
    status: "received",
    items_json: JSON.stringify(items),
    total_cents: total,
    notes,
  });

  return { success: true };
}

/**
 * Server Action para ativar o SaaS a partir do painel de administração.
 */
export async function activateSaaSAction(tenantId: string) {
  const result = await activateSaaS(tenantId);
  revalidatePath("/admin/saas");
  revalidatePath(`/admin/saas/${tenantId}`);
  revalidatePath("/cliente");
  revalidatePath("/cliente/saas");
  return result;
}

/**
 * Server Action para alterar status do tenant (ex: pausar, suspender, reativar).
 */
export async function updateTenantStatusAction(
  tenantId: string,
  status: TenantStatus,
) {
  const result = await updateTenantStatus(tenantId, status);
  revalidatePath("/admin/saas");
  revalidatePath(`/admin/saas/${tenantId}`);
  revalidatePath("/cliente");
  revalidatePath("/cliente/saas");
  return result;
}

/**
 * Server Action para criação do SaaS via assistente admin.
 */
export async function createSaaSAction(
  input: Parameters<typeof createSaaS>[0],
) {
  const result = await createSaaS(input);
  revalidatePath("/admin/saas");
  revalidatePath("/cliente");
  return result;
}

/** Existing monetary records and catalog prices always keep their original currency. */
export async function updateSaasIdentityAction(input: {
  tenantId: string;
  countryCode: string;
  locale: string;
  timezone: string;
  brandTheme: BrandPalette;
}) {
  const actor = await requireUser(true);
  const countryCode = input.countryCode.trim().toUpperCase();
  if (!countryDefaults(countryCode).known || !isValidSaasLocale(input.locale) || !isValidSaasTimezone(input.timezone))
    throw new Error("País, idioma regional ou fuso inválido.");
  const palette = input.brandTheme;
  if (![palette.primary, palette.secondary, palette.accent, palette.surface, palette.text].every(value => /^#[\da-f]{6}$/i.test(value)))
    throw new Error("A paleta precisa conter cores hexadecimais válidas.");
  await db().transaction(async tx => {
    const [tenant] = await tx.select({ id: saasTenants.id }).from(saasTenants).where(eq(saasTenants.id, input.tenantId)).limit(1);
    if (!tenant) throw new Error("SaaS não encontrado.");
    await tx.update(saasTenants).set({
      country_code: countryCode,
      locale: input.locale,
      timezone: input.timezone,
      brand_theme: JSON.stringify(palette),
      updated_at: new Date().toISOString(),
    }).where(eq(saasTenants.id, input.tenantId));
    await tx.insert(saasAudit).values({ tenant_id: input.tenantId, actor_id: actor.id, action: "tenant_identity_updated", details: "País, idioma, fuso ou paleta atualizados; moeda preservada." });
  });
  revalidatePath(`/admin/saas/${input.tenantId}`);
  revalidatePath("/cliente/saas");
  return { success: true };
}

/** Catalog mutations share the existing tenant authorization boundary. */
export async function saveSaasCatalogAction(input: {
  tenantId: string;
  id?: string;
  kind: "service" | "product";
  name: string;
  description: string;
  category: string;
  priceCents: number;
  durationMinutes: number;
  bufferMinutes: number;
  options: string[];
  sku: string;
}) {
  const { tenant } = await verifyTenantAccess(input.tenantId);
  if (
    !input.name.trim() ||
    input.name.length > 160 ||
    input.description.length > 2000 ||
    input.category.length > 100 ||
    !Number.isSafeInteger(input.priceCents) ||
    input.priceCents < 0 ||
    input.priceCents > 100000000
  )
    throw new Error("Invalid catalog input");
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    tenant.business_type,
  );
  if ((input.kind === "service") !== scheduling)
    throw new Error("Invalid catalog type");
  const database = db();
  const common = {
    name: input.name.trim(),
    description: input.description,
    category: input.category,
    price_cents: input.priceCents,
  };
  if (scheduling) {
    if (
      !Number.isSafeInteger(input.durationMinutes) ||
      input.durationMinutes < 5 ||
      input.durationMinutes > 480 ||
      !Number.isSafeInteger(input.bufferMinutes) ||
      input.bufferMinutes < 0 ||
      input.bufferMinutes > 120
    )
      throw new Error("Invalid duration");
    const values = {
      ...common,
      duration_minutes: input.durationMinutes,
      buffer_minutes: input.bufferMinutes,
    };
    if (input.id) {
      const rows = await database
        .update(saasServices)
        .set(values)
        .where(
          and(
            eq(saasServices.id, input.id),
            eq(saasServices.tenant_id, input.tenantId),
          ),
        )
        .returning({ id: saasServices.id });
      if (!rows.length) throw new Error("Not found");
    } else
      await database
        .insert(saasServices)
        .values({ ...values, tenant_id: input.tenantId });
  } else {
    if (
      !Array.isArray(input.options) ||
      input.options.length > 30 ||
      input.options.some((o) => typeof o !== "string" || o.length > 100) ||
      input.sku.length > 100
    )
      throw new Error("Invalid options");
    const values = {
      ...common,
      sku: input.sku,
      options_json: JSON.stringify(input.options),
    };
    if (input.id) {
      const rows = await database
        .update(saasProducts)
        .set(values)
        .where(
          and(
            eq(saasProducts.id, input.id),
            eq(saasProducts.tenant_id, input.tenantId),
          ),
        )
        .returning({ id: saasProducts.id });
      if (!rows.length) throw new Error("Not found");
    } else
      await database
        .insert(saasProducts)
        .values({ ...values, tenant_id: input.tenantId });
  }
  revalidatePath("/cliente/saas");
  return { success: true };
}

export async function saveSaasVariantAction(input: {
  tenantId: string;
  id?: string;
  productId: string;
  name: string;
  sku: string;
  stockQuantity: number;
  priceDeltaCents: number;
}) {
  const { tenant } = await verifyTenantAccess(input.tenantId);
  if (
    tenant.business_type !== "clothing_store" ||
    !input.name.trim() ||
    input.name.length > 120 ||
    input.sku.length > 100 ||
    !Number.isSafeInteger(input.stockQuantity) ||
    input.stockQuantity < 0 ||
    input.stockQuantity > 1000000 ||
    !Number.isSafeInteger(input.priceDeltaCents) ||
    Math.abs(input.priceDeltaCents) > 100000000
  )
    throw new Error("Invalid variant");
  const database = db();
  const [product] = await database
    .select({ id: saasProducts.id })
    .from(saasProducts)
    .where(
      and(
        eq(saasProducts.id, input.productId),
        eq(saasProducts.tenant_id, input.tenantId),
      ),
    )
    .limit(1);
  if (!product) throw new Error("Product not found");
  const values = {
    product_id: input.productId,
    name: input.name.trim(),
    sku: input.sku,
    stock_quantity: input.stockQuantity,
    price_delta_cents: input.priceDeltaCents,
  };
  if (input.id) {
    const result = await database
      .update(saasVariants)
      .set(values)
      .where(
        and(
          eq(saasVariants.id, input.id),
          eq(saasVariants.tenant_id, input.tenantId),
        ),
      )
      .returning({ id: saasVariants.id });
    if (!result.length) throw new Error("Variant not found");
  } else
    await database.insert(saasVariants).values({
      ...values,
      tenant_id: input.tenantId,
      variant_type: "size_color",
    });
  revalidatePath("/cliente/saas");
  return { success: true };
}

export async function saveSaasSettingsAction(input: {
  tenantId: string;
  tradeName: string;
  timezone: string;
  address: string;
  phone: string;
}) {
  const { role } = await verifyTenantAccess(input.tenantId);
  if (role === "staff") throw new Error("Forbidden");
  if (
    input.tradeName.trim().length < 2 ||
    input.tradeName.length > 160 ||
    input.address.length > 300 ||
    input.phone.length > 35
  )
    throw new Error("Invalid settings");
  new Intl.DateTimeFormat("en", { timeZone: input.timezone }).format(
    new Date(),
  );
  await db()
    .update(saasTenants)
    .set({
      trade_name: input.tradeName.trim(),
      timezone: input.timezone,
      address: input.address,
      phone: input.phone,
      updated_at: new Date().toISOString(),
    })
    .where(eq(saasTenants.id, input.tenantId));
  revalidatePath("/cliente/saas");
  return { success: true };
}

export async function saveSaasPersonAction(input: {
  tenantId: string;
  id?: string;
  kind: "customer" | "professional";
  name: string;
  phone: string;
  email: string;
  notes: string;
  roleTitle: string;
}) {
  const { role } = await verifyTenantAccess(input.tenantId);
  if (input.kind === "professional" && role === "staff")
    throw new Error("Forbidden");
  if (
    !["customer", "professional"].includes(input.kind) ||
    input.name.trim().length < 2 ||
    input.name.length > 160 ||
    input.phone.length > 35 ||
    input.email.length > 254 ||
    input.notes.length > 2000 ||
    input.roleTitle.length > 100 ||
    (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email))
  )
    throw new Error("Invalid person");
  const database = db();
  if (input.kind === "customer") {
    const values = {
      name: input.name.trim(),
      phone: input.phone || null,
      email: input.email || null,
      notes: input.notes,
    };
    if (input.id) {
      const rows = await database
        .update(saasCustomers)
        .set(values)
        .where(
          and(
            eq(saasCustomers.id, input.id),
            eq(saasCustomers.tenant_id, input.tenantId),
          ),
        )
        .returning({ id: saasCustomers.id });
      if (!rows.length) throw new Error("Not found");
    } else
      await database
        .insert(saasCustomers)
        .values({ ...values, tenant_id: input.tenantId });
  } else {
    const values = {
      name: input.name.trim(),
      phone: input.phone || null,
      email: input.email || null,
      specialties: input.notes,
      role_title: input.roleTitle,
    };
    if (input.id) {
      const rows = await database
        .update(saasProfessionals)
        .set(values)
        .where(
          and(
            eq(saasProfessionals.id, input.id),
            eq(saasProfessionals.tenant_id, input.tenantId),
          ),
        )
        .returning({ id: saasProfessionals.id });
      if (!rows.length) throw new Error("Not found");
    } else
      await database
        .insert(saasProfessionals)
        .values({ ...values, tenant_id: input.tenantId });
  }
  revalidatePath("/cliente/saas");
  return { success: true };
}
