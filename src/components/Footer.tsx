"use client";

import Link from "next/link";
import { MessageCircle, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { generateWhatsAppLink } from "@/lib/utils";
import { LogoIcon } from "@/components/LogoIcon";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative pt-16 pb-12 border-t border-white/[0.08] bg-[#06070B]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Rodapé Dividido em Colunas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/[0.06]">
          {/* Coluna 1: Marca & Slogan com Logo */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.03] border border-white/10 p-1 shadow-sm">
                <LogoIcon className="w-full h-full" />
              </div>
              <span className="font-bold text-base text-white tracking-tight">
                {SITE_CONFIG.name}
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Crio sites modernos, rápidos e elegantes com arquitetura front-end de ponta e identidade visual exclusiva para o seu negócio.
            </p>
            <div className="text-xs font-mono text-sky-400">
              Minha assinatura: &ldquo;{SITE_CONFIG.slogan}&rdquo;
            </div>
          </div>

          {/* Coluna 2: Navegação Direta */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 mb-4">
              Páginas do Site
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link href="/servicos" className="hover:text-white transition-colors">
                  Meus Serviços
                </Link>
              </li>
              <li>
                <Link href="/planos" className="hover:text-white transition-colors">
                  Planos e Preços
                </Link>
              </li>
              <li>
                <Link href="/sobre" className="hover:text-white transition-colors">
                  Sobre mim
                </Link>
              </li>
              <li>
                <Link href="/certificados" className="hover:text-white transition-colors">
                  Meus Certificados
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-white transition-colors">
                  Fale Comigo
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Contato Direto */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 mb-4">
              Atendimento Pessoal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a
                  href={generateWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 font-medium"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Meu WhatsApp Oficial</span>
                </a>
              </li>
              <li className="text-slate-500">
                Atendo clientes em todo o Brasil
              </li>
              <li className="text-slate-500">
                Segunda a Sábado, 09h às 19h
              </li>
            </ul>
          </div>
        </div>

        {/* Linha Final de Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {currentYear} {SITE_CONFIG.name}. Todos os direitos reservados.
          </p>
          <p className="text-[11px] font-mono text-slate-400">
            Arquitetura leve, fluida e otimizada
          </p>
        </div>
      </div>
    </footer>
  );
}
