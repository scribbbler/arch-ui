import React, { forwardRef, useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { flushSync } from 'react-dom';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './Timepicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TimepickerSize = 'compact' | 'default' | 'large';
export type TimepickerFormat = '12' | '24';

export interface TimepickerProps {
  /** The currently selected time string (e.g. '09:30' or '09:30 AM'). */
  value?: string | null;
  /** Callback fired when a time is selected. */
  onChange?: (time: string | null) => void;
  /** Step interval in minutes between each time slot. Defaults to 30. */
  step?: number;
  /** Whether to show time in 12-hour or 24-hour format. Defaults to '12'. */
  format?: TimepickerFormat;
  /** Placeholder text shown when no time is selected. */
  placeholder?: string;
  /** Disables the timepicker input. */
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

function generateTimeSlots(step: number, format: TimepickerFormat): string[] {
  const slots: string[] = [];
  for (let minutes = 0; minutes < 24 * 60; minutes += step) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (format === '24') {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    } else {
      const period = h < 12 ? 'AM' : 'PM';
      const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
      slots.push(`${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`);
    }
  }
  return slots;
}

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
    value = null,
    onChange,
    step = 30,
    format = '12',
    placeholder = 'Select time',
    disabled = false,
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
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const popover = useTopLayer(listRef, open);

  if (preloading && open) {
    setOpen(false);
  }

  const timeSlots = useMemo(() => generateTimeSlots(step, format), [step, format]);
  /* The option focused on open: the chosen time, or the first */
  const initialIndex = Math.max(value === null ? -1 : timeSlots.indexOf(value), 0);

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

  const handleToggle = () => {
    if (disabled) return;
    if (open) {
      closeList();
    } else {
      setOpen(true);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (open || !['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    setOpen(true);
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    /* Closing puts focus on the input, so Tab moves on from there. The list goes
       at once, so that a focus trap doesn't take it for the last tab stop. */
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

  const handleSelect = (slot: string, isClick: boolean) => {
    onChange?.(slot);
    closeList();
    /* Chosen with the mouse, so the field needs no ring. */
    if (isClick) inputRef.current?.setAttribute('data-typing', '');
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  return (
    <div ref={wrapperRef} className={wrapperClasses} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <input
        ref={setInputRef}
        type="text"
        readOnly
        className="superui-timepicker__input superui-popup-anchor"
        value={value ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleInputKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        {...rest}
      />
      {trailingIcon && (
        <span className="superui-timepicker__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {open && (
        <div
          ref={listRef}
          className="superui-timepicker__dropdown superui-popup superui-popup--list"
          popover={popover}
          role="listbox"
          aria-label="Time options"
          tabIndex={-1}
          onKeyDown={handleListKeyDown}
        >
          {timeSlots.map((slot, index) => {
            const selected = slot === value;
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
                onClick={(e) => handleSelect(slot, e.detail > 0)}
              >
                {slot}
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
