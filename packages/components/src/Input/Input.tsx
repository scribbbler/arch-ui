import React, { forwardRef, useCallback, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useFormControl } from '../FormControl/index';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './Input.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'url'
  | 'tel';

export type InputSize = 'xs' | 'sm' | 'md' | 'lg';

export interface InputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type'
  > {
  /** HTML input type. Defaults to 'text'. */
  type?: InputType;
  /** Size variant controlling height, padding, and font size. Defaults to 'md'. */
  size?: InputSize;
  /** Node rendered in the leading (inline-start) slot — typically an icon. */
  leftElement?: React.ReactNode;
  /** Node rendered in the trailing (inline-end) slot — typically an icon or action. */
  rightElement?: React.ReactNode;
  /** Shows a clear button when the input has a value. Fires onChange with an empty value on clear. */
  clearable?: boolean;
  /** Shows a positive (success/valid) border style. */
  positive?: boolean;
  /** Disables the input. Also picked up from nearest FormControl context. */
  disabled?: boolean;
  /** Makes the input read-only. */
  readOnly?: boolean;
  /** Shows a green checkmark icon at the trailing position to indicate completion. */
  complete?: boolean;
  /** Shows a red X icon at the trailing position to indicate incompleteness. */
  incomplete?: boolean;
  /** Shows a Spinner at the trailing position to indicate loading. */
  loading?: boolean;
  /** Renders a Skeleton placeholder instead of the input. */
  preloading?: boolean;
  /** Additional CSS class names applied to the outer wrapper div. */
  className?: string;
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
 * Input
 *
 * A single-line text input. When placed inside a FormControl, it automatically
 * inherits the field id, required state, disabled state, invalid state, and
 * aria-describedby wiring.
 *
 * @example
 * // Standalone
 * <Input type="email" placeholder="you@example.com" />
 *
 * // Inside FormControl
 * <FormControl id="email" required invalid={hasError}>
 *   <FormLabel>Email</FormLabel>
 *   <Input type="email" />
 *   <FormHelperText>We will never share your email.</FormHelperText>
 *   <FormErrorMessage>A valid email is required.</FormErrorMessage>
 * </FormControl>
 */
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = 'text',
    size = 'md',
    leftElement,
    rightElement,
    clearable = false,
    positive = false,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    disabled: disabledProp,
    readOnly,
    className,
    id: idProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    value,
    onChange,
    ...rest
  },
  ref
) {
  const internalRef = useRef<HTMLInputElement>(null);
  useFieldFocus(internalRef);

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      (internalRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
      }
    },
    [ref]
  );
  const ctx = useFormControl();

  /* Merge props with context — explicit props take priority */
  const id = idProp ?? ctx.id ?? undefined;
  const disabled = disabledProp ?? ctx.disabled;
  const required = rest.required ?? ctx.required;
  const invalid =
    ariaInvalidProp !== undefined ? ariaInvalidProp : ctx.invalid || undefined;

  /* Build aria-describedby from context ids when inside a FormControl */
  const describedByParts: string[] = [];
  if (ariaDescribedByProp) {
    describedByParts.push(ariaDescribedByProp as string);
  } else if (ctx.id) {
    if (ctx.invalid) describedByParts.push(`${ctx.id}-error`);
    // Always include helper id — screen readers skip it if the element is absent
    describedByParts.push(`${ctx.id}-helper`);
  }
  const ariaDescribedBy =
    describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  /* ── Preloading: render skeleton instead of input ─────────────────────── */
  if (preloading) {
    return (
      <div className={['superui-input-wrapper superui-input-wrapper--preloading', className].filter(Boolean).join(' ')}>
        <Skeleton width="100%" height={skeletonHeights[size]} />
      </div>
    );
  }

  /* ── State-driven right element (complete > incomplete > loading > rightElement) */
  const stateRightElement = loading ? (
    <Spinner size="xs" />
  ) : complete ? (
    <CheckCircleIcon filled />
  ) : incomplete ? (
    <CancelIcon filled />
  ) : undefined;

  const resolvedRightElement = stateRightElement ?? rightElement;

  const showClear = clearable && !disabled && !readOnly && value !== undefined && value !== '';
  const hasRight = resolvedRightElement || showClear;

  const wrapperClasses = [
    'superui-input-wrapper',
    leftElement ? 'superui-input-wrapper--has-left' : '',
    hasRight ? 'superui-input-wrapper--has-right' : '',
    complete ? 'superui-input-wrapper--complete' : '',
    incomplete ? 'superui-input-wrapper--incomplete' : '',
    loading ? 'superui-input-wrapper--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [
    'superui-input',
    `superui-input--${size}`,
    positive && !invalid ? 'superui-input--positive' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function handleClear() {
    if (internalRef.current) {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      nativeInputValueSetter?.call(internalRef.current, '');
      const event = new Event('input', { bubbles: true });
      internalRef.current.dispatchEvent(event);
    }
    if (onChange) {
      const syntheticEvent = {
        target: { ...internalRef.current, value: '' },
        currentTarget: { ...internalRef.current, value: '' },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(syntheticEvent);
    }
    internalRef.current?.focus();
  }

  return (
    <div className={wrapperClasses}>
      {leftElement && (
        <span
          className="superui-input__element superui-input__element--left"
          aria-hidden="true"
        >
          {leftElement}
        </span>
      )}

      <input
        {...rest}
        ref={setRef}
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-required={required ? true : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-describedby={ariaDescribedBy}
        className={inputClasses}
      />

      {showClear && !resolvedRightElement && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-input__clear"
          onClick={handleClear}
          aria-label="Clear input"
          tabIndex={-1}
          startEnhancer={<CloseIcon />}
        />
      )}

      {resolvedRightElement && (
        <span
          className="superui-input__element superui-input__element--right"
          aria-hidden="true"
        >
          {resolvedRightElement}
        </span>
      )}
    </div>
  );
});

export { Input };
export default Input;
