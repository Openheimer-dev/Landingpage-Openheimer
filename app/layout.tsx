import { Navbar, MotionSystem } from "@/components/experience";
import { Footer } from "@/components/footer";
import { FirebaseSetup } from "@/components/firebase-setup";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";
const manrope = localFont({
  src: "../public/brand/Manrope-variable.ttf",
  variable: "--font-manrope",
  display: "swap",
  weight: "200 800",
});
export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={manrope.variable}>
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para conteúdo
        </a>
        <FirebaseSetup />
        <Navbar />
        <MotionSystem />
        <main id="conteudo">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
