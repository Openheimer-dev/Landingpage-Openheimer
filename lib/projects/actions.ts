"use server";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser, getAuth } from "@/lib/auth/server";
import { regionalSettings } from "@/lib/saas/regional-settings";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import {
  clients,
  projects,
  steps,
  updates,
  audit,
  saasTenants,
} from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/resend";
import { projectUpdateEmailTemplate } from "@/lib/email/templates";
import { validateAndFormatPhone } from "@/lib/whatsapp/phone";
import {
  isValidCountryCode,
  suggestLocaleForCountry,
  type SupportedLocale,
} from "@/lib/whatsapp/countries";

function field(data: FormData, key: string, max = 5000) {
  const value = data.get(key);
  if (typeof value !== "string" || value.length > max)
    throw new Error("Dados inválidos.");
  return value.trim();
}

function uuid(value: string) {
  if (!/^[0-9a-f-]{36}$/i.test(value))
    throw new Error("Identificador inválido.");
  return value;
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/cliente", "layout");
}

export async function saveClient(data: FormData) {
  const user = await requireUser(true);
  const name = field(data, "name", 120);
  if (name.length < 2) throw new Error("Informe o nome.");

  const rawCountry = data.has("country_code")
    ? field(data, "country_code", 10).toUpperCase()
    : "BR";
  const countryCode = isValidCountryCode(rawCountry) ? rawCountry : "BR";

  const validLocales = new Set(["pt-br", "en", "es", "fr-ca"]);
  let preferredLocale = data.has("preferred_locale")
    ? field(data, "preferred_locale", 10).toLowerCase()
    : "";
  if (!validLocales.has(preferredLocale)) {
    preferredLocale = suggestLocaleForCountry(countryCode);
  }

  const rawPhone = data.has("phone") ? field(data, "phone", 35) : "";
  let phoneToSave: string | null = null;
  if (rawPhone) {
    const phoneVal = validateAndFormatPhone(rawPhone, countryCode);
    if (!phoneVal.valid) {
      throw new Error(phoneVal.error || "Número de WhatsApp inválido.");
    }
    phoneToSave = phoneVal.e164;
  }
  const whatsappConsent =
    data.get("whatsapp_consent") === "on" ||
    data.get("whatsapp_consent") === "true";

  await db().transaction(async (tx) => {
    const id = data.has("id") ? uuid(field(data, "id")) : null;
    let target: string;
    if (id) {
      await tx
        .update(clients)
        .set({
          name,
          country_code: countryCode,
          preferred_locale: preferredLocale,
          phone: phoneToSave,
          whatsapp_consent: whatsappConsent,
          whatsapp_consent_at: whatsappConsent ? new Date() : null,
          enabled:
            data.get("enabled") === "on" || data.get("enabled") === "true",
        })
        .where(eq(clients.id, id));
      target = id;
    } else {
      const email = field(data, "email", 254).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw new Error("E-mail inválido.");
      const [client] = await tx
        .insert(clients)
        .values({
          name,
          email,
          country_code: countryCode,
          preferred_locale: preferredLocale,
          phone: phoneToSave,
          whatsapp_consent: whatsappConsent,
          whatsapp_consent_at: whatsappConsent ? new Date() : null,
        })
        .returning();
      target = client.id;
    }
    // Serialize currency initialization with bookings and the manual financial ledger.
    const currencyTenants = await tx.select({id:saasTenants.id}).from(saasTenants).where(eq(saasTenants.client_id,target)).orderBy(saasTenants.id);
    for (const tenant of currencyTenants) await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${tenant.id},0))`);
    const region = regionalSettings(preferredLocale);
    await tx
      .update(saasTenants)
      .set({
        locale: region.locale,
        currency: sql`CASE WHEN NOT EXISTS(SELECT 1 FROM saas_orders WHERE tenant_id=${saasTenants.id}) AND NOT EXISTS(SELECT 1 FROM saas_appointments WHERE tenant_id=${saasTenants.id}) AND NOT EXISTS(SELECT 1 FROM saas_financial_entries WHERE tenant_id=${saasTenants.id}) THEN ${region.currency} ELSE ${saasTenants.currency} END`,
      })
      .where(eq(saasTenants.client_id, target));
    await tx
      .insert(audit)
      .values({ actor_id: user.id, action: "client_saved", target_id: target });
  });
  refresh();
}

export async function saveProject(data: FormData) {
  const user = await requireUser(true);
  const name = field(data, "name", 180);
  if (name.length < 2) throw new Error("Informe o nome.");

  const status = field(data, "status");
  if (!["planned", "in_progress", "paused", "completed"].includes(status))
    throw new Error("Status inválido.");

  const preview = field(data, "preview", 2000);
  if (preview && new URL(preview).protocol !== "https:")
    throw new Error("Use HTTPS.");

  const delivery = field(data, "delivery", 10);
  if (delivery && !/^\d{4}-\d{2}-\d{2}$/.test(delivery))
    throw new Error("Data inválida.");

  const specialDeliveryIncluded =
    data.get("special_delivery_included") === "on" ||
    data.get("special_delivery_included") === "true";
  const rawDeliveryStatus = data.get("special_delivery_status");
  const specialDeliveryStatus =
    typeof rawDeliveryStatus === "string" &&
    ["preparing", "customizing", "ready", "dispatched", "delivered"].includes(
      rawDeliveryStatus,
    )
      ? rawDeliveryStatus
      : "preparing";
  const rawDeliveryNotes = data.get("special_delivery_notes");
  const specialDeliveryNotes =
    typeof rawDeliveryNotes === "string" && rawDeliveryNotes.trim()
      ? rawDeliveryNotes.trim().slice(0, 2000)
      : "";

  await db().transaction(async (tx) => {
    const start = field(data, "start", 10);
    if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start))
      throw new Error("Data inválida.");

    const rawWebsiteUrl = field(data, "website_url", 2000);
    let websiteUrl: string | null = null;
    if (rawWebsiteUrl) {
      try {
        const parsed = new URL(rawWebsiteUrl);
        if (parsed.protocol !== "https:")
          throw new Error("A URL do website deve utilizar HTTPS.");
        websiteUrl = parsed.toString();
      } catch (err: any) {
        throw new Error(err.message || "URL do website inválida.");
      }
    }
    const rawWebsiteStatus = data.get("website_status");
    const websiteStatus =
      typeof rawWebsiteStatus === "string" &&
      ["building", "testing", "published", "suspended"].includes(
        rawWebsiteStatus,
      )
        ? rawWebsiteStatus
        : "building";

    const values = {
      name,
      description: field(data, "description"),
      plan: field(data, "plan", 120),
      start_date: start || null,
      client_id: uuid(field(data, "client")),
      status,
      preview_url: preview || null,
      delivery_date: delivery || null,
      special_delivery_included: specialDeliveryIncluded,
      special_delivery_status: specialDeliveryStatus,
      special_delivery_notes: specialDeliveryNotes,
      website_url: websiteUrl,
      website_status: websiteStatus,
      updated_at: new Date().toISOString(),
    };

    const id = data.has("id") ? uuid(field(data, "id")) : null;
    const [project] = id
      ? await tx
          .update(projects)
          .set(values)
          .where(eq(projects.id, id))
          .returning()
      : await tx.insert(projects).values(values).returning();

    if (!project) throw new Error("Projeto não encontrado.");

    if (!id) {
      await tx
        .insert(steps)
        .values(
          [
            "Briefing",
            "Planejamento",
            "Design",
            "Desenvolvimento",
            "Testes e revisão",
            "Publicação e entrega",
          ].map((stepName, i) => ({
            project_id: project.id,
            name: stepName,
            position: i + 1,
          })),
        );
    }

    await tx
      .insert(audit)
      .values({
        actor_id: user.id,
        action: "project_saved",
        target_id: project.id,
      });
  });
  refresh();
}

export async function saveStep(data: FormData) {
  const user = await requireUser(true);
  const id = uuid(field(data, "id"));
  const status = field(data, "status");
  if (
    !["pending", "in_progress", "awaiting_approval", "completed"].includes(
      status,
    )
  )
    throw new Error("Status inválido.");

  await db().transaction(async (tx) => {
    await tx.update(steps).set({ status }).where(eq(steps.id, id));
    await tx
      .insert(audit)
      .values({ actor_id: user.id, action: "step_saved", target_id: id });
  });
  refresh();
}

export async function addDefaultSteps(data: FormData) {
  const user = await requireUser(true);
  const id = uuid(field(data, "id"));

  await db().transaction(async (tx) => {
    const [project] = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, id))
      .for("update");
    if (!project) throw new Error("Projeto não encontrado.");

    const existing = await tx
      .select({ id: steps.id })
      .from(steps)
      .where(eq(steps.project_id, id))
      .limit(1);
    if (existing.length) return;

    await tx
      .insert(steps)
      .values(
        [
          "Briefing",
          "Planejamento",
          "Design",
          "Desenvolvimento",
          "Testes e revisão",
          "Publicação e entrega",
        ].map((name, i) => ({ project_id: id, name, position: i + 1 })),
      );

    await tx
      .insert(audit)
      .values({
        actor_id: user.id,
        action: "default_steps_added",
        target_id: id,
      });
  });
  refresh();
}

export async function addUpdate(data: FormData) {
  const user = await requireUser(true);
  const id = uuid(field(data, "id"));
  const body = field(data, "body");
  if (!body) throw new Error("Informe a atualização.");

  const link = field(data, "link", 2000);
  if (link && new URL(link).protocol !== "https:")
    throw new Error("Use HTTPS.");

  const step = data.get("step");
  let clientEmail: string | undefined;
  let clientName: string | undefined;
  let projectName: string | undefined;
  let stageName: string | undefined;

  await db().transaction(async (tx) => {
    const stepId = typeof step === "string" && step ? uuid(step) : null;
    if (stepId) {
      const [stage] = await tx.select().from(steps).where(eq(steps.id, stepId));
      if (!stage || stage.project_id !== id) throw new Error("Etapa inválida.");
      stageName = stage.name;
    }

    await tx
      .insert(updates)
      .values({
        project_id: id,
        body,
        step_id: stepId,
        link_url: link || null,
      });
    const [proj] = await tx
      .update(projects)
      .set({ updated_at: new Date().toISOString() })
      .where(eq(projects.id, id))
      .returning();
    await tx
      .insert(audit)
      .values({ actor_id: user.id, action: "update_published", target_id: id });

    if (proj) {
      projectName = proj.name;
      const [client] = await tx
        .select()
        .from(clients)
        .where(eq(clients.id, proj.client_id))
        .limit(1);
      if (client && client.enabled) {
        clientEmail = client.email;
        clientName = client.name;
      }
    }
  });

  refresh();

  // Envio de e-mail de notificação de atualização via Resend
  if (clientEmail && clientName && projectName) {
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://openpage-blush.vercel.app";
    const portalUrl = `${siteUrl.replace(/\/$/, "")}/cliente/projetos/${id}`;
    const { subject, html } = projectUpdateEmailTemplate({
      clientName,
      projectName,
      updateBody: body,
      portalUrl,
    });

    await sendEmail({
      to: clientEmail,
      subject,
      html,
      idempotencyKey: `update-${id}-${Date.now()}`,
    }).catch((err) => {
      console.error("[addUpdate] Falha ao enviar e-mail de atualização:", err);
    });
  }
}

export async function inviteClient(data: FormData) {
  const actor = await requireUser(true);
  const id = uuid(field(data, "id"));
  const database = db();
  const [client] = await database
    .select()
    .from(clients)
    .where(eq(clients.id, id));
  if (!client || !client.enabled) throw new Error("Cliente não habilitado.");

  const auth = getAuth();
  if (!client.user_id) {
    const found = await auth.admin.listUsers({
      query: { searchValue: client.email, searchField: "email", limit: 100 },
    });
    if (found.error)
      throw new Error("Não foi possível consultar as identidades.");
    const existing = found.data?.users.find(
      (user) => user.email.toLowerCase() === client.email.toLowerCase(),
    );
    let userId = existing?.id;
    if (!userId) {
      const result = await auth.admin.createUser({
        email: client.email,
        name: client.name,
        password: randomBytes(36).toString("base64url"),
        role: "user",
      });
      if (result.error || !result.data?.user)
        throw new Error("Não foi possível provisionar a identidade.");
      userId = result.data.user.id;
    }
    await database
      .update(clients)
      .set({ user_id: userId })
      .where(eq(clients.id, id));
  }

  const origin = (await headers()).get("origin");
  if (!origin || !/^https?:\/\//.test(origin))
    throw new Error("Origem inválida.");

  const result = await auth.requestPasswordReset({
    email: client.email,
    redirectTo: new URL("/cliente/redefinir", origin).href,
  });
  if (result.error) throw new Error("O envio de ativação não foi aceito.");
  await database
    .insert(audit)
    .values({
      actor_id: actor.id,
      action: "invitation_reset_email_requested",
      target_id: id,
    });
  refresh();
}
