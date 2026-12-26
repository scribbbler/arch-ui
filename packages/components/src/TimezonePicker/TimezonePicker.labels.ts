export interface TimezonePickerLabels {
  /** Shown in the empty field. */
  search: string;
  /** Name of the list. */
  options: string;
  /** Shown when nothing fits the search. */
  empty: string;
  /** Name of the button that empties the field. */
  clear: string;
}

export const DEFAULT_TIMEZONE_PICKER_LABELS: TimezonePickerLabels = {
  search: 'Search timezone...',
  options: 'Timezone options',
  empty: 'No timezones found',
  clear: 'Clear the timezone',
};
