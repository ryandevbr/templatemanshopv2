import { describe, expect, it } from "vitest";
import { contrastColor, luminance, normalizeHex } from "@/lib/theme";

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
});