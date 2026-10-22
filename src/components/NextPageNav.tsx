"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface NextPageNavProps {
  label: string;
  href: string;
  subtitle?: string;
}

export function NextPageNav({ label, href, subtitle = "Próxima etapa" }: NextPageNavProps) {
  return (
    <section className="py-14 sm:py-20 border-t border-white/[0.08] relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span className="text-xs font-mono uppercase tracking-widest text-slate-500 block mb-3">
          {subtitle}
        </span>
        <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-6">
          Continue conhecendo meu trabalho
        </h3>
        <Link
          href={href}
          className="group inline-flex items-center justify-center gap-3 px-8 py-4 sm:px-10 sm:py-5 rounded-2xl text-base sm:text-lg font-bold bg-white text-slate-950 hover:bg-slate-100 transition-transform active:scale-[0.98] shadow-lg shadow-white/5"
        >
          <span>{label}</span>
          <ArrowRight className="w-5 h-5 text-slate-950 group-hover:translate-x-1.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
