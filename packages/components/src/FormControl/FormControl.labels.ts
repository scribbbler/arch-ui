export interface FormControlLabels {
  /** Added to the label when the field is optional. */
  optional: string;
  /** Added to the label when the field is read-only. */
  readOnly: string;
}

export const DEFAULT_FORM_CONTROL_LABELS: FormControlLabels = {
  optional: '(optional)',
  readOnly: '(read only)',
};

export interface FormCounterLabels {
  /** Said to people who use a screen reader, while there is room. */
  left: (count: number) => string;
  /** Said to people who use a screen reader, when the text is too long. */
  over: (count: number) => string;
}

export const DEFAULT_FORM_COUNTER_LABELS: FormCounterLabels = {
  left: (count) => `${count} character${count === 1 ? '' : 's'} left`,
  over: (count) => `${count} character${count === 1 ? '' : 's'} too many`,
};
