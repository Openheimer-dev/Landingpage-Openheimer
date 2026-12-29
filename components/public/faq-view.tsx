"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { PublicPage } from "./public-page";

export function FaqView() {
  const { locale, t } = useI18n();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <PublicPage className="oh-faq-page">
      <div className="oh-page-pad oh-faq-layout">
        <aside className="oh-faq-aside" data-enter>
          <p className="oh-eyebrow">{t.faq.eyebrow}</p>
          <h1>{t.faq.title}</h1>
          <p className="oh-faq-desc">{t.faq.description}</p>
          <div className="oh-faq-cta">
            <p>{t.faq.stillQuestions}</p>
            <Link
              className="oh-btn oh-btn--sand"
              href={`/${locale}/contato`}
            >
              {t.faq.contactCta}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>

        <div className="oh-faq-list" data-enter>
          {t.faq.items.map((item, index) => {
            const isOpen = open === index;
            const questionId = `oh-faq-question-${index}`;
            const answerId = `oh-faq-answer-${index}`;
            return (
              <div
                key={item.question}
                className={`oh-faq-item ${isOpen ? "is-open" : ""}`}
              >
                <h2>
                  <button
                    type="button"
                    id={questionId}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpen(isOpen ? null : index)}
                  >
                    <span className="oh-faq-number" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="oh-faq-question">{item.question}</span>
                    <span className="oh-faq-plus" aria-hidden="true">
                      <Plus size={18} />
                    </span>
                  </button>
                </h2>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={answerId}
                      role="region"
                      aria-labelledby={questionId}
                      className="oh-faq-answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: reduced ? 0 : 0.34,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <p>{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </PublicPage>
  );
}
