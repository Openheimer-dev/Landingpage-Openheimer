import type { Metadata } from "next";
import { ContactSection, FAQSection } from "@/components/sections";
import { PageFrame } from "@/components/page-frame";
export const metadata: Metadata = {
  title: "Contato | Miguel de Cassio Openheimer",
  description:
    "Conheça meu trabalho em desenvolvimento web, web design, manutenção e UI/UX.",
};
export default function Page() {
  return (
    <PageFrame title="Vamos conversar sobre sua ideia?" eyebrow="FALE COMIGO">
      <ContactSection />
      <FAQSection />
    </PageFrame>
  );
}
