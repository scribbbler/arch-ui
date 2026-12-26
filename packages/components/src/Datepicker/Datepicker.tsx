import React, { forwardRef, useCallback, useId, useRef } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { Button } from '../Button';
import {
  CalendarView,
  toRange,
  toRangeChoices,
  useKeptValue,
  type CalendarOptions,
  type QuickChoice,
} from '../Calendar';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import { formatDay, formatTime, getPattern, isDayAllowed, parseTime } from '../date-utils/dates';
import { useField, type PassedFieldProps } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint, OutsideFormControl } from '../FormControl';
import { Skeleton } from '../Skeleton';
import { Timepicker } from '../Timepicker';
import { DEFAULT_DATEPICKER_LABELS, type DatepickerLabels } from './Datepicker.labels';
import { getStatus, readDate, skeletonHeights } from './dateField';
import { useCalendarPopup } from './useCalendarPopup';
import './Datepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type DatepickerSize = 'compact' | 'default' | 'large';

/** What Datepicker and DateRangePicker have in common. */
export interface DateFieldOptions extends CalendarOptions {
  /** Disables the datepicker input and prevents opening the calendar. Also inherited from FormControl. */
  disabled?: boolean;
  /** Shows the date, but nobody can change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Shows a button that empties the field. */
  clearable?: boolean;
  /** Controls the input height, padding, and font size. Defaults to 'default'. */
  size?: DatepickerSize;
  /** Date format string used to display the selected date. Defaults to the one of `locale`, or 'MM/DD/YYYY'. */
  formatString?: string;
  /** Words to translate or change. */
  labels?: Partial<DatepickerLabels>;
  /** Additional CSS class names applied to the root wrapper element. */
  className?: string;
  /** Shows a green checkmark trailing icon indicating a complete/valid field. */
  complete?: boolean;
  /** Shows a red X trailing icon indicating an incomplete/invalid field. */
  incomplete?: boolean;
  /** Shows a Spinner trailing icon indicating the field is loading. */
  loading?: boolean;
  /** Renders a Skeleton placeholder instead of the component. */
  preloading?: boolean;
}

export interface DatepickerProps extends DateFieldOptions {
  /** The id of the input, so that a label can point at it. Also inherited from FormControl. */
  id?: string;
  /** The currently selected date. */
  value?: Date | null;
  /**
   * The date at the start, for a field that remembers its own date. Use null to start empty.
   * Leave out `value` then.
   */
  defaultValue?: Date | null;
  /** Callback fired when a date is selected or cleared. */
  onChange?: (date: Date | null) => void;
  /** Placeholder text shown when no date is selected. Defaults to 'Select date', or to the format if people can type. */
  placeholder?: string;
  /** Lets people type a date too. The calendar then opens from a button in the field. */
  allowTyping?: boolean;
  /** Asks for a time as well. */
  showTime?: boolean;
  /** 12 or 24 hours, with `showTime`. Defaults to '12'. */
  timeFormat?: '12' | '24';
  /** Minutes between the times in the list, with `showTime`. Defaults to 30. */
  timeStep?: number;
  /** Buttons that choose a day, such as "Tomorrow". */
  quickChoices?: QuickChoice<Date>[];
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** The time for a day that people choose before they choose a time, in minutes. */
const NINE = 9 * 60;

const getMinutes = (date: Date | null) => (date ? date.getHours() * 60 + date.getMinutes() : NINE);

const withTime = (day: Date, minutes: number) => {
  const date = new Date(day);
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
};

/** Splits "03/14/2026, 9:30 AM" before its time. */
const splitTime = (text: string) => {
  const found = /^(.*?)[\s,]+(\d{1,2}[:.h]\d{2}\s*(?:[ap]\.?m?\.?)?|\d{1,2}\s*[ap]\.?m\.?)$/i.exec(text.trim());
  return found ? [found[1], found[2]] : [text, null];
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Datepicker
 *
 * A date selection input that displays a calendar grid popover on click, Enter,
 * Space, or an up or down arrow. People can also type a date with `allowTyping`,
 * and choose a time with `showTime`. For a start and an end, use `DateRangePicker`.
 *
 * @example
 * <Datepicker
 *   aria-label="Start date"
 *   value={startDate}
 *   onChange={setStartDate}
 *   minDate={new Date()}
 * />
 */
const Datepicker = forwardRef<HTMLDivElement, DatepickerProps>(function Datepicker(
  {
    value: valueProp,
    defaultValue,
    onChange,
    minDate,
    maxDate,
    isDateBlocked,
    locale,
    firstDayOfWeek,
    months,
    showMonthLists,
    quickChoices,
    allowTyping = false,
    showTime = false,
    timeFormat = '12',
    timeStep = 30,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    clearable = false,
    size = 'default',
    formatString = locale ? getPattern(locale) : 'MM/DD/YYYY',
    placeholder = allowTyping ? formatString : 'Select date',
    labels,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    ...rest
  },
  ref
) {
  const text = { ...DEFAULT_DATEPICKER_LABELS, ...labels };
  const limits = { minDate, maxDate, isDateBlocked };
  const given = rest as PassedFieldProps;
  const field = useField({ ...given, disabled: disabledProp, readOnly: readOnlyProp, invalid: given['aria-invalid'] });
  const { disabled, readOnly } = field;
  /* Without a value and a default value the field stays empty, as it always has. */
  const [value, setValue] = useKeptValue<Date | null>(
    valueProp === undefined && defaultValue === undefined ? null : valueProp,
    defaultValue ?? null,
    onChange
  );

  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const errorId = useId();
  const popupId = useId();
  const popup = useCalendarPopup(wrapperRef);

  if (preloading && popup.isOpen) popup.hide();

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      /* The public ref type says div, but it has always been given the input. */
      const publicNode = node as unknown as HTMLDivElement | null;
      if (typeof ref === 'function') {
        ref(publicNode);
      } else if (ref) {
        ref.current = publicNode;
      }
    },
    [ref]
  );

  /* ── Text ── */

  const format = (date: Date) =>
    formatDay(date, formatString) + (showTime ? `, ${formatTime(getMinutes(date), timeFormat)}` : '');

  const read = (typed: string): Reading<Date> => {
    const [dayText, timeText] = showTime ? splitTime(typed) : [typed, null];
    const reading = readDate(dayText as string, { pattern: formatString, locale: locale ?? 'en-US', limits, labels: text });
    if ('error' in reading || !showTime) return reading;
    const minutes = timeText ? parseTime(timeText) : getMinutes(value);
    return minutes === null
      ? { error: text.notADate(format(withTime(minDate ?? new Date(), NINE))) }
      : { value: withTime(reading.value, minutes) };
  };

  const typed = useTypedText({ value, format, read, onCommit: setValue });

  /* ── Calendar ── */

  const openCalendar = (opener: HTMLElement | null) => popup.open(opener);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    /* In a field people type in, only the arrows open the calendar. */
    const keys = allowTyping ? ['ArrowDown', 'ArrowUp'] : ['Enter', ' ', 'ArrowDown', 'ArrowUp'];
    if (keys.includes(event.key)) {
      event.preventDefault();
      openCalendar(event.currentTarget);
    } else if (allowTyping) {
      typed.inputProps.onKeyDown(event);
    }
  };

  const handlePick = (day: Date | null, isClick: boolean) => {
    if (!day) return;
    typed.reset();
    setValue(showTime ? withTime(day, getMinutes(value)) : day);
    if (showTime) return;
    popup.close();
    /* Chosen with the mouse, so the field needs no ring. */
    if (isClick) inputRef.current?.setAttribute('data-typing', '');
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  /* ── Render ── */

  const status = getStatus({ loading, complete, incomplete });
  const canChange = !disabled && !readOnly;

  const wrapperClasses = [
    'superui-datepicker',
    'superui-popup-scope',
    `superui-datepicker--${size}`,
    status && 'superui-datepicker--has-icon',
    complete && 'superui-datepicker--complete',
    incomplete && 'superui-datepicker--incomplete',
    loading && 'superui-datepicker--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const input = (
    <input
      ref={setInputRef}
      type="text"
      readOnly={!allowTyping || readOnly}
      className="superui-datepicker__input superui-popup-anchor"
      placeholder={placeholder}
      disabled={disabled}
      {...(allowTyping ? typed.inputProps : { value: value ? format(value) : '' })}
      onClick={allowTyping || !canChange ? undefined : (event) => popup.toggle(event.currentTarget)}
      onKeyDown={handleInputKeyDown}
      /* The input opens the calendar itself, so it is a combobox. A plain text field can't say that it
         is open. In a field people type in, the button says it. */
      {...(!allowTyping && !readOnly && {
        role: 'combobox',
        'aria-haspopup': 'dialog',
        'aria-expanded': popup.isOpen,
        'aria-controls': popup.isOpen ? popupId : undefined,
      } as const)}
      {...rest}
      id={field.id}
      aria-required={given['aria-required'] ?? (field.required || undefined)}
      aria-invalid={typed.error || field.invalid ? true : given['aria-invalid']}
      aria-describedby={[field.describedBy, typed.error && errorId].filter(Boolean).join(' ') || undefined}
    />
  );

  return (
    <div ref={wrapperRef} className={wrapperClasses} {...popup.rootProps}>
      {allowTyping || clearable || readOnly ? (
        <TypedField
          isTyping={allowTyping}
          isReadOnly={readOnly}
          status={status}
          clear={clearable && canChange && !typed.isEmpty ? text.clear : undefined}
          onClear={() => {
            typed.reset();
            setValue(null);
            inputRef.current?.focus();
          }}
          opener={
            allowTyping && canChange
              ? { label: text.open, icon: <CalendarMonthIcon />, popup: 'dialog', isOpen: popup.isOpen, onPress: popup.toggle }
              : undefined
          }
        >
          {input}
        </TypedField>
      ) : (
        <>
          {input}
          {status}
        </>
      )}
      {typed.error && (
        <ErrorHint id={errorId}>{typed.error}</ErrorHint>
      )}
      {popup.isOpen && (
        <OutsideFormControl>
          <div {...popup.popupProps} id={popupId} className="superui-datepicker__popover superui-popup" aria-label={text.calendar}>
            <CalendarView
              key={popup.popupKey}
              {...limits}
              range={toRange(value)}
              isRange={false}
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              months={months}
              showMonthLists={showMonthLists}
              quickChoices={toRangeChoices(quickChoices)}
              labels={text}
              takesFocus
              onTabOut={showTime ? undefined : popup.handleTabOut}
              onPick={({ start }, isClick) => handlePick(start, isClick)}
            />
            {showTime && (
              <div className="superui-datepicker__time">
                <Timepicker
                  aria-label={text.time}
                  size="compact"
                  format={timeFormat}
                  step={timeStep}
                  value={value ? formatTime(getMinutes(value), timeFormat) : null}
                  onChange={(time) => {
                    const minutes = parseTime(time ?? '');
                    const day = value ?? new Date();
                    if (minutes !== null && isDayAllowed(day, limits)) setValue(withTime(day, minutes));
                  }}
                />
                <Button size="compact" onClick={popup.close}>{text.done}</Button>
              </div>
            )}
          </div>
        </OutsideFormControl>
      )}
    </div>
  );
});

export { Datepicker };
export default Datepicker;
