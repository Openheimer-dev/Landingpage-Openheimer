"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  Check,
  Clock,
  AlertTriangle,
  Layers,
  Calendar,
  ShoppingBag,
  Filter,
} from "lucide-react";
import type {
  SaasOperationalData,
  OrderRecord,
  AppointmentRecord,
} from "@/lib/saas/types";
import {
  formatSaasMoney,
  formatSaasDateTime,
  type SaasSupportedLocale,
} from "@/lib/saas/i18n";
import { visionCopy as copy, type VisionCopyKey } from "@/lib/saas/vision-copy";
import {
  createOrderAction,
  createAppointmentAction,
  updateOrderStatusAction,
  updateAppointmentStatusAction,
  saveSaasCatalogAction,
} from "@/lib/saas/service";
import s from "./vision-saas.module.css";
import { VisionPeopleEditor } from "./vision-people-editor";

export function VisionRecordsView({
  data,
  locale,
  searchQuery = "",
  mode,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
  mode: "operations" | "catalog" | "team" | "billing";
}) {
  const router = useRouter();
  const t = (key: VisionCopyKey) => copy(locale, key);
  const money = (n: number) => formatSaasMoney(n, data.tenant.currency, locale, data.tenant.country_code);
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );

  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const items = scheduling ? data.services : data.products;
  const records = scheduling ? data.appointments : data.orders;

  const match = (value: string) =>
    value.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase());

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (mode === "catalog") {
        await saveSaasCatalogAction({
          tenantId: data.tenant.id,
          id: editing === "new" ? undefined : editing || undefined,
          kind: scheduling ? "service" : "product",
          name: String(form.get("name")),
          description: String(form.get("description") || ""),
          category: String(form.get("category") || ""),
          priceCents: Math.round(Number(form.get("price")) * 100),
          durationMinutes: Number(form.get("duration") || 30),
          bufferMinutes: Number(form.get("buffer") || 0),
          options: String(form.get("options") || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          sku: String(form.get("sku") || ""),
        });
      } else if (scheduling) {
        await createAppointmentAction({
          tenantId: data.tenant.id,
          customerName: String(form.get("name")),
          customerPhone: String(form.get("phone")),
          serviceId: String(form.get("item")),
          professionalId: String(form.get("professional")) || undefined,
          scheduledAt: String(form.get("date")),
          notes: String(form.get("notes") || ""),
        });
      } else {
        const product = data.products.find((p) => p.id === form.get("item"));
        if (!product) throw Error();
        await createOrderAction({
          tenantId: data.tenant.id,
          customerName: String(form.get("name")),
          customerPhone: String(form.get("phone")),
          orderType: String(form.get("orderType")) as OrderRecord["orderType"],
          tableNumber: String(form.get("table") || ""),
          items: [
            {
              name: product.name,
              productId: product.id,
              quantity: Number(form.get("quantity")),
              unitPriceCents: product.priceCents,
            },
          ],
          notes: String(form.get("notes") || ""),
        });
      }
      setEditing(null);
      router.refresh();
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  }

  async function status(id: string, value: string) {
    setBusy(true);
    setError("");
    try {
      if (scheduling) {
        await updateAppointmentStatusAction({
          tenantId: data.tenant.id,
          appointmentId: id,
          newStatus: value as AppointmentRecord["status"],
        });
      } else {
        await updateOrderStatusAction({
          tenantId: data.tenant.id,
          orderId: id,
          newStatus: value as OrderRecord["status"],
        });
      }
      router.refresh();
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  }

  const current = items.find((i) => i.id === editing);

  // Niche-aware title
  let title: string = t(
    mode === "operations"
      ? scheduling
        ? "agenda"
        : "orders"
      : mode === "catalog"
        ? scheduling
          ? "services"
          : "catalog"
        : mode,
  );

  if (mode === "team") {
    const nicheTitles: Record<string, string> = {
      coffee_shop: "Equipe & Baristas",
      barbershop: "Barbeiros & Profissionais",
      dentist: "Dentistas & Auxiliares",
      clinic: "Corpo Clínico & Terapeutas",
      restaurant: "Equipe & Salão/Cozinha",
      clothing_store: "Consultores & Vendedores",
    };
    title = nicheTitles[data.tenant.businessType] || t("team");
  }

  const statusOptions = scheduling
    ? ["pending", "confirmed", "completed", "cancelled", "no_show"]
    : ["received", "preparing", "ready", "completed", "cancelled"];

  // Unique categories for catalog filtering
  const uniqueCategories = Array.from(
    new Set(items.map((i) => i.category).filter(Boolean)),
  );

  // Status badge style helper
  const getStatusBadgeClass = (st: string) => {
    if (st === "completed") return s.badgeSuccess;
    if (st === "cancelled" || st === "no_show") return s.badgeDanger;
    return s.badgeInfo;
  };

  // Filter records
  const filteredRecords = records.filter((r) => {
    const textMatch = match(
      r.customerName +
        ("orderNumber" in r ? " " + r.orderNumber : " " + r.serviceName),
    );
    const filterMatch = statusFilter === "all" || r.status === statusFilter;
    return textMatch && filterMatch;
  });

  // Filter catalog items
  const filteredItems = items.filter((i) => {
    const textMatch = match(i.name + " " + i.category);
    const filterMatch = categoryFilter === "all" || i.category === categoryFilter;
    return textMatch && filterMatch;
  });

  // Operations stats
  const totalOps = records.length;
  const completedOps = records.filter((r) => r.status === "completed");
  const pendingOps = records.filter((r) =>
    scheduling ? r.status === "pending" || r.status === "confirmed" : r.status === "received" || r.status === "preparing",
  );
  const realizedRevenue = completedOps.reduce(
    (sum, r) => sum + ("totalCents" in r ? r.totalCents : r.totalPriceCents),
    0,
  );

  return (
    <div className={s.recordsView}>
      {/* Header Row */}
      <div className={s.recordsHeading} style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2>{title}</h2>
          <p className={s.cardHeaderSubtitle}>{data.tenant.trade_name}</p>
        </div>

        {(mode === "operations" || mode === "catalog") && (
          <button
            className={s.primaryButton}
            onClick={() => {
              setEditing("new");
              setError("");
            }}
          >
            {t("new")} +
          </button>
        )}
      </div>

      {mode === "team" && <VisionPeopleEditor data={data} locale={locale} kind="professional" />}

      {error && !editing && <p role="alert" style={{ color: "#ff5252" }}>{error}</p>}

      {/* Editing Form Modal */}
      {editing && (
        <form className={s.recordForm} onSubmit={submit}>
          <h3>
            {editing === "new" ? t("new") : t("edit")} · {title}
          </h3>
          <label>
            {t(mode === "catalog" ? "name" : "customer")}
            <input
              name="name"
              defaultValue={current?.name}
              required
              maxLength={160}
            />
          </label>
          {mode === "catalog" ? (
            <>
              <label>
                {t("value")}
                <input
                  type="number"
                  name="price"
                  defaultValue={current ? current.priceCents / 100 : 0}
                  min="0"
                  max="1000000"
                  step=".01"
                  required
                />
              </label>
              <label>
                {t("category")}
                <input
                  name="category"
                  defaultValue={current?.category}
                  maxLength={100}
                />
              </label>
              <label>
                {t("description")}
                <textarea
                  name="description"
                  defaultValue={current?.description}
                  maxLength={2000}
                />
              </label>
              {scheduling ? (
                <>
                  <label>
                    {t("duration")}
                    <input
                      type="number"
                      name="duration"
                      min="5"
                      max="480"
                      defaultValue={
                        current && "durationMinutes" in current
                          ? current.durationMinutes
                          : 30
                      }
                      required
                    />
                  </label>
                  <label>
                    {t("buffer")}
                    <input
                      type="number"
                      name="buffer"
                      min="0"
                      max="120"
                      defaultValue={
                        current && "bufferMinutes" in current
                          ? current.bufferMinutes
                          : 0
                      }
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    SKU
                    <input
                      name="sku"
                      defaultValue={
                        current && "sku" in current ? current.sku : ""
                      }
                      maxLength={100}
                    />
                  </label>
                  <label>
                    {t("options")}
                    <input
                      name="options"
                      defaultValue={
                        current && "options" in current
                          ? current.options.join(", ")
                          : ""
                      }
                      maxLength={1000}
                    />
                  </label>
                </>
              )}
            </>
          ) : (
            <>
              <label>
                {t("phone")}
                <input name="phone" type="tel" required maxLength={30} />
              </label>
              <label>
                {t("item")}
                <select name="item" required>
                  {items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} · {money(i.priceCents)}
                    </option>
                  ))}
                </select>
              </label>
              {scheduling ? (
                <>
                  <label>
                    {t("team")}
                    <select name="professional">
                      <option value="">—</option>
                      {data.professionals.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("date")}
                    <input name="date" type="datetime-local" required />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    {t("quantity")}
                    <input
                      name="quantity"
                      type="number"
                      min="1"
                      max="100"
                      defaultValue="1"
                      required
                    />
                  </label>
                  <label>
                    {t("orderType")}
                    <select name="orderType">
                      {(data.tenant.businessType === "clothing_store"
                        ? ["takeout", "delivery", "whatsapp"]
                        : ["takeout", "dine_in", "delivery", "whatsapp"]
                      ).map((type) => (
                        <option key={type} value={type}>
                          {t(type as VisionCopyKey)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {data.tenant.businessType === "restaurant" && (
                    <label>
                      {t("table")}
                      <input name="table" maxLength={20} />
                    </label>
                  )}
                </>
              )}
              <label>
                {t("notes")}
                <textarea name="notes" maxLength={2000} />
              </label>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <div className={s.formActions}>
            <button className={s.primaryButton} disabled={busy}>
              {busy ? "…" : t("save")}
            </button>
            <button
              type="button"
              className={s.secondaryButton}
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              {t("cancel")}
            </button>
          </div>
        </form>
      )}

      {/* Mode = Team */}
      {mode === "team" ? (
        <>
          <div className={s.recordCards}>
            {data.professionals
              .filter((p) =>
                match(p.name + " " + p.roleTitle + " " + p.specialties),
              )
              .map((p) => (
                <article className={s.cardGlass} key={p.id}>
                  <span className={s.recordAvatar}>{p.name.charAt(0)}</span>
                  <h3>{p.name}</h3>
                  <p style={{ fontWeight: 600, color: "var(--vision-brand-accent, #0075ff)" }}>
                    {p.roleTitle}
                  </p>
                  <p style={{ fontSize: 12, opacity: 0.8 }}>{p.specialties}</p>
                  <span
                    className={`${s.badgePill} ${
                      p.active ? s.badgeSuccess : s.badgeDanger
                    }`}
                  >
                    {t(p.active ? "active" : "unavailable")}
                  </span>
                </article>
              ))}
          </div>
          {!data.professionals.length && (
            <p className={`${s.emptyState} ${s.emptyPanel}`}>{t("empty")}</p>
          )}

          <article className={s.cardGlass}>
            <h2>{t("hours")}</h2>
            <div className={s.hoursGrid}>
              {data.operatingHours.map((h) => (
                <div key={h.dayOfWeek}>
                  <strong>
                    {new Intl.DateTimeFormat(
                      locale === "pt-br"
                        ? "pt-BR"
                        : locale === "fr-ca"
                          ? "fr-CA"
                          : locale,
                      { weekday: "long", timeZone: "UTC" },
                    ).format(new Date(Date.UTC(2026, 10, 8 + h.dayOfWeek)))}
                  </strong>
                  <p>
                    {h.isOpen ? `${h.openTime} – ${h.closeTime}` : t("closed")}
                  </p>
                </div>
              ))}
            </div>
            {!data.operatingHours.length && (
              <p className={s.emptyState}>{t("empty")}</p>
            )}
          </article>
        </>
      ) : mode === "catalog" ? (
        /* Mode = Catalog */
        <article className={s.cardGlass}>
          {/* Category Filter Pills */}
          {uniqueCategories.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                marginBottom: 16,
              }}
            >
              <button
                type="button"
                className={`${s.localeBtn} ${
                  categoryFilter === "all" ? s.localeBtnActive : ""
                }`}
                onClick={() => setCategoryFilter("all")}
                style={{ fontSize: 11, padding: "4px 12px" }}
              >
                {t("filterAll")}
              </button>
              {uniqueCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`${s.localeBtn} ${
                    categoryFilter === cat ? s.localeBtnActive : ""
                  }`}
                  onClick={() => setCategoryFilter(cat)}
                  style={{ fontSize: 11, padding: "4px 12px" }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className={s.tableScroll}>
            <table className={s.visionTable}>
              <thead>
                <tr>
                  <th>{t("item")}</th>
                  <th>{t("category")}</th>
                  <th>{t("value")}</th>
                  <th>{t(scheduling ? "duration" : "status")}</th>
                  <th>{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <strong>{i.name}</strong>
                      <small>{i.description}</small>
                      {"options" in i && i.options && (
                        <small>{i.options.join(" · ")}</small>
                      )}
                    </td>
                    <td>
                      <span className={s.badgePill}>{i.category}</span>
                    </td>
                    <td>
                      <strong>{money(i.priceCents)}</strong>
                    </td>
                    <td>
                      {"durationMinutes" in i
                        ? `${i.durationMinutes} + ${i.bufferMinutes} min`
                        : (
                          <span
                            className={`${s.badgePill} ${
                              i.isAvailable ? s.badgeSuccess : s.badgeDanger
                            }`}
                          >
                            {t(i.isAvailable ? "active" : "unavailable")}
                          </span>
                        )}
                    </td>
                    <td>
                      <button
                        onClick={() => setEditing(i.id)}
                        style={{
                          fontSize: 11,
                          padding: "4px 10px",
                          borderRadius: 8,
                        }}
                      >
                        {t("edit")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredItems.length && (
              <p className={s.emptyState}>{t("empty")}</p>
            )}
          </div>
        </article>
      ) : (
        /* Mode = Operations or Billing */
        <>
          {mode === "operations" && (
            <>
              {/* Operations Quick Summary KPI Cards */}
              <div className={s.recordCards} style={{ marginBottom: 16 }}>
                <article className={s.statCard}>
                  <div className={s.statInfo}>
                    <p className={s.statSubtitle}>{t("revenue")}</p>
                    <div className={s.statValueRow}>
                      <strong className={s.statValue}>
                        {money(realizedRevenue)}
                      </strong>
                    </div>
                    <p className={s.cardHeaderSubtitle}>{t("completed")}</p>
                  </div>
                  <div className={s.statIconBox}>
                    <Wallet size={18} />
                  </div>
                </article>

                <article className={s.statCard}>
                  <div className={s.statInfo}>
                    <p className={s.statSubtitle}>
                      {t(scheduling ? "agenda" : "orders")}
                    </p>
                    <div className={s.statValueRow}>
                      <strong className={s.statValue}>{totalOps}</strong>
                    </div>
                    <p className={s.cardHeaderSubtitle}>{t("records")}</p>
                  </div>
                  <div className={s.statIconBox}>
                    {scheduling ? <Calendar size={18} /> : <ShoppingBag size={18} />}
                  </div>
                </article>

                <article className={s.statCard}>
                  <div className={s.statInfo}>
                    <p className={s.statSubtitle}>{t("completed")}</p>
                    <div className={s.statValueRow}>
                      <strong className={s.statValue}>
                        {completedOps.length}
                      </strong>
                    </div>
                    <p className={s.cardHeaderSubtitle}>
                      {totalOps > 0
                        ? `${Math.round((completedOps.length / totalOps) * 100)}%`
                        : "—"}
                    </p>
                  </div>
                  <div className={s.statIconBox}>
                    <Check size={18} />
                  </div>
                </article>

                <article className={s.statCard}>
                  <div className={s.statInfo}>
                    <p className={s.statSubtitle}>{t("pending")}</p>
                    <div className={s.statValueRow}>
                      <strong className={s.statValue}>
                        {pendingOps.length}
                      </strong>
                    </div>
                    <p className={s.cardHeaderSubtitle}>{t("records")}</p>
                  </div>
                  <div className={s.statIconBox}>
                    <Clock size={18} />
                  </div>
                </article>
              </div>

              {/* Status Filter Bar */}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  className={`${s.localeBtn} ${
                    statusFilter === "all" ? s.localeBtnActive : ""
                  }`}
                  onClick={() => setStatusFilter("all")}
                  style={{ fontSize: 11, padding: "4px 12px" }}
                >
                  {t("filterAll")} ({totalOps})
                </button>
                {statusOptions.map((opt) => {
                  const count = records.filter((r) => r.status === opt).length;
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`${s.localeBtn} ${
                        statusFilter === opt ? s.localeBtnActive : ""
                      }`}
                      onClick={() => setStatusFilter(opt)}
                      style={{ fontSize: 11, padding: "4px 12px" }}
                    >
                      {t(opt as VisionCopyKey)} ({count})
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <article className={s.cardGlass}>
            {mode === "billing" && (
              <p className={s.cardHeaderSubtitle}>{t("noPayments")}</p>
            )}
            <div className={s.tableScroll}>
              <table className={s.visionTable}>
                <thead>
                  <tr>
                    <th>{t("customer")}</th>
                    <th>{t("date")}</th>
                    <th>{t("value")}</th>
                    <th>{t("status")}</th>
                    {mode === "operations" && <th>{t("actions")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.customerName}</strong>
                        <small>
                          {"orderNumber" in r
                            ? "#" + r.orderNumber
                            : r.serviceName}
                        </small>
                        {r.customerPhone && <small>{r.customerPhone}</small>}
                      </td>
                      <td>
                        {formatSaasDateTime(
                          "createdAt" in r ? r.createdAt : r.scheduledAt,
                          locale,
                          data.tenant.timezone,
                        )}
                      </td>
                      <td>
                        <strong>
                          {money(
                            "totalCents" in r ? r.totalCents : r.totalPriceCents,
                          )}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`${s.badgePill} ${getStatusBadgeClass(
                            r.status,
                          )}`}
                        >
                          {t(r.status as VisionCopyKey)}
                        </span>
                      </td>
                      {mode === "operations" && (
                        <td>
                          <select
                            aria-label={`${t("status")} ${r.customerName}`}
                            value={r.status}
                            disabled={busy}
                            onChange={(e) => status(r.id, e.target.value)}
                            style={{
                              fontSize: 11,
                              padding: "4px 8px",
                              borderRadius: 8,
                            }}
                          >
                            {statusOptions.map((value) => (
                              <option key={value} value={value}>
                                {t(value as VisionCopyKey)}
                              </option>
                            ))}
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredRecords.length && (
                <p className={s.emptyState}>{t("empty")}</p>
              )}
            </div>
          </article>
        </>
      )}
    </div>
  );
}
