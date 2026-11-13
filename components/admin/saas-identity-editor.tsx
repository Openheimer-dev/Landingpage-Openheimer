"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { BrandPalette } from "@/lib/saas/types";
import { updateSaasIdentityAction } from "@/lib/saas/service";
import { countryDefaults, regionalLocale, SAAS_COUNTRY_DEFAULTS } from "@/lib/saas/regional-settings";

export function SaasIdentityEditor({ tenantId, countryCode, locale, currency, timezone, palette }: {
  tenantId: string; countryCode: string; locale: string; currency: string; timezone: string; palette: BrandPalette;
}) {
  const router = useRouter();
  const [country, setCountry] = useState(countryCode);
  const [language, setLanguage] = useState(locale);
  const [zone, setZone] = useState(timezone);
  const [colors, setColors] = useState(palette);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const fieldStyle = { minHeight: 42, width: "100%", border: "1px solid #CBD5E1", borderRadius: 8, padding: "8px 10px", color: "#14263D", background: "white" };
  return <form onSubmit={event => {
    event.preventDefault();
    setMessage("");
    startTransition(async () => {
      try {
        await updateSaasIdentityAction({ tenantId, countryCode: country, locale: language, timezone: zone, brandTheme: colors });
        setMessage("Identidade atualizada. O SaaS e o perfil público usarão a nova paleta na próxima atualização.");
        router.refresh();
      } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível salvar."); }
    });
  }} style={{ display: "grid", gap: 16 }}>
    <h2 style={{ margin: 0, fontSize: 20 }}>Região e identidade do SaaS</h2>
    <p style={{ margin: 0 }}>A paleta deste SaaS também é a fonte do perfil regional do site do cliente. A alteração afeta apenas esta instância.</p>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
      <label>País do SaaS
        <select value={country} onChange={event => { const code = event.target.value; setCountry(code); setLanguage(regionalLocale(code, language)); setZone(countryDefaults(code).timezone); }} style={fieldStyle}>
          {Object.keys(SAAS_COUNTRY_DEFAULTS).map(code => <option key={code} value={code}>{code}</option>)}
        </select>
      </label>
      <label>Idioma regional
        <input value={language} onChange={event => setLanguage(event.target.value)} style={fieldStyle} required />
      </label>
      <label>Moeda dos registros
        <input value={currency} readOnly aria-describedby="currency-lock-note" style={{ ...fieldStyle, background: "#F1F5F9" }} />
      </label>
      <label>Fuso IANA
        <input value={zone} onChange={event => setZone(event.target.value)} style={fieldStyle} required />
      </label>
    </div>
    <p id="currency-lock-note" style={{ margin: 0, color: "#92400E" }}>País e idioma não convertem transações nem preços. A moeda existente está bloqueada; uma migração financeira exige revisão e auditoria separadas.</p>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 16 }}>
      {(["primary", "secondary", "accent", "surface", "text"] as const).map(key =>
        <label key={key} style={{ display: "grid", gap: 6, textTransform: "capitalize" }}>{key}
          <input type="color" value={colors[key]} onChange={event => setColors(previous => ({ ...previous, [key]: event.target.value }))} style={{ width: "100%", height: 42 }} />
        </label>)}
    </div>
    <div aria-label="Prévia dos acentos" style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 8, background: "#0E1935", color: "#F4F7FF" }}>
      <span style={{ width: 28, height: 28, borderRadius: 6, background: colors.primary }} />
      <span style={{ width: 28, height: 28, borderRadius: 6, background: colors.secondary }} />
      <span style={{ width: 28, height: 28, borderRadius: 6, background: colors.accent }} />
      <span>Superfícies escuras preservadas</span>
    </div>
    <button type="submit" disabled={pending} style={{ justifySelf: "start", minHeight: 42, border: 0, borderRadius: 8, padding: "0 20px", background: "#14263D", color: "white", fontWeight: 700 }}>
      {pending ? "Salvando…" : "Salvar região e paleta"}
    </button>
    {message && <p role="status" style={{ margin: 0 }}>{message}</p>}
  </form>;
}
