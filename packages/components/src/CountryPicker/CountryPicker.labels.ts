export interface CountryPickerWords {
  /** Shown while the field is empty. */
  placeholder: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const COUNTRY_PICKER_WORDS: CountryPickerWords = {
  placeholder: 'Choose a country',
};
