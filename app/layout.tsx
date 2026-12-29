import { SiteChrome } from "@/components/site-chrome";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";
import "./public.css";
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
      { url: "/openheimer-favicon.svg", type: "image/svg+xml" },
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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('oh_loader_seen_v1')==='1'){document.documentElement.dataset.ohLoaderSeen='1'}else{setTimeout(function(){document.documentElement.dataset.ohLoaderSeen='1'},4000)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-DT7JNQ0QJP"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-DT7JNQ0QJP', {
              page_path: window.location.pathname,
            });
          `}
        </Script>
        <a className="skip-link" href="#conteudo">
          Pular para conteúdo
        </a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
