"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { NextPageNav } from "@/components/NextPageNav";
import { PageTransition } from "@/components/PageTransition";
import { CertificateModal } from "@/components/CertificateModal";
import { CERTIFICATES_DATA, Certificate } from "@/data/certificates";
import { Award, ArrowLeft, Maximize2 } from "lucide-react";

export default function CertificatesPage() {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("Todos");

  const totalCertificates = CERTIFICATES_DATA.length;
  const categories = ["Todos", ...Array.from(new Set(CERTIFICATES_DATA.map((c) => c.category)))];

  const filteredCertificates =
    activeFilter === "Todos"
      ? CERTIFICATES_DATA
      : CERTIFICATES_DATA.filter((c) => c.category === activeFilter);

  const currentIndex = selectedCert
    ? filteredCertificates.findIndex((c) => c.id === selectedCert.id)
    : -1;

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedCert(filteredCertificates[currentIndex - 1]);
    } else {
      setSelectedCert(filteredCertificates[filteredCertificates.length - 1]);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredCertificates.length - 1) {
      setSelectedCert(filteredCertificates[currentIndex + 1]);
    } else {
      setSelectedCert(filteredCertificates[0]);
    }
  };

  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        <section className="pt-32 pb-16 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mb-10">
              <span className="text-xs font-mono uppercase tracking-widest text-sky-400 block mb-2">
                MINHAS FORMAÇÕES &amp; CERTIFICAÇÕES
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Domínio técnico comprovado em certificações de nível internacional.
              </h1>
              <p className="mt-4 text-base text-slate-400 leading-relaxed">
                Dedico-me continuamente ao aprimoramento em arquitetura web, performance, design systems e segurança. Cada certificado representa horas de estudo e prática.
              </p>
            </div>

            {/* Contadores Dinâmicos de Formação */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
              <div className="p-4 rounded-xl glass-panel text-center">
                <span className="text-2xl sm:text-3xl font-bold text-white block">
                  {totalCertificates}
                </span>
                <span className="text-[11px] font-mono text-sky-400 uppercase mt-0.5 block">
                  Certificados
                </span>
              </div>
              <div className="p-4 rounded-xl glass-panel text-center">
                <span className="text-2xl sm:text-3xl font-bold text-indigo-400 block">
                  {categories.length - 1}
                </span>
                <span className="text-[11px] font-mono text-slate-400 uppercase mt-0.5 block">
                  Especialidades
                </span>
              </div>
              <div className="p-4 rounded-xl glass-panel text-center">
                <span className="text-2xl sm:text-3xl font-bold text-emerald-400 block">
                  100%
                </span>
                <span className="text-[11px] font-mono text-slate-400 uppercase mt-0.5 block">
                  Código Autoral
                </span>
              </div>
              <div className="p-4 rounded-xl glass-panel text-center">
                <span className="text-2xl sm:text-3xl font-bold text-white block">
                  95+
                </span>
                <span className="text-[11px] font-mono text-slate-400 uppercase mt-0.5 block">
                  PageSpeed
                </span>
              </div>
            </div>

            {/* Filtros de Categoria */}
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <span className="text-xs font-mono text-slate-500 uppercase mr-1">Filtrar:</span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`text-xs px-3 py-1 rounded-full transition-colors ${
                    activeFilter === cat
                      ? "bg-sky-500 text-slate-950 font-semibold"
                      : "bg-white/[0.04] text-slate-400 hover:text-white border border-white/[0.06]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid dos Certificados */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCertificates.map((cert) => (
                <div
                  key={cert.id}
                  onClick={() => setSelectedCert(cert)}
                  className="cursor-pointer rounded-xl glass-panel p-3.5 border border-white/[0.08] hover:border-sky-400/40 transition-colors flex flex-col justify-between group"
                >
                  <div>
                    {/* Thumbnail com lazy loading otimizado */}
                    <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden bg-[#07090F] border border-white/[0.06] mb-3">
                      <Image
                        src={cert.image}
                        alt={cert.title}
                        fill
                        loading="lazy"
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 350px"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-950 text-xs text-white">
                          <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
                          <span>Clique para ampliar</span>
                        </span>
                      </div>
                    </div>

                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                      <Award className="w-3 h-3 text-sky-400" />
                      <span>{cert.institution}</span>
                    </span>

                    <h2 className="text-sm font-bold text-white mt-1 group-hover:text-sky-300 transition-colors line-clamp-1">
                      {cert.title}
                    </h2>

                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {cert.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>{cert.issueDate || "Verificado"}</span>
                    <span className="text-sky-400">Ver certificado →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRÓXIMA ETAPA: CONTATO */}
        <NextPageNav
          subtitle="PASSO 5 DE 5"
          label="Falar comigo no WhatsApp →"
          href="/contato"
        />
      </PageTransition>

      {/* Modal / Lightbox Leve */}
      <CertificateModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        total={filteredCertificates.length}
        currentIndex={currentIndex}
      />

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
