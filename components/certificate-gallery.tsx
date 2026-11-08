"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { X, CheckCircle2, ArrowUpRight, ZoomIn, Download, Sparkles } from "lucide-react";
import {
  certificates,
  getCertificateTitle,
  type Certificate,
  type CertificateCategory,
} from "@/lib/content";
import { LiquidGlassCard } from "./glass";
import { useOverlayMotion } from "./use-overlay-motion";
import { useI18n } from "@/lib/i18n/context";
import { formatCertificateDate } from "@/lib/i18n/config";

type FilterTab = "all" | "featured" | CertificateCategory;

export function CertificateGallery() {
  const { locale, t } = useI18n();
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [activeCategory, setActiveCategory] = useState<FilterTab>("all");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const { reveal, dismiss } = useOverlayMotion(dialog);

  const close = () => dismiss(() => dialog.current?.close());

  useEffect(() => {
    if (!selected) return;
    dialog.current?.showModal();
    reveal(trigger.current);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selected, reveal]);

  const filteredCertificates = useMemo(() => {
    if (activeCategory === "featured") {
      return certificates.filter((c) => c.featured);
    }
    if (activeCategory === "all") {
      // In "all", sort featured certificates to the top
      return [...certificates].sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
    }
    return certificates.filter((c) => c.category === activeCategory);
  }, [activeCategory]);

  const categories: Array<{ id: FilterTab; label: string }> = [
    { id: "all", label: t.certificates.categories.all },
    { id: "featured", label: t.certificates.categories.featured },
    { id: "security", label: t.certificates.categories.security },
    { id: "dev", label: t.certificates.categories.dev },
    { id: "ai", label: t.certificates.categories.ai },
    { id: "cloud", label: t.certificates.categories.cloud },
    { id: "data", label: t.certificates.categories.data },
  ];

  const badge = (
    <span
      className="certificate-valid"
      title={t.certificates.completedTooltip}
    >
      <CheckCircle2 size={16} aria-hidden="true" />
      {t.certificates.statusCompleted}
    </span>
  );

  const selectedTitle = selected ? getCertificateTitle(selected, locale) : "";

  return (
    <>
      <div
        className="certificate-categories"
        role="tablist"
        aria-label={t.certificates.title}
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          const count =
            cat.id === "all"
              ? certificates.length
              : cat.id === "featured"
              ? certificates.filter((c) => c.featured).length
              : certificates.filter((c) => c.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`certificate-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span>{cat.label}</span>
              <span className="cat-count">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="certificate-grid">
        {filteredCertificates.map((c) => {
          const certTitle = getCertificateTitle(c, locale);
          return (
            <LiquidGlassCard
              key={c.id}
              variant="static"
              className={`certificate-card ${c.featured ? "certificate-card-featured" : ""}`}
            >
              <button
                type="button"
                aria-label={`${t.certificates.modal.zoomAria}: ${certTitle}`}
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setSelected(c);
                }}
                className="certificate-open"
              >
                <div
                  className={`certificate-thumb certificate-artwork artwork-${c.id} ${c.portrait ? "portrait-document" : ""}`}
                >
                  {c.image && (
                    <Image
                      src={c.image}
                      alt={`${t.certificates.statusCompleted}: ${certTitle}`}
                      width={1200}
                      height={850}
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw"
                    />
                  )}
                  <span className="certificate-zoom">
                    <ZoomIn size={20} aria-hidden="true" />
                  </span>
                </div>
                <div className="certificate-card-copy">
                  <div className="certificate-card-meta">
                    <span className="certificate-issuer">{c.issuer}</span>
                    {c.featured && (
                      <span className="certificate-featured-badge">
                        <Sparkles size={12} aria-hidden="true" />
                        {t.certificates.featuredLabel}
                      </span>
                    )}
                  </div>
                  <h3>{certTitle}</h3>
                  <div>
                    {badge}
                    <time dateTime={c.date}>
                      {c.date && formatCertificateDate(c.date, locale)}
                    </time>
                  </div>
                </div>
              </button>
            </LiquidGlassCard>
          );
        })}
      </div>

      <dialog
        ref={dialog}
        className="certificate-dialog"
        aria-labelledby="certificate-title"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          setSelected(null);
          trigger.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        {selected && (
          <>
            <div className="certificate-modal-header">
              <div>
                <div className="certificate-modal-meta">
                  <span className="certificate-issuer">{selected.issuer}</span>
                  {selected.featured && (
                    <span className="certificate-featured-badge">
                      <Sparkles size={12} aria-hidden="true" />
                      {t.certificates.featuredLabel}
                    </span>
                  )}
                </div>
                <h3 id="certificate-title">{selectedTitle}</h3>
              </div>
              <button
                type="button"
                aria-label={t.certificates.modal.closeAria}
                onClick={close}
              >
                <X size={22} />
              </button>
            </div>
            <div
              className={`certificate-large certificate-artwork artwork-${selected.id} ${selected.portrait ? "portrait-document" : ""}`}
            >
              {selected.image && (
                <Image
                  src={selected.image}
                  alt={`${t.certificates.statusCompleted}: ${selectedTitle}`}
                  width={1600}
                  height={1130}
                  sizes="(max-width: 768px) 95vw, 1050px"
                  priority
                />
              )}
            </div>
            <div className="certificate-details">
              <dl>
                <div>
                  <dt>{t.certificates.modal.issuerLabel}</dt>
                  <dd>{selected.issuer}</dd>
                </div>
                <div>
                  <dt>{t.certificates.modal.completedAtLabel}</dt>
                  <dd>
                    <time dateTime={selected.date}>
                      {selected.date &&
                        formatCertificateDate(selected.date, locale)}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt>{t.certificates.modal.statusLabel}</dt>
                  <dd>{badge}</dd>
                </div>
              </dl>
              <div className="certificate-links">
                {selected.verificationUrl && (
                  <a
                    href={selected.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    {t.certificates.modal.verifyOnIssuer}{" "}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
                {selected.pdf && (
                  <a
                    href={selected.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    {t.certificates.modal.openOriginalPdf}{" "}
                    <Download size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
