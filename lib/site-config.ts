export const siteConfig = {
  name: "Miguel de Cassio Openheimer",
  title: "Sites para lojas e negócios locais | Miguel de Cassio Openheimer",
  description:
    "Criação de sites profissionais, rápidos e otimizados para salões, barbearias, dentistas, clínicas de estética, malharias e negócios locais.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://openheimer.vercel.app",
};
// Número fornecido pelo titular no site original. Substitua aqui para atualizar todos os CTAs.
export const contactConfig = {
  whatsappNumber: "5519991292235",
  email: "contato@openheimer.com.br",
  defaultMessage:
    "Olá, Miguel de Cassio Openheimer! Conheci seu trabalho pelo site e gostaria de conversar sobre um projeto.",
};
export function whatsappUrl(message = contactConfig.defaultMessage) {
  const number = contactConfig.whatsappNumber.replace(/\D/g, "");
  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message.replace(/^Olá!/, "Olá, Miguel de Cassio Openheimer!"))}`
    : null;
}
export const mediaConfig = {
  video: process.env.NEXT_PUBLIC_HERO_VIDEO || "/media/globe.mp4",
  poster: process.env.NEXT_PUBLIC_HERO_POSTER || "/media/globe-poster.webp",
};
export const navigation = [
  ["Início", "/"],
  ["Serviços", "/servicos"],
  ["Portfólio", "/portfolio"],
  ["Contato", "/contato"],
  ["FAQ", "/faq"],
] as const;
