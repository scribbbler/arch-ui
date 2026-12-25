import React, { forwardRef, useState, useId, useRef, useEffect, useMemo } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { flushSync } from 'react-dom';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './TimezonePicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TimezonePickerSize = 'compact' | 'default' | 'large';

export interface TimezonePickerProps {
  /** The currently selected IANA timezone identifier (e.g. 'America/New_York'). */
  value?: string | null;
  /** Callback fired when a timezone is selected. */
  onChange?: (tz: string | null) => void;
  /** Disables the timezone picker input. */
  disabled?: boolean;
  /** Controls the input height, padding, and font size. Defaults to 'default'. */
  size?: TimezonePickerSize;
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

/* ─── Timezone data ──────────────────────────────────────────────────────────── */

interface TimezoneEntry {
  id: string;
  label: string;
  offset: string;
}

const TIMEZONES: TimezoneEntry[] = [
  { id: 'Pacific/Midway', label: 'Midway Island', offset: 'UTC-11:00' },
  { id: 'Pacific/Honolulu', label: 'Hawaii', offset: 'UTC-10:00' },
  { id: 'America/Anchorage', label: 'Alaska', offset: 'UTC-09:00' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (US)', offset: 'UTC-08:00' },
  { id: 'America/Denver', label: 'Mountain Time (US)', offset: 'UTC-07:00' },
  { id: 'America/Chicago', label: 'Central Time (US)', offset: 'UTC-06:00' },
  { id: 'America/New_York', label: 'Eastern Time (US)', offset: 'UTC-05:00' },
  { id: 'America/Caracas', label: 'Caracas', offset: 'UTC-04:30' },
  { id: 'America/Halifax', label: 'Atlantic Time (Canada)', offset: 'UTC-04:00' },
  { id: 'America/St_Johns', label: 'Newfoundland', offset: 'UTC-03:30' },
  { id: 'America/Sao_Paulo', label: 'Sao Paulo', offset: 'UTC-03:00' },
  { id: 'Atlantic/South_Georgia', label: 'Mid-Atlantic', offset: 'UTC-02:00' },
  { id: 'Atlantic/Azores', label: 'Azores', offset: 'UTC-01:00' },
  { id: 'UTC', label: 'UTC', offset: 'UTC+00:00' },
  { id: 'Europe/London', label: 'London', offset: 'UTC+00:00' },
  { id: 'Europe/Berlin', label: 'Berlin, Frankfurt', offset: 'UTC+01:00' },
  { id: 'Europe/Paris', label: 'Paris, Madrid', offset: 'UTC+01:00' },
  { id: 'Africa/Cairo', label: 'Cairo', offset: 'UTC+02:00' },
  { id: 'Europe/Istanbul', label: 'Istanbul', offset: 'UTC+03:00' },
  { id: 'Europe/Moscow', label: 'Moscow', offset: 'UTC+03:00' },
  { id: 'Asia/Dubai', label: 'Dubai', offset: 'UTC+04:00' },
  { id: 'Asia/Kolkata', label: 'Mumbai, Kolkata', offset: 'UTC+05:30' },
  { id: 'Asia/Kathmandu', label: 'Kathmandu', offset: 'UTC+05:45' },
  { id: 'Asia/Dhaka', label: 'Dhaka', offset: 'UTC+06:00' },
  { id: 'Asia/Bangkok', label: 'Bangkok, Jakarta', offset: 'UTC+07:00' },
  { id: 'Asia/Shanghai', label: 'Beijing, Shanghai', offset: 'UTC+08:00' },
  { id: 'Asia/Singapore', label: 'Singapore', offset: 'UTC+08:00' },
  { id: 'Asia/Tokyo', label: 'Tokyo', offset: 'UTC+09:00' },
  { id: 'Australia/Sydney', label: 'Sydney', offset: 'UTC+10:00' },
  { id: 'Pacific/Noumea', label: 'Noumea', offset: 'UTC+11:00' },
  { id: 'Pacific/Auckland', label: 'Auckland', offset: 'UTC+12:00' },
];

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * TimezonePicker
 *
 * A searchable timezone selection dropdown. Renders a filterable list of IANA
 * timezone options with UTC offset display.
 *
 * @example
 * <TimezonePicker
 *   aria-label="Timezone"
 *   value={tz}
 *   onChange={setTz}
 * />
 */
const TimezonePicker = forwardRef<HTMLDivElement, TimezonePickerProps>(function TimezonePicker(
  {
    value = null,
    onChange,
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
  const [search, setSearch] = useState('');
  /* The option the arrow keys are on, or -1. Focus stays in the input. */
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const activeOptionRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const popover = useTopLayer(listRef, open);

  if (preloading && open) {
    setOpen(false);
    setSearch('');
  }

  const selectedEntry = useMemo(
    () => TIMEZONES.find((tz) => tz.id === value) ?? null,
    [value]
  );

  const filteredTimezones = useMemo(() => {
    if (!search.trim()) return TIMEZONES;
    const query = search.toLowerCase();
    return TIMEZONES.filter(
      (tz) =>
        tz.label.toLowerCase().includes(query) ||
        tz.id.toLowerCase().includes(query) ||
        tz.offset.toLowerCase().includes(query)
    );
  }, [search]);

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
    'superui-timezone-picker',
    'superui-popup-scope',
    `superui-timezone-picker--${size}`,
    trailingIcon && 'superui-timezone-picker--has-icon',
    complete && 'superui-timezone-picker--complete',
    incomplete && 'superui-timezone-picker--incomplete',
    loading && 'superui-timezone-picker--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* Close on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  /* Scroll the option the arrow keys are on into view */
  useEffect(() => {
    if (open && activeIndex >= 0) {
      activeOptionRef.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [open, activeIndex]);

  const openList = () => {
    if (disabled || open) return;
    setActiveIndex(-1);
    setOpen(true);
  };

  const closeList = () => {
    setOpen(false);
    setSearch('');
  };

  const handleSelect = (tzId: string) => {
    onChange?.(tzId);
    closeList();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    const lastIndex = filteredTimezones.length - 1;

    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openList();
        setActiveIndex(Math.max(TIMEZONES.findIndex((tz) => tz.id === value), 0));
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        /* Opening swaps the chosen label for an empty search before the character lands. */
        openList();
      }
      return;
    }

    if (e.key === 'Tab') {
      /* The list goes at once, so that a focus trap doesn't take it for the last tab stop. */
      flushSync(closeList);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(Math.min(activeIndex + 1, lastIndex));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(activeIndex < 0 ? lastIndex : Math.max(activeIndex - 1, 0));
    } else if (e.key === 'Enter' && filteredTimezones[activeIndex]) {
      e.preventDefault();
      handleSelect(filteredTimezones[activeIndex].id);
    }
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
      closeList();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setActiveIndex(-1);
    setOpen(true);
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  return (
    <div ref={wrapperRef} className={wrapperClasses} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <input
        ref={ref as React.Ref<HTMLInputElement>}
        type="text"
        className="superui-timezone-picker__input superui-popup-anchor"
        value={open ? search : selectedEntry ? `${selectedEntry.label} (${selectedEntry.offset})` : ''}
        placeholder={selectedEntry ? `${selectedEntry.label} (${selectedEntry.offset})` : 'Search timezone...'}
        disabled={disabled}
        onFocus={openList}
        onClick={openList}
        onKeyDown={handleInputKeyDown}
        onChange={handleChange}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        role="combobox"
        {...rest}
      />
      {trailingIcon && (
        <span className="superui-timezone-picker__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {open && (
        <div
          ref={listRef}
          id={listId}
          className="superui-timezone-picker__dropdown superui-popup superui-popup--list"
          popover={popover}
          role="listbox"
          aria-label="Timezone options"
          /* Some browsers make a scrollable list a tab stop */
          tabIndex={-1}
          /* Keeps focus in the input when an option is clicked */
          onMouseDown={(e) => e.preventDefault()}
        >
          {filteredTimezones.length === 0 ? (
            <div className="superui-timezone-picker__empty">No timezones found</div>
          ) : (
            filteredTimezones.map((tz, index) => {
              const selected = tz.id === value;
              const active = index === activeIndex;
              return (
                <button
                  key={tz.id}
                  ref={active ? activeOptionRef : undefined}
                  id={`${listId}-${index}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  className={[
                    'superui-timezone-picker__option',
                    selected ? 'superui-timezone-picker__option--selected' : '',
                    active ? 'superui-timezone-picker__option--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-selected={selected}
                  onClick={() => handleSelect(tz.id)}
                >
                  <span>{tz.label}</span>
                  <span className="superui-timezone-picker__offset">{tz.offset}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
});

export { TimezonePicker };
export default TimezonePicker;
