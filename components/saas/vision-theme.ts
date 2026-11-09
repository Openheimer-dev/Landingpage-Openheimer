import type { BrandPalette } from "@/lib/saas/types";
export function hexToRgb(hex: string) {
  const safe = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex) ? hex : "#14263d";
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
  return [r, g, b]
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
}
export function getVisionTokens(brand?: Partial<BrandPalette>) {
  const primary = brand?.primary || "#14263D",
    secondary = brand?.secondary || primary,
    accent = brand?.accent || primary;
  const light = luminance(primary) < 0.18;
  const { r, g, b } = hexToRgb(primary);
  const textPrimary = light ? "#14263D" : "#FFFFFF",
    textMuted = light ? "#53616D" : "#C2CAD8";
  return {
    tone: light ? "light" : "dark",
    onBrand: luminance(primary) > 0.179 ? "#14263D" : "#FFFFFF",
    canvasBg: light ? "#EEE5D6" : "#10131D",
    cardBg: light
      ? "linear-gradient(135deg,#fffdf7e8,#f0e5d3e8)"
      : "linear-gradient(135deg,#1a2030ee,#10131de8)",
    cardBorder: light ? "1px solid #14263d18" : "1px solid #ffffff18",
    textPrimary,
    textMuted,
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: light ? primary : accent,
    brandGradient: `linear-gradient(120deg,${primary},${secondary})`,
    brandGlow: `0 8px 24px rgba(${r},${g},${b},.18)`,
    artTint: primary,
    activePillBg: primary,
    iconBoxGradient: primary,
    successColor: light ? "#086B52" : "#5AE8BB",
    warningColor: light ? "#845111" : "#FFD394",
    dangerColor: light ? "#9F2D35" : "#FFADB6",
  };
}
