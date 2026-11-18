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
 * Neutral charcoal surfaces keep each tenant's identity in accents only.
 * Lighten dark accents so controls and focus rings remain legible.
 */
export function getVisionTokens(brand?: Partial<BrandPalette>) {
  const primary = brand?.primary || "#D8C3A5";
  const secondary = brand?.secondary || primary;
  const accent = brand?.accent || primary;
  const { r, g, b } = hexToRgb(primary);
  const accentRgb = hexToRgb(accent);
  let readableAccent = accent;
  for (let mix = 0.1; luminance(readableAccent) < 0.32 && mix <= 1; mix += 0.1) {
    readableAccent = `#${[accentRgb.r, accentRgb.g, accentRgb.b]
      .map(channel => Math.round(channel + (255 - channel) * mix).toString(16).padStart(2, "0"))
      .join("")}`;
  }

  return {
    tone: "dark" as const,
    onBrand: luminance(primary) > 0.18 ? "#14263D" : "#FFFFFF",
    canvasBg: "#141414",
    canvasDeep: "#101010",
    cardBg: "#1C1C1C",
    cardBgElevated: "#262626",
    cardBorder: "1px solid #353535",
    inputBg: "#171717",
    inputBorder: "1px solid #454545",
    textPrimary: "#F4F2EF",
    textMuted: "#B5B2AC",
    textDim: "#93908B",
    brandPrimary: primary,
    brandSecondary: secondary,
    brandAccent: readableAccent,
    brandRgb: `${r}, ${g}, ${b}`,
    artTint: primary,
    activePillBg: `rgba(${r}, ${g}, ${b}, 0.16)`,
    successColor: "#05CD99",
    successBg: "rgba(5, 205, 153, 0.12)",
    warningColor: "#F59E0B",
    warningBg: "rgba(245, 158, 11, 0.12)",
    dangerColor: "#EE5D50",
    dangerBg: "rgba(238, 93, 80, 0.12)",
  };
}
