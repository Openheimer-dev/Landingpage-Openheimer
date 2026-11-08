"use client";

import Image from "next/image";
import { GlassButton } from "./glass";
import { ArrowUpRight } from "lucide-react";
import { whatsappUrl } from "@/lib/site-config";
import { useI18n } from "@/lib/i18n/context";

export function Logo({
  light = false,
  symbol = false,
}: {
  light?: boolean;
  symbol?: boolean;
}) {
  return (
    <Image
      src={`/brand/openheimer-${symbol ? "simbolo" : "horizontal"}-${light ? "areia" : "marinho"}.svg`}
      alt={symbol ? "" : "Openheimer"}
      width={symbol ? 64 : 210}
      height={symbol ? 64 : 61}
      className={symbol ? "brand-symbol" : "brand-logo"}
      priority={!symbol}
    />
  );
}

export function ContactButton({
  children,
  message,
  outline = false,
}: {
  children?: React.ReactNode;
  message?: string;
  outline?: boolean;
}) {
  const { t } = useI18n();
  const label = children ?? t.contact.cta;
  const href = whatsappUrl(message ?? t.contact.whatsappMessage);
  return href ? (
    <GlassButton
      className={`button ${outline ? "button-outline" : ""}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
      <ArrowUpRight size={18} aria-hidden="true" />
    </GlassButton>
  ) : (
    <span className="contact-pending">{t.contact.pendingConfig}</span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title-mask">
        <span>{title}</span>
      </h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}
