"use client";

import { CertificateGallery } from "./certificate-gallery";
import Link from "next/link";
import { Pricing } from "./pricing";
import { LiquidGlassCard, AmbientBackground } from "./glass";
import { ProjectPreview } from "./project-preview";
import {
  ArrowUpRight,
  Code2,
  Layers,
  PenTool,
  MousePointer2,
  Quote,
  MoveUpRight,
} from "lucide-react";
import { FAQ } from "./experience";
import { Logo, ContactButton, SectionHeading } from "./ui";
import { useI18n } from "@/lib/i18n/context";

const icons = [Code2, Layers, PenTool, MousePointer2];

export function AboutSection() {
  const { locale, t } = useI18n();
  return (
    <section className="about section container" id="sobre">
      <div className="about-heading">
        <SectionHeading
          eyebrow={t.about.eyebrow}
          title={t.about.title}
        />
        <div className="about-signature" data-reveal>
          <Logo symbol />
          <span>
            {t.about.signature.split("\n")[0] || t.about.signature}
          </span>
        </div>
      </div>
      <div className="about-copy" data-reveal>
        <p className="lead">{t.about.lead}</p>
        <p>{t.about.p1}</p>
        <p>{t.about.p2}</p>
        <Link href={`/${locale}/sobre#processo`} className="text-link">
          {t.about.processLink} <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function ServicesSection() {
  const { t } = useI18n();
  return (
    <section id="servicos" className="services section atmospheric">
      <AmbientBackground />
      <div className="container">
        <SectionHeading
          eyebrow={t.services.eyebrow}
          title={t.services.title}
          description={t.services.description}
        />
        <div className="services-grid">
          {t.services.items.map((service, i) => {
            const Icon = icons[i] || Code2;
            return (
              <LiquidGlassCard
                className="service-card"
                key={service.title}
                data-reveal
              >
                <div className="service-icon">
                  <Icon size={27} strokeWidth={1.4} aria-hidden="true" />
                  <ArrowUpRight size={22} aria-hidden="true" />
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ContactButton message={service.message} outline>
                  {service.cta}
                </ContactButton>
              </LiquidGlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PortfolioSection() {
  const { t } = useI18n();
  return (
    <section id="portfolio" className="portfolio section container">
      <div className="heading-row">
        <SectionHeading
          eyebrow={t.portfolio.eyebrow}
          title={t.portfolio.title}
          description={t.portfolio.description}
        />
        <span className="editorial-note">
          {t.portfolio.editorialNote}
        </span>
      </div>
      <ProjectPreview />
    </section>
  );
}

export function CertificatesSection() {
  const { t } = useI18n();
  return (
    <section id="certificados" className="certificates section container">
      <div>
        <SectionHeading
          eyebrow={t.certificates.eyebrow}
          title={t.certificates.title}
          description={t.certificates.description}
        />
      </div>
      <CertificateGallery />
    </section>
  );
}

export function ProcessSection() {
  const { t } = useI18n();
  return (
    <section id="processo" className="process section dark">
      <div className="container">
        <SectionHeading
          eyebrow={t.process.eyebrow}
          title={t.process.title}
        />
        <div className="process-track">
          <div className="process-progress" />
        </div>
        <div className="steps-grid">
          {t.process.steps.map((step, i) => (
            <article key={step.title} data-reveal>
              <span className="step-number">0{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DifferentialsSection() {
  const { t } = useI18n();
  return (
    <section className="differentials section container">
      <SectionHeading
        eyebrow={t.differentials.eyebrow}
        title={t.differentials.title}
      />
      <div className="differentials-list">
        {t.differentials.items.map((diff) => (
          <article key={diff.title} data-reveal>
            <MoveUpRight size={25} strokeWidth={1.4} aria-hidden="true" />
            <div>
              <h3>{diff.title}</h3>
              <p>{diff.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PricingSection() {
  const { t } = useI18n();
  return (
    <section id="planos" className="pricing section atmospheric">
      <AmbientBackground />
      <div className="container">
        <SectionHeading
          eyebrow={t.pricing.eyebrow}
          title={t.pricing.title}
          description={t.pricing.description}
        />
        <Pricing />
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { t } = useI18n();
  return (
    <section className="testimonials section dark">
      <div className="container">
        <p className="eyebrow">{t.testimonials.eyebrow}</p>
        <h2>{t.testimonials.title}</h2>
        <div className="testimonial-empty" data-reveal>
          <Quote aria-hidden="true" size={40} strokeWidth={1} />
          <p>{t.testimonials.emptyQuote}</p>
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  const { t } = useI18n();
  return (
    <section id="faq" className="faq section container">
      <SectionHeading
        eyebrow={t.faq.eyebrow}
        title={t.faq.title}
      />
      <FAQ />
    </section>
  );
}

export function ContactSection() {
  const { locale, t } = useI18n();
  return (
    <section id="contato" className="contact section dark">
      <AmbientBackground />
      <div className="container">
        <div className="contact-heading" data-reveal>
          <p className="eyebrow">{t.contact.eyebrow}</p>
          <h2>
            {t.contact.title.split("\n").map((line, idx) => (
              <span key={idx}>
                {line}
                <br />
              </span>
            ))}
          </h2>
        </div>
        <div className="contact-copy" data-reveal>
          <Logo light symbol />
          <p>{t.contact.description}</p>
          <ContactButton>{t.contact.cta}</ContactButton>
          <Link className="text-link" href={`/${locale}/portfolio`}>
            {t.contact.exploreProjects}{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <span className="microcopy">{t.contact.microcopy}</span>
        </div>
      </div>
    </section>
  );
}
