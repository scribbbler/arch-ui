export interface StepperLabels {
  /** The name of the group, if you give no `aria-label`. */
  group: string;
  decrease: string;
  increase: string;
  /** What screen readers hear for a value that can't be typed. */
  value: (value: string) => string;
  /** Said when someone typed less than `min`. */
  tooLow: (min: string) => string;
  /** Said when someone typed more than `max`. */
  tooHigh: (max: string) => string;
}

export const DEFAULT_LABELS: StepperLabels = {
  group: 'Stepper',
  decrease: 'Decrease value',
  increase: 'Increase value',
  value: (value) => `Current value: ${value}`,
  tooLow: (min) => `The lowest is ${min}`,
  tooHigh: (max) => `The highest is ${max}`,
};
