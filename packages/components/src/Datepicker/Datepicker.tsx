import React, { forwardRef, useState, useCallback, useId, useRef, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import './Datepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type DatepickerSize = 'compact' | 'default' | 'large';

export interface DatepickerProps {
  /** The currently selected date. */
  value?: Date | null;
  /** Callback fired when a date is selected or cleared. */
  onChange?: (date: Date | null) => void;
  /** The earliest selectable date. */
  minDate?: Date;
  /** The latest selectable date. */
  maxDate?: Date;
  /** Placeholder text shown when no date is selected. */
  placeholder?: string;
  /** Disables the datepicker input and prevents opening the calendar. */
  disabled?: boolean;
  /** Controls the input height, padding, and font size. Defaults to 'default'. */
  size?: DatepickerSize;
  /** Date format string used to display the selected date. Defaults to 'MM/DD/YYYY'. */
  formatString?: string;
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

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

function formatDate(date: Date, formatStr: string): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const yyyy = String(date.getFullYear());
  return formatStr.replace('MM', mm).replace('DD', dd).replace('YYYY', yyyy);
}

function isDateDisabled(date: Date, minDate?: Date, maxDate?: Date): boolean {
  if (minDate && date < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) {
    return true;
  }
  if (maxDate && date > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())) {
    return true;
  }
  return false;
}

/** Moves a date by whole months, keeping the day where the month is long enough. */
function addMonths(date: Date, count: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth() + count;
  return new Date(year, month, Math.min(date.getDate(), getDaysInMonth(year, month)));
}

function clampDate(date: Date, minDate?: Date, maxDate?: Date): Date {
  if (minDate && date < minDate) return minDate;
  if (maxDate && date > maxDate) return maxDate;
  return date;
}

/** Gives the date a key moves to, or null when the key isn't for the calendar. */
function getDateForKey(event: React.KeyboardEvent, date: Date, isRtl: boolean): Date | null {
  const addDays = (count: number) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);

  switch (event.key) {
    case 'ArrowLeft':
      return addDays(isRtl ? 1 : -1);
    case 'ArrowRight':
      return addDays(isRtl ? -1 : 1);
    case 'ArrowUp':
      return addDays(-7);
    case 'ArrowDown':
      return addDays(7);
    case 'Home':
      return addDays(-date.getDay());
    case 'End':
      return addDays(6 - date.getDay());
    case 'PageUp':
      return addMonths(date, event.shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(date, event.shiftKey ? 12 : 1);
    default:
      return null;
  }
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Datepicker
 *
 * A date selection input that displays a calendar grid popover on click, Enter,
 * Space, or an up or down arrow. Supports min/max date constraints, multiple
 * sizes, and custom date formatting.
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
    value = null,
    onChange,
    minDate,
    maxDate,
    placeholder = 'Select date',
    disabled = false,
    size = 'default',
    formatString = 'MM/DD/YYYY',
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    ...rest
  },
  ref
) {
  const [open, setOpen] = useState(false);
  /* The one day that can be tabbed to. The calendar shows its month. */
  const [activeDate, setActiveDate] = useState(() => value ?? new Date());
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const activeDayRef = useRef<HTMLButtonElement>(null);
  const shouldFocusDayRef = useRef(false);
  const labelId = useId();
  const popover = useTopLayer(popoverRef, open);
  const viewMonth = activeDate.getMonth();
  const viewYear = activeDate.getFullYear();

  if (preloading && open) {
    setOpen(false);
  }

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
    trailingIcon = (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
    );
  } else if (incomplete) {
    trailingIcon = (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z" />
      </svg>
    );
  }

  const wrapperClasses = [
    'arch-datepicker',
    'arch-popup-scope',
    `arch-datepicker--${size}`,
    complete && 'arch-datepicker--complete',
    incomplete && 'arch-datepicker--incomplete',
    loading && 'arch-datepicker--loading',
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

  /* Focus the active day after opening, or after a key moves it */
  useEffect(() => {
    if (!open || !shouldFocusDayRef.current) return;
    shouldFocusDayRef.current = false;
    const day = activeDayRef.current;
    (day && !day.disabled ? day : popoverRef.current)?.focus();
  }, [open, activeDate]);

  const openCalendar = () => {
    shouldFocusDayRef.current = true;
    /* A new object, so that focus also moves when the calendar is already open. */
    setActiveDate(new Date(clampDate(value ?? new Date(), minDate, maxDate)));
    setOpen(true);
  };

  /* Prefers a selectable day, but still shows months that have none. */
  const showMonth = (offset: number) => {
    const next = addMonths(activeDate, offset);
    const allowed = clampDate(next, minDate, maxDate);
    setActiveDate(
      allowed.getMonth() === next.getMonth() && allowed.getFullYear() === next.getFullYear()
        ? allowed
        : next
    );
  };

  const closeCalendar = () => {
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleToggle = () => {
    if (disabled) return;
    if (open) {
      closeCalendar();
    } else {
      openCalendar();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    openCalendar();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    /* Close only the calendar, not a dialog around it. */
    e.preventDefault();
    e.stopPropagation();
    closeCalendar();
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    /* The day is the last tab stop. Closing puts focus on the input, so Tab moves
       on from there. The calendar goes at once, so that a focus trap doesn't take
       it for the last tab stop. */
    if (e.key === 'Tab' && !e.shiftKey) {
      flushSync(closeCalendar);
      return;
    }
    const isRtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const next = getDateForKey(e, activeDate, isRtl);
    if (!next) return;
    e.preventDefault();
    shouldFocusDayRef.current = true;
    setActiveDate(clampDate(next, minDate, maxDate));
  };

  /* Close when focus moves out in another way */
  const handleBlur = (e: React.FocusEvent) => {
    if (e.relatedTarget && !wrapperRef.current?.contains(e.relatedTarget)) {
      setOpen(false);
    }
  };

  const handleDayClick = (day: Date) => {
    if (isDateDisabled(day, minDate, maxDate)) return;
    onChange?.(day);
    closeCalendar();
  };

  /* Six weeks, starting on the Sunday on or before the 1st */
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const weeks = Array.from({ length: 6 }, (_, week) =>
    WEEKDAYS.map((_, weekday) => new Date(viewYear, viewMonth, 1 - firstDay + week * 7 + weekday))
  );

  const renderDay = (day: Date) => {
    const outside = day.getMonth() !== viewMonth;
    const selected = !outside && value ? isSameDay(day, value) : false;
    const today = !outside && isToday(day);
    const active = !outside && isSameDay(day, activeDate);
    const dayClasses = [
      'arch-datepicker__day',
      outside && 'arch-datepicker__day--outside',
      today && 'arch-datepicker__day--today',
      selected && 'arch-datepicker__day--selected',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        key={day.toDateString()}
        className="arch-datepicker__cell"
        role="gridcell"
        aria-selected={selected}
      >
        <button
          ref={active ? activeDayRef : undefined}
          type="button"
          className={dayClasses}
          disabled={isDateDisabled(day, minDate, maxDate)}
          onClick={() => handleDayClick(day)}
          aria-current={today ? 'date' : undefined}
          tabIndex={active ? 0 : -1}
        >
          {day.getDate()}
        </button>
      </div>
    );
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height="48px" />;
  }

  return (
    <div ref={wrapperRef} className={wrapperClasses} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <input
        ref={setInputRef}
        type="text"
        readOnly
        className="arch-datepicker__input arch-popup-anchor"
        value={value ? formatDate(value, formatString) : ''}
        placeholder={placeholder}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleInputKeyDown}
        aria-haspopup="dialog"
        aria-expanded={open}
        {...rest}
      />
      {trailingIcon && (
        <span className="arch-datepicker__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {open && (
        <div
          ref={popoverRef}
          className="arch-datepicker__popover arch-popup"
          popover={popover}
          role="dialog"
          aria-label="Calendar"
          tabIndex={-1}
        >
          <div className="arch-datepicker__header">
            <button
              type="button"
              className="arch-datepicker__nav-btn"
              onClick={() => showMonth(-1)}
              aria-label="Previous month"
            >
              &#8249;
            </button>
            <span id={labelId} className="arch-datepicker__header-label" aria-live="polite">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              className="arch-datepicker__nav-btn"
              onClick={() => showMonth(1)}
              aria-label="Next month"
            >
              &#8250;
            </button>
          </div>
          <div
            className="arch-datepicker__grid"
            role="grid"
            aria-labelledby={labelId}
            onKeyDown={handleGridKeyDown}
          >
            <div className="arch-datepicker__weekdays" role="row">
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="arch-datepicker__weekday" role="columnheader">
                  {wd}
                </span>
              ))}
            </div>
            {weeks.map((week) => (
              <div key={week[0].toDateString()} className="arch-datepicker__week" role="row">
                {week.map(renderDay)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

export { Datepicker };
export default Datepicker;
