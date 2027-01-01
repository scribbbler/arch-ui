export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  /** Name of the list of months. */
  month: string;
  /** Name of the list of years. */
  year: string;
  /** Name of the group of quick choices. */
  quickChoices: string;
  /** The name of a day that can't be chosen. `day` is its full name. */
  blockedDay: (day: string) => string;
  /** The name of a day with a mark. `mark` is what `getDayMark` gives. */
  markedDay: (day: string, mark: string) => string;
  /** The name of the first day of a range. */
  startDay: (day: string) => string;
  /** The name of the last day of a range. */
  endDay: (day: string) => string;
  /** Said after people choose the first day. */
  startChosen: (day: string) => string;
  /** Said after people choose the last day. */
  rangeChosen: (start: string, end: string) => string;
}

export const DEFAULT_CALENDAR_LABELS: CalendarLabels = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
  quickChoices: 'Quick choices',
  blockedDay: (day) => `${day}, not available`,
  markedDay: (day, mark) => `${day}, ${mark}`,
  startDay: (day) => `${day}, start date`,
  endDay: (day) => `${day}, end date`,
  startChosen: (day) => `Start date ${day} chosen. Now choose an end date.`,
  rangeChosen: (start, end) => `From ${start} to ${end}.`,
};
