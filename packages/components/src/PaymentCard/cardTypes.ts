export type CardType =
  | 'visa'
  | 'mastercard'
  | 'amex'
  | 'discover'
  | 'diners'
  | 'jcb'
  | 'unionpay'
  | 'maestro'
  | 'elo'
  | 'uatp'
  | 'unknown';

/** The first six digits of Elo cards. They lie between the numbers of Visa, Discover and Maestro. */
const ELO: Array<[from: number, to?: number]> = [
  [401178, 401179],
  [431274],
  [438935],
  [451416],
  [457393],
  [457631, 457632],
  [504175],
  [506699, 506778],
  [509000, 509999],
  [627780],
  [636297],
  [636368],
  [650031, 650033],
  [650035, 650051],
  [650405, 650439],
  [650485, 650538],
  [650541, 650598],
  [650700, 650718],
  [650720, 650727],
  [650901, 650978],
  [651652, 651679],
  [655000, 655019],
  [655021, 655058],
];

const isElo = (digits: string) => {
  const start = Number(digits.slice(0, 6));
  return digits.length >= 6 && ELO.some(([from, to = from]) => start >= from && start <= to);
};

/**
 * Tells the kind of card from its first digits.
 *
 * @example
 * getCardType('4111'); // 'visa'
 */
export function getCardType(digits: string): CardType {
  if (isElo(digits)) return 'elo';
  if (/^1/.test(digits)) return 'uatp';
  if (/^4/.test(digits)) return 'visa';
  /* 51 to 55, and 2221 to 2720. */
  if (/^(5([1-5]|$)|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'mastercard';
  if (/^3([47]|$)/.test(digits)) return 'amex';
  /* 300 to 305, 3095, 36, 38 and 39. */
  if (/^3(0[0-5]|095|[689])/.test(digits)) return 'diners';
  /* 3528 to 3589. */
  if (/^35(2[89]|[3-8])/.test(digits)) return 'jcb';
  if (/^6([045]|$)/.test(digits)) return 'discover';
  if (/^62/.test(digits)) return 'unionpay';
  if (/^(5[0678]|6[37])/.test(digits)) return 'maestro';
  return 'unknown';
}

const SIXTEEN = '0000 0000 0000 0000';
/** Some of these cards have 16 digits, and some up to 19. */
const NINETEEN = '0000 0000 0000 0000 000';

/** How the digits are grouped on each card, and how many there can be. */
export const CARD_MASKS: Record<CardType, string> = {
  visa: SIXTEEN,
  mastercard: SIXTEEN,
  amex: '0000 000000 00000',
  discover: SIXTEEN,
  diners: '0000 000000 0000',
  jcb: SIXTEEN,
  unionpay: NINETEEN,
  maestro: NINETEEN,
  elo: SIXTEEN,
  uatp: '0000 00000 000000',
  /* Until we know the card, so that no number is cut. */
  unknown: NINETEEN,
};
