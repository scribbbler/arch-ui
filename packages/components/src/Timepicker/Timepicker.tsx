import React, { forwardRef, useState, useCallback, useId, useRef, useEffect } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { flushSync } from 'react-dom';
import { formatTime, parseTime } from '../date-utils/dates';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { useField, type PassedFieldProps } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useKeptValue } from '../kept-value/useKeptValue';
import { ErrorHint } from '../FormControl';
import { getHourFormat, useLanguage } from '../language/useLanguage';
import { TypedField } from '../typed-field/TypedField';
import { useTypedText, type Reading } from '../typed-field/useTypedText';
import { getNearestTime, getTimeColumns } from '../wheel/columns';
import { Wheel } from '../wheel/Wheel';
import { useWords } from '../Locale/useWords';
import { TIMEPICKER_WORDS, type TimepickerLabels } from './Timepicker.labels';
import './Timepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TimepickerSize = 'compact' | 'default' | 'large';
export type TimepickerFormat = '12' | '24';

export interface TimepickerProps {
  /** The id of the input, so that a label can point at it. Also inherited from FormControl. */
  id?: string;
  /** The currently selected time string (e.g. '09:30' or '09:30 AM'). */
  value?: string | null;
  /** The time at the start, for a field that keeps its own. Use null to start empty. */
  defaultValue?: string | null;
  /** Name of the field in a form. Sends 24 hours, such as 21:30, however people see it. */
  name?: string;
  /** Callback fired when a time is selected. */
  onChange?: (time: string | null) => void;
  /** Step interval in minutes between each time slot. Defaults to 30. */
  step?: number;
  /**
   * Whether to show time in 12-hour or 24-hour format, and to give it to `onChange` that way.
   * Without it, people see what is usual in the language of the page, and `onChange` always gets
   * '09:30 AM'.
   */
  format?: TimepickerFormat;
  /** The earliest time, such as '09:00'. */
  minTime?: string;
  /** The latest time, such as '17:30'. */
  maxTime?: string;
  /** For an end time: the time it starts. The list begins after it and shows how long each choice takes. */
  startTime?: string | null;
  /** 'wheel' shows columns to spin in place of a list, which is quick on a phone. Defaults to 'list'. */
  appearance?: 'list' | 'wheel';
  /** Lets people type a time too. The list then opens from a button in the field. */
  allowTyping?: boolean;
  /** Uses the time control of the device, such as the wheel on a phone. It has no list of its own. */
  deviceControl?: boolean;
  /** Shows the time, but nobody can change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Shows a button that empties the field. */
  clearable?: boolean;
  /** Words to translate or change. */
  labels?: Partial<TimepickerLabels>;
  /** Placeholder text shown when no time is selected. Defaults to text.placeholder, or to an example if people can type. */
  placeholder?: string;
  /** Disables the timepicker input. Also inherited from FormControl. */
  disabled?: boolean;
  /** Controls the input height, padding, and font size. Defaults to 'default'. */
  size?: TimepickerSize;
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

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const DAY = 24 * 60;

/** Reads a time that the app gives, such as '09:30' or '09:30 PM'. */
const toMinutes = (time?: string | null) => (time ? parseTime(time) : null);

/** The times in the list, in minutes, from the first one that is allowed. */
const getSlots = (step: number, first: number, last: number) =>
  Array.from({ length: Math.ceil(DAY / step) }, (_, index) => index * step).filter(
    (minutes) => minutes >= first && minutes <= last
  );

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Timepicker
 *
 * A time selection dropdown that renders a scrollable list of time slots.
 * Supports 12-hour and 24-hour formats with configurable step intervals.
 *
 * @example
 * <Timepicker
 *   aria-label="Meeting time"
 *   value={time}
 *   onChange={setTime}
 *   step={15}
 *   format="12"
 * />
 */
const Timepicker = forwardRef<HTMLDivElement, TimepickerProps>(function Timepicker(
  {
    value: valueProp,
    defaultValue,
    onChange,
    name,
    step = 30,
    format,
    minTime,
    maxTime,
    startTime,
    appearance = 'list',
    allowTyping = false,
    deviceControl = false,
    readOnly: readOnlyProp,
    clearable = false,
    labels,
    placeholder: givenPlaceholder,
    disabled: disabledProp,
    size = 'default',
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    ...rest
  },
  ref
) {
  const given = rest as PassedFieldProps;
  const field = useField({ ...given, disabled: disabledProp, readOnly: readOnlyProp, invalid: given['aria-invalid'] });
  const { disabled, readOnly } = field;
  const [value, setValue, resetValue] = useKeptValue<string | null>(
    /* Without a value and a default value the field stays empty, as it always has. */
    valueProp === undefined && defaultValue === undefined ? null : valueProp,
    defaultValue ?? null,
    onChange,
    null
  );
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const popover = useTopLayer(listRef, open);

  if (preloading && open) {
    setOpen(false);
  }

  const text = useWords('timepicker', TIMEPICKER_WORDS, labels);
  /* What people see follows the page. What the app gets doesn't, or it would change with the reader. */
  const language = useLanguage();
  const shownFormat = format ?? getHourFormat(language);
  const givenFormat = format ?? '12';
  const placeholder = givenPlaceholder ?? (allowTyping ? formatTime(9 * 60, shownFormat) : text.placeholder);
  const errorId = useId();
  const popupId = useId();
  const start = toMinutes(startTime);
  /* One minute after the start at the earliest, because an end time can't be the same. */
  const first = Math.max(toMinutes(minTime) ?? 0, start === null ? 0 : start + 1);
  const last = toMinutes(maxTime) ?? DAY;

  const slots = getSlots(step, first, last);
  /* The option focused on open: the chosen time, or the first. For a typed time that isn't in the
     list, the one after it. */
  const chosen = toMinutes(value);
  const initialIndex = Math.max(chosen === null ? -1 : slots.findIndex((minutes) => minutes >= chosen), 0);

  const isWheel = appearance === 'wheel';
  /* Before people choose, the wheel stands at nine, or as close as it can be. */
  const wheelTime = chosen ?? getNearestTime(9 * 60, { first, last, step });

  const read = (typedText: string): Reading<string> => {
    const minutes = parseTime(typedText);
    if (minutes === null) return { error: text.notATime(formatTime(9 * 60, shownFormat)) };
    if (minutes < first) return { error: text.tooEarly(formatTime(first, shownFormat)) };
    if (minutes > last) return { error: text.tooLate(formatTime(last, shownFormat)) };
    return { value: formatTime(minutes, givenFormat) };
  };
  /* A time that the app writes in its own way stays like that. */
  const show = (time: string) => {
    const minutes = parseTime(time);
    return shownFormat === givenFormat || minutes === null ? time : formatTime(minutes, shownFormat);
  };
  const typed = useTypedText<string>({
    value,
    format: show,
    read,
    onCommit: setValue,
  });
  useFormReset(wrapperRef, () => {
    typed.reset();
    resetValue();
  });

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

  /* Determine trailing icon: loading > complete > incomplete */
  let trailingIcon: React.ReactNode = null;
  if (loading) {
    trailingIcon = <Spinner size="xs" />;
  } else if (complete) {
    trailingIcon = <CheckCircleIcon filled />;
  } else if (incomplete) {
    trailingIcon = <CancelIcon filled />;
  }

  const wrapperClasses = [
    'superui-timepicker',
    'superui-popup-scope',
    `superui-timepicker--${size}`,
    trailingIcon && 'superui-timepicker--has-icon',
    complete && 'superui-timepicker--complete',
    field.positive && 'superui-timepicker--positive',
    incomplete && 'superui-timepicker--incomplete',
    loading && 'superui-timepicker--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* Close on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  /* Focus the chosen time, or the first, each time the list opens */
  useEffect(() => {
    if (open) {
      listRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }
  }, [open]);

  const closeList = () => {
    setOpen(false);
    inputRef.current?.focus();
  };

  const canChange = !disabled && !readOnly;

  const handleToggle = () => {
    if (!canChange) return;
    if (open) {
      closeList();
    } else {
      setOpen(true);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (!canChange) return;
    /* In a field people type in, only the arrows open the list. */
    const keys = allowTyping ? ['ArrowDown', 'ArrowUp'] : ['Enter', ' ', 'ArrowDown', 'ArrowUp'];
    if (!open && keys.includes(e.key)) {
      e.preventDefault();
      setOpen(true);
    } else if (allowTyping) {
      typed.inputProps.onKeyDown(e);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    /* Closing puts focus on the input, so Tab moves on from there. The list goes
       at once, so that a focus trap doesn't take it for the last tab stop. */
    if (isWheel) return;
    if (e.key === 'Tab') {
      flushSync(closeList);
      return;
    }
    const options = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'));
    const current = options.indexOf(document.activeElement as HTMLElement);
    const targets: Record<string, number> = {
      ArrowDown: Math.min(current + 1, options.length - 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: options.length - 1,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    options[targets[e.key]]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    /* Close only the list, not a dialog around it. */
    e.preventDefault();
    e.stopPropagation();
    closeList();
  };

  /* Close when focus moves out in another way than Tab */
  const handleBlur = (e: React.FocusEvent) => {
    if (e.relatedTarget && !wrapperRef.current?.contains(e.relatedTarget)) {
      setOpen(false);
    }
  };

  const handleSelect = (minutes: number, isClick: boolean) => {
    typed.reset();
    /* Done on a wheel that already gave this time changes nothing. */
    if (!isWheel || minutes !== chosen) setValue(formatTime(minutes, givenFormat));
    closeList();
    /* Chosen with the mouse, so the field needs no ring. */
    if (isClick) inputRef.current?.setAttribute('data-typing', '');
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const fieldProps = {
    id: field.id,
    'aria-required': given['aria-required'] ?? (field.required || undefined),
    'aria-invalid': typed.error || field.invalid ? true : given['aria-invalid'],
    'aria-describedby': [field.describedBy, typed.error && errorId].filter(Boolean).join(' ') || undefined,
  };
  const shared = { ref: setInputRef, className: 'superui-timepicker__input superui-popup-anchor', disabled, readOnly };

  const input = deviceControl ? (
    <input
      type="time"
      {...shared}
      /* The browser wants 24 hours here, and shows the time the way the device does. */
      value={chosen === null ? '' : formatTime(chosen, '24')}
      min={first > 0 ? formatTime(first, '24') : undefined}
      max={last < DAY ? formatTime(last, '24') : undefined}
      step={step * 60}
      onChange={(e) => {
        const minutes = parseTime(e.target.value);
        setValue(minutes === null ? null : formatTime(minutes, givenFormat));
      }}
      {...rest}
      {...fieldProps}
    />
  ) : (
    <input
      type="text"
      {...shared}
      readOnly={!allowTyping || readOnly}
      placeholder={placeholder}
      {...(allowTyping ? typed.inputProps : { value: value === null ? '' : show(value) })}
      onClick={allowTyping ? undefined : handleToggle}
      onKeyDown={handleInputKeyDown}
      /* The input opens the list itself, so it is a combobox. A plain text field can't say that it
         is open. In a field people type in, the button says it. */
      {...(!allowTyping && !readOnly && {
        role: 'combobox',
        'aria-haspopup': isWheel ? 'dialog' : 'listbox',
        'aria-expanded': open,
        'aria-controls': open ? popupId : undefined,
      } as const)}
      {...rest}
      {...fieldProps}
    />
  );
  const status = trailingIcon && (
    <span className="superui-timepicker__trailing-icon" aria-hidden="true">
      {trailingIcon}
    </span>
  );

  return (
    <div ref={wrapperRef} className={wrapperClasses} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      {allowTyping || clearable || readOnly ? (
        <TypedField
          isTyping={allowTyping || deviceControl}
          isReadOnly={readOnly}
          status={status}
          clear={clearable && canChange && !typed.isEmpty ? text.clear : undefined}
          onClear={() => {
            typed.reset();
            setValue(null);
            inputRef.current?.focus();
          }}
          opener={
            allowTyping && !deviceControl && canChange
              ? { label: text.open, icon: <ScheduleIcon />, popup: isWheel ? 'dialog' : 'listbox', isOpen: open, onPress: handleToggle }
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
      <FormValue name={name} value={chosen === null ? '' : formatTime(chosen, '24')} disabled={disabled} />
      {typed.error && (
        <ErrorHint id={errorId}>{typed.error}</ErrorHint>
      )}
      {open && (
        <div
          ref={listRef}
          id={popupId}
          className={isWheel ? 'superui-timepicker__wheel superui-popup' : 'superui-timepicker__dropdown superui-popup superui-popup--list'}
          popover={popover}
          role={isWheel ? 'dialog' : 'listbox'}
          aria-label={text.options}
          tabIndex={-1}
          onKeyDown={handleListKeyDown}
        >
          {isWheel && wheelTime !== null && (
            <>
              <Wheel
                columns={getTimeColumns({
                  minutes: wheelTime,
                  first,
                  last,
                  step,
                  format: shownFormat,
                  labels: text,
                  onPick: (minutes) => {
                    typed.reset();
                    setValue(formatTime(minutes, givenFormat));
                  },
                })}
              />
              <Button size="compact" fullWidth onClick={(e) => handleSelect(wheelTime, e.detail > 0)}>{text.done}</Button>
            </>
          )}
          {!isWheel && slots.map((minutes, index) => {
            const slot = formatTime(minutes, shownFormat);
            const selected = minutes === chosen;
            const taken = start === null ? 0 : minutes - start;
            return (
              <button
                key={slot}
                type="button"
                role="option"
                className={[
                  'superui-timepicker__option',
                  selected ? 'superui-timepicker__option--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-selected={selected}
                tabIndex={index === initialIndex ? 0 : -1}
                onClick={(e) => handleSelect(minutes, e.detail > 0)}
              >
                <bdi>{slot}</bdi>
                {taken > 0 && (
                  <bdi className="superui-timepicker__length">
                    {text.length(Math.floor(taken / 60), taken % 60)}
                  </bdi>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

export { Timepicker };
export default Timepicker;
