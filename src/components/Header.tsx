"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MessageCircle, Menu, X, ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { generateWhatsAppLink } from "@/lib/utils";
import { LogoIcon } from "@/components/LogoIcon";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Início", href: "/" },
    { label: "Serviços", href: "/servicos" },
    { label: "Planos", href: "/planos" },
    { label: "Sobre mim", href: "/sobre" },
    { label: "Certificados", href: "/certificados" },
    { label: "Contato", href: "/contato" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#08090E]/95 border-b border-white/[0.08] py-3.5 shadow-lg shadow-black/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Brand / Logo com o ícone selecionado */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 group-hover:border-sky-400/50 transition-colors p-1 shadow-sm">
            <LogoIcon className="w-full h-full drop-shadow-[0_2px_10px_rgba(56,189,248,0.25)]" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm sm:text-base tracking-tight text-white group-hover:text-sky-300 transition-colors">
              {SITE_CONFIG.name}
            </span>
            <span className="text-[11px] font-mono tracking-widest uppercase text-slate-400">
              {SITE_CONFIG.slogan}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation com todas as 6 rotas */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/[0.08] px-3 py-1.5 rounded-full">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition-colors ${
                  active
                    ? "bg-sky-500/20 text-sky-300 font-semibold border border-sky-500/40"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Button: WhatsApp */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href={generateWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 hover:border-emerald-400/50 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Falar comigo</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" />
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white"
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0D101A] border-b border-white/10 px-6 py-6 mt-3 space-y-4">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-medium py-2.5 px-3 rounded-lg transition-colors flex items-center justify-between ${
                    active
                      ? "bg-sky-500/15 text-sky-300 border border-sky-500/30 font-semibold"
                      : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="text-xs text-sky-400 font-mono">Ativo</span>}
                </Link>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10">
            <a
              href={generateWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-slate-950" />
              <span>Falar comigo no WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
