import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/sections";
import { PageCTA } from "@/components/page-frame";
import { LiquidGlassCard, AmbientBackground } from "@/components/glass";
export default function Home() {
  return (
    <>
      <Hero />
      <AboutSection />
      <section className="home-paths section atmospheric">
        <AmbientBackground />
        <div className="container">
          <h2>Conheça meu trabalho.</h2>
          <div className="home-links">
            {[
              ["Meus serviços", "Sites, interfaces e manutenção.", "/servicos"],
              [
                "Projetos",
                "Conheça o GStudy e meu processo criativo.",
                "/portfolio",
              ],
              [
                "Planos",
                "Encontre a opção ideal para o seu projeto.",
                "/planos",
              ],
            ].map(([title, copy, url]) => (
              <LiquidGlassCard key={url}>
                <h3>{title}</h3>
                <p>{copy}</p>
                <Link className="text-link" href={url}>
                  Explorar <ArrowUpRight size={18} />
                </Link>
              </LiquidGlassCard>
            ))}
          </div>
        </div>
      </section>
      <PageCTA />
    </>
  );
}
