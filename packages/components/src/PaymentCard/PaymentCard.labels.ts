import type { CardType } from './cardTypes';

export interface PaymentCardLabels {
  /** Name of the field, without a FormLabel. */
  cardNumber: string;
  /** Name of the button that empties the field. */
  clear: string;
  /** Said to people who use a screen reader, while the card is checked or sent. */
  loading: string;
  /** The name of each kind of card, before the number. There is room for about eight letters. */
  brands: Partial<Record<CardType, string>>;
  /** The full name of each kind of card, for people who use a screen reader. */
  brandNames: Partial<Record<CardType, string>>;
}

/** With the words that a prop of its own changes. */
export interface PaymentCardWords extends PaymentCardLabels {
  /** Shown while the field is empty. */
  placeholder: string;
}

export const DEFAULT_PAYMENT_CARD_LABELS: PaymentCardLabels = {
  cardNumber: 'Credit card number',
  clear: 'Clear card number',
  loading: 'Loading',
  brands: {
    visa: 'Visa',
    mastercard: 'MC',
    amex: 'Amex',
    discover: 'Discover',
    diners: 'Diners',
    jcb: 'JCB',
    unionpay: 'UnionPay',
    maestro: 'Maestro',
    elo: 'Elo',
    uatp: 'UATP',
  },
  brandNames: {
    visa: 'Visa',
    mastercard: 'Mastercard',
    amex: 'American Express',
    discover: 'Discover',
    diners: 'Diners Club',
    jcb: 'JCB',
    unionpay: 'UnionPay',
    maestro: 'Maestro',
    elo: 'Elo',
    uatp: 'UATP',
  },
};

export const PAYMENT_CARD_WORDS: PaymentCardWords = {
  ...DEFAULT_PAYMENT_CARD_LABELS,
  placeholder: 'Card number',
};
