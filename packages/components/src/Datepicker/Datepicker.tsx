import React, { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { Button } from '../Button';
import {
  CalendarView,
  toRange,
  toRangeChoices,
  type CalendarOptions,
  type QuickChoice,
} from '../Calendar';
import { useKeptValue } from '../kept-value/useKeptValue';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import { getDateExample, formatDay, formatTime, getPattern, isDayAllowed, parseTime, toDay, toPlainDate } from '../date-utils/dates';
import { useField, type PassedFieldProps } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint, OutsideFormControl } from '../FormControl';
import { getHourFormat, useLanguage } from '../language/useLanguage';
import { Skeleton } from '../Skeleton';
import { Timepicker } from '../Timepicker';
import type { DatepickerLabels } from './Datepicker.labels';
import { useDatepickerWords } from './useDatepickerWords';
import { ApplyBar, getMinutes, getStatus, NINE, readDate, skeletonHeights, splitTime, withTime } from './dateField';
import { getDateColumn, getDateColumns, getNearestDay, getTimeColumns } from '../wheel/columns';
import { Wheel } from '../wheel/Wheel';
import { useDraft } from './useDraft';
import { useCalendarPopup } from './useCalendarPopup';
import './Datepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type DatepickerSize = 'compact' | 'default' | 'large';

/** What Datepicker and DateRangePicker have in common. */
export interface DateFieldOptions extends CalendarOptions {
  /** Shows Cancel and Apply below the calendar. Nothing changes until people press Apply. */
  needsApply?: boolean;
  /** Disables the datepicker input and prevents opening the calendar. Also inherited from FormControl. */
  disabled?: boolean;
  /** Shows the date, but nobody can change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Shows a button that empties the field. */
  clearable?: boolean;
  /** Controls the input height, padding, and font size. Defaults to 'default'. */
  size?: DatepickerSize;
  /** Date format string used to display the selected date. Defaults to the one of the language. */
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
  /** 'wheel' shows columns to spin in place of a calendar, which is quick on a phone. Defaults to 'calendar'. */
  appearance?: 'calendar' | 'wheel';
  /** The id of the input, so that a label can point at it. Also inherited from FormControl. */
  id?: string;
  /** The currently selected date. */
  value?: Date | null;
  /**
   * The date at the start, for a field that remembers its own date. Use null to start empty.
   * Leave out `value` then.
   */
  defaultValue?: Date | null;
  /** Name of the field in a form. Sends 2026-03-14, or 2026-03-14T09:30 with `showTime`, in every language. */
  name?: string;
  /** Callback fired when a date is selected or cleared. */
  onChange?: (date: Date | null) => void;
  /** Placeholder text shown when no date is selected. Defaults to text.placeholder, or to the format if people can type. */
  placeholder?: string;
  /** Lets people type a date too. The calendar then opens from a button in the field. */
  allowTyping?: boolean;
  /** Asks for a time as well. */
  showTime?: boolean;
  /** 12 or 24 hours, with `showTime`. Defaults to what is usual in the language. */
  timeFormat?: '12' | '24';
  /** Minutes between the times in the list, with `showTime`. Defaults to 30. */
  timeStep?: number;
  /** Buttons that choose a day, such as "Tomorrow". */
  quickChoices?: QuickChoice<Date>[];
}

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
    name,
    minDate,
    maxDate,
    isDateBlocked,
    locale: givenLocale,
    firstDayOfWeek,
    months,
    monthLayout,
    cellSize,
    getDayMark,
    showMonthLists,
    appearance = 'calendar',
    needsApply = false,
    quickChoices,
    allowTyping = false,
    showTime = false,
    timeFormat: givenTimeFormat,
    timeStep = 30,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    clearable = false,
    size = 'default',
    formatString: givenPattern,
    placeholder: givenPlaceholder,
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
  const text = useDatepickerWords(labels);
  /* Typed dates are read in the same language as they are shown in. */
  const locale = useLanguage(givenLocale);
  const formatString = givenPattern ?? getPattern(locale);
  const timeFormat = givenTimeFormat ?? getHourFormat(locale);
  const placeholder = givenPlaceholder ?? (allowTyping ? formatString : text.placeholder);
  const limits = { minDate, maxDate, isDateBlocked };
  const given = rest as PassedFieldProps;
  const field = useField({ ...given, disabled: disabledProp, readOnly: readOnlyProp, invalid: given['aria-invalid'] });
  const { disabled, readOnly } = field;
  /* Without a value and a default value the field stays empty, as it always has. */
  const [value, setValue, resetValue] = useKeptValue<Date | null>(
    valueProp === undefined && defaultValue === undefined ? null : valueProp,
    defaultValue ?? null,
    onChange,
    null
  );

  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const errorId = useId();
  const popupId = useId();
  const popup = useCalendarPopup(wrapperRef);

  const [chosen, setChosen] = useDraft(value, setValue, { ...popup, needsApply });

  const isWheel = appearance === 'wheel';
  /* Where the wheel stands before people choose: today, or as close as it can be. */
  const getWheelStart = () => {
    const day = getNearestDay(new Date(), limits);
    return day && (showTime ? withTime(day, NINE) : toDay(day));
  };
  const wheelDate = isWheel && popup.isOpen ? (chosen ?? getWheelStart()) : null;
  /* The middle of the column of days, from when the wheel opened. */
  const [wheelMiddle, setWheelMiddle] = useState({ key: 0, date: new Date(0) });
  if (wheelDate && wheelMiddle.key !== popup.popupKey) setWheelMiddle({ key: popup.popupKey, date: wheelDate });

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

  const addTime = (day: string, date: Date) => (showTime ? `${day}, ${formatTime(getMinutes(date), timeFormat)}` : day);
  const format = (date: Date) => addTime(formatDay(date, formatString), date);
  const getExample = (date: Date) => addTime(getDateExample(date, formatString, locale), date);

  const read = (typed: string): Reading<Date> => {
    const [dayText, timeText] = showTime ? splitTime(typed) : [typed, null];
    const reading = readDate(dayText as string, { pattern: formatString, locale, limits, labels: text });
    if ('error' in reading || !showTime) return reading;
    const minutes = timeText ? parseTime(timeText) : getMinutes(value);
    return minutes === null
      ? { error: text.notADate(getExample(withTime(minDate ?? new Date(), NINE))) }
      : { value: withTime(reading.value, minutes) };
  };

  const typed = useTypedText({ value, format, read, onCommit: setValue });
  useFormReset(wrapperRef, () => {
    typed.reset();
    resetValue();
  });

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
    if (!needsApply) typed.reset();
    setChosen(showTime ? withTime(day, getMinutes(chosen)) : day);
    if (showTime || needsApply) return;
    popup.close();
    /* Chosen with the mouse, so the field needs no ring. */
    if (isClick) inputRef.current?.setAttribute('data-typing', '');
  };

  const handleSpin = (date: Date) => {
    if (!needsApply) typed.reset();
    setChosen(date);
  };

  /* What the wheel shows counts as chosen when people say they are done. */
  const handleWheelDone = () => {
    if (!chosen && wheelDate) handleSpin(wheelDate);
    popup.close();
  };

  const renderWheel = (date: Date) => {
    const shared = { date, limits, locale };
    const onPick = (day: Date) => handleSpin(showTime ? withTime(day, getMinutes(date)) : day);
    const columns = showTime
      ? [
          getDateColumn({ ...shared, label: text.day, around: wheelMiddle.date, onPick }),
          ...getTimeColumns({
            minutes: getMinutes(date),
            step: timeStep,
            format: timeFormat,
            labels: text,
            onPick: (minutes) => handleSpin(withTime(date, minutes)),
          }),
        ]
      : getDateColumns({ ...shared, labels: text, onPick });
    return (
      <>
        <Wheel key={popup.popupKey} columns={columns} />
        {!needsApply && (
          <div className="superui-datepicker__apply">
            <Button size="compact" onClick={handleWheelDone}>{text.done}</Button>
          </div>
        )}
      </>
    );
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
    field.positive && 'superui-datepicker--positive',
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
      <FormValue name={name} value={toPlainDate(value, showTime)} disabled={disabled} />
      {typed.error && (
        <ErrorHint id={errorId}>{typed.error}</ErrorHint>
      )}
      {popup.isOpen && (
        <OutsideFormControl>
          <div {...popup.popupProps} id={popupId} className="superui-datepicker__popover superui-popup" aria-label={text.calendar}>
            {wheelDate && renderWheel(wheelDate)}
            {!isWheel && <CalendarView
              key={popup.popupKey}
              {...limits}
              range={toRange(chosen)}
              isRange={false}
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              months={months}
              monthLayout={monthLayout}
              cellSize={cellSize}
              getDayMark={getDayMark}
              showMonthLists={showMonthLists}
              quickChoices={toRangeChoices(quickChoices)}
              labels={text}
              takesFocus
              onTabOut={showTime || needsApply ? undefined : popup.handleTabOut}
              onPick={({ start }, isClick) => handlePick(start, isClick)}
            />}
            {showTime && !isWheel && (
              <div className="superui-datepicker__time">
                <Timepicker
                  aria-label={text.time}
                  size="compact"
                  format={timeFormat}
                  step={timeStep}
                  value={chosen ? formatTime(getMinutes(chosen), timeFormat) : null}
                  onChange={(time) => {
                    const minutes = parseTime(time ?? '');
                    const day = chosen ?? new Date();
                    if (minutes !== null && isDayAllowed(day, limits)) setChosen(withTime(day, minutes));
                  }}
                />
                {!needsApply && <Button size="compact" onClick={popup.close}>{text.done}</Button>}
              </div>
            )}
            {needsApply && (
              <ApplyBar
                labels={text}
                isReady={chosen !== null || wheelDate !== null}
                onCancel={popup.close}
                onApply={() => {
                  typed.reset();
                  setValue(chosen ?? wheelDate);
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

export { Datepicker };
export default Datepicker;
