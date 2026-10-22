"use client";

import { MessageCircle } from "lucide-react";
import { generateWhatsAppLink } from "@/lib/utils";

export function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <a
        href={generateWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Abrir conversa no WhatsApp comigo"
        className="relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/40 border border-emerald-400/50 hover:bg-emerald-400 active:scale-95 transition-transform"
      >
        <MessageCircle className="w-7 h-7 fill-slate-950" />
      </a>
    </div>
  );
}
