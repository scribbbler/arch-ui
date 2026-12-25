import React from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { formatDay, isDayAllowed, isWithinLimits, parseDay, type DayLimits } from '../date-utils/dates';
import { Spinner } from '../Spinner';
import type { Reading } from '../typed-field/useTypedText';
import type { DatepickerLabels } from './Datepicker.labels';

/* Small pieces that Datepicker and DateRangePicker share. */

/** The skeleton is as tall as the field it stands for. */
export const skeletonHeights = {
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/** The icon at the end of the field: loading, or else complete, or else incomplete. */
export function getStatus({ loading, complete, incomplete }: { loading?: boolean; complete?: boolean; incomplete?: boolean }) {
  if (!loading && !complete && !incomplete) return null;
  return (
    <span className="superui-datepicker__trailing-icon" aria-hidden="true">
      {loading ? <Spinner size="xs" /> : complete ? <CheckCircleIcon filled /> : <CancelIcon filled />}
    </span>
  );
}

/** Reads a typed date and checks it against the limits. */
export function readDate(
  text: string,
  { pattern, locale, limits, labels }: { pattern: string; locale: string; limits: DayLimits; labels: DatepickerLabels }
): Reading<Date> {
  const date = parseDay(text, pattern, locale);
  if (!date) return { error: labels.notADate(formatDay(limits.minDate ?? new Date(), pattern)) };
  if (isDayAllowed(date, limits)) return { value: date };
  if (isWithinLimits(date, limits)) return { error: labels.notAvailable };
  return {
    error: isWithinLimits(date, { minDate: limits.minDate })
      ? labels.tooLate(formatDay(limits.maxDate as Date, pattern))
      : labels.tooEarly(formatDay(limits.minDate as Date, pattern)),
  };
}
