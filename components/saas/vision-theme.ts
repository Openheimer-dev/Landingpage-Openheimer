import { BrandPalette } from "@/lib/saas/types";

export interface VisionThemeTokens {
  onBrand: string;
  canvasBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textMuted: string;
  brandPrimary: string;
  brandSecondary: string;
  brandAccent: string;
  brandGradient: string;
  brandGlow: string;
  activePillBg: string;
  iconBoxGradient: string;
  successColor: string;
  warningColor: string;
  dangerColor: string;
}

/**
 * Converte hex para RGB para uso em rgba()
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return { r: 49, g: 130, b: 206 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Gera as variáveis de CSS e tokens do Vision UI baseados na marca do tenant
 */
export function getVisionTokens(
  brand?: Partial<BrandPalette>,
): VisionThemeTokens {
  const primary = brand?.primary || "#3182CE";
  const secondary = brand?.secondary || "#0075FF";
  const accent = brand?.accent || "#0075FF";

  const pRgb = hexToRgb(primary);
  const luminance = [pRgb.r, pRgb.g, pRgb.b]
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const onBrand = luminance > 0.179 ? "#07122D" : "#FFFFFF";

  return {
    onBrand,
    canvasBg: "#0F1535",
    cardBg:
      "linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)",
    cardBorder: "1px solid rgba(226, 232, 240, 0.12)",
    textPrimary: "#FFFFFF",
    textMuted: "#A0AEC0",
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: accent,
    brandGradient: `linear-gradient(81.62deg, ${primary} 2.25%, ${secondary} 79.87%)`,
    brandGlow: `0 8px 24px -4px rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.35)`,
    activePillBg: `linear-gradient(81.62deg, ${primary} 2.25%, ${secondary} 79.87%)`,
    iconBoxGradient: `linear-gradient(81.62deg, ${primary} 2.25%, ${accent} 79.87%)`,
    successColor: "#01B574",
    warningColor: "#FFB547",
    dangerColor: "#E31A1A",
  };
}
