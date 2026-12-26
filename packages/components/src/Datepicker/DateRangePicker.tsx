import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { Button } from '../Button';
import { useKeptValue } from '../kept-value/useKeptValue';
import { CalendarView, NO_RANGE, type DateRange, type QuickChoice } from '../Calendar';
import { addDays, getDateExample, getDateInWords, formatDay, formatTime, getLimitsBeside, getPattern, isRangeAllowed, isSameDay, orderRange, parseTime, toPlainDate } from '../date-utils/dates';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint, OutsideFormControl } from '../FormControl';
import { getHourFormat, useLanguage } from '../language/useLanguage';
import { Skeleton } from '../Skeleton';
import { Timepicker } from '../Timepicker';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import type { DateFieldOptions } from './Datepicker';
import { useDatepickerWords } from './useDatepickerWords';
import { ApplyBar, FIVE, getLastTime, getMinutes, getStatus, NINE, readDate, skeletonHeights, splitTime, withTime } from './dateField';
import { useDraft } from './useDraft';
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
  /** Name of the start in a form. Sends 2026-03-14, or 2026-03-14T09:30 with `showTime`, in every language. */
  startName?: string;
  /** Name of the end in a form. */
  endName?: string;
  /** Asks for a start and an end time as well. The end is always later than the start. */
  showTime?: boolean;
  /** 12 or 24 hours, with `showTime`. Defaults to what is usual in the language. */
  timeFormat?: '12' | '24';
  /** Minutes between the times in the lists, with `showTime`. Defaults to 30. */
  timeStep?: number;
  /** One field for both dates, such as "03/14/2026 – 03/20/2026". Defaults to two fields. */
  isOneField?: boolean;
  /** Lets people change only the other date, such as the end of a rental that has begun. */
  lockedDate?: 'start' | 'end';
  /** Buttons that choose a range, such as "Next 7 days". */
  quickChoices?: QuickChoice<DateRange>[];
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const HOUR = 60;

/** Between two dates in one field. */
const DASH = ' – ';
/** People type a hyphen with a space on each side. Without spaces it can be part of a date. */
const splitDates = (text: string) => text.split(/\s*[–—]\s*|\s+-\s+/).filter(Boolean);

const addMinutes = (date: Date, count: number) => new Date(date.getTime() + count * 60_000);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/** In minutes, until people choose others. */
const USUAL_TIMES = { start: NINE, end: FIVE };

/**
 * DateRangePicker
 *
 * Two fields for a start and an end date, with one calendar. People type the dates, or
 * choose both in the calendar. With `showTime` they also give a time for each. The `id` goes to the first field, so a label can point at it.
 *
 * @example
 * <DateRangePicker
 *   aria-label="Project dates"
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
    startName,
    endName,
    minDate,
    maxDate,
    isDateBlocked,
    locale: givenLocale,
    firstDayOfWeek,
    months = 2,
    monthLayout,
    cellSize,
    getDayMark,
    showMonthLists,
    needsApply = false,
    isOneField = false,
    lockedDate,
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
  const text = useDatepickerWords(labels);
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
  const [value, setValue, resetValue] = useKeptValue(valueProp, defaultValue, onChange, NO_RANGE);
  const { start, end } = value;
  /* The times for days that people haven't chosen yet, in minutes. */
  const [times, setTimes] = useState(USUAL_TIMES);

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
  useFieldFocus(rootRef);
  const startRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const popup = useCalendarPopup(rootRef);

  const [chosen, setChosen] = useDraft(value, setValue, { ...popup, needsApply });

  if (preloading && popup.isOpen) popup.hide();

  /* ── Text ── */

  const addTime = (day: string, date: Date) => (showTime ? `${day}, ${formatTime(getMinutes(date), timeFormat)}` : day);
  const format = (date: Date) => addTime(formatDay(date, formatString), date);
  const getExample = (date: Date) => addTime(getDateExample(date, formatString, locale), date);
  const inWords = (date: Date) => addTime(getDateInWords(date, locale), date);

  const startMinutes = getMinutes(start, times.start);
  const endMinutes = getMinutes(end, times.end);

  /* The date that stays, and the limits that it gives the other one. */
  const locked = lockedDate ? value[lockedDate] : null;
  const ownLimits = locked && lockedDate ? getLimitsBeside(locked, lockedDate, limits) : limits;
  const isLocked = (name: 'start' | 'end' | 'both') => name === lockedDate && locked !== null;
  const keepLocked = (range: DateRange): DateRange => (locked && lockedDate ? { ...range, [lockedDate]: locked } : range);

  const read = (typed: string, name: 'start' | 'end', other = name === 'start' ? end : start): Reading<Date> => {
    const [dayText, timeText] = showTime ? splitTime(typed) : [typed, null];
    const reading = readDate(dayText as string, { pattern: formatString, locale, limits: ownLimits, labels: text });
    if ('error' in reading) return reading;
    if (!locked && other && !isRangeAllowed(reading.value, other, limits)) return { error: text.notAvailable };
    if (!showTime) return reading;
    const minutes = timeText ? parseTime(timeText) : name === 'start' ? startMinutes : endMinutes;
    if (minutes === null) return { error: text.notADate(getExample(withTime(minDate ?? new Date(), NINE))) };
    const date = withTime(reading.value, minutes);
    /* A range has to take some time. Two dates in the wrong order are turned around later, but
       not when one of them can't change. */
    const isWrong = other && (locked ? (name === 'start' ? date >= other : date <= other) : date.getTime() === other.getTime());
    if (isWrong) {
      return { error: name === 'start' ? text.tooLate(inWords(addMinutes(other, -timeStep))) : text.tooEarly(inWords(addMinutes(other, timeStep))) };
    }
    return { value: date };
  };

  /** Reads both dates from one field. */
  const readBoth = (typed: string): Reading<DateRange> => {
    const texts = splitDates(typed);
    if (texts.length !== 2) {
      const first = minDate ?? new Date();
      return { error: text.notARange([withTime(first, NINE), withTime(first, FIVE)].map(getExample).join(DASH)) };
    }
    const found: DateRange = { start: null, end: null };
    for (const [name, typedDate] of [['start', texts[0]], ['end', texts[1]]] as const) {
      const kept = value[name];
      /* The date that stays can be one that people can't choose now. */
      if (name === lockedDate && kept) {
        if (typedDate.trim() !== format(kept)) return { error: text.notAvailable };
        found[name] = kept;
      } else {
        const reading = read(typedDate, name, name === 'end' ? found.start : locked);
        if ('error' in reading) return reading;
        found[name] = reading.value;
      }
    }
    return { value: found };
  };

  const change = (wanted: DateRange) => {
    const next = keepLocked(wanted);
    setTimes({ start: getMinutes(next.start, startMinutes), end: getMinutes(next.end, endMinutes) });
    setValue(next);
  };

  /** Puts a range that was typed backwards the right way around. */
  const setBoth = (first: Date | null, last: Date | null) => {
    if (!first || !last || locked) change({ start: first, end: last });
    else if (showTime) change(first <= last ? { start: first, end: last } : { start: last, end: first });
    else change(orderRange(first, last));
  };

  const lastTime = getLastTime(timeStep);
  /* In the calendar, where people may still have to press Apply. */
  const chosenStart = getMinutes(chosen.start, times.start);
  const chosenEnd = getMinutes(chosen.end, times.end);

  /* A calendar can't offer the day of the date that stays when no time is left on it. */
  const calendarLimits = { ...limits };
  if (showTime && locked && lockedDate === 'start' && getMinutes(locked) >= lastTime) {
    const next = addDays(locked, 1);
    if (!minDate || minDate < next) calendarLimits.minDate = next;
  }
  if (showTime && locked && lockedDate === 'end' && getMinutes(locked) === 0) {
    const before = addDays(locked, -1);
    if (!maxDate || maxDate > before) calendarLimits.maxDate = before;
  }

  /**
   * Puts times on the chosen days. On one day, an end that isn't after the start moves along
   * with it. An end that can't change moves the start instead.
   */
  const setDaysAndTimes = (days: DateRange, startAt: number, endAt: number) => {
    const isOneDay = isSameDay(days.start, days.end);
    const length = chosenEnd > chosenStart ? chosenEnd - chosenStart : HOUR;
    const isWrong = isOneDay && endAt <= startAt;
    const isEndLocked = isLocked('end');
    const safeStart = isWrong && isEndLocked ? Math.max(0, endAt - length) : startAt;
    const safeEnd = isWrong && !isEndLocked ? Math.min(startAt + length, lastTime) : endAt;
    setTimes({ start: safeStart, end: safeEnd });
    if (!days.start && !days.end) return;
    setChosen(
      keepLocked({
        start: days.start && withTime(days.start, safeStart),
        end: days.end && withTime(days.end, safeEnd),
      })
    );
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
  const typedBoth = useTypedText<DateRange>({
    value: start || end ? value : null,
    format: (range) => [range.start, range.end].map((date) => (date ? format(date) : '')).join(DASH),
    read: readBoth,
    onCommit: (range) => setBoth(range?.start ?? null, range?.end ?? null),
  });
  useFormReset(rootRef, () => {
    [typedStart, typedEnd, typedBoth].forEach((typed) => typed.reset());
    setTimes(USUAL_TIMES);
    resetValue();
  });
  const error = isOneField ? typedBoth.error : typedStart.error || typedEnd.error;

  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  /* ── Render ── */

  const canChange = !disabled && !readOnly;
  const isEmpty = isOneField ? typedBoth.isEmpty : typedStart.isEmpty && typedEnd.isEmpty;

  const reset = () => {
    typedStart.reset();
    typedEnd.reset();
    typedBoth.reset();
  };

  const renderInput = (name: 'start' | 'end' | 'both') => {
    const typed = { start: typedStart, end: typedEnd, both: typedBoth }[name];
    const isFirst = name !== 'end';
    return (
      <input
        ref={isFirst ? startRef : undefined}
        id={isFirst ? field.id : undefined}
        type="text"
        className="superui-datepicker__input"
        placeholder={name === 'both' ? formatString + DASH + formatString : formatString}
        disabled={disabled}
        readOnly={readOnly || isLocked(name)}
        aria-label={{ start: text.startDate, end: text.endDate, both: text.bothDates }[name]}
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
    const isOneDay = isSameDay(chosen.start, chosen.end);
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
          readOnly={isLocked(name)}
          value={formatTime(isStart ? chosenStart : chosenEnd, timeFormat)}
          /* On one day, there has to be a later time left for the end. */
          maxTime={isStart && isOneDay ? formatTime(Math.max(0, (isLocked('end') ? chosenEnd : lastTime) - 1), '24') : undefined}
          startTime={!isStart && isOneDay ? formatTime(chosenStart, '24') : undefined}
          onChange={(time) => {
            const minutes = parseTime(time ?? '');
            if (minutes === null) return;
            if (!needsApply) reset();
            setDaysAndTimes(chosen, isStart ? minutes : chosenStart, isStart ? chosenEnd : minutes);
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
        {!isOneField && (
          <TypedField isTyping isReadOnly={readOnly || isLocked('start')}>{renderInput('start')}</TypedField>
        )}
        <TypedField
          isTyping
          isReadOnly={readOnly || (!isOneField && isLocked('end'))}
          status={getStatus({ loading, complete, incomplete })}
          clear={clearable && canChange && !isEmpty ? text.clear : undefined}
          onClear={() => {
            reset();
            change(locked && lockedDate ? { ...NO_RANGE, [lockedDate]: locked } : NO_RANGE);
            startRef.current?.focus();
          }}
          opener={
            canChange
              ? { label: text.open, icon: <CalendarMonthIcon />, popup: 'dialog', isOpen: popup.isOpen, onPress: popup.toggle }
              : undefined
          }
        >
          {renderInput(isOneField ? 'both' : 'end')}
        </TypedField>
      </div>
      <FormValue name={startName} value={toPlainDate(start, showTime)} disabled={disabled} />
      <FormValue name={endName} value={toPlainDate(end, showTime)} disabled={disabled} />
      {error && (
        <ErrorHint id={errorId}>{error}</ErrorHint>
      )}
      {popup.isOpen && (
        <OutsideFormControl>
          <div {...popup.popupProps} className="superui-datepicker__popover superui-popup" aria-label={text.calendar}>
            <CalendarView
              key={popup.popupKey}
              {...calendarLimits}
              range={chosen}
              isRange
              lockedDate={lockedDate}
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              months={months}
              monthLayout={monthLayout}
              cellSize={cellSize}
              getDayMark={getDayMark}
              showMonthLists={showMonthLists}
              quickChoices={quickChoices}
              labels={text}
              takesFocus
              onTabOut={showTime || needsApply ? undefined : popup.handleTabOut}
              onPick={(next) => {
                if (!needsApply) reset();
                if (showTime) {
                  setDaysAndTimes(next, chosenStart, chosenEnd);
                  return;
                }
                if (needsApply) {
                  setChosen(keepLocked(next));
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
                {!needsApply && <Button size="compact" onClick={popup.close}>{text.done}</Button>}
              </div>
            )}
            {needsApply && (
              <ApplyBar
                labels={text}
                isReady={chosen.start !== null && chosen.end !== null}
                onCancel={popup.close}
                onApply={() => {
                  reset();
                  change(chosen);
                  popup.close();
                }}
              />
            )}
          </div>
        </OutsideFormControl>
      )}
    </div>
  );
});

export { DateRangePicker };
export default DateRangePicker;
