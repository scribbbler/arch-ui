import React from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { Button } from '../Button';
import { getDateExample, getDateInWords, isDayAllowed, isWithinLimits, parseDay, type DayLimits } from '../date-utils/dates';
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

interface ApplyBarProps {
  labels: DatepickerLabels;
  /** False while there is nothing to apply. */
  isReady: boolean;
  onCancel: () => void;
  onApply: () => void;
}

/** The buttons below a calendar that waits for people to press Apply. */
export function ApplyBar({ labels, isReady, onCancel, onApply }: ApplyBarProps) {
  return (
    <div className="superui-datepicker__apply">
      <Button kind="tertiary" size="compact" onClick={onCancel}>{labels.cancel}</Button>
      <Button size="compact" disabled={!isReady} onClick={onApply}>{labels.apply}</Button>
    </div>
  );
}

/* ─── Times ──────────────────────────────────────────────────────────────────── */

/** The time for a day that people choose before they choose a time, in minutes. */
export const NINE = 9 * 60;
/** The same, for the end of a range. */
export const FIVE = 17 * 60;

export const getMinutes = (date: Date | null, otherwise = NINE) =>
  date ? date.getHours() * 60 + date.getMinutes() : otherwise;

export const withTime = (day: Date, minutes: number) => {
  const date = new Date(day);
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
};

/** The last time in a list with this many minutes between the times. */
export const getLastTime = (step: number) => Math.floor((24 * 60 - 1) / step) * step;

/** Splits "03/14/2026, 9:30 AM" before its time. */
export const splitTime = (text: string) => {
  const found = /^(.*?)[\s,]+(\d{1,2}[:.h]\d{2}\s*(?:[ap]\.?m?\.?)?|\d{1,2}\s*[ap]\.?m\.?)$/i.exec(text.trim());
  return found ? [found[1], found[2]] : [text, null];
};

/* ─── Reading ────────────────────────────────────────────────────────────────── */

/** Reads a typed date and checks it against the limits. */
export function readDate(
  text: string,
  { pattern, locale, limits, labels }: { pattern: string; locale: string; limits: DayLimits; labels: DatepickerLabels }
): Reading<Date> {
  const date = parseDay(text, pattern, locale);
  if (!date) return { error: labels.notADate(getDateExample(limits.minDate ?? new Date(), pattern, locale)) };
  if (isDayAllowed(date, limits)) return { value: date };
  if (isWithinLimits(date, limits)) return { error: labels.notAvailable };
  return {
    error: isWithinLimits(date, { minDate: limits.minDate })
      ? labels.tooLate(getDateInWords(limits.maxDate as Date, locale))
      : labels.tooEarly(getDateInWords(limits.minDate as Date, locale)),
  };
}
