import Link from "next/link";
import Image from "next/image";
import { Pricing } from "./pricing";
import { LiquidGlassCard, GlassPanel, AmbientBackground } from "./glass";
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
import {
  services,
  certificates,
  processSteps,
  differentials,
  testimonials,
} from "@/lib/content";
const icons = [Code2, Layers, PenTool, MousePointer2];
export function AboutSection() {
  return (
    <section className="about section container" id="sobre">
      <div className="about-heading">
        <SectionHeading
          eyebrow="MUITO ALÉM DO VISUAL"
          title="Design que impressiona. Tecnologia que entrega."
        />
        <div className="about-signature" data-reveal>
          <Logo symbol />
          <span>
            Onde a ideia encontra
            <br />a sua melhor forma.
          </span>
        </div>
      </div>
      <div className="about-copy" data-reveal>
        <p className="lead">
          Sou desenvolvedor web e designer UI/UX. Uno criatividade, estratégia e
          tecnologia para transformar ideias em experiências digitais funcionais
          e visualmente marcantes.
        </p>
        <p>
          Desenvolvo cada projeto considerando seus objetivos e as pessoas que
          vão utilizá-lo. Meu trabalho une estética, funcionalidade e uma
          navegação intuitiva.
        </p>
        <p>
          Cuido de cada detalhe, da primeira conversa ao acabamento da
          interface, para entregar uma experiência que represente você.
        </p>
        <Link href="/sobre#processo" className="text-link">
          Conheça o processo <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function ServicesSection() {
  return (
    <section id="servicos" className="services section atmospheric">
      <AmbientBackground />
      <div className="container">
        <SectionHeading
          eyebrow="O QUE POSSO FAZER POR VOCÊ"
          title="Soluções digitais para cada etapa da sua marca."
          description="Conheça as soluções que ofereço para criar, melhorar e manter sua presença digital."
        />
        <div className="services-grid">
          {services.map((service, i) => {
            const Icon = icons[i];
            return (
              <LiquidGlassCard
                className="service-card"
                key={service.title}
                data-reveal
              >
                <div className="service-icon">
                  <Icon size={27} strokeWidth={1.4} />
                  <ArrowUpRight size={22} />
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
  return (
    <section id="portfolio" className="portfolio section container">
      <div className="heading-row">
        <SectionHeading
          eyebrow="PROJETOS SELECIONADOS"
          title="Uma ideia. Novas possibilidades."
          description="Explore um dos projetos que desenvolvi, unindo design, tecnologia e atenção aos detalhes."
        />
        <span className="editorial-note">
          Design com intenção.
          <br />
          Experiências com identidade.
        </span>
      </div>
      <ProjectPreview />
    </section>
  );
}
export function CertificatesSection() {
  return (
    <section id="certificados" className="certificates section container">
      <div>
        <SectionHeading
          eyebrow="CONHECIMENTO EM EVOLUÇÃO"
          title="Aprender. Criar. Evoluir."
          description="O desenvolvimento de boas experiências digitais começa com conhecimento, prática e aprimoramento contínuo."
        />
      </div>
      <GlassPanel variant="static" className="certificate-state" data-reveal>
        {certificates.length ? (
          certificates.map((c) => (
            <article key={c.id}>
              <h3>{c.title}</h3>
              <p>
                {c.issuer} {c.date}
              </p>
              {c.image && (
                <Image
                  src={c.image}
                  alt={`Certificado ${c.title}`}
                  width={480}
                  height={330}
                />
              )}
              {c.verificationUrl && (
                <Link
                  className="text-link"
                  href={c.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver certificado <ArrowUpRight size={18} />
                </Link>
              )}
            </article>
          ))
        ) : (
          <>
            <div className="orbital-mark" aria-hidden="true">
              <Logo symbol />
            </div>
            <h3>Em constante evolução.</h3>
            <p>Novas formações e certificações serão apresentadas aqui.</p>
          </>
        )}
      </GlassPanel>
    </section>
  );
}
export function ProcessSection() {
  return (
    <section id="processo" className="process section dark">
      <div className="container">
        <SectionHeading
          eyebrow="COMO FUNCIONA"
          title="Do primeiro contato ao resultado final."
        />
        <div className="process-track">
          <div className="process-progress" />
        </div>
        <div className="steps-grid">
          {processSteps.map(([title, description], i) => (
            <article key={title} data-reveal>
              <span className="step-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function DifferentialsSection() {
  return (
    <section className="differentials section container">
      <SectionHeading
        eyebrow="CADA DETALHE IMPORTA"
        title="Não é só sobre criar um site. É sobre criar possibilidades."
      />
      <div className="differentials-list">
        {differentials.map(([title, description]) => (
          <article key={title} data-reveal>
            <MoveUpRight size={25} strokeWidth={1.4} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function PricingSection() {
  return (
    <section id="planos" className="pricing section atmospheric">
      <AmbientBackground />
      <div className="container">
        <SectionHeading
          eyebrow="INVESTIMENTO DIGITAL"
          title="Soluções para diferentes momentos da sua marca."
          description="Escolha a solução ideal para seu projeto. Ofereço diferentes opções de desenvolvimento e manutenção, conforme suas necessidades."
        />
        <Pricing />
      </div>
    </section>
  );
}
export function TestimonialsSection() {
  return (
    <section className="testimonials section dark">
      <div className="container">
        <p className="eyebrow">EXPERIÊNCIAS COMPARTILHADAS</p>
        <h2>Boas experiências merecem ser compartilhadas.</h2>
        {testimonials.some((t) => t.approved) ? (
          <div>
            {testimonials
              .filter((t) => t.approved)
              .map((t) => (
                <figure key={t.id}>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>
                    {t.author} {t.role} {t.company}
                  </figcaption>
                </figure>
              ))}
          </div>
        ) : (
          <div className="testimonial-empty" data-reveal>
            <Quote aria-hidden="true" size={40} strokeWidth={1} />
            <p>
              Cada projeto é uma oportunidade de criar uma experiência que faz a
              diferença.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
export function FAQSection() {
  return (
    <section id="faq" className="faq section container">
      <SectionHeading
        eyebrow="DÚVIDAS FREQUENTES"
        title="Tudo o que você precisa saber."
      />
      <FAQ />
    </section>
  );
}
export function ContactSection() {
  return (
    <section id="contato" className="contact section dark">
      <AmbientBackground />
      <div className="container">
        <div className="contact-heading" data-reveal>
          <p className="eyebrow">VAMOS CRIAR ALGO INCRÍVEL?</p>
          <h2>
            Tem uma ideia
            <br />
            em mente?
          </h2>
        </div>
        <div className="contact-copy" data-reveal>
          <Logo light symbol />
          <p>
            Vamos transformá-la em realidade. Desenvolvo sites e interfaces com
            atenção aos seus objetivos e acompanho a evolução do seu projeto.
          </p>
          <ContactButton>Vamos conversar?</ContactButton>
          <Link className="text-link" href="/portfolio">
            Explorar projetos <ArrowUpRight size={18} />
          </Link>
          <span className="microcopy">
            Grandes projetos começam com uma boa conversa.
          </span>
        </div>
      </div>
    </section>
  );
}
