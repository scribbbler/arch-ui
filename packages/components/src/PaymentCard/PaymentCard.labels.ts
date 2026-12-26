import type { CardType } from './cardTypes';

export interface PaymentCardLabels {
  /** Name of the field, without a FormLabel. */
  cardNumber: string;
  /** Name of the button that empties the field. */
  clear: string;
  /** Said to people who use a screen reader, while the card is checked or sent. */
  loading: string;
  /** The short name of each kind of card, before the number. There is room for about four letters. */
  brands: Partial<Record<CardType, string>>;
}

export const DEFAULT_PAYMENT_CARD_LABELS: PaymentCardLabels = {
  cardNumber: 'Credit card number',
  clear: 'Clear card number',
  loading: 'Loading',
  brands: {
    visa: 'Visa',
    mastercard: 'MC',
    amex: 'Amex',
    discover: 'Disc',
    diners: 'DC',
    jcb: 'JCB',
    unionpay: 'UPay',
    maestro: 'Maes',
    elo: 'Elo',
    uatp: 'UATP',
  },
};
