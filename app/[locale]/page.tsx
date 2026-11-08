import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/sections";
import { HomePaths } from "@/components/home-paths";
import { PageCTA } from "@/components/page-frame";

export default function LocalizedHomePage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <HomePaths />
      <PageCTA />
    </>
  );
}
