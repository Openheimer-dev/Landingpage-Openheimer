import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { PageTransition } from "@/components/PageTransition";
import { SITE_CONFIG } from "@/config/site";
import { generateWhatsAppLink } from "@/lib/utils";
import { MessageCircle, ArrowRight, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        <section className="pt-32 pb-20 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block mb-2">
              CANAL DIRETO COMIGO
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Vamos conversar sobre o seu projeto?
            </h1>
            <p className="mt-4 text-base text-slate-400 max-w-xl mx-auto">
              Atendo diretamente no WhatsApp para tirar dúvidas, alinhar ideias e iniciar o desenvolvimento do seu novo site.
            </p>

            {/* Bloco de Ação Principal */}
            <div className="mt-10 p-8 sm:p-12 rounded-2xl glass-panel border border-white/10 max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
                <MessageCircle className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">
                Fale comigo agora no WhatsApp
              </h2>
              <p className="text-sm text-slate-400 mb-8 max-w-md mx-auto">
                Resposta rápida e atendimento humanizado. Sem intermediários, você conversa direto com o desenvolvedor.
              </p>

              <a
                href={generateWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-10 py-4 rounded-xl text-base font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle className="w-5 h-5 fill-slate-950" />
                <span>Iniciar conversa no WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <div className="mt-8 pt-6 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400 text-left">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Segunda a Sábado</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Atendimento pessoal</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Em todo o Brasil</span>
                </div>
              </div>
            </div>

            {/* Link para rever planos */}
            <div className="mt-12">
              <Link
                href="/planos"
                className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
              >
                ← Deseja rever os planos e valores antes de chamar?
              </Link>
            </div>
          </div>
        </section>
      </PageTransition>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
