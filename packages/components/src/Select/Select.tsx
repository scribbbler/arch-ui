import React, { forwardRef, useCallback, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { useFormControl } from '../FormControl/index';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './Select.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type SelectSize = 'xs' | 'sm' | 'md' | 'lg';

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Size variant controlling height, padding, and font size. Defaults to 'md'. */
  size?: SelectSize;
  /** Inserts a disabled empty-value option as a prompt. Selected until the user chooses, unless value or defaultValue is set. */
  placeholder?: string;
  /** Enables multi-select listbox mode. */
  multiple?: boolean;
  /** Disables the select. Also picked up from nearest FormControl context. */
  disabled?: boolean;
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
}

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  xs: 'var(--size-control-xsmall)',
  sm: 'var(--size-control-small)',
  md: 'var(--size-control-medium)',
  lg: 'var(--size-control-large)',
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
    size = 'md',
    placeholder,
    multiple = false,
    disabled: disabledProp,
    isError = false,
    positive = false,
    children,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    id: idProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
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
  const ctx = useFormControl();

  /* Merge props with context — explicit props take priority */
  const id = idProp ?? ctx.id ?? undefined;
  const disabled = disabledProp ?? ctx.disabled;
  const required = rest.required ?? ctx.required;
  const invalid =
    ariaInvalidProp !== undefined
      ? ariaInvalidProp
      : isError || ctx.invalid || undefined;

  /* Build aria-describedby from context ids when inside a FormControl */
  const describedByParts: string[] = [];
  if (ariaDescribedByProp) {
    describedByParts.push(ariaDescribedByProp as string);
  } else if (ctx.id) {
    if (ctx.invalid || isError) describedByParts.push(`${ctx.id}-error`);
    describedByParts.push(`${ctx.id}-helper`);
  }
  const ariaDescribedBy =
    describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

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
    positive && !invalid ? 'superui-select--positive' : '',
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
        aria-describedby={ariaDescribedBy}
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
    </div>
  );
});

export { Select };
export default Select;
