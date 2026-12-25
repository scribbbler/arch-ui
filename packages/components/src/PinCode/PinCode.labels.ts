export interface PinCodeLabels {
  /** Name of the whole code, without a FormLabel. */
  code: string;
  digit: (index: number, length: number) => string;
  /** Said to people who use a screen reader, while the code is checked. */
  checking: string;
  /** Said when the code turns out wrong. In a FormControl, FormErrorMessage does this. */
  wrong: string;
  /** Said when the code turns out right. In a FormControl, FormSuccessMessage does this. */
  right: string;
}

export const DEFAULT_PIN_CODE_LABELS: PinCodeLabels = {
  code: 'Pin code input',
  digit: (index, length) => `Digit ${index} of ${length}`,
  checking: 'Checking the code',
  wrong: 'The code is wrong',
  right: 'The code is right',
};
