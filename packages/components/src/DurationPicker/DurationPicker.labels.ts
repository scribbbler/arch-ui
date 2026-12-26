import type { DurationUnit } from './duration';

export interface DurationPickerLabels {
  /** Name of the button that empties the field. */
  clear: string;
  /** Shown when the length is shorter than `min`. */
  tooShort: (shortest: string) => string;
  /** Shown when the length is longer than `max`. */
  tooLong: (longest: string) => string;
  /** Shown when the text isn't a number, such as "1.2.3". */
  notANumber: string;
  /** Said to people who use a screen reader, while the field is loading. */
  loading: string;
  /** Your own words for the units. Without them, they are in the language of `locale`. */
  units: Partial<Record<DurationUnit, { name?: string; short?: string }>>;
}

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const DEFAULT_DURATION_PICKER_LABELS: DurationPickerLabels = {
  clear: 'Clear the length',
  tooShort: (shortest) => `Choose ${shortest} or more`,
  tooLong: (longest) => `Choose ${longest} or less`,
  notANumber: 'Write a number, such as 30',
  loading: 'Loading',
  units: {},
};
