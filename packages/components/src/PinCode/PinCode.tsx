import React, { forwardRef, useCallback, useRef, useState } from 'react';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './PinCode.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type PinCodeSize = 'mini' | 'compact' | 'default' | 'large';

export interface PinCodeProps {
  /** Number of digit fields. Defaults to 4. */
  length?: number;
  /** Current value string (e.g. "1234" or "12"). */
  value: string;
  /** Called when the value changes. */
  onChange: (value: string) => void;
  /** Shows error state (red border). */
  error?: boolean;
  /** Disables all inputs. */
  disabled?: boolean;
  /** Size variant controlling input dimensions. Defaults to 'default'. */
  size?: PinCodeSize;
  /** Shows dots instead of digits (for passwords). Defaults to false. */
  mask?: boolean;
  /** Placeholder character for empty inputs. Defaults to '○'. */
  placeholder?: string;
  /** Additional CSS class names applied to the outer wrapper. */
  className?: string;
  /** Shows a Spinner indicating the field is loading. */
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

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PinCode
 *
 * Multi-digit code input with auto-advance between fields. Each input accepts
 * a single character. Supports paste distribution, backspace navigation, and
 * masked display for passwords.
 *
 * @example
 * <PinCode value={pin} onChange={setPin} />
 * <PinCode value={pin} onChange={setPin} length={6} mask />
 */
const PinCode = forwardRef<HTMLDivElement, PinCodeProps>(function PinCode(
  {
    length = 4,
    value = '',
    onChange,
    error = false,
    disabled = false,
    size = 'default',
    mask = false,
    placeholder = '\u25CB',
    className,
    loading = false,
    preloading = false,
  },
  ref
) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  /* One field is enough: the script then watches every field on the page. */
  const firstRef = useRef<HTMLInputElement | null>(null);
  useFieldFocus(firstRef);

  /* `value` can't say which fields are empty, so remember where each digit is
     for as long as the parent keeps the same digits. */
  const [lastChars, setLastChars] = useState<string[]>([]);
  const chars =
    lastChars.length === length && lastChars.join('') === value
      ? lastChars
      : value.split('').concat(Array(length).fill('')).slice(0, length);

  const setInputRef = useCallback(
    (index: number) => (node: HTMLInputElement | null) => {
      inputRefs.current[index] = node;
      if (index === 0) firstRef.current = node;
    },
    []
  );

  const focusInput = useCallback((index: number) => {
    const input = inputRefs.current[index];
    if (input) {
      input.focus();
      input.select();
    }
  }, []);

  const updateValue = useCallback(
    (newChars: string[]) => {
      setLastChars(newChars);
      onChange(newChars.join(''));
    },
    [onChange]
  );

  const handleChange = useCallback(
    (index: number, char: string) => {
      const newChars = [...chars];
      newChars[index] = char;
      updateValue(newChars);

      /* Auto-advance to next input */
      if (char && index < length - 1) {
        focusInput(index + 1);
      }
    },
    [chars, length, updateValue, focusInput]
  );

  const handleInputChange = useCallback(
    (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      /* Take only the last character entered (handles overwrite) */
      const char = inputValue.slice(-1);
      if (char && !/^\d$/.test(char)) return;
      handleChange(index, char);
    },
    [handleChange]
  );

  const handleKeyDown = useCallback(
    (index: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        const newChars = [...chars];
        if (newChars[index]) {
          /* Clear current field */
          newChars[index] = '';
          updateValue(newChars);
        } else if (index > 0) {
          /* Move to previous field and clear it */
          newChars[index - 1] = '';
          updateValue(newChars);
          focusInput(index - 1);
        }
      } else if (e.key === 'ArrowLeft' && index > 0) {
        e.preventDefault();
        focusInput(index - 1);
      } else if (e.key === 'ArrowRight' && index < length - 1) {
        e.preventDefault();
        focusInput(index + 1);
      }
    },
    [chars, length, updateValue, focusInput]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
      if (!pastedData) return;

      const newChars = [...chars];
      for (let i = 0; i < pastedData.length; i++) {
        newChars[i] = pastedData[i];
      }
      updateValue(newChars);

      /* Focus the next empty input, or the last filled one */
      const nextIndex = Math.min(pastedData.length, length - 1);
      focusInput(nextIndex);
    },
    [chars, length, updateValue, focusInput]
  );

  const handleFocus = useCallback(
    (index: number) => () => {
      const input = inputRefs.current[index];
      if (input) {
        input.select();
      }
    },
    []
  );

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const wrapperClasses = [
    'superui-pincode',
    `superui-pincode--${size}`,
    error ? 'superui-pincode--error' : '',
    loading && 'superui-pincode--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} className={wrapperClasses} role="group" aria-label="Pin code input">
      {/* A code reads left to right on every page. */}
      <div className="superui-pincode__digits" dir="ltr">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={setInputRef(index)}
            className="superui-pincode__input"
            type={mask ? 'password' : 'text'}
            inputMode="numeric"
            maxLength={1}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={chars[index]}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-label={`Digit ${index + 1} of ${length}`}
            onChange={handleInputChange(index)}
            onKeyDown={handleKeyDown(index)}
            onPaste={handlePaste}
            onFocus={handleFocus(index)}
          />
        ))}
      </div>
      {loading && (
        <span className="superui-pincode__trailing-icon" aria-hidden="true">
          <Spinner size="xs" />
        </span>
      )}
    </div>
  );
});

export { PinCode };
export default PinCode;
