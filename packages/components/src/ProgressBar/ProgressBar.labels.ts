export interface ProgressBarLabels {
  /** The value as people see and hear it. Gets the share that is done, from 0 to 100, and your own `value`. */
  value: (percent: number, value: number) => string;
  /** The value of a bar in steps. */
  step: (done: number, steps: number) => string;
  /** The value of something that is paused. */
  paused: (value: string) => string;
  /** The value when the task did not work. */
  failed: string;
  /** Said when the task stops working. */
  failedMessage: (label: string, reason?: string) => string;
}

export const DEFAULT_PROGRESS_BAR_LABELS: ProgressBarLabels = {
  value: (percent) => `${percent}%`,
  step: (done, steps) => `${done} of ${steps}`,
  paused: (value) => `${value}, paused`,
  failed: 'Failed',
  failedMessage: (label, reason) => (reason ? `${label} failed. ${reason}` : `${label} failed`),
};
