import React, { forwardRef, useCallback, useId, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useWords } from '../Locale/useWords';
import { SELECT_WORDS } from './Select.labels';
import './Select.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type SelectSize = 'xsmall' | 'small' | 'medium' | 'large';

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Size variant controlling height, padding, and font size. Defaults to 'medium'. */
  size?: SelectSize;
  /** Inserts a disabled empty-value option as a prompt. Selected until the user chooses, unless value or defaultValue is set. */
  placeholder?: string;
  /** Enables multi-select listbox mode. */
  multiple?: boolean;
  /** Disables the select. Also picked up from nearest FormControl context. */
  disabled?: boolean;
  /**
   * People can read and reach the select, but not change it. Also picked up from nearest
   * FormControl context.
   */
  readOnly?: boolean;
  /** Puts the select into an error visual state. Also triggered by FormControl invalid. */
  isError?: boolean;
  /** Shows a positive (success/valid) border style. */
  positive?: boolean;
  /** <option> and <optgroup> elements. */
  children?: React.ReactNode;
  /** Additional CSS class names applied to the wrapper div. */
  className?: string;
  /** Shows a green checkmark trailing icon indicating a complete/valid field. */
  complete?: boolean;
  /** Shows a red X trailing icon indicating an incomplete/invalid field. */
  incomplete?: boolean;
  /** Shows a Spinner trailing icon indicating the field is loading. */
  loading?: boolean;
  /** Renders a Skeleton placeholder instead of the component. */
  preloading?: boolean;
  /** Said to people who use a screen reader, while the field is loading. Defaults to 'Loading'. */
  loadingLabel?: string;
}

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  xsmall: 'var(--size-control-xsmall)',
  small: 'var(--size-control-small)',
  medium: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Select
 *
 * A native <select> element styled consistently with Input. The native arrow
 * is hidden and replaced with a custom chevron via CSS background-image.
 * When placed inside a FormControl, it automatically inherits the field id,
 * required state, disabled state, invalid state, and aria-describedby wiring.
 *
 * @example
 * // Standalone
 * <Select aria-label="Country" placeholder="Select a country">
 *   <option value="us">United States</option>
 *   <option value="ca">Canada</option>
 * </Select>
 *
 * // Inside FormControl
 * <FormControl id="country" required invalid={hasError}>
 *   <FormLabel>Country</FormLabel>
 *   <Select placeholder="Select a country">
 *     <option value="us">United States</option>
 *   </Select>
 *   <FormErrorMessage>Please select a country.</FormErrorMessage>
 * </FormControl>
 */
const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    size = 'medium',
    placeholder,
    multiple = false,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    isError = false,
    positive: positiveProp = false,
    children,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    loadingLabel,
    id: idProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    onKeyDown,
    ...rest
  },
  ref
) {
  const internalRef = useRef<HTMLSelectElement | null>(null);
  const setRef = useCallback(
    (node: HTMLSelectElement | null) => {
      internalRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );
  useFieldFocus(internalRef);
  useFormReset(internalRef, () => {
    /* The browser chooses what it had at first, and React doesn't notice. */
    if (!internalRef.current || rest.value === undefined) return;
    const chosen = [rest.value].flat().map(String);
    for (const option of internalRef.current.options) option.selected = chosen.includes(option.value);
  });
  const { id, disabled, readOnly, required, invalid, positive, describedBy } = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    invalid: ariaInvalidProp ?? (isError || undefined),
    'aria-label': rest['aria-label'],
    'aria-labelledby': rest['aria-labelledby'],
    'aria-describedby': ariaDescribedByProp,
  });
  const words = useWords('select', SELECT_WORDS, { loading: loadingLabel });
  const loadingId = useId();
  const ariaDescribedBy =
    [describedBy, loading && loadingId].filter(Boolean).join(' ') || undefined;

  /* A native select has no read-only state. The stylesheet stops the pointer, and this stops
     the keys that open the list or choose from it. */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLSelectElement>) => {
    if (readOnly && event.key !== 'Tab' && !event.metaKey && !event.ctrlKey) event.preventDefault();
    onKeyDown?.(event);
  };

  /* Determine trailing icon: loading > complete > incomplete */
  let trailingIcon: React.ReactNode = null;
  if (loading) {
    trailingIcon = <Spinner size="xsmall" />;
  } else if (complete) {
    trailingIcon = <CheckCircleIcon filled />;
  } else if (incomplete) {
    trailingIcon = <CancelIcon filled />;
  }

  const wrapperClasses = [
    'superui-select-wrapper',
    trailingIcon && 'superui-select-wrapper--has-icon',
    complete && 'superui-select-wrapper--complete',
    incomplete && 'superui-select-wrapper--incomplete',
    loading && 'superui-select-wrapper--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const selectClasses = [
    'superui-select',
    `superui-select--${size}`,
    invalid ? 'superui-select--error' : '',
    positive ? 'superui-select--positive' : '',
    readOnly && !disabled ? 'superui-select--readonly' : '',
  ]
    .filter(Boolean)
    .join(' ');

  /* Without this, the browser skips the disabled placeholder and picks the first
     real option, so a form could submit a value nobody chose. */
  const startsOnPlaceholder =
    placeholder && !multiple && rest.value === undefined && rest.defaultValue === undefined;

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  return (
    <div className={wrapperClasses}>
      <select
        {...rest}
        {...(startsOnPlaceholder && { defaultValue: '' })}
        ref={setRef}
        id={id}
        disabled={disabled}
        multiple={multiple}
        required={required}
        aria-required={required ? true : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-readonly={readOnly ? true : undefined}
        aria-describedby={ariaDescribedBy}
        onKeyDown={handleKeyDown}
        className={selectClasses}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </select>
      {!multiple && <KeyboardArrowDownIcon className="superui-select__chevron" />}
      {trailingIcon && (
        <span className="superui-select__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {loading && (
        <span id={loadingId}>
          <VisuallyHidden>{words.loading}</VisuallyHidden>
        </span>
      )}
    </div>
  );
});

export { Select };
export default Select;
