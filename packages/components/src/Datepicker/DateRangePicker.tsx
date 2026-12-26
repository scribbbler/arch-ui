import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { Button } from '../Button';
import { useKeptValue } from '../kept-value/useKeptValue';
import { CalendarView, NO_RANGE, type DateRange, type QuickChoice } from '../Calendar';
import { formatDay, formatTime, getPattern, isRangeAllowed, isSameDay, orderRange, parseTime } from '../date-utils/dates';
import { useField } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint, OutsideFormControl } from '../FormControl';
import { getHourFormat, useLanguage } from '../language/useLanguage';
import { Skeleton } from '../Skeleton';
import { Timepicker } from '../Timepicker';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import type { DateFieldOptions } from './Datepicker';
import { DEFAULT_DATEPICKER_LABELS } from './Datepicker.labels';
import { FIVE, getLastTime, getMinutes, getStatus, NINE, readDate, skeletonHeights, splitTime, withTime } from './dateField';
import { useCalendarPopup } from './useCalendarPopup';
import './Datepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface DateRangePickerProps
  extends DateFieldOptions,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** The chosen days, kept by your app. */
  value?: DateRange;
  /** The days at the start. The field remembers them from there. */
  defaultValue?: DateRange;
  /** Called after each choice. After the first one, `end` is null. */
  onChange?: (range: DateRange) => void;
  /** Asks for a start and an end time as well. The end is always later than the start. */
  showTime?: boolean;
  /** 12 or 24 hours, with `showTime`. Defaults to what is usual in the language. */
  timeFormat?: '12' | '24';
  /** Minutes between the times in the lists, with `showTime`. Defaults to 30. */
  timeStep?: number;
  /** Buttons that choose a range, such as "Next 7 days". */
  quickChoices?: QuickChoice<DateRange>[];
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const HOUR = 60;

const addMinutes = (date: Date, count: number) => new Date(date.getTime() + count * 60_000);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * DateRangePicker
 *
 * Two fields for a start and an end date, with one calendar. People type the dates, or
 * choose both in the calendar. With `showTime` they also give a time for each. The `id` goes to the first field, so a label can point at it.
 *
 * @example
 * <DateRangePicker
 *   aria-label="Studio rental"
 *   value={range}
 *   onChange={setRange}
 *   quickChoices={[{ label: 'Next 7 days', value: () => nextDays(7) }]}
 * />
 */
const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(function DateRangePicker(
  {
    value: valueProp,
    defaultValue = NO_RANGE,
    onChange,
    minDate,
    maxDate,
    isDateBlocked,
    locale: givenLocale,
    firstDayOfWeek,
    months = 2,
    showMonthLists,
    quickChoices,
    showTime = false,
    timeFormat: givenTimeFormat,
    timeStep = 30,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    clearable = false,
    size = 'default',
    formatString: givenPattern,
    labels,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-required': ariaRequired,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref
) {
  const text = { ...DEFAULT_DATEPICKER_LABELS, ...labels };
  /* Typed dates are read in the same language as they are shown in. */
  const locale = useLanguage(givenLocale);
  const formatString = givenPattern ?? getPattern(locale);
  const timeFormat = givenTimeFormat ?? getHourFormat(locale);
  const limits = { minDate, maxDate, isDateBlocked };
  const field = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    invalid: ariaInvalid,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });
  const { disabled, readOnly } = field;
  const [value, setValue] = useKeptValue(valueProp, defaultValue, onChange, NO_RANGE);
  const { start, end } = value;
  /* The times for days that people haven't chosen yet, in minutes. */
  const [times, setTimes] = useState({ start: NINE, end: FIVE });

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
  useFieldFocus(rootRef);
  const startRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const popup = useCalendarPopup(rootRef);

  if (preloading && popup.isOpen) popup.hide();

  /* ── Text ── */

  const format = (date: Date) =>
    formatDay(date, formatString) + (showTime ? `, ${formatTime(getMinutes(date), timeFormat)}` : '');

  const startMinutes = getMinutes(start, times.start);
  const endMinutes = getMinutes(end, times.end);

  const read = (typed: string, name: 'start' | 'end'): Reading<Date> => {
    const [dayText, timeText] = showTime ? splitTime(typed) : [typed, null];
    const reading = readDate(dayText as string, { pattern: formatString, locale, limits, labels: text });
    if ('error' in reading) return reading;
    const other = name === 'start' ? end : start;
    if (other && !isRangeAllowed(reading.value, other, limits)) return { error: text.notAvailable };
    if (!showTime) return reading;
    const minutes = timeText ? parseTime(timeText) : name === 'start' ? startMinutes : endMinutes;
    if (minutes === null) return { error: text.notADate(format(withTime(minDate ?? new Date(), NINE))) };
    const date = withTime(reading.value, minutes);
    /* A range has to take some time. */
    if (other && date.getTime() === other.getTime()) {
      return { error: name === 'start' ? text.tooLate(format(addMinutes(date, -timeStep))) : text.tooEarly(format(addMinutes(date, timeStep))) };
    }
    return { value: date };
  };

  const change = (next: DateRange) => {
    setTimes({ start: getMinutes(next.start, startMinutes), end: getMinutes(next.end, endMinutes) });
    setValue(next);
  };

  /** Puts a range that was typed backwards the right way around. */
  const setBoth = (first: Date | null, last: Date | null) => {
    if (!first || !last) change({ start: first, end: last });
    else if (showTime) change(first <= last ? { start: first, end: last } : { start: last, end: first });
    else change(orderRange(first, last));
  };

  /**
   * Puts times on the chosen days. On one day, an end that isn't after the start moves along
   * with it.
   */
  const setDaysAndTimes = (days: DateRange, startAt: number, endAt: number) => {
    const isOneDay = isSameDay(days.start, days.end);
    const length = endMinutes > startMinutes ? endMinutes - startMinutes : HOUR;
    const safeEnd = isOneDay && endAt <= startAt ? Math.min(startAt + length, lastTime) : endAt;
    setTimes({ start: startAt, end: safeEnd });
    if (!days.start && !days.end) return;
    setValue({
      start: days.start && withTime(days.start, startAt),
      end: days.end && withTime(days.end, safeEnd),
    });
  };

  const typedStart = useTypedText({
    value: start,
    format,
    read: (typed) => read(typed, 'start'),
    onCommit: (date) => setBoth(date, end),
  });
  const typedEnd = useTypedText({
    value: end,
    format,
    read: (typed) => read(typed, 'end'),
    onCommit: (date) => setBoth(start, date),
  });
  const error = typedStart.error || typedEnd.error;
  const lastTime = getLastTime(timeStep);

  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  /* ── Render ── */

  const canChange = !disabled && !readOnly;
  const isEmpty = typedStart.isEmpty && typedEnd.isEmpty;

  const reset = () => {
    typedStart.reset();
    typedEnd.reset();
  };

  const renderInput = (name: 'start' | 'end') => {
    const typed = name === 'start' ? typedStart : typedEnd;
    return (
      <input
        ref={name === 'start' ? startRef : undefined}
        id={name === 'start' ? field.id : undefined}
        type="text"
        className="superui-datepicker__input"
        placeholder={formatString}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={name === 'start' ? text.startDate : text.endDate}
        {...typed.inputProps}
        onKeyDown={(event) => {
          if (canChange && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault();
            popup.open(event.currentTarget);
          } else {
            typed.inputProps.onKeyDown(event);
          }
        }}
        aria-required={ariaRequired ?? (field.required || undefined)}
        aria-invalid={typed.error || field.invalid ? true : ariaInvalid}
        aria-describedby={[field.describedBy, typed.error && errorId].filter(Boolean).join(' ') || undefined}
      />
    );
  };

  const renderTime = (name: 'start' | 'end') => {
    const isOneDay = isSameDay(start, end);
    const isStart = name === 'start';
    const labelId = `${errorId}-${name}`;
    return (
      <div className="superui-datepicker__time-field">
        <span id={labelId} className="superui-datepicker__time-label">{isStart ? text.startTime : text.endTime}</span>
        <Timepicker
          aria-labelledby={labelId}
          size="compact"
          format={timeFormat}
          step={timeStep}
          value={formatTime(isStart ? startMinutes : endMinutes, timeFormat)}
          /* On one day, there has to be a later time left for the end. */
          maxTime={isStart && isOneDay ? formatTime(lastTime - 1, '24') : undefined}
          startTime={!isStart && isOneDay ? formatTime(startMinutes, '24') : undefined}
          onChange={(time) => {
            const minutes = parseTime(time ?? '');
            if (minutes === null) return;
            reset();
            setDaysAndTimes(value, isStart ? minutes : startMinutes, isStart ? endMinutes : minutes);
          }}
        />
      </div>
    );
  };

  const classes = [
    'superui-datepicker',
    'superui-datepicker--range',
    'superui-popup-scope',
    `superui-datepicker--${size}`,
    complete && 'superui-datepicker--complete',
    field.positive && 'superui-datepicker--positive',
    incomplete && 'superui-datepicker--incomplete',
    loading && 'superui-datepicker--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={rootRef}
      className={classes}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={field.labelledBy}
      {...rest}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        popup.rootProps.onKeyDown(event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        popup.rootProps.onBlur(event);
      }}
    >
      <div className="superui-datepicker__fields superui-popup-anchor">
        <TypedField isTyping isReadOnly={readOnly}>{renderInput('start')}</TypedField>
        <TypedField
          isTyping
          isReadOnly={readOnly}
          status={getStatus({ loading, complete, incomplete })}
          clear={clearable && canChange && !isEmpty ? text.clear : undefined}
          onClear={() => {
            reset();
            change(NO_RANGE);
            startRef.current?.focus();
          }}
          opener={
            canChange
              ? { label: text.open, icon: <CalendarMonthIcon />, popup: 'dialog', isOpen: popup.isOpen, onPress: popup.toggle }
              : undefined
          }
        >
          {renderInput('end')}
        </TypedField>
      </div>
      {error && (
        <ErrorHint id={errorId}>{error}</ErrorHint>
      )}
      {popup.isOpen && (
        <OutsideFormControl>
          <div {...popup.popupProps} className="superui-datepicker__popover superui-popup" aria-label={text.calendar}>
            <CalendarView
              key={popup.popupKey}
              {...limits}
              range={value}
              isRange
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              months={months}
              showMonthLists={showMonthLists}
              quickChoices={quickChoices}
              labels={text}
              takesFocus
              onTabOut={showTime ? undefined : popup.handleTabOut}
              onPick={(next) => {
                reset();
                if (showTime) {
                  setDaysAndTimes(next, startMinutes, endMinutes);
                  return;
                }
                change(next);
                if (next.start && next.end) popup.close();
              }}
            />
            {showTime && (
              <div className="superui-datepicker__time superui-datepicker__time--range">
                {renderTime('start')}
                {renderTime('end')}
                <Button size="compact" onClick={popup.close}>{text.done}</Button>
              </div>
            )}
          </div>
        </OutsideFormControl>
      )}
    </div>
  );
});

export { DateRangePicker };
export default DateRangePicker;
