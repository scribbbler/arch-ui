/* Guesses how wide text is. A guess works on a server too, and errs on the wide side. */

const NARROW = /[\s.,:;'’|!()[\]ijlIft-]/;
const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]|\p{Extended_Pictographic}/u;
const LARGE = /[\p{Lu}mw%@&€$£+=<>~—–]/u;
const MARK = /^[\p{M}\p{Cf}]+$/u;

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
/** The letters people see, so an emoji or an accent is never cut in half. */
const letters = (text: string): string[] =>
  segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);

const letterWidth = (letter: string) => {
  if (MARK.test(letter)) return 0;
  if (WIDE.test(letter)) return 1.05;
  if (NARROW.test(letter)) return 0.38;
  if (/\d/.test(letter)) return 0.66;
  return LARGE.test(letter) ? 0.78 : 0.6;
};

export function textWidth(text: string, fontSize: number): number {
  let sum = 0;
  for (const letter of letters(text)) sum += letterWidth(letter);
  return sum * fontSize;
}

let pen: OffscreenCanvasRenderingContext2D | null | undefined;

/** How wide text really is. Null where nothing can measure, such as on a server. */
export function measureText(text: string, font: string | undefined): number | null {
  if (!font) return null;
  if (pen === undefined) pen = typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(1, 1).getContext('2d');
  if (!pen) return null;
  pen.font = font;
  /* Digits are all as wide as a zero in the picture. */
  return pen.measureText(text.replace(/\d/g, '0')).width;
}

export const widest = (texts: string[], fontSize: number) =>
  texts.reduce((most, text) => Math.max(most, textWidth(text, fontSize)), 0);

/** Ends text that doesn't fit with three dots. */
export function shorten(text: string, room: number, fontSize: number, font?: string): string {
  const widthOf = (part: string) => measureText(part, font) ?? textWidth(part, fontSize);
  if (widthOf(text) <= room) return text;
  let sum = widthOf('…');
  let kept = '';
  for (const letter of letters(text)) {
    sum += widthOf(letter);
    if (sum > room) break;
    kept += letter;
  }
  return kept.trimEnd() ? `${kept.trimEnd()}…` : '';
}

/** Breaks text over at most two lines, between words. */
export function wrap(text: string, room: number, fontSize: number): string[] {
  if (textWidth(text, fontSize) <= room) return [text];
  const words = text.split(/\s+/);
  let first = words[0];
  let used = 1;
  while (used < words.length && textWidth(`${first} ${words[used]}`, fontSize) <= room) first += ` ${words[used++]}`;
  const rest = words.slice(used).join(' ');
  return [shorten(first, room, fontSize), rest && shorten(rest, room, fontSize)].filter(Boolean);
}
