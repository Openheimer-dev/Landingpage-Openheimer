import type { Metadata } from "next";
import { PricingSection, FAQSection } from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
export const metadata: Metadata = {
  title: "Planos e preços | Miguel de Cassio Openheimer",
  description:
    "Conheça meu trabalho em desenvolvimento web, web design, manutenção e UI/UX.",
};
export default function Page() {
  return (
    <PageFrame
      title="Um plano para o seu próximo passo."
      eyebrow="DESENVOLVIMENTO E MANUTENÇÃO"
    >
      <PricingSection />
      <FAQSection />
      <PageCTA />
    </PageFrame>
  );
}
