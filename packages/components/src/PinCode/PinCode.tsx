import React, { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useAnnouncer } from '../announcer';
import { useClearWithParent } from '../field/useClearWithParent';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useField } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useFormControl } from '../FormControl';
import { useWords } from '../Locale/useWords';
import { DEFAULT_PIN_CODE_LABELS, type PinCodeLabels } from './PinCode.labels';
import './PinCode.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type PinCodeSize = 'mini' | 'compact' | 'default' | 'large';

export interface PinCodeProps {
  /** Number of digit fields. Defaults to 4. */
  length?: number;
  /** Current value string (e.g. "1234" or "12"). */
  value?: string;
  /** The digits to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called when the value changes. */
  onChange?: (value: string) => void;
  /** Called when the last empty field is filled. A good time to check the code. */
  onComplete?: (value: string) => void;
  /** Goes to the next field after a digit. Defaults to true. */
  autoAdvance?: boolean;
  /** Puts the cursor in the first field. Only when the page is about the code. */
  autoFocus?: boolean;
  /** Sends the whole code with a form, under this name. */
  name?: string;
  /** Shows error state (red border). */
  error?: boolean;
  /** Shows that the code is right (green border). */
  positive?: boolean;
  /** Disables all inputs. Also inherited from FormControl. */
  disabled?: boolean;
  /** Keeps the code as it is, such as while it is checked. Also inherited from FormControl. */
  readOnly?: boolean;
  /** The form can't be sent without the code. Also inherited from FormControl. */
  required?: boolean;
  /** Id of the first input. Inherited from FormControl. */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Override default labels for internationalisation. */
  labels?: Partial<PinCodeLabels>;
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
    value: valueProp,
    defaultValue = '',
    onChange,
    onComplete,
    autoAdvance = true,
    autoFocus = false,
    name,
    error: errorProp = false,
    positive: positiveProp = false,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    labels: labelsProp,
    size = 'default',
    mask = false,
    placeholder = '\u25CB',
    className,
    loading = false,
    preloading = false,
  },
  ref
) {
  const labels = useWords('pinCode', DEFAULT_PIN_CODE_LABELS, labelsProp);
  const {
    id,
    disabled,
    readOnly,
    required,
    invalid: error,
    positive,
    describedBy,
    labelledBy,
  } = useField({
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
  const [ownValue, setOwnValue] = useState(defaultValue);
  useClearWithParent(valueProp, () => setOwnValue(''));
  const value = valueProp ?? ownValue;

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  /* One field is enough: the script then watches every field on the page. */
  const firstRef = useRef<HTMLInputElement | null>(null);
  useFieldFocus(firstRef);

  /* `value` can't say which fields are empty, so remember where each digit is
     for as long as the parent keeps the same digits. */
  const [lastChars, setLastChars] = useState<string[]>([]);
  useFormReset(firstRef, () => {
    setLastChars([]);
    setOwnValue(defaultValue);
  });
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
      const next = newChars.join('');
      setLastChars(newChars);
      setOwnValue(next);
      onChange?.(next);
      if (next.length === length && next !== value) onComplete?.(next);
    },
    [length, onChange, onComplete, value]
  );

  const handleChange = useCallback(
    (index: number, char: string) => {
      const newChars = [...chars];
      newChars[index] = char;
      updateValue(newChars);

      /* Auto-advance to next input */
      if (char && autoAdvance && index < length - 1) {
        focusInput(index + 1);
      }
    },
    [autoAdvance, chars, length, updateValue, focusInput]
  );

  /** A whole code at once: pasted, or filled in by the phone. */
  const fillCode = useCallback(
    (text: string) => {
      const digits = text.replace(/\D/g, '').slice(0, length);
      if (!digits) return;

      updateValue(chars.map((char, index) => digits[index] ?? char));

      /* Focus the next empty input, or the last filled one */
      focusInput(Math.min(digits.length, length - 1));
    },
    [chars, length, updateValue, focusInput]
  );

  const handleInputChange = useCallback(
    (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      const inputType = (e.nativeEvent as InputEvent).inputType;
      const isTyped = inputType === 'insertText' || inputType === 'insertCompositionText';
      if (inputValue.length > (isTyped ? 2 : 1)) {
        fillCode(inputValue);
        return;
      }
      /* Next to the old digit, take only the one that was typed. */
      const caret = e.target.selectionStart ?? inputValue.length;
      const char = inputValue.length > 1 ? inputValue.charAt(Math.max(caret - 1, 0)) : inputValue;
      if (char && !/^\d$/.test(char)) return;
      handleChange(index, char);
    },
    [fillCode, handleChange]
  );

  const handleKeyDown = useCallback(
    (index: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (readOnly) return;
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
    [chars, length, readOnly, updateValue, focusInput]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      if (!readOnly) fillCode(e.clipboardData.getData('text'));
    },
    [fillCode, readOnly]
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

  /* ── After a check ───────────────────────────────────────────────────── */

  /* The app took a wrong code away. People start again at the first field. */
  const lastValue = useRef(value);
  useEffect(() => {
    const wasTakenAway = value === '' && lastValue.current !== '' && lastChars.join('') !== '';
    lastValue.current = value;
    const { activeElement } = document;
    if (wasTakenAway && inputRefs.current.some((input) => input === activeElement)) focusInput(0);
  }, [value, lastChars, focusInput]);

  const announce = useAnnouncer();
  const hasOwnMessages = Boolean(useFormControl().id);
  const state = loading ? 'checking' : error ? 'wrong' : positive ? 'right' : undefined;
  const stateWords = state && (loading || !hasOwnMessages) ? labels[state] : undefined;
  const lastState = useRef(state);
  useEffect(() => {
    if (state === lastState.current) return;
    lastState.current = state;
    if (stateWords) announce(stateWords);
  }, [announce, state, stateWords]);

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  const wrapperClasses = [
    'superui-pincode',
    `superui-pincode--${size}`,
    error ? 'superui-pincode--error' : '',
    positive && 'superui-pincode--positive',
    loading && 'superui-pincode--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={ref}
      className={wrapperClasses}
      role="group"
      aria-label={labelledBy ? undefined : (ariaLabel ?? labels.code)}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    >
      {/* A code reads left to right on every page. */}
      <div className="superui-pincode__digits" dir="ltr">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={setInputRef(index)}
            id={index === 0 ? id : undefined}
            className="superui-pincode__input"
            type={mask ? 'password' : 'text'}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={chars[index]}
            placeholder={placeholder}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-label={labels.digit(index + 1, length)}
            onChange={handleInputChange(index)}
            onKeyDown={handleKeyDown(index)}
            onPaste={handlePaste}
            onFocus={handleFocus(index)}
          />
        ))}
      </div>
      <FormValue name={name} value={value} disabled={disabled} />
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
