"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { GlassButton, GlassPanel } from "./glass";
import { projects } from "@/lib/content";
import { useOverlayMotion } from "./use-overlay-motion";
import { useI18n } from "@/lib/i18n/context";

export function ProjectPreview() {
  const project = projects[0];
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const recording = useRef<HTMLVideoElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const { reveal, dismiss } = useOverlayMotion(dialog);
  const close = () => dismiss(() => dialog.current?.close());
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (open) reveal(trigger.current);
  }, [open, reveal]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!project.embedAllowed || !open) return;
    timeout.current = setTimeout(() => setLoadFailed(true), 10000);
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, [project.embedAllowed, open]);

  return (
    <>
      <GlassPanel className="project-showcase">
        <div className="project-browser">
          <div className="browser-chrome">
            <span className="browser-dots" aria-hidden="true">
              ● ● ●
            </span>
            <span>gstudy.vercel.app</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </div>
          {project.image ? (
            <Image
              src={project.image}
              alt="GStudy"
              width={1440}
              height={900}
              className="real-project-shot"
            />
          ) : (
            <div className="gstudy-cover">
              <span className="project-category">
                {t.portfolio.project.category}
              </span>
              <h3>GStudy</h3>
              <p>{t.portfolio.project.description}</p>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                {t.portfolio.visitCta} <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <span className="preview-note">
                {t.portfolio.previewNote}
              </span>
            </div>
          )}
        </div>
        <div className="project-actions">
          <div>
            <p className="eyebrow">{t.portfolio.featuredEyebrow}</p>
            <h3>{t.portfolio.featuredTitle}</h3>
          </div>
          <div>
            <GlassButton
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              {t.portfolio.visitCta} <ArrowUpRight size={18} aria-hidden="true" />
            </GlassButton>
            <a
              ref={trigger}
              href={project.url}
              className="text-link"
              onClick={(e) => {
                e.preventDefault();
                setLoadFailed(false);
                setOpen(true);
                dialog.current?.showModal();
              }}
            >
              {t.portfolio.previewCta} <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </GlassPanel>

      <dialog
        ref={dialog}
        className="preview-dialog"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="preview-modal-header">
          <div className="preview-modal-info">
            <span className="preview-category">
              {t.portfolio.project.category}
            </span>
            <h3>GStudy</h3>
          </div>
          <div className="preview-modal-controls">
            <div className="device-switcher" role="group">
              <button
                type="button"
                className={!mobile ? "selected" : ""}
                aria-pressed={!mobile}
                onClick={() => setMobile(false)}
              >
                <Monitor size={17} aria-hidden="true" /> Desktop
              </button>
              <button
                type="button"
                className={mobile ? "selected" : ""}
                aria-pressed={mobile}
                onClick={() => setMobile(true)}
              >
                <Smartphone size={17} aria-hidden="true" /> Mobile
              </button>
            </div>
            <button
              type="button"
              className="preview-close"
              aria-label={t.portfolio.closePreview}
              onClick={close}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="preview-viewport">
          <div className={`viewport-device ${mobile ? "is-mobile" : ""}`}>
            {project.video ? (
              <video
                ref={recording}
                src={project.video}
                poster={project.image}
                autoPlay
                loop
                muted
                playsInline
                className="preview-recording"
              />
            ) : project.image ? (
              <Image
                src={project.image}
                alt="GStudy"
                width={1440}
                height={900}
                className="real-project-shot"
              />
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
