import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Code2,
  Layers,
  PenTool,
  MousePointer2,
  Check,
  Quote,
  MoveUpRight,
} from "lucide-react";
import {
  Navbar,
  HeroVideo,
  MotionSystem,
  ScrollHint,
  FAQ,
} from "@/components/experience";
import { Logo, ContactButton, SectionHeading } from "@/components/ui";
import { navigation } from "@/lib/site-config";
import {
  services,
  projects,
  certificates,
  processSteps,
  differentials,
  plans,
  pricingConfig,
  testimonials,
} from "@/lib/content";
const icons = [Code2, Layers, PenTool, MousePointer2];
export default function Home() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para conteúdo
      </a>
      <Navbar />
      <MotionSystem />
      <main id="conteudo">
        <section id="inicio" className="hero">
          <HeroVideo />
          <div className="hero-content container">
            <div className="hero-intro">
              <span className="availability-dot" />{" "}
              <p className="eyebrow">
                DESIGN • DESENVOLVIMENTO • EXPERIÊNCIA DIGITAL
              </p>
            </div>
            <h1>
              <span className="hero-line">
                <span>Sua presença digital</span>
              </span>
              <span className="hero-line">
                <span>merece ir além</span>
              </span>
              <span className="hero-line">
                <span>do comum.</span>
              </span>
            </h1>
            <div className="hero-lower">
              <p className="hero-intro hero-description">
                Transformo ideias em experiências digitais únicas. Sites
                modernos, interfaces intuitivas e soluções pensadas para
                destacar sua marca no mundo digital.
              </p>
              <div className="hero-actions">
                <ContactButton>Começar meu projeto</ContactButton>
                <a className="text-link" href="#servicos">
                  Explorar serviços <ArrowUpRight size={18} />
                </a>
              </div>
            </div>
            <p className="hero-micro hero-intro">
              Do primeiro conceito ao último detalhe.
            </p>
          </div>
          <div className="hero-bottom container">
            <ScrollHint />
            <span>Openheimer — Ímpeto</span>
          </div>
        </section>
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
              Um bom site não é apenas bonito. Ele precisa comunicar, conectar e
              transformar visitantes em oportunidades.
            </p>
            <p>
              Na Openheimer, criatividade, estratégia e tecnologia se encontram
              para desenvolver experiências digitais que fazem sentido para sua
              marca e para quem interage com ela.
            </p>
            <p>
              Cada detalhe é pensado para oferecer estética, funcionalidade e
              uma navegação memorável.
            </p>
            <a href="#processo" className="text-link">
              Conheça o processo <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <section id="servicos" className="services section">
          <div className="container">
            <SectionHeading
              eyebrow="O QUE POSSO FAZER POR VOCÊ"
              title="Soluções digitais para cada etapa da sua marca."
              description="Da primeira ideia à evolução contínua, desenvolvo soluções que ajudam a construir, aprimorar e fortalecer sua presença online."
            />
            <div className="services-grid">
              {services.map((service, i) => {
                const Icon = icons[i];
                return (
                  <article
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
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section id="projetos" className="portfolio section container">
          <div className="heading-row">
            <SectionHeading
              eyebrow="PROJETOS SELECIONADOS"
              title="Ideias transformadas em experiências."
              description="Uma seleção de projetos que exploram criatividade, funcionalidade e diferentes possibilidades do universo digital."
            />
            <span className="editorial-note">
              Design com intenção.
              <br />
              Experiências com identidade.
            </span>
          </div>
          <div className="project-grid">
            {projects.map((project, i) => (
              <article
                key={project.name}
                className={`project-card project-${project.theme} ${i === 0 ? "project-featured" : ""}`}
                data-reveal
              >
                <a
                  className="project-visual"
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visitar ${project.name} (nova aba)`}
                >
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={`Site ${project.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 60vw"
                    />
                  ) : (
                    <div className="project-concept">
                      <div className="concept-top">
                        <span>{project.name}</span>
                        <span>↗</span>
                      </div>
                      <div className="concept-body">
                        <span className="concept-tag">
                          {i === 0
                            ? "CONHECIMENTO EM MOVIMENTO"
                            : i === 1
                              ? "TEMPO PARA O QUE IMPORTA"
                              : "UMA NOVA PERSPECTIVA"}
                        </span>
                        <span className="concept-title">
                          {i === 0 ? (
                            <>
                              Aprender.
                              <br />
                              No seu ritmo.
                            </>
                          ) : i === 1 ? (
                            <>
                              Seu estilo.
                              <br />
                              Seu momento.
                            </>
                          ) : (
                            <>
                              Sua ideia,
                              <br />
                              bem apresentada.
                            </>
                          )}
                        </span>
                        <div className="concept-bottom">
                          <span>
                            {i === 0
                              ? "Estudo, com propósito."
                              : i === 1
                                ? "Organize o seu dia."
                                : "Design que aproxima."}
                          </span>
                          <span className="concept-disc">
                            <ArrowUpRight />
                          </span>
                        </div>
                      </div>
                      <span className="concept-caption">
                        Visual conceitual • não é uma captura do projeto
                      </span>
                    </div>
                  )}
                  <span className="project-open">
                    <ArrowUpRight size={22} />
                  </span>
                </a>
                <div className="project-caption">
                  <div>
                    <p className="eyebrow">{project.category}</p>
                    <h3>{project.name}</h3>
                  </div>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver projeto ${project.name}`}
                  >
                    <ArrowUpRight />
                  </a>
                </div>
                <p className="project-description">{project.description}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="certificados" className="certificates section container">
          <div>
            <SectionHeading
              eyebrow="CONHECIMENTO EM EVOLUÇÃO"
              title="Aprender. Criar. Evoluir."
              description="O desenvolvimento de boas experiências digitais começa com conhecimento, prática e aprimoramento contínuo."
            />
          </div>
          <div className="certificate-state" data-reveal>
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
                    <a
                      className="text-link"
                      href={c.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Ver certificado <ArrowUpRight size={18} />
                    </a>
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
          </div>
        </section>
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
        <section id="planos" className="pricing section">
          <div className="container">
            <SectionHeading
              eyebrow="INVESTIMENTO DIGITAL"
              title="Soluções para diferentes momentos da sua marca."
              description="Escolha o ponto de partida ideal para construir ou evoluir sua presença digital."
            />
            <div className="plans-grid">
              {plans.map((plan, i) => (
                <article
                  className={`plan ${i === 1 ? "plan-featured" : ""}`}
                  key={plan.name}
                  data-reveal
                >
                  <span className="plan-mark">
                    {i === 1 ? (
                      <Logo light symbol />
                    ) : (
                      <ArrowUpRight size={28} strokeWidth={1.3} />
                    )}
                  </span>
                  <h3>{plan.name}</h3>
                  <p>{plan.description}</p>
                  <strong className="plan-price">
                    {pricingConfig.showPrices && plan.price !== undefined
                      ? new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: pricingConfig.currency,
                        }).format(plan.price)
                      : "Sob consulta"}
                  </strong>
                  <ul>
                    {plan.items.map((item) => (
                      <li key={item}>
                        <Check size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <ContactButton
                    message={`Olá! Gostaria de conversar sobre o plano ${plan.name}.`}
                    outline={i !== 1}
                  >
                    {plan.cta}
                  </ContactButton>
                </article>
              ))}
            </div>
            <p className="pricing-note">
              Valores e condições dependem das características de cada projeto.
            </p>
          </div>
        </section>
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
                  Cada projeto é uma oportunidade de criar uma experiência que
                  faz a diferença.
                </p>
              </div>
            )}
          </div>
        </section>
        <section id="faq" className="faq section container">
          <SectionHeading
            eyebrow="DÚVIDAS FREQUENTES"
            title="Tudo o que você precisa saber."
          />
          <FAQ />
        </section>
        <section id="contato" className="contact section dark">
          <div className="container">
            <div className="contact-heading" data-reveal>
              <p className="eyebrow">VAMOS CRIAR ALGO INCRÍVEL?</p>
              <h2>
                Sua próxima
                <br />
                grande ideia
                <br />
                começa aqui.
              </h2>
            </div>
            <div className="contact-copy" data-reveal>
              <Logo light symbol />
              <p>
                Seja para criar um site do zero, renovar sua presença digital ou
                melhorar a experiência dos seus usuários, a Openheimer
                transforma ideias em experiências digitais feitas para evoluir.
              </p>
              <ContactButton>Vamos conversar?</ContactButton>
              <a className="text-link" href="#projetos">
                Explorar projetos <ArrowUpRight size={18} />
              </a>
              <span className="microcopy">
                Grandes projetos começam com uma boa conversa.
              </span>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer dark">
        <div className="container">
          <div className="footer-top">
            <div>
              <a href="#inicio" aria-label="Openheimer — voltar ao início">
                <Logo light />
              </a>
              <p>Design, tecnologia e criatividade em cada detalhe.</p>
            </div>
            <nav aria-label="Navegação do rodapé">
              {[...navigation, ["Certificados", "certificados"]].map(
                ([label, id]) => (
                  <a key={id} href={`#${id}`}>
                    {label}
                  </a>
                ),
              )}
            </nav>
          </div>
          <div className="footer-services">
            Criação de Sites • Web Design • UI/UX • Manutenção{" "}
            <a href="#inicio" aria-label="Voltar ao início">
              <ArrowRight size={20} />
            </a>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Openheimer. Todos os direitos reservados.</span>
            <span>
              Projetado com propósito. Desenvolvido com atenção aos detalhes.
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
