import { readSource } from './cascade';

/**
 * Test helper that works out color contrast from the built token values.
 * Understands var(), transparent, color-mix() with two equal parts, and a layer
 * of one color: linear-gradient(var(--color-background-hover) 0 0).
 */

export type Theme = 'light' | 'dark';
type Color = [red: number, green: number, blue: number, alpha: number];

interface TokenEntry {
  hex?: string;
  dark?: { hex: string };
}

/* The JSON has a hex value for every color, also when the palette is written in OKLCH. */
const themes: Record<Theme, Record<string, string>> = { light: {}, dark: {} };
for (const [name, { hex, dark }] of Object.entries(
  JSON.parse(readSource('../../tokens/build/json/tokens.json')) as Record<string, TokenEntry>
)) {
  if (!hex) continue;
  themes.light[`--${name}`] = hex;
  themes.dark[`--${name}`] = dark?.hex ?? hex;
}

function toColor(value: string, theme: Theme): Color {
  if (value === 'transparent' || value === 'none' || value === '') return [0, 0, 0, 0];
  if (value.startsWith('#')) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
    return [r, g, b, value.length > 7 ? parseInt(value.slice(7), 16) / 255 : 1];
  }
  if (value.startsWith('rgba(')) {
    const [r, g, b, a] = value.slice(5, -1).split(',').map(Number);
    return [r, g, b, a];
  }
  const layer = value.match(/^linear-gradient\((.+) 0 0\)$/);
  if (layer) return toColor(layer[1], theme);
  const mix = value.match(/^color-mix\(\s*in srgb,\s*(.+),\s*([^,]+?)\s*\)$/s);
  if (mix) {
    const [first, second] = [toColor(mix[1].trim(), theme), toColor(mix[2], theme)];
    const alpha = (first[3] + second[3]) / 2;
    const channel = (i: number) =>
      alpha ? (first[i] * first[3] + second[i] * second[3]) / 2 / alpha : 0;
    return [channel(0), channel(1), channel(2), alpha];
  }
  const token = themes[theme][value.replace(/^var\((.+)\)$/, '$1')];
  if (!token) throw new Error(`No ${theme} color for "${value}"`);
  return toColor(token, theme);
}

/** Paints layers, bottom first, on the page background. */
function paint(layers: string[], theme: Theme): Color {
  return ['var(--color-background-default)', ...layers]
    .map((layer) => toColor(layer, theme))
    .reduce(([r, g, b], [r2, g2, b2, a]) => [
      r + (r2 - r) * a,
      g + (g2 - g) * a,
      b + (b2 - b) * a,
      1,
    ]);
}

function luminance(color: Color): number {
  const [r, g, b] = color.slice(0, 3).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast of a text color on background layers, bottom layer first. */
export function contrast(text: string, backgrounds: string[], theme: Theme): number {
  const values = [paint([...backgrounds, text], theme), paint(backgrounds, theme)].map(luminance);
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}
