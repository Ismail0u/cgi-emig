import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const fonts = readFileSync(new URL("../src/styles/fonts.css", import.meta.url), "utf8");
const color = (name: string): string => {
  const match = css.match(new RegExp(`--c-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`missing token --c-${name}`);
  return match[1];
};

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(color(a)), luminance(color(b))].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe("WCAG 2.2 AA contrast of the design tokens", () => {
  it.each([
    ["ink", "paper", 4.5],
    ["ink-2", "paper", 4.5],
    ["ink-2", "paper-2", 4.5],
    ["ink", "paper-2", 4.5],
    ["blue", "paper", 4.5],
    ["blue", "paper-2", 4.5],
    ["white", "blue", 4.5],
    ["white", "blue-deep", 4.5],
    ["paper", "ink", 4.5],
    ["line", "ink", 4.5],
    ["white", "burgundy", 4.5],
    ["white", "ink", 4.5],
  ])("%s on %s is at least %s:1", (fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  describe("self-hosted type system", () => {
    it("loads both variable families locally, including Latin Extended glyphs", () => {
      expect(fonts).toContain('font-family: "Manrope"');
      expect(fonts).toContain('font-family: "Space Grotesk"');
      expect(fonts).toContain('font-weight: 200 800');
      expect(fonts).toContain('font-weight: 300 700');
      expect(fonts).toContain("unicode-range: U+0100");
      expect(fonts).not.toContain("fonts.googleapis.com");
    });
  });

  it("keeps orange to non-text use: it passes 3:1 on paper (graphics) but not 4.5:1", () => {
    expect(contrast("orange", "paper")).toBeGreaterThanOrEqual(3);
    expect(contrast("orange", "paper")).toBeLessThan(4.5);
  });
});
