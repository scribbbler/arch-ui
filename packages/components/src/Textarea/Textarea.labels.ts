export interface TextareaLabels {
  /** Name of the button that empties the field. */
  clear: string;
  /** Said to people who use a screen reader, while the field is loading. */
  loading: string;
}

export const DEFAULT_TEXTAREA_LABELS: TextareaLabels = {
  clear: 'Clear textarea',
  loading: 'Loading',
};
