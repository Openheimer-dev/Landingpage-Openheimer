import localFont from "next/font/local";
import NotFound from "./not-found";
import "./globals.css";

const manrope = localFont({
  src: "../public/brand/Manrope-variable.ttf",
  variable: "--font-manrope",
  display: "swap",
  weight: "200 800",
});

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={manrope.variable}>
      <body>
        <NotFound />
      </body>
    </html>
  );
}
