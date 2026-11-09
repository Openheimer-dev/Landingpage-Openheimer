"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter(),
    t = (key: VisionCopyKey) => copy(locale, key),
    money = (n: number) => formatSaasMoney(n, data.tenant.currency, locale),
    scheduling = ["barbershop", "dentist", "clinic"].includes(
      data.tenant.businessType,
    );
  const [editing, setEditing] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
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
      if (mode === "catalog")
        await saveSaasCatalogAction({
          tenantId: data.tenant.id,
          id: editing === "new" ? undefined : editing || undefined,
          kind: scheduling ? "service" : "product",
          name: String(form.get("name")),
          description: String(form.get("description")),
          category: String(form.get("category")),
          priceCents: Math.round(Number(form.get("price")) * 100),
          durationMinutes: Number(form.get("duration") || 30),
          bufferMinutes: Number(form.get("buffer") || 0),
          options: String(form.get("options") || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          sku: String(form.get("sku") || ""),
        });
      else if (scheduling)
        await createAppointmentAction({
          tenantId: data.tenant.id,
          customerName: String(form.get("name")),
          customerPhone: String(form.get("phone")),
          serviceId: String(form.get("item")),
          professionalId: String(form.get("professional")) || undefined,
          scheduledAt: new Date(String(form.get("date"))).toISOString(),
          notes: String(form.get("notes") || ""),
        });
      else {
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
      if (scheduling)
        await updateAppointmentStatusAction({
          tenantId: data.tenant.id,
          appointmentId: id,
          newStatus: value as AppointmentRecord["status"],
        });
      else
        await updateOrderStatusAction({
          tenantId: data.tenant.id,
          orderId: id,
          newStatus: value as OrderRecord["status"],
        });
      router.refresh();
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  }
  const current = items.find((i) => i.id === editing);
  const title = t(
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
  const statusOptions = scheduling
    ? ["pending", "confirmed", "completed", "cancelled", "no_show"]
    : ["received", "preparing", "ready", "completed", "cancelled"];
  return (
    <div className={s.recordsView}>
      <div className={s.recordsHeading}>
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
      {error && !editing && <p role="alert">{error}</p>}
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
                      {(data.tenant.businessType==='clothing_store'?["takeout","delivery","whatsapp"]:["takeout", "dine_in", "delivery", "whatsapp"]).map(
                        (type) => (
                          <option key={type} value={type}>
                            {t(type as VisionCopyKey)}
                          </option>
                        ),
                      )}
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
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              {t("cancel")}
            </button>
          </div>
        </form>
      )}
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
                  <p>{p.roleTitle}</p>
                  <p>{p.specialties}</p>
                  <span className={s.badgePill}>
                    {t(p.active ? "active" : "unavailable")}
                  </span>
                </article>
              ))}
          </div>
          {!data.professionals.length && (
            <p className={s.emptyState}>{t("empty")}</p>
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
        <article className={s.cardGlass}>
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
                {items
                  .filter((i) => match(i.name + " " + i.category))
                  .map((i) => (
                    <tr key={i.id}>
                      <td>
                        <strong>{i.name}</strong>
                        <small>{i.description}</small>
                        {"options" in i && (
                          <small>{i.options.join(" · ")}</small>
                        )}
                      </td>
                      <td>{i.category}</td>
                      <td>{money(i.priceCents)}</td>
                      <td>
                        {"durationMinutes" in i
                          ? `${i.durationMinutes} + ${i.bufferMinutes} min`
                          : t(i.isAvailable ? "active" : "unavailable")}
                      </td>
                      <td>
                        <button onClick={() => setEditing(i.id)}>
                          {t("edit")}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {!items.length && <p className={s.emptyState}>{t("empty")}</p>}
          </div>
        </article>
      ) : (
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
                {records
                  .filter((r) =>
                    match(
                      r.customerName +
                        ("orderNumber" in r ? r.orderNumber : r.serviceName),
                    ),
                  )
                  .map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.customerName}</strong>
                        <small>
                          {"orderNumber" in r
                            ? "#" + r.orderNumber
                            : r.serviceName}
                        </small>
                      </td>
                      <td>
                        {formatSaasDateTime(
                          "createdAt" in r ? r.createdAt : r.scheduledAt,
                          locale,
                          data.tenant.timezone,
                        )}
                      </td>
                      <td>
                        {money(
                          "totalCents" in r ? r.totalCents : r.totalPriceCents,
                        )}
                      </td>
                      <td>
                        <span className={s.badgePill}>{t(r.status)}</span>
                      </td>
                      {mode === "operations" && (
                        <td>
                          <select
                            aria-label={`${t("status")} ${r.customerName}`}
                            value={r.status}
                            disabled={busy}
                            onChange={(e) => status(r.id, e.target.value)}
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
            {!records.length && <p className={s.emptyState}>{t("empty")}</p>}
          </div>
        </article>
      )}
    </div>
  );
}
