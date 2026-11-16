"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, PencilLine, Plus } from "lucide-react";
import type { SaasOperationalData } from "@/lib/saas/types";
import type { SaasSupportedLocale } from "@/lib/saas/i18n";
import { visionCopy as copy } from "@/lib/saas/vision-copy";
import { saveSaasPersonAction } from "@/lib/saas/service";
import s from "./vision-saas.module.css";
export function VisionPeopleEditor({
  data,
  locale,
  kind,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  kind: "customer" | "professional";
}) {
  const [open, setOpen] = useState(false),
    [selected, setSelected] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const router = useRouter(),
    rows = kind === "customer" ? data.customers || [] : data.professionals,
    current = rows.find((r) => r.id === selected);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      await saveSaasPersonAction({
        tenantId: data.tenant.id,
        id: selected || undefined,
        kind,
        name: String(form.get("name")),
        phone: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        notes: String(form.get("notes") || ""),
        roleTitle: String(form.get("role") || ""),
      });
      setOpen(false);
      setSelected("");
      router.refresh();
    } catch {
      setError(copy(locale, "error"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={s.recordsView}>
      <div className={s.editorToolbar}>
        <button
          type="button"
          className={`${s.primaryButton} ${s.editorAddButton}`}
          aria-expanded={open && !selected}
          aria-controls={`person-editor-${kind}`}
          onClick={() => {
            setSelected("");
            setOpen(!(open && !selected));
            setError("");
          }}
        >
          <Plus size={17} strokeWidth={2.3} aria-hidden="true" />
          {copy(locale, "new")}
        </button>
        <div className={s.editorSelectWrap}>
          <PencilLine size={16} aria-hidden="true" />
          <select
            className={s.editorSelect}
            aria-label={`${copy(locale, "edit")} · ${copy(locale, kind === "customer" ? "customers" : "team")}`}
            value={selected}
            disabled={rows.length === 0}
            onChange={(e) => {
              setSelected(e.target.value);
              setOpen(Boolean(e.target.value));
              setError("");
            }}
          >
            <option value="">{copy(locale, "edit")}</option>
            {rows.map((r) => (
              <option value={r.id} key={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </div>
      </div>
      <div
        id={`person-editor-${kind}`}
        className={`${s.editorPanel} ${open ? s.editorPanelOpen : ""}`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className={s.editorPanelInner}>
        <form key={selected} className={s.recordForm} onSubmit={save}>
          <h3>{copy(locale, selected ? "edit" : "new")} · {copy(locale, kind === "customer" ? "customers" : "team")}</h3>
          <label>
            {copy(locale, "name")}
            <input
              name="name"
              required
              minLength={2}
              maxLength={160}
              defaultValue={current?.name}
            />
          </label>
          <label>
            {copy(locale, "phone")}
            <input
              name="phone"
              maxLength={35}
              defaultValue={current?.phone || ""}
            />
          </label>
          <label>
            E-mail
            <input
              name="email"
              type="email"
              maxLength={254}
              defaultValue={current?.email || ""}
            />
          </label>
          {kind === "professional" && (
            <label>
              {copy(locale, "role")}
              <input
                name="role"
                maxLength={100}
                defaultValue={
                  current && "roleTitle" in current ? current.roleTitle : ""
                }
              />
            </label>
          )}
          <label>
            {copy(locale, "notes")}
            <textarea
              name="notes"
              maxLength={2000}
              defaultValue={
                current
                  ? "notes" in current
                    ? current.notes
                    : current.specialties
                  : ""
              }
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className={s.formActions}>
            <button className={s.primaryButton} disabled={busy}>{copy(locale, "save")}</button>
            <button type="button" onClick={() => { setOpen(false); setSelected(""); }}>
              {copy(locale, "cancel")}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
