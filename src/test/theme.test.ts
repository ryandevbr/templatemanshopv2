import { describe, expect, it } from "vitest";
import { contrastColor, luminance, normalizeHex, storeThemeVars } from "@/lib/theme";

describe("theme color fallbacks", () => {
  it("normalizes missing and invalid colors safely", () => {
    expect(normalizeHex(undefined)).toBe("#111827");
    expect(normalizeHex("#abc")).toBe("#aabbcc");
    expect(normalizeHex("invalid", "#FFFFFF")).toBe("#FFFFFF");
  });

  it("calculates contrast for missing, dark, and light colors", () => {
    expect(luminance(undefined)).toBe(luminance("#111827"));
    expect(contrastColor("#000000")).toBe("#FFFFFF");
    expect(contrastColor("#FFFFFF")).toBe("#111827");
  });

  it("maps configured palette and readable foregrounds to semantic CSS variables", () => {
    const vars = storeThemeVars({
      primary: "#FFFFFF",
      primaryHover: "#EEEEEE",
      secondary: "#111827",
      background: "#F8FAFC",
      surface: "#FFFFFF",
      foreground: "#111827",
      mutedForeground: "#475569",
    });

    expect(vars["--primary"]).toBe("#FFFFFF");
    expect(vars["--primary-hover"]).toBe("#EEEEEE");
    expect(vars["--primary-foreground"]).toBe("#111827");
    expect(vars["--secondary-foreground"]).toBe("#FFFFFF");
    expect(vars["--background"]).toBe("#F8FAFC");
    expect(vars["--card"]).toBe("#FFFFFF");
    expect(vars["--muted-foreground"]).toBe("#475569");
    expect(vars["--border"]).toContain("color-mix");
  });
});