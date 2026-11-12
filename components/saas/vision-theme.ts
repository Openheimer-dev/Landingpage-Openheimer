import type { BrandPalette } from "@/lib/saas/types";

export function hexToRgb(hex: string) {
  const safe = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex) ? hex : "#cb3cff";
  const text =
    safe.length === 4
      ? safe
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("")
      : safe.slice(1);
  const value = parseInt(text, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function luminance(color: string) {
  const { r, g, b } = hexToRgb(color);
  const channels = [r, g, b].map((value) => {
    const normalized = value / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

/**
 * Paleta sólida inspirada na hierarquia azul-marinho da captura Dashdark X.
 * Preserva a marca do tenant nos acentos e clareia marcas escuras para manter
 * a legibilidade sobre as superfícies escuras.
 */
export function getVisionTokens(brand?: Partial<BrandPalette>) {
  // O acento vibrante substitui o roxo (#CB3CFF) original do template
  const primary = brand?.primary || "#CB3CFF";
  const secondary = brand?.secondary || primary;
  const accent = brand?.accent || primary;
  const { r, g, b } = hexToRgb(primary);
  const darkBrand = luminance(primary) < 0.18;
  const readableAccent = darkBrand
    ? `color-mix(in srgb, ${accent} 50%, #ffffff)`
    : accent;

  return {
    tone: "dark" as const,
    onBrand: luminance(primary) > 0.18 ? "#14263D" : "#FFFFFF",
    canvasBg: "#070D22",
    canvasDeep: "#070D22",
    cardBg: "#0E1935",
    cardBgElevated: "#122143",
    cardBorder: "1px solid #203055",
    inputBg: "#0B1730",
    inputBorder: "1px solid #203055",
    textPrimary: "#F4F7FF",
    textMuted: "#A4B3D2",
    textDim: "#8293B6",
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: readableAccent,
    brandRgb: `${r}, ${g}, ${b}`,
    artTint: primary,
    activePillBg: `rgba(${r}, ${g}, ${b}, 0.16)`,
    // Indicadores semânticos Dashdark X
    successColor: "#05CD99",
    successBg: "rgba(5, 205, 153, 0.12)",
    warningColor: "#F59E0B",
    warningBg: "rgba(245, 158, 11, 0.12)",
    dangerColor: "#EE5D50",
    dangerBg: "rgba(238, 93, 80, 0.12)",
  };
}
