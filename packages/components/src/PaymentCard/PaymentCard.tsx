import React, { forwardRef, useCallback, useMemo, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CreditCardIcon } from '@superuikit/icons/CreditCardIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useFieldFocus } from '../field-focus/fieldFocus';
import './PaymentCard.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type PaymentCardSize = 'mini' | 'compact' | 'default' | 'large';

export type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export interface PaymentCardProps {
  /** Card number value (digits only). */
  value?: string;
  /** Called when the card number changes. Receives digits only. */
  onChange?: (value: string) => void;
  /** Disables the input. */
  disabled?: boolean;
  /** Size variant controlling height, padding, and font size. Defaults to 'default'. */
  size?: PaymentCardSize;
  /** Shows an error (invalid) border style. */
  error?: boolean;
  /** Shows a positive (success/valid) border style. */
  positive?: boolean;
  /** Additional CSS class names applied to the outer wrapper div. */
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

/* ─── Card type detection ─────────────────────────────────────────────────────── */

function detectCardType(digits: string): CardType {
  if (digits.length === 0) return 'unknown';
  const first = digits[0];
  if (first === '4') return 'visa';
  if (first === '5') return 'mastercard';
  if (first === '3') return 'amex';
  if (first === '6') return 'discover';
  return 'unknown';
}

const CARD_TYPE_LABELS: Record<CardType, string> = {
  visa: 'Visa',
  mastercard: 'MC',
  amex: 'Amex',
  discover: 'Disc',
  unknown: '',
};

/* ─── Formatting ──────────────────────────────────────────────────────────────── */

function formatCardNumber(digits: string, cardType: CardType): string {
  if (cardType === 'amex') {
    /* Amex: 4-6-5 grouping */
    const parts: string[] = [];
    if (digits.length > 0) parts.push(digits.slice(0, 4));
    if (digits.length > 4) parts.push(digits.slice(4, 10));
    if (digits.length > 10) parts.push(digits.slice(10, 15));
    return parts.join(' ');
  }
  /* Standard: 4-4-4-4 grouping */
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join(' ');
}

/* ─── Size map ────────────────────────────────────────────────────────────────── */

const SIZE_MAP: Record<PaymentCardSize, string> = {
  mini: 'mini',
  compact: 'compact',
  default: 'default',
  large: 'large',
};

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  mini: 'var(--size-control-xsmall)',
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PaymentCard
 *
 * A credit card number input that auto-formats with spaces and detects the card
 * type from the first digits. Displays a card type indicator at the start.
 *
 * @example
 * <PaymentCard
 *   value="4111111111111111"
 *   onChange={(v) => setValue(v)}
 * />
 */
const PaymentCard = forwardRef<HTMLInputElement, PaymentCardProps>(function PaymentCard(
  {
    value = '',
    onChange,
    disabled = false,
    size = 'default',
    error = false,
    positive = false,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
  },
  ref
) {
  const cardType = useMemo(() => detectCardType(value), [value]);
  const maxDigits = cardType === 'amex' ? 15 : 16;
  const formattedValue = useMemo(() => formatCardNumber(value, cardType), [value, cardType]);
  const cardLabel = CARD_TYPE_LABELS[cardType];

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const digits = e.target.value.replace(/\D/g, '').slice(0, maxDigits);
      onChange?.(digits);
    },
    [onChange, maxDigits]
  );

  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);

  const sizeClass = SIZE_MAP[size];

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
    'superui-payment-card',
    `superui-payment-card--${sizeClass}`,
    error ? 'superui-payment-card--error' : '',
    positive && !error ? 'superui-payment-card--positive' : '',
    disabled ? 'superui-payment-card--disabled' : '',
    trailingIcon && 'superui-payment-card--has-icon',
    complete && 'superui-payment-card--complete',
    incomplete && 'superui-payment-card--incomplete',
    loading && 'superui-payment-card--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* Max length: digits + spaces */
  const maxLength = cardType === 'amex' ? 17 : 19;

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  return (
    <div ref={wrapperRef} className={wrapperClasses}>
      <span
        className="superui-payment-card__indicator"
        aria-hidden="true"
      >
        {cardLabel || <CreditCardIcon />}
      </span>
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="cc-number"
        value={formattedValue}
        onChange={handleChange}
        disabled={disabled}
        placeholder="Card number"
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-label="Credit card number"
        className={`superui-payment-card__input superui-payment-card__input--${sizeClass}`}
      />
      {trailingIcon && (
        <span className="superui-payment-card__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </div>
  );
});

export { PaymentCard };
export default PaymentCard;
