import React, { forwardRef, useCallback, useState, useId, useRef, useEffect, useMemo, useSyncExternalStore } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { flushSync } from 'react-dom';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { useField, type PassedFieldProps } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { TypedField } from '../typed-field/TypedField';
import './TimezonePicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TimezonePickerSize = 'compact' | 'default' | 'large';

export interface TimezonePickerProps {
  /** The id of the input, so that a label can point at it. Also inherited from FormControl. */
  id?: string;
  /** The currently selected IANA timezone identifier (e.g. 'America/New_York'). */
  value?: string | null;
  /** Callback fired when a timezone is selected. */
  onChange?: (tz: string | null) => void;
  /**
   * The moment the offsets are for, such as the date of a meeting. Many places change their
   * offset for daylight saving. Defaults to now.
   */
  date?: Date;
  /** The language for the names of time zones, such as `fr`. Without it they are in English. */
  locale?: string;
  /** Shows a button that empties the field. */
  clearable?: boolean;
  /** Words to translate or change. */
  labels?: Partial<TimezonePickerLabels>;
  /** Disables the timezone picker input. Also inherited from FormControl. */
  disabled?: boolean;
  /** Shows the timezone, but nobody can change it. Also inherited from FormControl. */
  readOnly?: boolean;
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

export interface TimezonePickerLabels {
  /** Shown in the empty field. */
  search: string;
  /** Name of the list. */
  options: string;
  /** Shown when nothing fits the search. */
  empty: string;
  /** Name of the button that empties the field. */
  clear: string;
}

export const DEFAULT_TIMEZONE_PICKER_LABELS: TimezonePickerLabels = {
  search: 'Search timezone...',
  options: 'Timezone options',
  empty: 'No timezones found',
  clear: 'Clear the timezone',
};

/* ─── Timezone data ──────────────────────────────────────────────────────────── */

/* The offsets are worked out for a date, because most of these places change theirs during the year. */
const TIMEZONES = [
  { id: 'Pacific/Midway', label: 'Midway Island' },
  { id: 'Pacific/Honolulu', label: 'Hawaii' },
  { id: 'America/Anchorage', label: 'Alaska' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (US)' },
  { id: 'America/Denver', label: 'Mountain Time (US)' },
  { id: 'America/Chicago', label: 'Central Time (US)' },
  { id: 'America/New_York', label: 'Eastern Time (US)' },
  { id: 'America/Caracas', label: 'Caracas' },
  { id: 'America/Halifax', label: 'Atlantic Time (Canada)' },
  { id: 'America/St_Johns', label: 'Newfoundland' },
  { id: 'America/Sao_Paulo', label: 'Sao Paulo' },
  { id: 'Atlantic/South_Georgia', label: 'Mid-Atlantic' },
  { id: 'Atlantic/Azores', label: 'Azores' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Berlin', label: 'Berlin, Frankfurt' },
  { id: 'Europe/Paris', label: 'Paris, Madrid' },
  { id: 'Africa/Cairo', label: 'Cairo' },
  { id: 'Europe/Istanbul', label: 'Istanbul' },
  { id: 'Europe/Moscow', label: 'Moscow' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Kolkata', label: 'Mumbai, Kolkata' },
  { id: 'Asia/Kathmandu', label: 'Kathmandu' },
  { id: 'Asia/Dhaka', label: 'Dhaka' },
  { id: 'Asia/Bangkok', label: 'Bangkok, Jakarta' },
  { id: 'Asia/Shanghai', label: 'Beijing, Shanghai' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Pacific/Noumea', label: 'Noumea' },
  { id: 'Pacific/Auckland', label: 'Auckland' },
];

interface TimezoneEntry {
  id: string;
  label: string;
  /** Written as UTC-05:00. */
  offset: string;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** The offset of a place at one moment, from the browser's own time zone data. */
function getOffset(id: string, time: number) {
  let formatter = formatters.get(id);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', { timeZone: id, timeZoneName: 'longOffset' });
    formatters.set(id, formatter);
  }
  /* GMT-05:00, or only GMT when there is no difference. */
  const name = formatter.formatToParts(time).find((part) => part.type === 'timeZoneName')?.value ?? '';
  const [sign, hours, minutes] = name.match(/[+-]|\d+/g) ?? ['+', '00', '00'];
  return {
    offset: `UTC${sign}${hours}:${minutes}`,
    minutes: (Number(hours) * 60 + Number(minutes)) * (sign === '-' ? -1 : 1),
  };
}

/** The place in the id of a timezone, such as "New York". */
const getPlace = (id: string) => id.split('/').at(-1)?.replace(/_/g, ' ') ?? id;

/** The name of a timezone in a language, with its place: "heure de l’Est nord-américain, New York". */
function getName(id: string, locale: string, time: number) {
  const name = new Intl.DateTimeFormat(locale, { timeZone: id, timeZoneName: 'longGeneric' })
    .formatToParts(time)
    .find((part) => part.type === 'timeZoneName')?.value;
  return [name, getPlace(id)].filter(Boolean).join(', ');
}

/** False for something that isn't a timezone, which the browser refuses. */
function isTimezone(id: string) {
  try {
    return Boolean(new Intl.DateTimeFormat('en-US', { timeZone: id }));
  } catch {
    return false;
  }
}

/** Every timezone with its offset at that moment, from west to east. Also the chosen one, if the list lacks it. */
const getEntries = (time: number, value: string | null, locale?: string): TimezoneEntry[] => {
  const isExtra = value !== null && !TIMEZONES.some(({ id }) => id === value) && isTimezone(value);
  const zones = isExtra ? [...TIMEZONES, { id: value, label: getPlace(value) }] : TIMEZONES;
  return zones
    .map(({ id, label }) => ({ id, label: locale ? getName(id, locale, time) : label, ...getOffset(id, time) }))
    .sort((a, b) => a.minutes - b.minutes);
};

const neverChanges = () => () => undefined;

/** True on the server, and in the browser until it has taken over the server's page. */
const useIsHydrating = () => useSyncExternalStore(neverChanges, () => false, () => true);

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
 * timezone options with UTC offset display. The offsets include daylight saving.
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
    date,
    locale,
    clearable = false,
    labels,
    disabled: disabledProp,
    readOnly: readOnlyProp,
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
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  /* The option the arrow keys are on, or -1. Focus stays in the input. */
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      /* The public ref type says div, but it has always been given the input. */
      const publicNode = node as unknown as HTMLDivElement | null;
      if (typeof ref === 'function') ref(publicNode);
      else if (ref) ref.current = publicNode;
    },
    [ref]
  );
  const activeOptionRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const popover = useTopLayer(listRef, open);

  if (preloading && open) {
    setOpen(false);
    setSearch('');
  }

  /* Without a date it is the moment the list last opened, so it stays right on a page left open. */
  const [now, setNow] = useState(() => Date.now());
  const givenTime = date?.getTime();
  const hasDate = givenTime !== undefined && !Number.isNaN(givenTime);
  const time = hasDate ? givenTime : now;
  const timezones = useMemo(() => getEntries(time, value, locale), [time, value, locale]);

  const selectedEntry = useMemo(
    () => timezones.find((tz) => tz.id === value) ?? null,
    [timezones, value]
  );

  /* The clocks can change between the server's moment and the browser's. So without a date, a
     page from the server starts with the name alone. */
  const isHydrating = useIsHydrating();
  const selectedText =
    selectedEntry &&
    (isHydrating && !hasDate ? selectedEntry.label : `${selectedEntry.label} (${selectedEntry.offset})`);

  const filteredTimezones = useMemo(() => {
    if (!search.trim()) return timezones;
    const query = search.toLowerCase();
    return timezones.filter(
      (tz) =>
        tz.label.toLowerCase().includes(query) ||
        tz.id.toLowerCase().includes(query) ||
        tz.offset.toLowerCase().includes(query)
    );
  }, [search, timezones]);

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
    field.positive && 'superui-timezone-picker--positive',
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
    if (disabled || readOnly || open) return;
    setNow(Date.now());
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
    if (readOnly) return;
    const lastIndex = filteredTimezones.length - 1;

    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openList();
        setActiveIndex(Math.max(timezones.findIndex((tz) => tz.id === value), 0));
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

  const text = { ...DEFAULT_TIMEZONE_PICKER_LABELS, ...labels };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const input = (
    <input
      ref={setInputRef}
      type="text"
      className="superui-timezone-picker__input superui-popup-anchor"
      value={open ? search : selectedText ?? ''}
      placeholder={selectedText ?? text.search}
      disabled={disabled}
      readOnly={readOnly}
      onFocus={openList}
      onClick={openList}
      onKeyDown={handleInputKeyDown}
      onChange={handleChange}
      /* Nothing opens in a read-only field, so it is a plain text field then. */
      {...(!readOnly && {
        role: 'combobox',
        'aria-haspopup': 'listbox',
        'aria-expanded': open,
        'aria-autocomplete': 'list',
        'aria-controls': open ? listId : undefined,
        'aria-activedescendant': open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined,
      } as const)}
      {...rest}
      id={field.id}
      aria-required={given['aria-required'] ?? (field.required || undefined)}
      aria-invalid={field.invalid ? true : given['aria-invalid']}
      aria-describedby={field.describedBy}
    />
  );
  const status = trailingIcon && (
    <span className="superui-timezone-picker__trailing-icon" aria-hidden="true">
      {trailingIcon}
    </span>
  );

  return (
    <div ref={wrapperRef} className={wrapperClasses} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      {clearable || readOnly ? (
        <TypedField
          isTyping
          isReadOnly={readOnly}
          status={status}
          clear={clearable && value !== null && !disabled && !readOnly ? text.clear : undefined}
          onClear={() => {
            onChange?.(null);
            inputRef.current?.focus();
          }}
        >
          {input}
        </TypedField>
      ) : (
        <>
          {input}
          {status}
        </>
      )}
      {open && (
        <div
          ref={listRef}
          id={listId}
          className="superui-timezone-picker__dropdown superui-popup superui-popup--list"
          popover={popover}
          role="listbox"
          aria-label={text.options}
          /* Some browsers make a scrollable list a tab stop */
          tabIndex={-1}
          /* Keeps focus in the input when an option is clicked */
          onMouseDown={(e) => e.preventDefault()}
        >
          {filteredTimezones.length === 0 ? (
            <div className="superui-timezone-picker__empty">{text.empty}</div>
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
