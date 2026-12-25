/* See decisions/0036-share-field-behavior.md. */

/* ─── Types ──────────────────────────────────────────────────────────────────── */

/**
 * How the text should look. `0` stands for a digit, `a` for a letter, and `*` for either.
 * Everything else is added for people as they type. Put a backslash in front of a character
 * to use it as it is.
 *
 * Use a function when the format depends on what was typed. It gets the letters and digits.
 */
export type InputMask = string | ((plain: string) => string);

interface MaskPart {
  /** What someone has to type here. Without it, the character is added for them. */
  slot?: RegExp;
  char: string;
}

/* ─── Reading a mask ─────────────────────────────────────────────────────────── */

const SLOTS: Record<string, RegExp> = {
  '0': /\d/,
  a: /\p{L}/u,
  '*': /[\d\p{L}]/u,
};

const readMask = (mask: string): MaskPart[] => {
  const parts: MaskPart[] = [];
  for (let i = 0; i < mask.length; i++) {
    const isEscaped = mask[i] === '\\' && i + 1 < mask.length;
    if (isEscaped) i++;
    parts.push({ char: mask[i], slot: isEscaped ? undefined : SLOTS[mask[i]] });
  }
  return parts;
};

/* Arabic, Persian, Hindi and full-width keyboards type digits of their own. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0xff10];

const toPlainDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) ?? 0;
    const zero = ZEROS.find((first) => code >= first && code < first + 10);
    return zero === undefined ? digit : String(code - zero);
  });

const getParts = (mask: InputMask, text: string) =>
  readMask(typeof mask === 'function' ? mask(text.replace(/[^\d\p{L}]/gu, '')) : mask);

/* ─── Taking the format off, and putting it on ───────────────────────────────── */

const strip = (text: string, parts: MaskPart[]) => {
  let plain = '';
  let at = 0;
  let isFull = false;
  for (const char of text) {
    if (parts[at] && !parts[at].slot && parts[at].char === char) {
      at++;
      continue;
    }
    let next = at;
    while (parts[next] && !parts[next].slot) next++;
    const slot = parts[next]?.slot;
    if (!slot) {
      isFull ||= /[\d\p{L}]/u.test(char);
    } else if (slot.test(char)) {
      plain += char;
      at = next + 1;
    }
  }
  return { plain, isFull };
};

const format = (plain: string, parts: MaskPart[]) => {
  let text = '';
  let pending = '';
  let used = 0;
  for (const part of parts) {
    if (used >= plain.length) break;
    if (part.slot) {
      text += pending + plain[used++];
      pending = '';
    } else {
      pending += part.char;
    }
  }
  return text;
};

/* ─── Public functions ───────────────────────────────────────────────────────── */

/**
 * Takes the format off: only what someone typed or pasted, without what doesn't fit.
 *
 * @example
 * removeMask('12/03/2027', '00/00/0000'); // '12032027'
 */
export function removeMask(text: string, mask: InputMask): string {
  const digits = toPlainDigits(text);
  return strip(digits, getParts(mask, digits)).plain;
}

/**
 * Puts the format on. Works on plain text and on text that has the format already.
 *
 * @example
 * applyMask('12032027', '00/00/0000'); // '12/03/2027'
 */
export function applyMask(text: string, mask: InputMask): string {
  const digits = toPlainDigits(text);
  const parts = getParts(mask, digits);
  return format(strip(digits, parts).plain, parts);
}

/** Whether every place in the mask is filled. */
export function isMaskComplete(text: string, mask: InputMask): boolean {
  const digits = toPlainDigits(text);
  const parts = getParts(mask, digits);
  return strip(digits, parts).plain.length === parts.filter((part) => part.slot).length;
}

/** Everything a field needs after an edit. Not part of the public API. */
export function readEdit(text: string, caret: number, mask: InputMask) {
  const digits = toPlainDigits(text);
  const parts = getParts(mask, digits);
  const { plain, isFull } = strip(digits, parts);
  const before = strip(digits.slice(0, caret), parts).plain.length;
  return { plain, isFull, before, formatted: format(plain, parts), parts };
}

/** Where the caret goes, so that it stays behind the same character. */
export function getCaret(plain: string, before: number, parts: MaskPart[], isForward: boolean) {
  const caret = format(plain.slice(0, before), parts).length;
  if (!isForward) return caret;
  /* Delete works to the right, so it has to get past what the mask added there. */
  const next = plain.slice(0, before + 1);
  return next.length > before ? format(next, parts).length - 1 : caret;
}

/** Digits only: phones can show their number keys. */
export const isNumeric = (mask: InputMask) =>
  getParts(mask, '').every((part) => !part.slot || part.slot === SLOTS['0']);
