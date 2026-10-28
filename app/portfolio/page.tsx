import type { Metadata } from "next";
import { PortfolioSection, CertificatesSection } from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
export const metadata: Metadata = {
  title: "Projetos e certificados | Miguel de Cassio Openheimer",
  description:
    "Conheça meu trabalho em desenvolvimento web, web design, manutenção e UI/UX.",
};
export default function Page() {
  return (
    <PageFrame title="Design e tecnologia, na prática." eyebrow="MEU PORTFÓLIO">
      <PortfolioSection />
      <CertificatesSection />
      <PageCTA />
    </PageFrame>
  );
}
