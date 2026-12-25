import React, { forwardRef, useId, useImperativeHandle, useRef } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { CalendarView, NO_RANGE, useKeptValue, type DateRange, type QuickChoice } from '../Calendar';
import { formatDay, getPattern, isRangeAllowed, orderRange } from '../date-utils/dates';
import { useField } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint, OutsideFormControl } from '../FormControl';
import { Skeleton } from '../Skeleton';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import type { DateFieldOptions } from './Datepicker';
import { DEFAULT_DATEPICKER_LABELS } from './Datepicker.labels';
import { getStatus, readDate, skeletonHeights } from './dateField';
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
  /** Buttons that choose a range, such as "Next 7 days". */
  quickChoices?: QuickChoice<DateRange>[];
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * DateRangePicker
 *
 * Two fields for a start and an end date, with one calendar. People type the dates, or
 * choose both in the calendar. The `id` goes to the first field, so a label can point at it.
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
    locale,
    firstDayOfWeek,
    months = 2,
    showMonthLists,
    quickChoices,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    clearable = false,
    size = 'default',
    formatString = locale ? getPattern(locale) : 'MM/DD/YYYY',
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
  const [value, setValue] = useKeptValue(valueProp, defaultValue, onChange);
  const { start, end } = value;

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
  useFieldFocus(rootRef);
  const startRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const popup = useCalendarPopup(rootRef);

  if (preloading && popup.isOpen) popup.hide();

  /* ── Text ── */

  const format = (date: Date) => formatDay(date, formatString);

  const read = (typed: string, other: Date | null): Reading<Date> => {
    const reading = readDate(typed, { pattern: formatString, locale: locale ?? 'en-US', limits, labels: text });
    if ('value' in reading && other && !isRangeAllowed(reading.value, other, limits)) return { error: text.notAvailable };
    return reading;
  };

  /** Puts a range that was typed backwards the right way around. */
  const setBoth = (first: Date | null, last: Date | null) =>
    setValue(first && last ? orderRange(first, last) : { start: first, end: last });

  const typedStart = useTypedText({
    value: start,
    format,
    read: (typed) => read(typed, end),
    onCommit: (date) => setBoth(date, end),
  });
  const typedEnd = useTypedText({
    value: end,
    format,
    read: (typed) => read(typed, start),
    onCommit: (date) => setBoth(start, date),
  });
  const error = typedStart.error || typedEnd.error;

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

  const classes = [
    'superui-datepicker',
    'superui-datepicker--range',
    'superui-popup-scope',
    `superui-datepicker--${size}`,
    complete && 'superui-datepicker--complete',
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
            setValue(NO_RANGE);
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
              onTabOut={popup.handleTabOut}
              onPick={(next) => {
                reset();
                setValue(next);
                if (next.start && next.end) popup.close();
              }}
            />
          </div>
        </OutsideFormControl>
      )}
    </div>
  );
});

export { DateRangePicker };
export default DateRangePicker;
