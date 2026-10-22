import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Criação de Sites & UI/UX Design`,
  description: "Criação, manutenção e upgrade de sites com design sob medida. Conheça meus serviços, planos e certificados.",
  keywords: [
    "Criação de sites",
    "Desenvolvimento web",
    "Front-end",
    "Next.js",
    "Tailwind CSS",
    "Framer Motion",
    "Miguel de Cassio Openheimer",
    "UI/UX Design",
  ],
  authors: [{ name: SITE_CONFIG.name }],
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.slogan}`,
    description: "Criação, manutenção e upgrade de sites com design sob medida. Conheça meus serviços, planos e certificados.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.slogan}`,
    description: "Criação, manutenção e upgrade de sites com design sob medida. Conheça meus serviços, planos e certificados.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} dark scroll-smooth`}>
      <body className="min-h-screen bg-[#08090E] text-slate-100 font-sans antialiased selection:bg-sky-400 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
