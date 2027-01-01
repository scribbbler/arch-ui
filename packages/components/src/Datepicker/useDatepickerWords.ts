import { DEFAULT_CALENDAR_LABELS } from '../Calendar';
import { useWords } from '../Locale/useWords';
import { DATEPICKER_WORDS, type DatepickerLabels } from './Datepicker.labels';

/** The words of the field, and those of the calendar in it. */
export function useDatepickerWords(labels?: Partial<DatepickerLabels>) {
  const calendar = useWords('calendar', DEFAULT_CALENDAR_LABELS, labels);
  const own = useWords('datepicker', DATEPICKER_WORDS, labels);
  return { ...calendar, ...own };
}
