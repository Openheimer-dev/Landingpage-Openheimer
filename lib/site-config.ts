export const siteConfig = {
  name: "Openheimer",
  title: "Openheimer | Criação de Sites, Web Design e UI/UX",
  description:
    "Criação de sites modernos, manutenção, web design e UI/UX. A Openheimer transforma ideias em experiências digitais únicas.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "",
};
// Número fornecido pelo titular no site original. Substitua aqui para atualizar todos os CTAs.
export const contactConfig = {
  whatsappNumber: "5519991292235",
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
  ["Início", "inicio"],
  ["Sobre", "sobre"],
  ["Serviços", "servicos"],
  ["Projetos", "portfolio"],
  ["Planos", "planos"],
  ["Contato", "contato"],
] as const;
