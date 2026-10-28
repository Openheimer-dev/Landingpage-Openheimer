import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AmbientBackground } from "./glass";
export function PageFrame({
  title,
  eyebrow,
  children,
  dark = false,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className={`route-page atmospheric ${dark ? "route-dark" : ""}`}>
      <AmbientBackground />
      <header className="page-intro container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </header>
      {children}
    </div>
  );
}
export function PageCTA() {
  return (
    <aside className="page-cta container">
      <h2>Vamos tirar sua ideia do papel?</h2>
      <Link href="/contato" className="button">
        Vamos conversar? <ArrowUpRight size={18} />
      </Link>
    </aside>
  );
}
