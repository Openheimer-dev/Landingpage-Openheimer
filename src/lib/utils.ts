import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { SITE_CONFIG } from "@/config/site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formata um valor numérico para o padrão de moeda brasileiro (BRL)
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Gera o link direto para WhatsApp com mensagem pré-formatada e codificada
 */
export function generateWhatsAppLink(params?: {
  planName?: string;
  domainYears?: number;
  customMessage?: string;
}): string {
  const number = SITE_CONFIG.whatsappNumber.replace(/\D/g, "");

  if (params?.customMessage) {
    return `https://wa.me/${number}?text=${encodeURIComponent(params.customMessage)}`;
  }

  if (params?.planName && params?.domainYears) {
    const yearText = params.domainYears === 1 ? "1 ano" : `${params.domainYears} anos`;
    const message = `Olá, Miguel! Tenho interesse no plano ${params.planName} com ${yearText} de domínio. Podemos conversar?`;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(SITE_CONFIG.whatsappDefaultMessage)}`;
}
