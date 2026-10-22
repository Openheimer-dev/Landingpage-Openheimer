"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Award, Calendar, Clock, CheckCircle2 } from "lucide-react";
import { Certificate } from "@/data/certificates";

interface CertificateModalProps {
  certificate: Certificate | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  total: number;
  currentIndex: number;
}

export function CertificateModal({
  certificate,
  onClose,
  onPrev,
  onNext,
  total,
  currentIndex,
}: CertificateModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onPrev, onNext]);

  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop sólido sem blur pesado para não consumir GPU */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#04060A]/95 transition-opacity"
      />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-3xl bg-[#0F131E] border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-10 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topo do Modal */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08] bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              Certificado {currentIndex + 1} de {total}
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              {certificate.category}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onPrev}
              className="p-1 rounded-md bg-white/[0.05] hover:bg-white/10 text-slate-300 transition-colors"
              aria-label="Certificado anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={onNext}
              className="p-1 rounded-md bg-white/[0.05] hover:bg-white/10 text-slate-300 transition-colors"
              aria-label="Próximo certificado"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-md bg-white/[0.08] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition-colors ml-2"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Imagem do Certificado (Carregada somente no modal) */}
        <div className="relative bg-[#07090F] p-4 sm:p-6 flex items-center justify-center border-b border-white/[0.08]">
          <div className="relative w-full aspect-[16/10] max-h-[380px] rounded-lg overflow-hidden border border-white/10">
            <Image
              src={certificate.image}
              alt={certificate.title}
              fill
              priority
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 700px"
            />
          </div>
        </div>

        {/* Detalhes do Certificado */}
        <div className="p-5 sm:p-6 bg-[#0F131E]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {certificate.title}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-sky-300 mt-1 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>{certificate.institution}</span>
              </p>
            </div>

            {certificate.credentialId && (
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {certificate.credentialId}
              </span>
            )}
          </div>

          <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
            {certificate.description}
          </p>

          <div className="mt-4 pt-4 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {certificate.workload && (
              <div className="flex items-center gap-1.5 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Carga: {certificate.workload}</span>
              </div>
            )}
            {certificate.issueDate && (
              <div className="flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Ano: {certificate.issueDate}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verificado</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
