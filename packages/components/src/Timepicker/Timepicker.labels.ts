import type { TimeColumnLabels } from '../wheel/columns';

export interface TimepickerLabels extends TimeColumnLabels {
  /** Name of the button that opens the list. */
  open: string;
  /** Name of the list. */
  options: string;
  /** Closes the wheel. */
  done: string;
  /** Name of the button that empties the field. */
  clear: string;
  /** Shown when the typed text isn't a time. `example` is written the right way. */
  notATime: (example: string) => string;
  /** Shown for a typed time before `minTime`. */
  tooEarly: (first: string) => string;
  /** Shown for a typed time after `maxTime`. */
  tooLate: (last: string) => string;
  /** The time since `startTime`, next to a time in the list. */
  length: (hours: number, minutes: number) => string;
}

/** With the words that a prop of its own changes. */
export interface TimepickerWords extends TimepickerLabels {
  /** Shown while the field is empty. */
  placeholder: string;
}

export const DEFAULT_TIMEPICKER_LABELS: TimepickerLabels = {
  open: 'Open the list of times',
  options: 'Time options',
  hour: 'Hour',
  minute: 'Minute',
  amPm: 'AM or PM',
  done: 'Done',
  clear: 'Clear the time',
  notATime: (example) => `Write a time like ${example}`,
  tooEarly: (first) => `Choose ${first} or later`,
  tooLate: (last) => `Choose ${last} or earlier`,
  length: (hours, minutes) => [hours && `${hours} h`, minutes && `${minutes} min`].filter(Boolean).join(' '),
};

export const TIMEPICKER_WORDS: TimepickerWords = {
  ...DEFAULT_TIMEPICKER_LABELS,
  placeholder: 'Select time',
};
