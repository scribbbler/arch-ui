/**
 * Colour maths for the token scripts. No dependencies.
 * Reads hex, rgb()/rgba(), hsl()/hsla(), oklch() and transparent, so checks keep working
 * when the primitive colour files change from hex to OKLCH.
 */
const clamp = (x) => Math.min(1, Math.max(0, x));
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const oklabToLinear = (L, a, b) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};
const polar = (L, C, H) => oklabToLinear(L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180));
const inGamut = (rgb) => rgb.every((c) => c >= -0.0001 && c <= 1.0001);

/** OKLCH to sRGB (0 to 1). Colours outside sRGB lose chroma, not lightness or hue. */
export function oklchToRgb(L, C, H) {
  let rgb = polar(L, C, H);
  const mapped = !inGamut(rgb);
  if (mapped) {
    let low = 0, high = C;
    for (let i = 0; i < 30; i++) {
      const middle = (low + high) / 2;
      if (inGamut(polar(L, middle, H))) low = middle; else high = middle;
    }
    rgb = polar(L, low, H);
  }
  return { rgb: rgb.map((c) => clamp(toGamma(clamp(c)))), mapped };
}

export function rgbToOklab([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function rgbToOklch(rgb) {
  const [L, a, b] = rgbToOklab(rgb);
  const C = Math.hypot(a, b);
  return [L, C < 0.0005 ? 0 : C, C < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}

/** Any supported CSS colour to { rgb: [0..1], alpha, mapped }. Throws on anything else, so a bad value cannot pass. */
export function parse(input) {
  const value = String(input).trim().toLowerCase();
  if (value === 'transparent') return { rgb: [0, 0, 0], alpha: 0 };
  let match = value.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (match) {
    const hex = match[1].length < 6 ? [...match[1]].map((c) => c + c).join('') : match[1];
    const parts = hex.match(/../g).map((c) => parseInt(c, 16) / 255);
    return { rgb: parts.slice(0, 3), alpha: parts[3] ?? 1 };
  }
  match = value.match(/^(rgba?|hsla?|oklch)\(([^()]+)\)$/);
  if (!match) throw new Error(`Cannot read the colour "${input}"`);
  const parts = match[2].split(/[\s,/]+/).filter(Boolean);
  const number = (text, whole = 1) => {
    const n = text.endsWith('%') ? (parseFloat(text) / 100) * whole : text === 'none' ? 0 : parseFloat(text);
    if (Number.isNaN(n) || /(turn|rad)$/.test(text)) throw new Error(`Cannot read the colour "${input}"`);
    return n;
  };
  if (parts.length < 3) throw new Error(`Cannot read the colour "${input}"`);
  const alpha = parts[3] === undefined ? 1 : number(parts[3]);
  if (match[1].startsWith('rgb')) return { rgb: parts.slice(0, 3).map((p) => clamp(number(p, 255) / 255)), alpha };
  if (match[1] === 'oklch') return { ...oklchToRgb(number(parts[0]), number(parts[1], 0.4), number(parts[2])), alpha };
  const [h, s, l] = [number(parts[0]), ...parts.slice(1, 3).map((p) => number(p.endsWith('%') ? p : `${p}%`))];
  const f = (n) => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return { rgb: [f(0), f(8), f(4)], alpha };
}

export const over = (top, bottom) => ({
  rgb: top.rgb.map((c, i) => c * top.alpha + bottom.rgb[i] * (1 - top.alpha)),
  alpha: 1,
});
export const luminance = ({ rgb }) => {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Contrast of a colour on a stack of backgrounds, bottom one first. */
export function contrast(front, ...stack) {
  const back = stack.map(parse).reduce((bottom, top) => over(top, bottom), parse('#ffffff'));
  const [a, b] = [luminance(over(parse(front), back)), luminance(back)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export const toHex = (input) => {
  const { rgb, alpha } = parse(input);
  const pair = (c) => Math.round(c * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${rgb.map(pair).join('')}${alpha < 1 ? pair(alpha) : ''}`;
};
export const toOklch = (input) => {
  const { rgb, alpha } = parse(input);
  const [L, C, H] = rgbToOklch(rgb);
  return `oklch(${+(L * 100).toFixed(2)}% ${+C.toFixed(4)} ${+H.toFixed(2)}${alpha < 1 ? ` / ${alpha}` : ''})`;
};
/** Distance between two colours in Oklab. About 0.02 is just noticeable side by side. */
export const distance = (a, b) => {
  const [x, y] = [parse(a), parse(b)].map(({ rgb }) => rgbToOklab(rgb));
  return Math.hypot(...x.map((v, i) => v - y[i]));
};

/* Machado, Oliveira and Fernandes (2009), at full strength: no red, green or blue cones. For linear RGB. */
const VISION = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
/** What someone with this kind of colour blindness sees, as hex. */
export const seenWith = (input, kind) => {
  const linear = parse(input).rgb.map(toLinear);
  const pair = (c) => Math.round(clamp(toGamma(clamp(c))) * 255).toString(16).padStart(2, '0');
  return `#${VISION[kind].map((row) => pair(row[0] * linear[0] + row[1] * linear[1] + row[2] * linear[2])).join('')}`;
};
