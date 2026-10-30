import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "./ui";
import { navigation } from "@/lib/site-config";
export function Footer() {
  return (
    <footer className="footer dark">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link href="/" aria-label="Openheimer — voltar ao início">
              <Logo light />
            </Link>
            <p>Design, tecnologia e criatividade em cada detalhe.</p>
          </div>
          <nav aria-label="Navegação do rodapé">
            <Link href="/cliente/entrar" style={{display:'inline-flex',alignItems:'center',gap:8}}>Já sou cliente <ArrowRight size={14}/></Link>
            {[...navigation, ["Certificados", "/portfolio#certificados"]].map(
              ([label, id]) => (
                <Link key={id} href={id}>
                  {label}
                </Link>
              ),
            )}
          </nav>
        </div>
        <div className="footer-services">
          Criação de Sites • Web Design • UI/UX • Manutenção{" "}
          <Link href="/" aria-label="Voltar ao início">
            <ArrowRight size={20} />
          </Link>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026 Miguel de Cassio Openheimer. Todos os direitos reservados.
          </span>
          <span>
            Projetado com propósito. Desenvolvido com atenção aos detalhes.
          </span>
        </div>
      </div>
    </footer>
  );
}
