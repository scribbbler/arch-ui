import React, { forwardRef, useCallback, useState, useId, useRef, useEffect, useMemo, useSyncExternalStore } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { flushSync } from 'react-dom';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { useField, type PassedFieldProps } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useFormReset } from '../field/useFormReset';
import { useKeptValue } from '../kept-value/useKeptValue';
import { useLanguage } from '../language/useLanguage';
import { TypedField } from '../typed-field/TypedField';
import { getChosen, getEntries, getNewId, type TimezoneEntry, type TimezoneList } from './zones';
import './TimezonePicker.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type TimezonePickerSize = 'compact' | 'default' | 'large';

export interface TimezonePickerProps {
  /** The id of the input, so that a label can point at it. Also inherited from FormControl. */
  id?: string;
  /** The currently selected IANA timezone identifier (e.g. 'America/New_York'). */
  value?: string | null;
  /** The timezone at the start, for a field that keeps its own. Use null to start empty. */
  defaultValue?: string | null;
  /** Callback fired when a timezone is selected. */
  onChange?: (tz: string | null) => void;
  /**
   * The moment the offsets are for, such as the date of a meeting. Many places change their
   * offset for daylight saving. Defaults to now.
   */
  date?: Date;
  /**
   * What is in the list: 'common' has the 31 that people use most, and 'all' has every timezone.
   * Or give your own ids, with a label if you like. Defaults to 'common'.
   */
  zones?: TimezoneList;
  /** Shows the short name too, such as EST, for places that have one. Defaults to false. */
  showShortNames?: boolean;
  /** The language for the names of time zones, such as `fr`. Defaults to the `lang` of the page. */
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

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** "EST, UTC-05:00", or the offset alone. */
const getDetail = ({ shortName, offset }: TimezoneEntry) => (shortName ? `${shortName}, ${offset}` : offset);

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
    value: valueProp,
    defaultValue,
    onChange,
    date,
    zones = 'common',
    showShortNames = false,
    locale: givenLocale,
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
  const [keptValue, setValue, resetValue] = useKeptValue<string | null>(
    /* Without a value and a default value the field stays empty, as it always has. */
    valueProp === undefined && defaultValue === undefined ? null : valueProp,
    defaultValue ?? null,
    onChange,
    null
  );
  /* An app can still have the older spelling of a place, such as Calcutta. */
  const value = keptValue === null ? null : getNewId(keptValue);
  const field = useField({ ...given, disabled: disabledProp, readOnly: readOnlyProp, invalid: given['aria-invalid'] });
  const { disabled, readOnly } = field;
  const language = useLanguage(givenLocale);
  /* An English page gets our own short names, such as Eastern Time (US). */
  const locale = givenLocale ?? (/^en\b/i.test(language) ? undefined : language);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  /* The option the arrow keys are on, or -1. Focus stays in the input. */
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  useFormReset(wrapperRef, resetValue);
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
  /* A list written in the props is a new one each time. */
  const zonesKey = JSON.stringify(zones);
  const getList = useCallback(
    () => getEntries(JSON.parse(zonesKey) as TimezoneList, value, { time, locale, hasShortNames: showShortNames }),
    [zonesKey, value, time, locale, showShortNames]
  );
  /* The whole list only when people see it. Every timezone of the world takes a moment. */
  const timezones = useMemo(() => (open ? getList() : []), [open, getList]);
  const selectedEntry = useMemo(
    () => getChosen(JSON.parse(zonesKey) as TimezoneList, value, { time, locale, hasShortNames: showShortNames }),
    [zonesKey, value, time, locale, showShortNames]
  );

  /* The clocks can change between the server's moment and the browser's. So without a date, a
     page from the server starts with the name alone. */
  const isHydrating = useIsHydrating();
  const selectedText =
    selectedEntry &&
    (isHydrating && !hasDate ? selectedEntry.label : `${selectedEntry.label} (${getDetail(selectedEntry)})`);

  const filteredTimezones = useMemo(() => {
    if (!search.trim()) return timezones;
    const query = search.toLowerCase();
    return timezones.filter(
      (tz) =>
        tz.label.toLowerCase().includes(query) ||
        tz.id.toLowerCase().includes(query) ||
        getDetail(tz).toLowerCase().includes(query)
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

  /* The list opens at the chosen zone, which can be far down */
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const chosen = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list && chosen) list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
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
    setValue(tzId);
    closeList();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly) return;
    const lastIndex = filteredTimezones.length - 1;

    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openList();
        setActiveIndex(Math.max(getList().findIndex((tz) => tz.id === value), 0));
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
            setValue(null);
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
                  <span className="superui-timezone-picker__offset">{getDetail(tz)}</span>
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
