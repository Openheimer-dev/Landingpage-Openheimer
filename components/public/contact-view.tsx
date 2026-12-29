"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { contactConfig, whatsappUrl } from "@/lib/site-config";
import { PublicPage } from "./public-page";

export function ContactView() {
  const { locale, t } = useI18n();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const wa = whatsappUrl(t.contact.whatsappMessage);
  const digits = contactConfig.whatsappNumber.replace(/\D/g, "");
  const formattedPhone = `+${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 9)}-${digits.slice(9)}`;

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactConfig.email);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${contactConfig.email}`;
    }
  };

  return (
    <PublicPage className="oh-contact-page">
      <div className="oh-page-pad">
        <div className="oh-contact-layout">
          <div className="oh-contact-lead">
            <p className="oh-eyebrow" data-enter>
              {t.contact.eyebrow}
            </p>
            <h1 data-enter>
              {t.contact.title.split("\n").map((line, index) => (
                <span key={`${line}-${index}`}>
                  {line}
                  {index < t.contact.title.split("\n").length - 1 && <br />}
                </span>
              ))}
            </h1>
            <p className="oh-contact-desc" data-enter>
              {t.contact.description}
            </p>
            <div className="oh-contact-actions" data-enter>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="oh-btn oh-btn--sand"
                >
                  {t.contact.cta}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              )}
              <Link
                className="oh-btn oh-btn--ghost"
                href={`/${locale}/portfolio`}
              >
                {t.contact.exploreProjects}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <p className="oh-contact-micro" data-enter>
              {t.contact.microcopy}
            </p>
          </div>

          <div className="oh-contact-cards" data-enter>
            <div className="oh-contact-card is-primary">
              <div className="oh-contact-card-head">
                <span className="oh-contact-icon">
                  <MessageCircle size={18} aria-hidden="true" />
                </span>
                <span>{t.contact.whatsappLabel}</span>
              </div>
              <strong className="oh-contact-value">{formattedPhone}</strong>
              <p>{t.contact.whatsappHint}</p>
              {wa && (
                <a
                  className="oh-btn oh-btn--sand"
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.contact.cta}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="oh-contact-card">
              <div className="oh-contact-card-head">
                <span className="oh-contact-icon">
                  <Mail size={18} aria-hidden="true" />
                </span>
                <span>{t.contact.emailLabel}</span>
              </div>
              <a
                className="oh-contact-value oh-contact-email"
                href={`mailto:${contactConfig.email}?subject=${encodeURIComponent(t.contact.emailSubject)}`}
              >
                {contactConfig.email}
              </a>
              <p>{t.contact.emailHint}</p>
              <button
                type="button"
                className="oh-btn oh-btn--ghost"
                onClick={copyEmail}
                aria-label={`${t.contact.copyAria}: ${contactConfig.email}`}
              >
                {copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                {copied ? t.contact.copiedLabel : t.contact.copyLabel}
              </button>
              <span className="oh-sr-only" aria-live="polite">
                {copied ? t.contact.copiedLabel : ""}
              </span>
            </div>

            <div className="oh-contact-card oh-contact-topics">
              <p className="oh-eyebrow">{t.contact.topicsLabel}</p>
              <div className="oh-topic-list">
                {t.contact.topics.map((topic) => {
                  const href = whatsappUrl(topic.message);
                  return href ? (
                    <a
                      key={topic.label}
                      className="oh-topic-chip"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {topic.label}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : null;
                })}
              </div>
            </div>

            <div className="oh-contact-card oh-contact-client">
              <div>
                <p className="oh-eyebrow">{t.contact.clientAreaTitle}</p>
                <p>{t.contact.clientAreaDesc}</p>
              </div>
              <Link className="oh-btn oh-btn--ghost" href="/cliente/entrar">
                <UserRound size={16} aria-hidden="true" />
                {t.contact.clientAreaCta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicPage>
  );
}
