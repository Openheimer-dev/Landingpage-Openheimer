"use client";
import { useEffect, useState } from "react";
import {
  getPushPreferences,
  savePushPreferences,
  disablePushPreferences,
} from "@/lib/saas/automation/push-actions";
import {
  automationCopy,
  type AutomationCopyKey,
} from "@/lib/saas/automation/copy";
import type { SaasSupportedLocale } from "@/lib/saas/i18n";
import s from "./vision-saas.module.css";
export function VisionPushControls({
  tenantId,
  locale,
}: {
  tenantId: string;
  locale: SaasSupportedLocale;
}) {
  const t = (key: AutomationCopyKey) => automationCopy(locale, key);
  const [config, setConfig] = useState<{
      enabled: boolean;
      publicKey: string;
      morning: boolean;
      evening: boolean;
    } | null>(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    getPushPreferences(tenantId)
      .then((value) => {
        if (active) setConfig(value);
      })
      .catch(() => {
        if (active) setNotice(automationCopy(locale, "error"));
      });
    return () => {
      active = false;
    };
  }, [tenantId, locale]);
  async function enable() {
    if (!config) return;
    setBusy(true);
    setNotice("");
    try {
      if (
        !window.isSecureContext ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      )
        throw new Error("Unsupported browser");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Permission not granted");
      const registration = await navigator.serviceWorker.register(
        "/saas-notifications-sw.js",
        { scope: "/cliente/saas" },
      );
      const key = Uint8Array.from(
        atob(config.publicKey.replace(/-/g, "+").replace(/_/g, "/")),
        (c) => c.charCodeAt(0),
      );
      const subscription =
        (await registration.pushManager.getSubscription()) ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        }));
      await savePushPreferences({
        tenantId,
        subscription: subscription.toJSON(),
        morning: config.morning,
        evening: config.evening,
      });
      setNotice(t("saved"));
    } catch {
      setNotice(t("pushUnavailable"));
    } finally {
      setBusy(false);
    }
  }
  async function disable() {
    setBusy(true);
    try {
      await disablePushPreferences(tenantId);
      setConfig((c) => (c ? { ...c, morning: false, evening: false } : c));
      setNotice(t("saved"));
    } catch {
      setNotice(t("error"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className={s.cardGlass}>
      <h3>{t("push")}</h3>
      <p>{t(config?.enabled ? "pushHint" : "pushDisabled")}</p>
      <div className={s.filterChips}>
        <label>
          <input
            type="checkbox"
            disabled={!config?.enabled || busy}
            checked={config?.morning || false}
            onChange={(e) =>
              setConfig((c) => (c ? { ...c, morning: e.target.checked } : c))
            }
          />
          {t("briefing")}
        </label>
        <label>
          <input
            type="checkbox"
            disabled={!config?.enabled || busy}
            checked={config?.evening || false}
            onChange={(e) =>
              setConfig((c) => (c ? { ...c, evening: e.target.checked } : c))
            }
          />
          {t("closing")}
        </label>
        <button
          className={s.primaryButton}
          disabled={
            !config?.enabled || busy || (!config.morning && !config.evening)
          }
          onClick={enable}
        >
          {t("pushEnable")}
        </button>
        <button className={s.secondaryButton} disabled={!config || busy} onClick={disable}>
          {t("pushDisable")}
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </article>
  );
}
