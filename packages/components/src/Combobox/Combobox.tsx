import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { useAnnouncer } from '../announcer';
import { useField } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { Portal } from '../Portal';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { Tag } from '../Tag';
import { useTopLayer } from '../top-layer/useTopLayer';
import { defaultComboboxLabels, type ComboboxLabels } from './Combobox.labels';
import {
  filterByLabel,
  groupOptions,
  simplify,
  takeOptions,
  type ComboboxOption,
} from './comboboxOptions';
import './Combobox.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type { ComboboxOption } from './comboboxOptions';
export type ComboboxSize = 'mini' | 'compact' | 'default' | 'large';

export interface ComboboxProps {
  /** The list of selectable options. */
  options: ComboboxOption[];
  /** The currently selected option id(s). Leave it out to let the field keep them. */
  value?: string | string[];
  /** The option id(s) selected at first, when value is not passed. */
  defaultValue?: string | string[];
  /** Called when the selection changes. */
  onChange?: (value: string | string[]) => void;
  /** Called when the search input text changes. */
  onInputChange?: (inputValue: string) => void;
  /** Controlled search text value. Leave it out to let the field keep it. */
  inputValue?: string;
  /**
   * Hides options that don't fit the typed text. Set false when the server has already done
   * that. Defaults to true.
   */
  filterOptions?: boolean;
  /** Enables multi-select mode. Defaults to false. */
  multi?: boolean;
  /** Lets people add something that is not in the list. Defaults to false. */
  creatable?: boolean;
  /** Called with the new text. Without it, the text itself becomes the value. */
  onCreate?: (value: string) => void;
  /** Shows a clear button. Defaults to true. */
  clearable?: boolean;
  /** Allows typing to filter options. Defaults to true. */
  searchable?: boolean;
  /** Disables the combobox. Also inherited from FormControl. */
  disabled?: boolean;
  /** People can read and copy the choice, but not change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Marks the field as required. Also inherited from FormControl. */
  required?: boolean;
  /** Placeholder text. Defaults to 'Select...'. */
  placeholder?: string;
  /** Size variant. Defaults to 'default'. */
  size?: ComboboxSize;
  /** Shows a positive (success) border style. Also inherited from FormControl. */
  positive?: boolean;
  /** Shows an error border style. Also inherited from FormControl. */
  error?: boolean;
  /** Additional CSS class names. */
  className?: string;
  /** Shows a green checkmark trailing icon indicating a complete/valid field. */
  complete?: boolean;
  /** Shows a red X trailing icon indicating an incomplete/invalid field. */
  incomplete?: boolean;
  /** Shows a Spinner trailing icon indicating the field is loading. */
  loading?: boolean;
  /** Shown in the list when the options could not be loaded. */
  loadError?: string;
  /** Renders a Skeleton placeholder instead of the component. */
  preloading?: boolean;
  /** Name of the field in a form. Sends the id of each choice. */
  name?: string;
  /** Id of the input. Inherited from FormControl. */
  id?: string;
  /** Names the field when there is no visible label. */
  'aria-label'?: string;
  /** Id of a text that names the field. */
  'aria-labelledby'?: string;
  /** Id of a text that explains the field. Inherited from FormControl. */
  'aria-describedby'?: string;
  /** The words it shows and says. */
  labels?: Partial<ComboboxLabels>;
}

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  mini: 'var(--size-control-xsmall)',
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/** How many options are added to the page at a time. */
const STEP = 100;
/** More options are added when this much of the list is left below. */
const NEAR_END = 400;
/** How far Page Up and Page Down go. */
const PAGE = 10;
/** A pause, so the number of options doesn't talk over the letters. */
const SAID_AFTER = 800;
/** The row for something new. An option can't have this id by accident. */
const CREATE = '\0create';

const toIds = (value?: string | string[]) =>
  Array.isArray(value) ? value : value ? [value] : [];

/* ─── Component ───────────────────────────────────────────────────────────────── */

/**
 * Combobox
 *
 * A field with a list to search and choose from. Takes one choice or several, groups,
 * pictures, and things that are not in the list.
 *
 * @example
 * <Combobox
 *   options={[{ id: 'stoneware', label: 'Stoneware' }, { id: 'porcelain', label: 'Porcelain' }]}
 *   value={clay}
 *   onChange={setClay}
 * />
 */
const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(function Combobox(
  {
    options = [],
    value: valueProp,
    defaultValue,
    onChange,
    onInputChange,
    inputValue: inputValueProp,
    filterOptions = true,
    multi = false,
    creatable = false,
    onCreate,
    clearable = true,
    searchable = true,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    placeholder = 'Select...',
    size = 'default',
    positive: positiveProp = false,
    error: errorProp = false,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    loadError,
    preloading = false,
    name,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    labels: labelsProp,
  },
  ref
) {
  const labels = { ...defaultComboboxLabels, ...labelsProp };
  const field = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    invalid: errorProp || undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });
  const { disabled, readOnly, positive, invalid: error, labelledBy } = field;
  const isFixed = disabled || readOnly;

  const listboxId = useId();
  const ownId = useId();
  const inputId = field.id ?? ownId;
  const inputRef = useRef<HTMLInputElement>(null);
  useFieldFocus(inputRef);
  const controlRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  /* The option that the arrow keys or the mouse are on, by id: the list can change. */
  const [activeId, setActiveId] = useState<string>();
  const [limit, setLimit] = useState(STEP);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const popover = useTopLayer(listboxRef, isOpen);
  const announce = useAnnouncer();

  const [isFocused, setIsFocused] = useState(false);

  /* The skeleton replaces the input, which then can't report that it lost focus. */
  if (preloading && (isOpen || isFocused)) {
    setIsOpen(false);
    setActiveId(undefined);
    setIsFocused(false);
  }
  if (isOpen && isFixed) setIsOpen(false);

  /* ── Values ──────────────────────────────────────────────────────────── */

  const [ownValue, setOwnValue] = useState(defaultValue);
  const [ownText, setOwnText] = useState('');
  const isControlled = valueProp !== undefined;
  const [wasControlled, setWasControlled] = useState(isControlled);
  /* An app that sets the value to undefined wants the field empty. */
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled);
    if (!isControlled) setOwnValue(undefined);
  }

  const selectedIds = toIds(isControlled ? valueProp : ownValue);
  const hasValue = selectedIds.length > 0;
  const text = inputValueProp ?? ownText;

  const choose = (next: string | string[]) => {
    setOwnValue(next);
    onChange?.(next);
  };

  const changeText = (next: string) => {
    setOwnText(next);
    onInputChange?.(next);
  };

  /* A choice keeps its label when a search takes its option out of the list. */
  const knownOptions = useRef(new Map<string, ComboboxOption>());
  const findOption = (id: string): ComboboxOption | undefined =>
    options.find((option) => option.id === id) ??
    knownOptions.current.get(id) ??
    (creatable ? { id, label: id } : undefined);
  useLayoutEffect(() => {
    selectedIds.forEach((id) => {
      const option = options.find((item) => item.id === id);
      if (option) knownOptions.current.set(id, option);
    });
  });

  /* ── Options ─────────────────────────────────────────────────────────── */

  const groups = useMemo(
    () => groupOptions(filterOptions ? filterByLabel(options, text) : options),
    [options, text, filterOptions]
  );
  const shown = useMemo(() => groups.flatMap((group) => group.options), [groups]);

  const trimmed = text.trim();
  const sameOption = trimmed
    ? options.find((option) => simplify(option.label) === simplify(trimmed))
    : undefined;
  const showCreateOption = creatable && trimmed !== '' && !sameOption;

  /* Everything the arrow keys can go to, from top to bottom. */
  const reachable = [
    ...shown.filter((option) => !option.disabled).map((option) => option.id),
    ...(showCreateOption ? [CREATE] : []),
  ];
  const active = activeId !== undefined && reachable.includes(activeId) ? activeId : undefined;
  const indexOf = (id?: string) => shown.findIndex((option) => option.id === id);
  const selectedIndex = multi ? -1 : indexOf(selectedIds[0]);
  const renderedCount = Math.max(
    limit,
    /* All of them, to get to the last row. */
    active === CREATE ? shown.length : indexOf(active) + PAGE,
    selectedIndex + PAGE
  );
  const isCut = renderedCount < shown.length;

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

  const open = () => {
    if (isFixed) return;
    setIsOpen(true);
    setActiveId(undefined);
    setLimit(STEP);
  };

  const close = useCallback(() => {
    setIsOpen(false);
    setActiveId(undefined);
  }, []);

  /* Starts the list at the choice. */
  useLayoutEffect(() => {
    const list = listboxRef.current;
    const chosen = isOpen && list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list && chosen) {
      list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
    }
  }, [isOpen]);

  /* Close when focus moves out in another way than Tab */
  const handleBlur = (e: React.FocusEvent) => {
    const target = e.relatedTarget;
    if (target && (controlRef.current?.contains(target) || listboxRef.current?.contains(target))) {
      return;
    }
    if (target) close();
    /* Still the active element: the person went to another window. */
    if (document.activeElement === inputRef.current) return;
    if (creatable && !onCreate && trimmed && !isFixed) add();
    /* Text that was only a search looks like an answer. */
    else if (ownText) setOwnText('');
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

  const selectOption = (optionId: string) => {
    if (multi) {
      choose(
        selectedIds.includes(optionId)
          ? selectedIds.filter((id) => id !== optionId)
          : [...selectedIds, optionId]
      );
    } else {
      choose(optionId);
      close();
    }
    changeText('');
  };

  /** Adds what was typed. It can be the name of an option too. */
  const add = () => {
    if (sameOption) {
      if (sameOption.disabled) return;
      if (multi && selectedIds.includes(sameOption.id)) changeText('');
      else selectOption(sameOption.id);
    } else if (onCreate) {
      onCreate(trimmed);
      changeText('');
      if (!multi) close();
    } else if (multi && selectedIds.includes(trimmed)) {
      changeText('');
    } else {
      selectOption(trimmed);
    }
  };

  const clear = () => {
    choose(multi ? [] : '');
    changeText('');
  };

  const handleRemoveTag = (optionId: string) =>
    choose(selectedIds.filter((id) => id !== optionId));

  const activate = (id: string) => {
    if (id === CREATE) add();
    else selectOption(id);
    inputRef.current?.focus();
  };

  /* ── Keyboard navigation ─────────────────────────────────────────────── */

  const isByKey = useRef(false);
  const goTo = (id?: string) => {
    if (id === undefined) return;
    isByKey.current = true;
    setActiveId(id);
  };

  const move = (by: number) => {
    const from = active ?? (multi ? undefined : selectedIds[0]);
    const index = from === undefined ? -1 : reachable.indexOf(from);
    if (index === -1) {
      if (by > 0) goTo(reachable[0]);
      return;
    }
    goTo(reachable[Math.min(Math.max(index + by, 0), reachable.length - 1)]);
  };

  /* Without a search field, letters go to the option that starts with them. */
  const typed = useRef({ text: '', at: 0 });
  const jumpTo = (key: string, at: number) => {
    const isNext = at - typed.current.at < 700;
    typed.current = { text: (isNext ? typed.current.text : '') + simplify(key), at };
    const wanted = typed.current.text;
    const found = shown.find(
      (option) => !option.disabled && simplify(option.label).startsWith(wanted)
    );
    if (!isOpen) open();
    goTo(found?.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || e.nativeEvent.isComposing) return;
    /* Clicked first, then used with the keys: from here the ring is needed. */
    if (!searchable) inputRef.current?.removeAttribute('data-typing');
    if (readOnly) return;

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (isOpen) move(e.key === 'ArrowDown' ? 1 : -1);
        else open();
        break;
      case 'PageDown':
      case 'PageUp':
        if (!isOpen) break;
        e.preventDefault();
        move(e.key === 'PageDown' ? PAGE : -PAGE);
        break;
      case 'Home':
      case 'End':
        /* In a search, these move the cursor. */
        if (!isOpen || searchable) break;
        e.preventDefault();
        goTo(e.key === 'Home' ? reachable[0] : reachable.at(-1));
        break;
      case 'Enter':
        e.preventDefault();
        if (!isOpen) open();
        else if (active !== undefined) activate(active);
        else if (trimmed && (creatable || sameOption)) add();
        break;
      case 'Escape':
        if (isOpen) {
          close();
        } else if (text && searchable) {
          changeText('');
        } else {
          return;
        }
        e.preventDefault();
        /* Close only the list, not a dialog around it. */
        e.stopPropagation();
        break;
      case 'Tab':
        close();
        break;
      case 'Backspace':
        if (text !== '' || !hasValue) break;
        if (multi) {
          handleRemoveTag(selectedIds[selectedIds.length - 1]);
        } else if (clearable) {
          e.preventDefault();
          clear();
        }
        break;
      default:
        if (searchable || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) break;
        e.preventDefault();
        if (e.key === ' ' && e.timeStamp - typed.current.at > 700) {
          if (!isOpen) open();
          else if (active !== undefined) activate(active);
        } else {
          jumpTo(e.key, e.timeStamp);
        }
    }
  };

  /* ── Scroll the active option into view ──────────────────────────────── */

  useEffect(() => {
    if (!active || !isByKey.current) return;
    isByKey.current = false;
    listboxRef.current
      ?.querySelector('.superui-combobox__option--focused')
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const handleScroll = (e: React.UIEvent<HTMLUListElement>) => {
    const list = e.currentTarget;
    if (isCut && list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_END) {
      setLimit(renderedCount + STEP);
    }
  };

  /* A list that moves under a mouse at rest must not take over from the keys. */
  const pointer = useRef('');
  const handleMouseMove = (e: React.MouseEvent, id: string) => {
    const place = `${e.screenX},${e.screenY}`;
    if (place === pointer.current) return;
    pointer.current = place;
    if (id !== active) setActiveId(id);
  };

  /* ── Say how many options are left ───────────────────────────────────── */

  const message =
    isOpen && text && !loading
      ? (loadError ?? (reachable.length ? labels.results(shown.length) : labels.noOptions))
      : '';
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => announce(message), SAID_AFTER);
    return () => clearTimeout(timer);
  }, [message, text, announce]);

  /* ── Input change ────────────────────────────────────────────────────── */

  const chosenLabel = multi ? undefined : findOption(selectedIds[0] ?? '')?.label;
  /* The field shows the choice, except in a search. */
  const showsChoice = hasValue && !multi && text === '' && !(isOpen && searchable);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    /* Typed behind the choice: only the new letters are a search. */
    changeText(
      showsChoice && chosenLabel && next.startsWith(chosenLabel)
        ? next.slice(chosenLabel.length)
        : next
    );
    if (!isOpen) open();
    setActiveId(undefined);
    setLimit(STEP);
    if (listboxRef.current) listboxRef.current.scrollTop = 0;
  };

  /* ── Focus management ────────────────────────────────────────────────── */

  const handleControlClick = (e: React.MouseEvent) => {
    if (disabled) return;
    const target = e.target as Element;
    inputRef.current?.focus();
    /* Without a search field, the script only counts a click on the input itself. */
    if (!searchable) inputRef.current?.setAttribute('data-typing', '');
    /* A button that removes a choice, or a click to move the cursor. */
    if (target.closest('button') || (isOpen && text && target === inputRef.current)) return;
    if (isOpen) close();
    else open();
  };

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
    positive && 'superui-combobox__control--positive',
    disabled && 'superui-combobox__control--disabled',
    readOnly && !disabled && 'superui-combobox__control--readonly',
  ]
    .filter(Boolean)
    .join(' ');

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const activeIndex = active === CREATE ? shown.length : indexOf(active);

  let index = -1;
  const renderOption = (option: ComboboxOption) => {
    index += 1;
    const isSelected = selectedIds.includes(option.id);
    return (
      <li
        key={option.id}
        id={optionId(index)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        aria-setsize={isCut ? shown.length : undefined}
        aria-posinset={isCut ? index + 1 : undefined}
        className={[
          'superui-combobox__option',
          option.id === active && 'superui-combobox__option--focused',
          isSelected && 'superui-combobox__option--selected',
          option.disabled && 'superui-combobox__option--disabled',
        ]
          .filter(Boolean)
          .join(' ')}
        onMouseDown={(e) => {
          e.preventDefault();
          if (!option.disabled && e.button === 0) activate(option.id);
        }}
        onMouseMove={(e) => {
          if (!option.disabled) handleMouseMove(e, option.id);
        }}
      >
        {option.media || option.description ? (
          <>
            {option.media && (
              <span className="superui-combobox__media" aria-hidden="true">
                {option.media}
              </span>
            )}
            <span className="superui-combobox__text">
              {option.label}
              {option.description && (
                <>
                  {' '}
                  <span className="superui-combobox__description">{option.description}</span>
                </>
              )}
            </span>
          </>
        ) : (
          option.label
        )}
      </li>
    );
  };

  let note: string | undefined;
  if (loadError) note = loadError;
  else if (shown.length === 0 && loading) note = labels.loading;
  else if (shown.length === 0 && !showCreateOption) note = labels.noOptions;

  const listbox = (
    <ul
      ref={listboxRef}
      id={listboxId}
      role="listbox"
      aria-label={labelledBy ? undefined : (ariaLabel ?? labels.list)}
      aria-labelledby={labelledBy}
      aria-multiselectable={multi || undefined}
      aria-busy={loading || undefined}
      /* Some browsers make a scrollable list a tab stop */
      tabIndex={-1}
      /* Keeps focus in the input when the list is clicked */
      onMouseDown={(e) => e.preventDefault()}
      onScroll={handleScroll}
      className={`superui-combobox__listbox superui-combobox__listbox--${size} superui-popup superui-popup--list`}
      popover={popover}
      style={popover ? undefined : dropdownStyle}
    >
      {takeOptions(groups, renderedCount).map((group, groupIndex) =>
        group.name === undefined ? (
          group.options.map(renderOption)
        ) : (
          <li key={`group-${group.name}`} role="presentation" className="superui-combobox__group">
            <span
              id={`${listboxId}-group-${groupIndex}`}
              className="superui-combobox__group-name"
              aria-hidden="true"
            >
              {group.name}
            </span>
            <ul
              role="group"
              aria-labelledby={`${listboxId}-group-${groupIndex}`}
              className="superui-combobox__group-options"
            >
              {group.options.map(renderOption)}
            </ul>
          </li>
        )
      )}

      {showCreateOption && !isCut && (
        <li
          id={optionId(shown.length)}
          role="option"
          aria-selected={false}
          className={[
            'superui-combobox__option',
            'superui-combobox__option--create',
            active === CREATE && 'superui-combobox__option--focused',
          ]
            .filter(Boolean)
            .join(' ')}
          onMouseDown={(e) => {
            e.preventDefault();
            if (e.button === 0) activate(CREATE);
          }}
          onMouseMove={(e) => handleMouseMove(e, CREATE)}
        >
          {labels.create(trimmed)}
        </li>
      )}

      {note && (
        <li
          /* A list box can't be without options. */
          {...(shown.length || showCreateOption
            ? { role: 'presentation' }
            : { role: 'option', 'aria-disabled': true, 'aria-selected': false })}
          className="superui-combobox__empty"
        >
          {note}
        </li>
      )}
    </ul>
  );

  const chosen = selectedIds.map(findOption).filter((option) => option !== undefined);
  const chosenId = `${listboxId}-chosen`;
  const loadingId = `${listboxId}-loading`;
  const isClearable = clearable && hasValue && !isFixed;
  const chosenMedia = showsChoice ? chosen[0]?.media : undefined;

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
          chosen.map((option) => (
            <Tag
              key={option.id}
              variant="neutral"
              onRemove={isFixed ? undefined : () => handleRemoveTag(option.id)}
            >
              {option.label}
            </Tag>
          ))}

        {chosenMedia && (
          <span className="superui-combobox__media" aria-hidden="true">
            {chosenMedia}
          </span>
        )}

        {/* Input */}
        <input
          ref={inputRef}
          id={inputId}
          className="superui-combobox__input"
          type="text"
          role="combobox"
          autoComplete="off"
          inputMode={searchable ? undefined : 'none'}
          aria-expanded={isOpen}
          aria-autocomplete={searchable ? 'list' : 'none'}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={
            [field.describedBy, multi && hasValue && chosenId, loading && loadingId]
              .filter(Boolean)
              .join(' ') || undefined
          }
          aria-invalid={error || undefined}
          aria-required={field.required || undefined}
          /* Without a search field, the browser thinks that it can't be changed. */
          aria-readonly={searchable ? undefined : readOnly}
          placeholder={hasValue ? (multi ? undefined : chosenLabel) : placeholder}
          value={showsChoice ? (chosenLabel ?? '') : text}
          disabled={disabled}
          readOnly={!searchable || readOnly}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {multi && hasValue && (
          <span id={chosenId} hidden>
            {labels.chosen(chosen.map((option) => option.label))}
          </span>
        )}
        {loading && (
          <span id={loadingId} hidden>
            {labels.loading}
          </span>
        )}

        {/* Icons */}
        <span className="superui-combobox__icons">
          {stateIcon && (
            <span className="superui-combobox__trailing-icon" aria-hidden="true">
              {stateIcon}
            </span>
          )}
          {isClearable && (
            <button
              type="button"
              className="superui-combobox__clear-btn"
              aria-label={labels.clear}
              onClick={(e) => {
                e.stopPropagation();
                clear();
                inputRef.current?.focus();
              }}
            >
              <CloseIcon />
            </button>
          )}
          <span className="superui-combobox__chevron">
            <KeyboardArrowDownIcon />
          </span>
        </span>
      </div>

      {name &&
        selectedIds.map((id) => (
          <input key={id} type="hidden" name={name} value={id} disabled={disabled} />
        ))}

      {/* The top layer needs no Portal. Other browsers do, so that overlays don't cut the
          list off. */}
      {isOpen && (popover ? listbox : <Portal>{listbox}</Portal>)}
    </div>
  );
});

export { Combobox };
export default Combobox;
