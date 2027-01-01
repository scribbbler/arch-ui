import { DEFAULT_COUNTDOWN_LABELS } from '../ProgressCircle/ProgressCircle.labels';

export interface ButtonTimedLabels {
  /** The seconds left, after the words on the button. */
  time: (seconds: number) => string;
  /** The time in words, for screen readers. */
  timeLeft: (seconds: number) => string;
  /** The button that adds time. */
  moreTime: (seconds: number) => string;
}

export const DEFAULT_LABELS: ButtonTimedLabels = {
  time: (seconds) => `(${seconds}s)`,
  timeLeft: DEFAULT_COUNTDOWN_LABELS.timeLeft,
  moreTime: (seconds) => `Add ${seconds} seconds`,
};
