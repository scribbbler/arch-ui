export interface PaymentCardCodeWords {
  /** Name of the field, without a FormLabel. */
  securityCode: string;
  /** Shown while the field is empty. */
  placeholder: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const PAYMENT_CARD_CODE_WORDS: PaymentCardCodeWords = {
  securityCode: 'Security code',
  placeholder: 'CVC',
};
