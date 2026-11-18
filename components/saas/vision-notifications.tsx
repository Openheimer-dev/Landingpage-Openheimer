"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, X } from "lucide-react";
import { toIntlLocale, type SaasSupportedLocale } from "@/lib/saas/i18n";
import type { NotificationCenterData, NotificationCategory, SaasNotification } from "@/lib/saas/notification-events";
import { markSaasNotificationReadAction, setSaasNotificationPreferenceAction } from "@/lib/saas/notifications";
import type { VisionTab } from "./vision-sidebar";
import s from "./vision-saas.module.css";

const labels = {
  "pt-br": { title: "Notificações", empty: "Nenhuma novidade por aqui.", preferences: "Preferências", operations: "Operações", insights: "Raio-X", reports: "Relatórios", order: "Novo pedido registrado", appointment: "Novo agendamento registrado", cancellations: "Aumento de cancelamentos com amostra suficiente", report: "Resumo operacional preparado", read: "Marcar como lida", close: "Fechar" },
  en: { title: "Notifications", empty: "Nothing new here.", preferences: "Preferences", operations: "Operations", insights: "Diagnostics", reports: "Reports", order: "New order recorded", appointment: "New appointment recorded", cancellations: "Cancellations increased with sufficient data", report: "Operations report prepared", read: "Mark as read", close: "Close" },
  es: { title: "Notificaciones", empty: "Sin novedades por ahora.", preferences: "Preferencias", operations: "Operaciones", insights: "Diagnóstico", reports: "Informes", order: "Nuevo pedido registrado", appointment: "Nueva cita registrada", cancellations: "Aumentaron las cancelaciones con datos suficientes", report: "Resumen operativo preparado", read: "Marcar como leída", close: "Cerrar" },
  "fr-ca": { title: "Notifications", empty: "Aucune nouveauté.", preferences: "Préférences", operations: "Opérations", insights: "Diagnostic", reports: "Rapports", order: "Nouvelle commande enregistrée", appointment: "Nouveau rendez-vous enregistré", cancellations: "Hausse des annulations avec données suffisantes", report: "Rapport opérationnel préparé", read: "Marquer comme lue", close: "Fermer" },
};

export function VisionNotifications({ data, tenantId, locale, countryCode, timezone, onNavigate }: {
  data: NotificationCenterData; tenantId: string; locale: SaasSupportedLocale; countryCode: string; timezone: string; onNavigate: (tab: VisionTab) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  function closePanel() { setOpen(false); toggleRef.current?.focus(); }
  const copy = labels[locale];
  const unread = data.events.filter(event => !event.read).length;

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLButtonElement>('section button')?.focus();
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); toggleRef.current?.focus(); } }
    function onClick(event: MouseEvent) { if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false); }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onClick); };
  }, [open]);

  async function read(event: SaasNotification) {
    if (busy) return;
    setBusy(true); setError("");
    try { await markSaasNotificationReadAction(tenantId, event.key); router.refresh(); onNavigate(event.tab); setOpen(false); }
    catch { setError(copy.title); }
    finally { setBusy(false); }
  }

  async function preference(category: NotificationCategory) {
    if (busy) return;
    setBusy(true); setError("");
    try { await setSaasNotificationPreferenceAction(tenantId, category, !data.preferences[category]); router.refresh(); }
    catch { setError(copy.preferences); }
    finally { setBusy(false); }
  }

  return <div className={s.notificationAnchor} ref={ref}>
    <button ref={toggleRef} type="button" className={s.notificationToggle} aria-label={`${copy.title}: ${unread}`} aria-controls={open ? panelId : undefined} aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <Bell size={19} aria-hidden="true" />
      {unread > 0 && <span className={s.notificationCount}>{Math.min(unread, 99)}</span>}
    </button>
    {open && <section id={panelId} className={s.notificationPanel} aria-label={copy.title}>
      <div className={s.notificationHeader}><strong>{copy.title}</strong><button type="button" aria-label={copy.close} onClick={closePanel}><X size={17} /></button></div>
      <div className={s.notificationList}>
        {data.events.length === 0 && <p className={s.notificationEmpty}>{copy.empty}</p>}
        {data.events.map(event => <button type="button" key={event.key} className={`${s.notificationItem} ${event.read ? s.notificationRead : ""}`} onClick={() => read(event)} disabled={busy} aria-label={`${copy[event.kind]}. ${copy.read}`}>
          <span className={s.notificationSeverity} data-severity={event.severity} />
          <span><strong>{copy[event.kind]}</strong><small>{new Intl.DateTimeFormat(toIntlLocale(locale, countryCode), { dateStyle: "short", timeStyle: "short", timeZone: timezone }).format(new Date(event.createdAt))}</small></span>
          {event.read && <Check size={15} aria-hidden="true" />}
        </button>)}
      </div>
      <div className={s.notificationPreferences}><strong>{copy.preferences}</strong><div>
        {data.availableCategories.map(category => <label key={category}>
          <input type="checkbox" checked={data.preferences[category]} onChange={() => preference(category)} disabled={busy} />{copy[category]}
        </label>)}
      </div></div>
      {error && <p role="alert">{error}</p>}
    </section>}
  </div>;
}
