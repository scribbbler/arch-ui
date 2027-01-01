export interface PaymentCardExpiryWords {
  /** Name of the field, without a FormLabel. */
  expiryDate: string;
  /** Shown while the field is empty. The month comes first. */
  placeholder: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const PAYMENT_CARD_EXPIRY_WORDS: PaymentCardExpiryWords = {
  expiryDate: 'Expiry date',
  placeholder: 'MM/YY',
};
