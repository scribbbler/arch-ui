/* eslint-disable no-console -- a command line script */
/**
 * Makes a full accent from one brand colour. Keeps your exact colour as the fill, and works out the rest.
 * createTheme() uses it too, so it must stay free of imports from Node.
 *   import { accentFromColor, accentToCSS } from '@superuikit/tokens/accent'
 *   node packages/tokens/scripts/accent-from-color.mjs "#7A1FA2" brand      prints the CSS to add after the token file
 */
import { contrast, oklchToRgb, parse, rgbToOklch } from './color.mjs';

const hex = (L, C, H) => '#' + oklchToRgb(L, C, H).rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('').toUpperCase();

export function accentFromColor(color, page = { light: '#FFFFFF', lightMuted: '#E8E8E8', lightTrack: '#DDDDDD', darkRaised: '#292929', darkTrack: '#484848' }) {
  if (parse(color).alpha < 1) throw new Error(`An accent needs a solid colour, not "${color}"`);
  const [L, C, H] = rgbToOklch(parse(color).rgb);
  /* Walks lightness from a start value until every test passes. */
  const find = (from, step, chroma, ...tests) => {
    let l = Math.min(1, Math.max(0, from));
    while (l >= 0 && l <= 1 && !tests.every(([back, target]) => contrast(hex(l, chroma, H), back) >= target)) l += step;
    return Math.min(1, Math.max(0, l));
  };
  const soft = (l, amount) => hex(l, Math.min(C, amount), H);

  /* Your colour is the fill, with white text if that passes 4.5:1, or else black. One of the two always passes. */
  const fill = '#' + parse(color).rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  const fillText = contrast('#FFFFFF', fill) >= 4.5 ? '#FFFFFF' : '#000000';
  /* Hover and pressed move away from the text colour, so contrast only grows. Very dark colours lighten, because darker would not show. */
  const lighten = fillText === '#000000' || L < 0.3;
  const shift = (amount) => hex(Math.min(0.97, Math.max(0, L + (lighten ? amount : -amount))), C, H);
  const shared = {
    fill, 'fill-text': fillText,
    'layer-hover': lighten ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)', 'layer-active': lighten ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.08)',
    'fill-hover': shift(0.07), 'fill-active': shift(0.13),
    'photo-fill': fill, 'photo-fill-text': fillText,
    control: fill, 'control-hover': shift(0.07), 'control-active': shift(0.13),
  };
  /* The rest moves in lightness only as far as contrast needs. */
  const text = find(L, -0.005, C, [page.light, 4.5]);
  const line = hex(find(L, -0.005, C, [page.light, 3], [page.lightMuted, 3], [page.lightTrack, 3]), C, H);
  const light = {
    ...shared, subtle: soft(0.97, 0.02), 'subtle-text': hex(find(text, -0.005, C, [page.lightMuted, 4.5]), C, H),
    text: hex(text, C, H), 'text-hover': hex(Math.max(0, text - 0.08), C, H), 'text-active': hex(Math.max(0, text - 0.14), C, H), border: line, focus: line,
  };
  const darkText = find(L, 0.005, C, [page.darkRaised, 4.5]);
  const darkLine = hex(find(L, 0.005, C, [page.darkTrack, 3]), C, H);
  const dark = {
    ...shared, subtle: soft(0.28, 0.08), 'subtle-text': hex(find(darkText, 0.005, Math.min(C, 0.12), [page.darkTrack, 4.5]), Math.min(C, 0.12), H),
    text: hex(darkText, C, H), 'text-hover': hex(Math.min(1, darkText + 0.07), C, H), 'text-active': hex(Math.min(1, darkText + 0.13), C, H), border: darkLine, focus: darkLine,
  };
  return { light, dark };
}

export const accentToCSS = (accent, name = 'brand') =>
  `[data-accent="${name}"],\n[data-own-accent="${name}"] {\n${Object.entries(accent).flatMap(([theme, set]) => Object.entries(set).map(([part, value]) => `  --color-accent-${theme}-${part}: ${value};`)).join('\n')}\n}\n`;

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('accent-from-color.mjs')) {
  const [, , color, name] = process.argv;
  if (!color) { console.error('Give a colour, for example "#7A1FA2".'); process.exit(1); }
  console.log(accentToCSS(accentFromColor(color), name));
}
