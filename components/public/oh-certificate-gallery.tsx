"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  certificates,
  getCertificateTitle,
  type Certificate,
  type CertificateCategory,
} from "@/lib/content";
import { useOverlayMotion } from "@/components/use-overlay-motion";
import { useI18n } from "@/lib/i18n/context";
import { formatCertificateDate } from "@/lib/i18n/config";

type FilterTab = "all" | "featured" | CertificateCategory;

export function OhCertificateGallery() {
  const { locale, t } = useI18n();
  const [activeCategory, setActiveCategory] = useState<FilterTab>("all");
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const { reveal, dismiss } = useOverlayMotion(dialogRef);

  const categories: Array<{ id: FilterTab; label: string }> = [
    { id: "all", label: t.certificates.categories.all },
    { id: "featured", label: t.certificates.categories.featured },
    { id: "security", label: t.certificates.categories.security },
    { id: "dev", label: t.certificates.categories.dev },
    { id: "ai", label: t.certificates.categories.ai },
    { id: "cloud", label: t.certificates.categories.cloud },
    { id: "data", label: t.certificates.categories.data },
  ];

  const filtered = useMemo(() => {
    if (activeCategory === "featured") {
      return certificates.filter((certificate) => certificate.featured);
    }
    if (activeCategory === "all") {
      return [...certificates].sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
    }
    return certificates.filter(
      (certificate) => certificate.category === activeCategory,
    );
  }, [activeCategory]);

  const close = () => dismiss(() => dialogRef.current?.close());

  useEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    reveal(triggerRef.current);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [selected, reveal]);

  const selectedTitle = selected
    ? getCertificateTitle(selected, locale)
    : "";

  const completedBadge = (
    <span
      className="oh-cert-completed"
      title={t.certificates.completedTooltip}
    >
      <CheckCircle2 size={15} aria-hidden="true" />
      {t.certificates.statusCompleted}
    </span>
  );

  return (
    <>
      <div
        className="oh-cert-filters"
        role="group"
        aria-label={t.certificates.title}
      >
        {categories.map((category) => {
          const count =
            category.id === "all"
              ? certificates.length
              : category.id === "featured"
                ? certificates.filter((certificate) => certificate.featured)
                    .length
                : certificates.filter(
                    (certificate) => certificate.category === category.id,
                  ).length;
          const active = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              className={`oh-cert-filter ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => setActiveCategory(category.id)}
            >
              <span>{category.label}</span>
              <span className="oh-cert-filter-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="oh-cert-grid">
        {filtered.map((certificate) => {
          const title = getCertificateTitle(certificate, locale);
          return (
            <button
              key={certificate.id}
              type="button"
              className={`oh-cert-card ${certificate.featured ? "is-featured" : ""}`}
              aria-label={`${t.certificates.modal.zoomAria}: ${title}`}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setZoomed(false);
                setSelected(certificate);
              }}
            >
              <span
                className={`oh-cert-thumb ${certificate.portrait ? "is-portrait" : ""}`}
              >
                {certificate.image && (
                  <Image
                    src={certificate.image}
                    alt={`${t.certificates.statusCompleted}: ${title}`}
                    width={1200}
                    height={850}
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 30vw"
                  />
                )}
                <span className="oh-cert-zoom">
                  <ZoomIn size={18} aria-hidden="true" />
                </span>
              </span>
              <span className="oh-cert-copy">
                <span className="oh-cert-meta">
                  <span className="oh-cert-issuer">{certificate.issuer}</span>
                  {certificate.featured && (
                    <span className="oh-cert-featured">
                      <Sparkles size={11} aria-hidden="true" />
                      {t.certificates.featuredLabel}
                    </span>
                  )}
                </span>
                <strong>{title}</strong>
                <span className="oh-cert-footer">
                  {completedBadge}
                  {certificate.date && (
                    <time dateTime={certificate.date}>
                      {formatCertificateDate(certificate.date, locale)}
                    </time>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="oh-cert-dialog"
        aria-labelledby="oh-cert-dialog-title"
        data-lenis-prevent=""
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          setSelected(null);
          setZoomed(false);
          triggerRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {selected && (
          <>
            <div className="oh-cert-dialog-head">
              <div>
                <div className="oh-cert-meta">
                  <span className="oh-cert-issuer">{selected.issuer}</span>
                  {selected.featured && (
                    <span className="oh-cert-featured">
                      <Sparkles size={11} aria-hidden="true" />
                      {t.certificates.featuredLabel}
                    </span>
                  )}
                </div>
                <h3 id="oh-cert-dialog-title">{selectedTitle}</h3>
              </div>
              <button
                type="button"
                className="oh-dialog-close"
                aria-label={t.certificates.modal.closeAria}
                onClick={close}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div
              className={`oh-cert-dialog-media ${zoomed ? "is-zoomed" : ""} ${selected.portrait ? "is-portrait" : ""}`}
            >
              {selected.image && (
                <Image
                  src={selected.image}
                  alt={`${t.certificates.statusCompleted}: ${selectedTitle}`}
                  width={1600}
                  height={1130}
                  sizes="(max-width: 768px) 92vw, 980px"
                  priority
                />
              )}
              <button
                type="button"
                className="oh-cert-zoom-toggle"
                onClick={() => setZoomed((value) => !value)}
                aria-pressed={zoomed}
                aria-label={
                  zoomed
                    ? t.certificates.modal.zoomOut
                    : t.certificates.modal.zoomIn
                }
              >
                {zoomed ? (
                  <ZoomOut size={17} aria-hidden="true" />
                ) : (
                  <ZoomIn size={17} aria-hidden="true" />
                )}
                {zoomed
                  ? t.certificates.modal.zoomOut
                  : t.certificates.modal.zoomIn}
              </button>
            </div>
            <div className="oh-cert-dialog-details">
              <dl>
                <div>
                  <dt>{t.certificates.modal.issuerLabel}</dt>
                  <dd>{selected.issuer}</dd>
                </div>
                <div>
                  <dt>{t.certificates.modal.completedAtLabel}</dt>
                  <dd>
                    {selected.date && (
                      <time dateTime={selected.date}>
                        {formatCertificateDate(selected.date, locale)}
                      </time>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t.certificates.modal.statusLabel}</dt>
                  <dd>{completedBadge}</dd>
                </div>
              </dl>
              <div className="oh-cert-dialog-links">
                {selected.verificationUrl && (
                  <a
                    href={selected.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="oh-text-link"
                  >
                    {t.certificates.modal.verifyOnIssuer}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                {selected.pdf && (
                  <a
                    href={selected.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="oh-text-link"
                  >
                    {t.certificates.modal.openOriginalPdf}
                    <Download size={16} aria-hidden="true" />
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
