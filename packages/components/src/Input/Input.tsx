import React, { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { VisibilityIcon } from '@superuikit/icons/VisibilityIcon';
import { VisibilityOffIcon } from '@superuikit/icons/VisibilityOffIcon';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { clearField } from '../field/clearField';
import { useField } from '../field/useField';
import { useOwnText } from '../field/useOwnText';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useWords } from '../Locale/useWords';
import { DEFAULT_INPUT_LABELS, type InputLabels } from './Input.labels';
import { useSlotWidth } from './useSlotWidth';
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

export type InputSize = 'xsmall' | 'small' | 'medium' | 'large';

export interface InputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type'
  > {
  /** HTML input type. Defaults to 'text'. */
  type?: InputType;
  /** Size variant controlling height, padding, and font size. Defaults to 'medium'. */
  size?: InputSize;
  /** Node rendered in the leading (inline-start) slot — typically an icon. */
  leftElement?: React.ReactNode;
  /** Node rendered in the trailing (inline-end) slot — typically an icon or action. */
  rightElement?: React.ReactNode;
  /** Shows a clear button when the input has a value. Fires onChange with an empty value on clear. */
  clearable?: boolean;
  /** Shows a button that shows and hides the password. Only for type 'password'. */
  revealable?: boolean;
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
  /** Your own words, for example in another language. */
  labels?: Partial<InputLabels>;
  /** Additional CSS class names applied to the outer wrapper div. */
  className?: string;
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
    size = 'medium',
    leftElement,
    rightElement,
    clearable = false,
    revealable = false,
    positive: positiveProp = false,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    labels: labelsProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    className,
    id: idProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    value,
    defaultValue,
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
  const startRef = useSlotWidth('--superui-input-start-width');
  const endRef = useSlotWidth('--superui-input-end-width');
  const labels = useWords('input', DEFAULT_INPUT_LABELS, labelsProp);
  const { id, disabled, readOnly, required, invalid, positive, describedBy } = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    invalid: ariaInvalidProp,
    'aria-label': rest['aria-label'],
    'aria-labelledby': rest['aria-labelledby'],
    'aria-describedby': ariaDescribedByProp,
  });
  const loadingId = useId();
  const ariaDescribedBy =
    [describedBy, loading && loadingId].filter(Boolean).join(' ') || undefined;

  const { text, setOwnText, startOver, textProps } = useOwnText(internalRef, value, defaultValue);
  if (preloading) startOver();

  const [isRevealed, setIsRevealed] = useState(false);
  const canReveal = revealable && type === 'password' && !disabled;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOwnText(event.target.value);
    onChange?.(event);
  };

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
    <Spinner size="xsmall" />
  ) : complete ? (
    <CheckCircleIcon filled />
  ) : incomplete ? (
    <CancelIcon filled />
  ) : undefined;

  const resolvedRightElement = stateRightElement ?? rightElement;

  const showClear = clearable && !disabled && !readOnly && text !== '';
  const buttonCount = Number(showClear) + Number(canReveal);

  const wrapperClasses = [
    'superui-input-wrapper',
    leftElement ? 'superui-input-wrapper--has-left' : '',
    clearable ? 'superui-input-wrapper--clearable' : '',
    resolvedRightElement ? 'superui-input-wrapper--has-right' : '',
    buttonCount === 1 ? 'superui-input-wrapper--has-button' : '',
    buttonCount === 2 ? 'superui-input-wrapper--has-buttons' : '',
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
    positive ? 'superui-input--positive' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses}>
      {leftElement && (
        <span
          ref={startRef}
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
        type={canReveal && isRevealed ? 'text' : type}
        /* A shown password is still not a word to correct. */
        {...(canReveal && { spellCheck: false, autoCapitalize: 'none' })}
        {...textProps}
        onChange={handleChange}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-required={required ? true : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-describedby={ariaDescribedBy}
        className={inputClasses}
      />

      {buttonCount > 0 && (
        <span className="superui-input__buttons">
          {showClear && (
            <Button
              kind="tertiary"
              size="small"
              shape="square"
              className="superui-input__clear"
              onClick={() => clearField(internalRef.current)}
              aria-label={labels.clear}
              startEnhancer={<CloseIcon />}
            />
          )}
          {canReveal && (
            <Button
              kind="tertiary"
              size="small"
              shape="square"
              className="superui-input__reveal"
              onClick={() => setIsRevealed(!isRevealed)}
              isSelected={isRevealed}
              aria-label={labels.showPassword}
              startEnhancer={isRevealed ? <VisibilityOffIcon /> : <VisibilityIcon />}
            />
          )}
        </span>
      )}

      {resolvedRightElement && (
        <span
          ref={endRef}
          className="superui-input__element superui-input__element--right"
          aria-hidden="true"
        >
          {resolvedRightElement}
        </span>
      )}

      {loading && (
        <span id={loadingId}>
          <VisuallyHidden>{labels.loading}</VisuallyHidden>
        </span>
      )}
    </div>
  );
});

export { Input };
export default Input;
