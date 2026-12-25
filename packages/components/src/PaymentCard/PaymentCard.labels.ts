export interface PaymentCardLabels {
  /** Name of the field, without a FormLabel. */
  cardNumber: string;
  /** Name of the button that empties the field. */
  clear: string;
  /** Said to people who use a screen reader, while the card is checked or sent. */
  loading: string;
}

export const DEFAULT_PAYMENT_CARD_LABELS: PaymentCardLabels = {
  cardNumber: 'Credit card number',
  clear: 'Clear card number',
  loading: 'Loading',
};
