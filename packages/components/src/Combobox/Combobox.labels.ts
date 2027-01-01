export interface ComboboxLabels {
  /** The button that clears the choice. */
  clear: string;
  /** Shown when nothing fits what was typed. */
  noOptions: string;
  /** Shown in the list while options are on their way, and said with the name of the field. */
  loading: string;
  /** The last row, when people can add something of their own. */
  create: (text: string) => string;
  /** Said after typing, for people who use a screen reader. */
  results: (count: number) => string;
  /** Said with the name of the field when it takes several choices. */
  chosen: (labels: string[]) => string;
  /** Names the list when the field has no label. */
  list: string;
  /** The button that keeps the choice, in a sheet or dialog on a phone. */
  done: string;
  /** The button that closes the dialog and changes nothing. */
  cancel: string;
}

/** With the words that a prop of its own changes. */
export interface ComboboxWords extends ComboboxLabels {
  /** Shown while the field is empty. */
  placeholder: string;
}

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const defaultComboboxLabels: ComboboxLabels = {
  clear: 'Clear selection',
  noOptions: 'No options',
  loading: 'Loading',
  create: (text) => `Create “${text}”`,
  results: (count) => (count === 1 ? '1 option' : `${count} options`),
  chosen: (labels) => `Chosen: ${labels.join(', ')}`,
  list: 'Options',
  done: 'Done',
  cancel: 'Cancel',
};

export const COMBOBOX_WORDS: ComboboxWords = {
  ...defaultComboboxLabels,
  placeholder: 'Select...',
};
