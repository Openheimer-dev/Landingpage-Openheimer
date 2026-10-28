import type { Metadata } from "next";
import {
  AboutSection,
  ProcessSection,
  DifferentialsSection,
  TestimonialsSection,
} from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
export const metadata: Metadata = {
  title: "Sobre mim | Miguel de Cassio Openheimer",
  description:
    "Conheça meu trabalho em desenvolvimento web, web design, manutenção e UI/UX.",
};
export default function Page() {
  return (
    <PageFrame
      title="Meu olhar. Seu próximo projeto."
      eyebrow="DESIGN E DESENVOLVIMENTO"
    >
      <AboutSection />
      <ProcessSection />
      <DifferentialsSection />
      <TestimonialsSection />
      <PageCTA />
    </PageFrame>
  );
}
