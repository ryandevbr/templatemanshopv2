import { STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreTheme } from "@/types/store";
import type { FlexibleStoreConfig } from "@/types/store";

const DARK_FALLBACK = "#111827";
const LIGHT_FALLBACK = "#FFFFFF";
const storeConfig = STORE_CONFIG as FlexibleStoreConfig;

export function normalizeHex(hex?: string, fallback = DARK_FALLBACK): string {
  const value = typeof hex === "string" ? hex.trim() : "";
  if (/^#[\da-f]{6}$/i.test(value)) return value;
  if (/^#[\da-f]{3}$/i.test(value)) {
    return `#${value.slice(1).split("").map((part) => part + part).join("")}`;
  }
  return fallback;
}

export function luminance(hex?: string): number {
  const normalized = normalizeHex(hex);
  const channels = normalized.slice(1).match(/.{2}/g) ?? ["11", "18", "27"];
  const [red = 0, green = 0, blue = 0] = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastColor(hex?: string): string {
  return luminance(hex) > 0.179 ? DARK_FALLBACK : LIGHT_FALLBACK;
}

export function storeThemeVars(theme: FlexibleStoreTheme = storeConfig.theme ?? {}): Record<string, string> {
  const t = theme;
  const primary = normalizeHex(t.primary || t.primaryColor, "#B08D57");
  const background = normalizeHex(t.background || t.backgroundColor, DARK_FALLBACK);
  const foreground = normalizeHex(t.foreground || t.textColor, LIGHT_FALLBACK);
  const secondary = normalizeHex(t.secondary, "#374151");
  const surface = normalizeHex(t.surface, "#1F2937");
  return {
    "--primary": primary,
    "--ring": primary,
    "--secondary": secondary,
    "--card": surface,
    "--background": background,
    "--foreground": foreground,
    "--primary-foreground": contrastColor(primary),
  };
}

/** Applies STORE_CONFIG.theme colors to the CSS variables on <html>. */
export function applyStoreTheme() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(storeThemeVars())) root.style.setProperty(k, v);
}
