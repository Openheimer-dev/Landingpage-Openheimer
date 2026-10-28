import type { Metadata } from "next";
import { ServicesSection, DifferentialsSection } from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
export const metadata: Metadata = {
  title: "Meus serviços | Miguel de Cassio Openheimer",
  description:
    "Conheça meu trabalho em desenvolvimento web, web design, manutenção e UI/UX.",
};
export default function Page() {
  return (
    <PageFrame
      title="Soluções que desenvolvo para você."
      eyebrow="MEUS SERVIÇOS"
    >
      <ServicesSection />
      <DifferentialsSection />
      <PageCTA />
    </PageFrame>
  );
}
