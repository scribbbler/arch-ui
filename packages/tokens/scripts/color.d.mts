export interface ParsedColor {
  /** Red, green and blue, from 0 to 1. */
  rgb: number[];
  alpha: number;
}

/** Reads hex, rgb(), hsl(), oklch() and transparent. Throws on anything else. */
export function parse(color: string): ParsedColor;

/** One color painted over another. */
export function over(top: ParsedColor, bottom: ParsedColor): ParsedColor;

/** Contrast of a color on a stack of backgrounds, bottom one first. */
export function contrast(front: string, ...stack: string[]): number;
