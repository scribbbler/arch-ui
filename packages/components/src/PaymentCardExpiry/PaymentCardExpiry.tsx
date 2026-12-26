import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useClearWithParent } from '../field/useClearWithParent';
import { useFormReset } from '../field/useFormReset';
import { useInputMask } from '../input-mask';
import { Input } from '../Input';
import { INPUT_SIZES, useDefaultName, type CardFieldProps } from '../PaymentCard/cardField';
import { useWords } from '../Locale/useWords';
import { PAYMENT_CARD_EXPIRY_WORDS } from './PaymentCardExpiry.labels';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface PaymentCardExpiryProps extends CardFieldProps {
  /** Four digits, month and year, such as `0528`. */
  value?: string;
  /** The month and year to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with month and year, such as `0528`. */
  onChange?: (value: string) => void;
}

/* ─── Reading what was typed ─────────────────────────────────────────────────── */

/* No month starts with 2 to 9, so the zero is added. */
const expiryMask = (digits: string) => (/^[2-9]/.test(digits) ? '\\00/00' : '00/00');

const withZero = (digits: string) => (/^[2-9]/.test(digits) ? `0${digits}` : digits);

/** Browsers fill in, and people type, "12/2028" or "2028-12" too. */
function readFullYear(text: string): string | undefined {
  const yearFirst = /^\s*20(\d\d)\D+(\d\d)\s*$/.exec(text);
  if (yearFirst) return yearFirst[2] + yearFirst[1];
  const yearLast = /^\s*(\d\d?)\D+20(\d\d?)\s*$/.exec(text);
  return yearLast ? yearLast[1].padStart(2, '0') + yearLast[2] : undefined;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PaymentCardExpiry
 *
 * The month and year on a payment card. Adds the slash and a missing zero, and lets the
 * browser fill it in.
 *
 * @example
 * <PaymentCardExpiry value={expiry} onChange={setExpiry} />
 */
const PaymentCardExpiry = forwardRef<HTMLInputElement, PaymentCardExpiryProps>(
  function PaymentCardExpiry(props, ref) {
    const {
      value,
      defaultValue = '',
      onChange,
      size = 'default',
      error = false,
      placeholder,
      onKeyDown,
      ...rest
    } = props;
    const words = useWords('paymentCardExpiry', PAYMENT_CARD_EXPIRY_WORDS, { placeholder });
    const name = useDefaultName(words.expiryDate, props);
    const [ownValue, setOwnValue] = useState(defaultValue);
    useClearWithParent(value, () => setOwnValue(''));
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    useFormReset(inputRef, () => setOwnValue(defaultValue));

    const commit = (digits: string) => {
      const next = withZero(digits);
      setOwnValue(next);
      onChange?.(next);
    };
    const { field, value: digits } = useInputMask({
      mask: expiryMask,
      value: value ?? ownValue,
      onChange: commit,
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const fullYear = readFullYear(event.target.value);
      if (fullYear) commit(fullYear);
      else field.onChange(event);
    };

    /* "1/" means January. */
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || digits !== '1' || event.key !== '/') return;
      if (event.currentTarget.readOnly) return;
      event.preventDefault();
      commit('01');
    };

    return (
      <Input
        aria-invalid={error || undefined}
        {...rest}
        /* Also for apps without TypeScript. */
        name={undefined}
        ref={inputRef}
        size={INPUT_SIZES[size]}
        aria-label={name}
        placeholder={words.placeholder}
        autoComplete="cc-exp"
        inputMode="numeric"
        value={field.value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    );
  }
);

export { PaymentCardExpiry };
export default PaymentCardExpiry;
