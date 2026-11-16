"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SaasOperationalData, VariantRecord } from "@/lib/saas/types";
import { visionCopy as copy } from "@/lib/saas/vision-copy";
import { formatSaasMoney, type SaasSupportedLocale } from "@/lib/saas/i18n";
import { saveSaasVariantAction } from "@/lib/saas/service";
import s from "./vision-saas.module.css";
export function VisionVariants({
  data,
  locale,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
}) {
  const [editing, setEditing] = useState<VariantRecord | "new" | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const router = useRouter(),
    current = editing && editing !== "new" ? editing : null;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      await saveSaasVariantAction({
        tenantId: data.tenant.id,
        id: current?.id,
        productId: String(form.get("product")),
        name: String(form.get("name")),
        sku: String(form.get("sku")),
        stockQuantity: Number(form.get("stock")),
        priceDeltaCents: Math.round(Number(form.get("delta")) * 100),
      });
      setEditing(null);
      router.refresh();
    } catch {
      setError(copy(locale, "error"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className={`${s.cardGlass} ${s.recordsView}`}>
      <div className={s.cardHeaderRow}>
        <h2>{copy(locale, "variants")}</h2>
        <button
          className={s.primaryButton}
          disabled={!data.products.length}
          onClick={() => setEditing("new")}
        >
          {copy(locale, "new")} +
        </button>
      </div>
      {editing && (
        <form className={s.recordForm} onSubmit={submit}>
          <label>
            {copy(locale, "item")}
            <select name="product" defaultValue={current?.productId} required>
              {data.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {copy(locale, "name")}
            <input
              name="name"
              defaultValue={current?.name}
              required
              maxLength={120}
            />
          </label>
          <label>
            SKU
            <input name="sku" defaultValue={current?.sku} maxLength={100} />
          </label>
          <label>
            {copy(locale, "stock")}
            <input
              name="stock"
              type="number"
              min="0"
              max="1000000"
              defaultValue={current?.stockQuantity || 0}
              required
            />
          </label>
          <label>
            {copy(locale, "delta")}
            <input
              name="delta"
              type="number"
              step=".01"
              defaultValue={(current?.priceDeltaCents || 0) / 100}
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className={s.formActions}>
            <button disabled={busy}>{copy(locale, "save")}</button>
            <button type="button" onClick={() => setEditing(null)}>
              {copy(locale, "cancel")}
            </button>
          </div>
        </form>
      )}
      <div className={s.tableScroll}>
        <table className={s.visionTable}>
          <thead>
            <tr>
              <th>{copy(locale, "item")}</th>
              <th>{copy(locale, "name")}</th>
              <th>SKU</th>
              <th>{copy(locale, "stock")}</th>
              <th>{copy(locale, "value")}</th>
              <th>{copy(locale, "actions")}</th>
            </tr>
          </thead>
          <tbody>
            {data.variants?.map((v) => (
              <tr key={v.id}>
                <td>{data.products.find((p) => p.id === v.productId)?.name}</td>
                <td>{v.name}</td>
                <td>{v.sku || "—"}</td>
                <td>{v.stockQuantity}</td>
                <td>
                  {formatSaasMoney(
                    v.priceDeltaCents,
                    data.tenant.currency,
                    locale,
                  )}
                </td>
                <td>
                  <button className={s.secondaryButton} onClick={() => setEditing(v)}>
                    {copy(locale, "edit")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data.variants?.length && (
          <p className={s.emptyState}>{copy(locale, "empty")}</p>
        )}
      </div>
    </article>
  );
}
