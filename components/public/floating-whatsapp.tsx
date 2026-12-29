"use client";

import { MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";

export function FloatingWhatsApp() {
  const { t } = useI18n();
  const href = whatsappUrl(t.whatsappFloat.message);

  if (!href) return null;

  return (
    <a
      className="oh-wa-float"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappFloat.ariaLabel}
    >
      <span className="oh-wa-float-icon" aria-hidden="true">
        <MessageCircle size={22} />
      </span>
      <span className="oh-wa-float-label" aria-hidden="true">
        {t.whatsappFloat.label}
      </span>
    </a>
  );
}
