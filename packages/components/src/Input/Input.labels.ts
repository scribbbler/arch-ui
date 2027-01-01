export interface InputLabels {
  /** Name of the button that empties the field. */
  clear: string;
  /** Name of the button that shows or hides the password. It stays the same when pressed. */
  showPassword: string;
  /** Said to people who use a screen reader, while the field is loading. */
  loading: string;
}

export const DEFAULT_INPUT_LABELS: InputLabels = {
  clear: 'Clear input',
  showPassword: 'Show password',
  loading: 'Loading',
};
