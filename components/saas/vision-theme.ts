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

/**
 * Deriva tokens oficiais Dashdark X (Figma Community node 5401:1157)
 * Fundo escuro deep dark navy-charcoal (#080B11), cards em midnight slate (#111625),
 * bordas finas (#222938) e acento substituído pela marca do tenant.
 */
export function getVisionTokens(brand?: Partial<BrandPalette>) {
  // O acento vibrante substitui o roxo (#CB3CFF) original do template
  const primary = brand?.accent || brand?.primary || "#CB3CFF";
  const secondary = brand?.secondary || "#00F2FE";
  const accent = brand?.accent || primary;
  const { r, g, b } = hexToRgb(primary);

  return {
    tone: "dark" as const,
    onBrand: "#FFFFFF",
    // Superfícies Dashdark X
    canvasBg: "#080B11",
    canvasDeep: "#06090E",
    cardBg: "#111625",
    cardBgElevated: "#161D2E",
    cardBorder: "1px solid #222938",
    cardBorderSubtle: "1px solid rgba(255, 255, 255, 0.08)",
    inputBg: "#161D2E",
    inputBorder: "1px solid #252F44",
    // Tipografia Dashdark X
    textPrimary: "#FFFFFF",
    textMuted: "#94A3B8",
    textDim: "#64748B",
    // Acentos e gradientes
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: accent,
    brandRgb: `${r}, ${g}, ${b}`,
    brandGradient: `linear-gradient(135deg, ${primary}, ${secondary})`,
    brandGlow: `0 8px 24px rgba(${r}, ${g}, ${b}, 0.25)`,
    artTint: primary,
    activePillBg: `rgba(${r}, ${g}, ${b}, 0.16)`,
    iconBoxGradient: `linear-gradient(135deg, ${primary}, ${secondary})`,
    // Indicadores semânticos Dashdark X
    successColor: "#05CD99",
    successBg: "rgba(5, 205, 153, 0.12)",
    warningColor: "#F59E0B",
    warningBg: "rgba(245, 158, 11, 0.12)",
    dangerColor: "#EE5D50",
    dangerBg: "rgba(238, 93, 80, 0.12)",
  };
}
