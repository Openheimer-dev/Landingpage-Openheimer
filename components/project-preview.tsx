"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { GlassButton, GlassPanel } from "./glass";
import { projects } from "@/lib/content";
import { useOverlayMotion } from "./use-overlay-motion";
export function ProjectPreview() {
  const project = projects[0];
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
            <ArrowUpRight size={15} />
          </div>
          {project.image ? (
            <Image
              src={project.image}
              alt="Captura real da plataforma GStudy"
              width={1440}
              height={900}
              className="real-project-shot"
            />
          ) : (
            <div className="gstudy-cover">
              <span className="project-category">Plataforma educacional</span>
              <h3>GStudy</h3>
              <p>
                Uma experiência digital criada para tornar o estudo mais
                organizado, intuitivo e envolvente.
              </p>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                Conhecer a plataforma <ArrowUpRight size={18} />
              </a>
              <span className="preview-note">
                Apresentação do projeto · captura real em breve
              </span>
            </div>
          )}
        </div>
        <div className="project-actions">
          <div>
            <p className="eyebrow">PROJETO EM DESTAQUE</p>
            <h3>Uma nova forma de estudar.</h3>
          </div>
          <div>
            <GlassButton
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              Visitar GStudy <ArrowUpRight size={18} />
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
              Pré-visualizar projeto <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </GlassPanel>
      <dialog
        ref={dialog}
        className="project-dialog"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          recording.current?.pause();
          setOpen(false);
          setMobile(false);
          trigger.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="dialog-content">
          <div className="preview-toolbar">
            <h3>
              GStudy <span>Prévia do projeto</span>
            </h3>
            <div>
              {project.embedAllowed && (
                <>
                  <button
                    aria-label="Visualização desktop"
                    aria-pressed={!mobile}
                    onClick={() => setMobile(false)}
                  >
                    <Monitor size={20} />
                  </button>
                  <button
                    aria-label="Visualização mobile"
                    aria-pressed={mobile}
                    onClick={() => setMobile(true)}
                  >
                    <Smartphone size={20} />
                  </button>
                </>
              )}
              <button aria-label="Fechar prévia" onClick={close}>
                <X size={22} />
              </button>
            </div>
          </div>
          {project.video && open ? (
            <div className="recorded-preview">
              <video
                ref={recording}
                controls
                playsInline
                preload="metadata"
                poster={project.image}
                aria-label="Gravação de demonstração do GStudy"
              >
                <source src={project.video} type="video/mp4" />
              </video>
              <p>Gravação real da plataforma GStudy.</p>
              <GlassButton
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="button"
              >
                Visitar GStudy <ArrowUpRight size={18} />
              </GlassButton>
            </div>
          ) : project.embedAllowed && !loadFailed ? (
            <div className={`iframe-wrap ${mobile ? "preview-mobile" : ""}`}>
              <iframe
                title="Pré-visualização do GStudy"
                src={project.url}
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-forms"
                onError={() => setLoadFailed(true)}
                onLoad={() => {
                  if (timeout.current) clearTimeout(timeout.current);
                  setLoadFailed(false);
                }}
              />
            </div>
          ) : (
            <div className="preview-fallback">
              {project.image && (
                <Image
                  src={project.image}
                  alt="Captura real do GStudy"
                  width={1000}
                  height={625}
                />
              )}
              <p className="eyebrow">EXPLORE O GSTUDY</p>
              <h4>Conheça a experiência completa.</h4>
              <p>A prévia está disponível diretamente no site do projeto.</p>
              <GlassButton
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="button"
              >
                Abrir GStudy em nova aba <ArrowUpRight size={18} />
              </GlassButton>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
