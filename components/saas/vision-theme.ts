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
 * Deriva tokens oficiais Dashdark X (Figma Community node 5401:1157)
 * Fundo escuro deep dark navy-charcoal (#080B11), cards em midnight slate (#111625),
 * bordas finas (#222938) e acento substituído pela marca do tenant.
 */
export function getVisionTokens(brand?: Partial<BrandPalette>) {
  // O acento vibrante substitui o roxo (#CB3CFF) original do template
  const primary = brand?.primary || "#CB3CFF";
  const secondary = brand?.secondary || primary;
  const accent = brand?.accent || primary;
  const { r, g, b } = hexToRgb(primary);
  const light = luminance(primary) < 0.18;

  return {
    tone: light ? "light" as const : "dark" as const,
    onBrand: luminance(primary) > 0.18 ? "#14263D" : "#FFFFFF",
    canvasBg: light ? "#EEE8DF" : "#080B11",
    canvasDeep: light ? "#E8E0D5" : "#06090E",
    cardBg: light ? "#FAF7F0" : "#111625",
    cardBgElevated: light ? "#F2EDE5" : "#161D2E",
    cardBorder: light ? "1px solid #D8D0C3" : "1px solid #252D3C",
    inputBg: light ? "#FFFFFF" : "#0D121D",
    inputBorder: light ? "1px solid #D8D0C3" : "1px solid #252D3C",
    textPrimary: light ? "#1E2430" : "#F4F6FA",
    textMuted: light ? "#525C69" : "#94A3B8",
    textDim: light ? "#65717C" : "#64748B",
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: light ? primary : accent,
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
