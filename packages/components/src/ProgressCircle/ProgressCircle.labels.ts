export interface ProgressLabels {
  /** The value as people see and hear it. */
  value: (percent: number) => string;
  /** The value of something that is paused. */
  paused: (value: string) => string;
  /** The value when the task is finished. */
  done: string;
  /** The value when the task did not work. */
  failed: string;
  /** Said, and shown in a pill with `showValue`, when the task is finished. */
  doneMessage: (label: string) => string;
  /** Said, and shown in a pill with `showValue`, when the task did not work. */
  failedMessage: (label: string) => string;
}

export const DEFAULT_PROGRESS_LABELS: ProgressLabels = {
  value: (percent) => `${percent}%`,
  paused: (value) => `${value}, paused`,
  done: 'Done',
  failed: 'Failed',
  doneMessage: (label) => `${label} done`,
  failedMessage: (label) => `${label} failed`,
};

export interface CountdownLabels {
  /** The time as people see it, such as 1:05. */
  time: (seconds: number) => string;
  /** The time in words, for screen readers. */
  timeLeft: (seconds: number) => string;
  /** The time in words while the countdown is paused. */
  paused: (timeLeft: string) => string;
  /** Said when the time runs out. */
  timeUp: string;
}

const count = (amount: number, unit: string) => `${amount} ${unit}${amount === 1 ? '' : 's'}`;

export const DEFAULT_COUNTDOWN_LABELS: CountdownLabels = {
  time: (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
  timeLeft: (seconds) => {
    const parts = [
      seconds >= 60 && count(Math.floor(seconds / 60), 'minute'),
      (seconds % 60 > 0 || seconds === 0) && count(seconds % 60, 'second'),
    ];
    return `${parts.filter(Boolean).join(' ')} left`;
  },
  paused: (timeLeft) => `${timeLeft}, paused`,
  timeUp: "Time's up",
};
