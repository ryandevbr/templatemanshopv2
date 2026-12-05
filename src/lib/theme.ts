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
  const primary = normalizeHex(theme.primary, "#B08D57");
  const primaryHover = normalizeHex(theme.primaryHover, primary);
  const secondary = normalizeHex(theme.secondary, "#374151");
  const background = normalizeHex(theme.background, DARK_FALLBACK);
  const surface = normalizeHex(theme.surface, "#1F2937");
  const foreground = normalizeHex(theme.foreground, LIGHT_FALLBACK);
  const mutedForeground = normalizeHex(
    theme.mutedForeground,
    contrastColor(background) === LIGHT_FALLBACK ? "#D1D5DB" : "#4B5563",
  );
  const primaryForeground = contrastColor(primary);
  const secondaryForeground = contrastColor(secondary);
  const border = `color-mix(in srgb, ${foreground} 14%, transparent)`;
  const input = `color-mix(in srgb, ${foreground} 22%, transparent)`;
  const muted = `color-mix(in srgb, ${surface} 78%, ${foreground})`;
  return {
    "--primary": primary,
    "--primary-hover": primaryHover,
    "--primary-foreground": primaryForeground,
    "--secondary": secondary,
    "--secondary-foreground": secondaryForeground,
    "--card": surface,
    "--card-foreground": foreground,
    "--popover": surface,
    "--popover-foreground": foreground,
    "--muted": muted,
    "--muted-foreground": mutedForeground,
    "--accent": secondary,
    "--accent-foreground": secondaryForeground,
    "--background": background,
    "--foreground": foreground,
    "color-scheme": luminance(background) > 0.45 ? "light" : "dark",
    "--border": border,
    "--input": input,
    "--ring": primary,
    "--graphite": background,
    "--cream": surface,
    "--cream-foreground": foreground,
    "--sidebar": surface,
    "--sidebar-foreground": foreground,
    "--sidebar-primary": primary,
    "--sidebar-primary-foreground": primaryForeground,
    "--sidebar-accent": secondary,
    "--sidebar-accent-foreground": secondaryForeground,
    "--sidebar-border": border,
    "--sidebar-ring": primary,
  };
}

/** Applies STORE_CONFIG.theme colors to the CSS variables on <html>. */
export function applyStoreTheme() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(storeThemeVars())) root.style.setProperty(k, v);
}
