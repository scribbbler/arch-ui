export interface SearchFieldLabels {
  /** Name of the field when it has no other, and the words in it while it is empty. */
  search: string;
  /** Name of the button that empties the field. */
  clear: string;
  /** Said to people who use a screen reader, while results are on their way. */
  loading: string;
}

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const DEFAULT_SEARCH_FIELD_LABELS: SearchFieldLabels = {
  search: 'Search',
  clear: 'Clear the search',
  loading: 'Searching',
};
