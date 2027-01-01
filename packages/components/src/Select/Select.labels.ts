export interface SelectWords {
  /** Said to people who use a screen reader, while the field is loading. */
  loading: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const SELECT_WORDS: SelectWords = {
  loading: 'Loading',
};
