import { DEFAULT_CALENDAR_LABELS, type CalendarLabels } from '../Calendar/Calendar.labels';

export interface DatepickerLabels extends CalendarLabels {
  /** Name of the calendar that opens. */
  calendar: string;
  /** Name of the button that opens it. */
  open: string;
  /** Name of the button that empties the field. */
  clear: string;
  startDate: string;
  endDate: string;
  time: string;
  startTime: string;
  endTime: string;
  /** Closes the calendar after people choose a day and a time. */
  done: string;
  /** Takes what people chose, with `needsApply`. */
  apply: string;
  /** Closes the calendar and changes nothing, with `needsApply`. */
  cancel: string;
  /** Names of the columns of a wheel. `month` and `year` name the others. */
  day: string;
  hour: string;
  minute: string;
  amPm: string;
  /** Name of the field for both dates, with `isOneField`. */
  bothDates: string;
  /** Shown when the typed text isn't two dates. `example` is written the right way. */
  notARange: (example: string) => string;
  /** Shown when the typed text isn't a date. `example` is written the right way. */
  notADate: (example: string) => string;
  /** Shown for a typed date before `minDate`. */
  tooEarly: (first: string) => string;
  /** Shown for a typed date after `maxDate`. */
  tooLate: (last: string) => string;
  /** Shown for a typed date that is blocked, or a range with a blocked day in it. */
  notAvailable: string;
}

/** Without the words of the calendar, which are its own. With one that a prop changes. */
export interface DatepickerWords extends Omit<DatepickerLabels, keyof CalendarLabels> {
  /** Shown while the field is empty. */
  placeholder: string;
}

const ownLabels: Omit<DatepickerWords, 'placeholder'> = {
  calendar: 'Calendar',
  open: 'Open the calendar',
  clear: 'Clear the date',
  startDate: 'Start date',
  endDate: 'End date',
  time: 'Time',
  startTime: 'Start time',
  endTime: 'End time',
  done: 'Done',
  apply: 'Apply',
  cancel: 'Cancel',
  day: 'Day',
  hour: 'Hour',
  minute: 'Minute',
  amPm: 'AM or PM',
  bothDates: 'Start and end date',
  notARange: (example) => `Write two dates like ${example}`,
  notADate: (example) => `Write a date like ${example}`,
  tooEarly: (first) => `Choose ${first} or later`,
  tooLate: (last) => `Choose ${last} or earlier`,
  notAvailable: "This date isn't available",
};

export const DATEPICKER_WORDS: DatepickerWords = { ...ownLabels, placeholder: 'Select date' };

export const DEFAULT_DATEPICKER_LABELS: DatepickerLabels = { ...DEFAULT_CALENDAR_LABELS, ...ownLabels };
