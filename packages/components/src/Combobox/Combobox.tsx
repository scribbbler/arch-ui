import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { Portal } from '../Portal';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useTopLayer } from '../top-layer/useTopLayer';
import { Tag } from '../Tag';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './Combobox.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type ComboboxSize = 'mini' | 'compact' | 'default' | 'large';

export interface ComboboxOption {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  /** The list of selectable options. */
  options: ComboboxOption[];
  /** The currently selected option id(s). */
  value?: string | string[];
  /** Called when the selection changes. */
  onChange?: (value: string | string[]) => void;
  /** Called when the search input text changes. */
  onInputChange?: (inputValue: string) => void;
  /** Controlled search text value. */
  inputValue?: string;
  /** Enables multi-select mode. Defaults to false. */
  multi?: boolean;
  /** Allows creating new options. Defaults to false. */
  creatable?: boolean;
  /** Called when a new option is created. */
  onCreate?: (value: string) => void;
  /** Shows a clear button. Defaults to true. */
  clearable?: boolean;
  /** Allows typing to filter options. Defaults to true. */
  searchable?: boolean;
  /** Disables the combobox. */
  disabled?: boolean;
  /** Placeholder text. Defaults to 'Select...'. */
  placeholder?: string;
  /** Size variant. Defaults to 'default'. */
  size?: ComboboxSize;
  /** Shows a positive (success) border style. */
  positive?: boolean;
  /** Shows an error border style. */
  error?: boolean;
  /** Additional CSS class names. */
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

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  mini: 'var(--size-control-xsmall)',
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/* ─── Component ───────────────────────────────────────────────────────────────── */

/**
 * Combobox
 *
 * A searchable dropdown select for complex use cases. Supports single and
 * multi-select, creatable options, and full keyboard navigation.
 *
 * @example
 * <Combobox
 *   options={[{ id: 'us', label: 'United States' }, { id: 'ca', label: 'Canada' }]}
 *   value={selected}
 *   onChange={setSelected}
 *   inputValue={search}
 *   onInputChange={setSearch}
 * />
 */
const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(function Combobox(
  {
    options = [],
    value,
    onChange,
    onInputChange,
    inputValue = '',
    multi = false,
    creatable = false,
    onCreate,
    clearable = true,
    searchable = true,
    disabled = false,
    placeholder = 'Select...',
    size = 'default',
    positive = false,
    error = false,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
  },
  ref
) {
  const listboxId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useFieldFocus(inputRef);
  const controlRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const popover = useTopLayer(listboxRef, isOpen);

  const [isFocused, setIsFocused] = useState(false);

  /* The skeleton replaces the input, which then can't report that it lost focus. */
  if (preloading && (isOpen || isFocused)) {
    setIsOpen(false);
    setFocusedIndex(-1);
    setIsFocused(false);
  }

  /* ── Derived values ──────────────────────────────────────────────────── */

  const selectedIds: string[] = Array.isArray(value)
    ? value
    : value != null && value !== ''
      ? [value]
      : [];

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(inputValue.toLowerCase())
  );

  const showCreateOption =
    creatable &&
    inputValue.trim() !== '' &&
    !options.some(
      (opt) => opt.label.toLowerCase() === inputValue.trim().toLowerCase()
    );

  const totalItems = filteredOptions.length + (showCreateOption ? 1 : 0);

  /* ── Positioning ─────────────────────────────────────────────────────── */

  const updateDropdownPosition = useCallback(() => {
    if (!controlRef.current) return;
    const rect = controlRef.current.getBoundingClientRect();
    const top = rect.bottom + window.scrollY;
    const left = rect.left + window.scrollX;
    const { width } = rect;
    setDropdownStyle((prev) =>
      prev.top === top && prev.left === left && prev.width === width
        ? prev
        : { top, left, width }
    );
  }, []);

  /* Runs after every render: tags can wrap and make the control taller. */
  useLayoutEffect(() => {
    if (isOpen && !popover) updateDropdownPosition();
  });

  useEffect(() => {
    if (isOpen && !popover) {
      window.addEventListener('scroll', updateDropdownPosition, true);
      window.addEventListener('resize', updateDropdownPosition);
      return () => {
        window.removeEventListener('scroll', updateDropdownPosition, true);
        window.removeEventListener('resize', updateDropdownPosition);
      };
    }
    return undefined;
  }, [isOpen, popover, updateDropdownPosition]);

  /* ── Open / close ────────────────────────────────────────────────────── */

  const open = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setFocusedIndex(-1);
  }, [disabled]);

  const close = useCallback(() => {
    setIsOpen(false);
    setFocusedIndex(-1);
  }, []);

  /* Close when focus moves out in another way than Tab */
  const handleBlur = (e: React.FocusEvent) => {
    const target = e.relatedTarget;
    if (
      target &&
      !controlRef.current?.contains(target) &&
      !listboxRef.current?.contains(target)
    ) {
      close();
    }
  };

  /* Click outside to close */
  useEffect(() => {
    if (!isOpen) return undefined;
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        controlRef.current?.contains(target) ||
        listboxRef.current?.contains(target)
      ) {
        return;
      }
      close();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, close]);

  /* ── Selection handlers ──────────────────────────────────────────────── */

  const selectOption = useCallback(
    (optionId: string) => {
      if (multi) {
        const current = selectedIds;
        const next = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        onChange?.(next);
      } else {
        onChange?.(optionId);
        close();
      }
      onInputChange?.('');
      inputRef.current?.focus();
    },
    [multi, selectedIds, onChange, onInputChange, close]
  );

  const handleCreate = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed && onCreate) {
      onCreate(trimmed);
      onInputChange?.('');
      if (!multi) close();
      inputRef.current?.focus();
    }
  }, [inputValue, onCreate, onInputChange, multi, close]);

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.(multi ? [] : '');
      onInputChange?.('');
      inputRef.current?.focus();
    },
    [onChange, onInputChange, multi]
  );

  const handleRemoveTag = useCallback(
    (optionId: string) => {
      const next = selectedIds.filter((id) => id !== optionId);
      onChange?.(multi ? next : next[0] ?? '');
    },
    [selectedIds, onChange, multi]
  );

  /* ── Keyboard navigation ─────────────────────────────────────────────── */

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;
      /* Clicked first, then used with the keys: from here the ring is needed. */
      if (!searchable) inputRef.current?.removeAttribute('data-typing');

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault();
          if (!isOpen) {
            open();
            return;
          }
          setFocusedIndex((prev) => {
            let next = prev + 1;
            /* Skip disabled options */
            while (
              next < filteredOptions.length &&
              filteredOptions[next]?.disabled
            ) {
              next++;
            }
            return next < totalItems ? next : prev;
          });
          break;
        }
        case 'ArrowUp': {
          e.preventDefault();
          if (!isOpen) return;
          setFocusedIndex((prev) => {
            let next = prev - 1;
            while (next >= 0 && filteredOptions[next]?.disabled) {
              next--;
            }
            return next >= 0 ? next : prev;
          });
          break;
        }
        case 'Enter': {
          e.preventDefault();
          if (!isOpen) {
            open();
            return;
          }
          if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
            const opt = filteredOptions[focusedIndex];
            if (!opt.disabled) {
              selectOption(opt.id);
            }
          } else if (
            showCreateOption &&
            focusedIndex === filteredOptions.length
          ) {
            handleCreate();
          }
          break;
        }
        case 'Escape': {
          if (!isOpen) return;
          e.preventDefault();
          /* Close only the list, not a dialog around it. */
          e.stopPropagation();
          close();
          break;
        }
        case 'Tab': {
          close();
          break;
        }
        case 'Backspace': {
          if (multi && inputValue === '' && selectedIds.length > 0) {
            handleRemoveTag(selectedIds[selectedIds.length - 1]);
          }
          break;
        }
        default:
          break;
      }
    },
    [
      disabled,
      isOpen,
      open,
      close,
      focusedIndex,
      filteredOptions,
      totalItems,
      selectOption,
      showCreateOption,
      handleCreate,
      multi,
      inputValue,
      selectedIds,
      handleRemoveTag,
      searchable,
    ]
  );

  /* ── Scroll focused option into view ─────────────────────────────────── */

  useEffect(() => {
    if (focusedIndex < 0 || !listboxRef.current) return;
    const el = listboxRef.current.children[focusedIndex] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [focusedIndex]);

  /* ── Input change ────────────────────────────────────────────────────── */

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onInputChange?.(e.target.value);
      if (!isOpen) open();
      setFocusedIndex(-1);
    },
    [onInputChange, isOpen, open]
  );

  /* ── Focus management ────────────────────────────────────────────────── */

  const handleControlClick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.focus();
    /* Without a search field, the script only counts a click on the input itself. */
    if (!searchable) inputRef.current?.setAttribute('data-typing', '');
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [disabled, searchable, isOpen, open, close]);

  /* ── Build class names ───────────────────────────────────────────────── */

  /* Determine trailing state icon: loading > complete > incomplete */
  let stateIcon: React.ReactNode = null;
  if (loading) {
    stateIcon = <Spinner size="xs" />;
  } else if (complete) {
    stateIcon = <CheckCircleIcon filled />;
  } else if (incomplete) {
    stateIcon = <CancelIcon filled />;
  }

  const rootClasses = [
    'superui-combobox',
    'superui-popup-scope',
    `superui-combobox--${size}`,
    complete && 'superui-combobox--complete',
    incomplete && 'superui-combobox--incomplete',
    loading && 'superui-combobox--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const controlClasses = [
    'superui-combobox__control',
    'superui-popup-anchor',
    isFocused && 'superui-combobox__control--focused',
    isOpen && 'superui-combobox__control--open',
    error && 'superui-combobox__control--error',
    positive && !error && 'superui-combobox__control--positive',
    disabled && 'superui-combobox__control--disabled',
  ]
    .filter(Boolean)
    .join(' ');

  /* ── Focused option id for aria-activedescendant ─────────────────────── */

  const focusedOptionId =
    focusedIndex >= 0 ? `${listboxId}-option-${focusedIndex}` : undefined;

  const hasValue = selectedIds.length > 0;

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const listbox = (
    <ul
      ref={listboxRef}
      id={listboxId}
      role="listbox"
      aria-multiselectable={multi || undefined}
      /* Some browsers make a scrollable list a tab stop */
      tabIndex={-1}
      /* Keeps focus in the input when the list is clicked */
      onMouseDown={(e) => e.preventDefault()}
      className={`superui-combobox__listbox superui-combobox__listbox--${size} superui-popup superui-popup--list`}
      popover={popover}
      style={popover ? undefined : dropdownStyle}
    >
      {filteredOptions.map((opt, index) => {
        const isSelected = selectedIds.includes(opt.id);
        const isFocusedOpt = index === focusedIndex;
        const optClasses = [
          'superui-combobox__option',
          isFocusedOpt && 'superui-combobox__option--focused',
          isSelected && 'superui-combobox__option--selected',
          opt.disabled && 'superui-combobox__option--disabled',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <li
            key={opt.id}
            id={`${listboxId}-option-${index}`}
            role="option"
            aria-selected={isSelected}
            aria-disabled={opt.disabled || undefined}
            className={optClasses}
            onMouseDown={(e) => {
              e.preventDefault();
              if (!opt.disabled) selectOption(opt.id);
            }}
            onMouseEnter={() => {
              if (!opt.disabled) setFocusedIndex(index);
            }}
          >
            {opt.label}
          </li>
        );
      })}

      {showCreateOption && (
        <li
          id={`${listboxId}-option-${filteredOptions.length}`}
          role="option"
          aria-selected={false}
          className={[
            'superui-combobox__option',
            'superui-combobox__option--create',
            focusedIndex === filteredOptions.length &&
              'superui-combobox__option--focused',
          ]
            .filter(Boolean)
            .join(' ')}
          onMouseDown={(e) => {
            e.preventDefault();
            handleCreate();
          }}
          onMouseEnter={() =>
            setFocusedIndex(filteredOptions.length)
          }
        >
          Create &ldquo;{inputValue.trim()}&rdquo;
        </li>
      )}

      {filteredOptions.length === 0 && !showCreateOption && (
        <li className="superui-combobox__empty" aria-live="polite">
          No options
        </li>
      )}
    </ul>
  );

  return (
    <div ref={ref} className={rootClasses} onBlur={handleBlur}>
      {/* Control area */}
      <div
        ref={controlRef}
        className={controlClasses}
        onClick={handleControlClick}
      >
        {/* Multi-select tags */}
        {multi &&
          selectedIds.map((id) => {
            const opt = options.find((o) => o.id === id);
            return opt ? (
              <Tag
                key={id}
                variant="neutral"
                onRemove={
                  disabled ? undefined : () => handleRemoveTag(id)
                }
              >
                {opt.label}
              </Tag>
            ) : null;
          })}

        {/* Input */}
        <input
          ref={inputRef}
          id={inputId}
          className="superui-combobox__input"
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={isOpen ? focusedOptionId : undefined}
          placeholder={hasValue && !multi ? undefined : placeholder}
          value={
            !multi && hasValue && !isFocused && inputValue === ''
              ? options.find((o) => o.id === selectedIds[0])?.label ?? ''
              : inputValue
          }
          disabled={disabled}
          readOnly={!searchable}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
            if (!multi && hasValue && inputValue === '') {
              onInputChange?.('');
            }
          }}
          onBlur={() => setIsFocused(false)}
        />

        {/* Icons */}
        <span className="superui-combobox__icons">
          {stateIcon && (
            <span className="superui-combobox__trailing-icon" aria-hidden="true">
              {stateIcon}
            </span>
          )}
          {clearable && hasValue && !disabled && (
            <button
              type="button"
              className="superui-combobox__clear-btn"
              aria-label="Clear selection"
              tabIndex={-1}
              onClick={handleClear}
            >
              <CloseIcon />
            </button>
          )}
          <span className="superui-combobox__chevron">
            <KeyboardArrowDownIcon />
          </span>
        </span>
      </div>

      {/* The top layer needs no Portal. Other browsers do, so that overlays don't cut the
          list off. */}
      {isOpen && (popover ? listbox : <Portal>{listbox}</Portal>)}
    </div>
  );
});

export { Combobox };
export default Combobox;
