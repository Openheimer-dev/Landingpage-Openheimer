"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { X, CheckCircle2, ArrowUpRight, ZoomIn, Download } from "lucide-react";
import { certificates, type Certificate } from "@/lib/content";
import { LiquidGlassCard } from "./glass";
import { useOverlayMotion } from "./use-overlay-motion";
const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date + "T12:00:00Z"));
export function CertificateGallery() {
  const [selected, setSelected] = useState<Certificate | null>(null);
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
  const badge = (
    <span
      className="certificate-valid"
      title="Conclusão registrada no documento fornecido pelo titular"
    >
      <CheckCircle2 size={16} aria-hidden="true" />
      Válido
    </span>
  );
  return (
    <>
      <div className="certificate-grid">
        {certificates.map((c) => (
          <LiquidGlassCard
            key={c.id}
            variant="static"
            className="certificate-card"
          >
            <button
              type="button"
              aria-label={`Ampliar certificado ${c.title}`}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setSelected(c);
              }}
              className="certificate-open"
            >
              <div
                className={`certificate-thumb certificate-artwork artwork-${c.id}`}
              >
                {c.image && (
                  <Image
                    src={c.image}
                    alt={`Certificado ${c.title}`}
                    width={1200}
                    height={850}
                  />
                )}
                <span className="certificate-zoom">
                  <ZoomIn size={20} />
                </span>
              </div>
              <div className="certificate-card-copy">
                <span>{c.issuer}</span>
                <h3>{c.title}</h3>
                <div>
                  {badge}
                  <time dateTime={c.date}>{c.date && formatDate(c.date)}</time>
                </div>
              </div>
            </button>
          </LiquidGlassCard>
        ))}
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
                <span>{selected.issuer}</span>
                <h3 id="certificate-title">{selected.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Fechar certificado"
                onClick={close}
              >
                <X size={22} />
              </button>
            </div>
            <div
              className={`certificate-large certificate-artwork artwork-${selected.id}`}
            >
              {selected.image && (
                <Image
                  src={selected.image}
                  alt={`Documento de conclusão: ${selected.title}`}
                  width={1600}
                  height={1130}
                  sizes="(max-width: 768px) 95vw, 1050px"
                />
              )}
            </div>
            <div className="certificate-details">
              <dl>
                <div>
                  <dt>Instituição emissora</dt>
                  <dd>{selected.issuer}</dd>
                </div>
                <div>
                  <dt>Concluído em</dt>
                  <dd>
                    <time dateTime={selected.date}>
                      {selected.date && formatDate(selected.date)}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{badge}</dd>
                </div>
              </dl>
              <div className="certificate-links">
                <a
                  href={selected.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  Verificar no emissor <ArrowUpRight size={17} />
                </a>
                <a
                  href={selected.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  Abrir PDF original <Download size={17} />
                </a>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
