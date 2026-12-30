"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Award,
  FolderKanban,
  LayoutTemplate,
  Sparkles,
  UserRound,
} from "lucide-react";
import { projects } from "@/lib/content";
import { useI18n } from "@/lib/i18n/context";
import { LazyProjectVideo } from "./lazy-video";
import { OhCertificateGallery } from "./oh-certificate-gallery";
import { OhBrandCard } from "./oh-brand-card";
import { NicheModelsSection } from "./niche-models";
import { PublicPage } from "./public-page";

type TabId = "projetos" | "modelos" | "sobre" | "certificados";

export function PortfolioView({ initialTab }: { initialTab?: string }) {
  const { locale, t } = useI18n();
  const reduced = useReducedMotion();
  const initial: TabId =
    initialTab === "modelos"
      ? "modelos"
      : initialTab === "sobre"
        ? "sobre"
        : initialTab === "certificados"
          ? "certificados"
          : "projetos";
  const [tab, setTab] = useState<TabId>(initial);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: Array<{
    id: TabId;
    label: string;
    icon: typeof FolderKanban;
    count?: string;
  }> = [
    {
      id: "projetos",
      label: t.portfolio.tabs.projects,
      icon: FolderKanban,
      count: String(projects.length).padStart(2, "0"),
    },
    {
      id: "modelos",
      label: t.portfolio.tabs.models,
      icon: LayoutTemplate,
      count: "05",
    },
    {
      id: "sobre",
      label: t.portfolio.tabs.about,
      icon: UserRound,
    },
    {
      id: "certificados",
      label: t.portfolio.tabs.certificates,
      icon: Award,
      count: "13",
    },
  ];

  const selectTab = (next: TabId, updateUrl = true) => {
    setTab(next);
    if (!updateUrl) return;
    try {
      const url = new URL(window.location.href);
      if (next === "projetos") url.searchParams.delete("tab");
      else url.searchParams.set("tab", next);
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    } catch {
      /* history unavailable */
    }
  };

  const project = projects[0];

  return (
    <PublicPage className="oh-portfolio-page">
      <div className="oh-page-pad">
        <header className="oh-page-head" data-enter>
          <div className="oh-page-head-copy">
            <p className="oh-eyebrow">{t.portfolio.eyebrow}</p>
            <h1>{t.portfolio.title}</h1>
          </div>
          <p className="oh-page-head-desc">{t.portfolio.description}</p>
        </header>

        <div className="oh-tabs-bar" data-enter>
          <div
            className="oh-tabs"
            role="tablist"
            aria-label={t.portfolio.tabsAria}
          >
            {tabs.map((item, index) => {
              const Icon = item.icon;
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`oh-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`oh-panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`oh-tab ${selected ? "is-active" : ""}`}
                  onClick={() => selectTab(item.id)}
                  onKeyDown={(event) => {
                    const last = tabs.length - 1;
                    let nextIndex = index;
                    if (event.key === "ArrowRight") {
                      nextIndex = index === last ? 0 : index + 1;
                    } else if (event.key === "ArrowLeft") {
                      nextIndex = index === 0 ? last : index - 1;
                    } else if (event.key === "Home") {
                      nextIndex = 0;
                    } else if (event.key === "End") {
                      nextIndex = last;
                    } else {
                      return;
                    }
                    event.preventDefault();
                    selectTab(tabs[nextIndex].id);
                    tabRefs.current[nextIndex]?.focus();
                  }}
                >
                  <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.count && (
                    <span className="oh-tab-count" aria-hidden="true">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <span className="oh-tabs-note">{t.portfolio.editorialNote}</span>
        </div>

        <div className="oh-tab-panels">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              id={`oh-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`oh-tab-${tab}`}
              className={`oh-tab-panel oh-tab-panel--${tab}`}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{
                duration: reduced ? 0 : 0.28,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {tab === "projetos" && project && (
                <div className="oh-project-layout">
                  <div className="oh-project-media">
                    <div className="oh-project-window">
                      <div className="oh-project-bar">
                        <span className="oh-window-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span>gstudy.vercel.app</span>
                        <Sparkles size={14} aria-hidden="true" />
                      </div>
                      <LazyProjectVideo
                        src={project.video || ""}
                        poster={project.image || ""}
                        label={t.portfolio.project.videoLabel}
                        playLabel={t.portfolio.project.playVideo}
                      />
                    </div>
                    <p className="oh-project-note">
                      {t.portfolio.previewNote}
                    </p>
                  </div>
                  <div className="oh-project-info">
                    <p className="oh-eyebrow">{t.portfolio.featuredEyebrow}</p>
                    <span className="oh-project-name">{project.name}</span>
                    <h2>{t.portfolio.featuredTitle}</h2>
                    <p className="oh-project-category">
                      {t.portfolio.project.category}
                    </p>
                    <p className="oh-project-desc">
                      {t.portfolio.project.description}
                    </p>
                    <dl className="oh-project-facts">
                      <div>
                        <dt>{t.portfolio.project.stackLabel}</dt>
                        <dd>{t.portfolio.project.stackValue}</dd>
                      </div>
                      <div>
                        <dt>{t.portfolio.project.roleLabel}</dt>
                        <dd>{t.portfolio.project.roleValue}</dd>
                      </div>
                      <div>
                        <dt>{t.portfolio.project.statusLabel}</dt>
                        <dd>
                          <span className="oh-status-dot" aria-hidden="true" />
                          {t.portfolio.project.statusValue}
                        </dd>
                      </div>
                      <div>
                        <dt>{t.portfolio.project.liveLabel}</dt>
                        <dd>{project.url.replace(/^https?:\/\//, "")}</dd>
                      </div>
                    </dl>
                    <a
                      className="oh-btn oh-btn--sand"
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.portfolio.visitCta}
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              {tab === "modelos" && (
                <NicheModelsSection headingId="oh-portfolio-niches-title" />
              )}

              {tab === "sobre" && (
                <div className="oh-about-layout">
                  <div className="oh-about-lead">
                    <p className="oh-eyebrow">{t.about.eyebrow}</p>
                    <h2>{t.about.title}</h2>
                    <p className="oh-about-signature">{t.about.signature}</p>
                    <p className="oh-lead">{t.about.lead}</p>
                    <p>{t.about.p1}</p>
                    <p>{t.about.p2}</p>
                    <Link
                      className="oh-text-link"
                      href={`/${locale}/contato`}
                    >
                      {t.about.processLink}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                    <OhBrandCard />
                  </div>
                  <div className="oh-about-columns">
                    <section className="oh-about-block">
                      <p className="oh-eyebrow">{t.process.eyebrow}</p>
                      <h3>{t.process.title}</h3>
                      <ol className="oh-process-list">
                        {t.process.steps.map((step, index) => (
                          <li key={step.title}>
                            <span>0{index + 1}</span>
                            <div>
                              <h4>{step.title}</h4>
                              <p>{step.description}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                    <section className="oh-about-block">
                      <p className="oh-eyebrow">{t.differentials.eyebrow}</p>
                      <h3>{t.differentials.title}</h3>
                      <div className="oh-diff-grid">
                        {t.differentials.items.map((item) => (
                          <article key={item.title}>
                            <h4>{item.title}</h4>
                            <p>{item.description}</p>
                          </article>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {tab === "certificados" && (
                <div className="oh-certs-layout">
                  <div className="oh-certs-intro">
                    <p className="oh-eyebrow">{t.certificates.eyebrow}</p>
                    <h2>{t.certificates.title}</h2>
                    <p>{t.certificates.description}</p>
                  </div>
                  <OhCertificateGallery />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </PublicPage>
  );
}
