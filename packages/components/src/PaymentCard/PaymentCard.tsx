import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { CreditCardIcon } from '@superuikit/icons/CreditCardIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { clearField } from '../field/clearField';
import { useField } from '../field/useField';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useInputMask } from '../input-mask';
import { CARD_MASKS, getCardType } from './cardTypes';
import { DEFAULT_PAYMENT_CARD_LABELS, type PaymentCardLabels } from './PaymentCard.labels';
import './PaymentCard.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type PaymentCardSize = 'mini' | 'compact' | 'default' | 'large';


export interface PaymentCardProps {
  /** Card number value (digits only). */
  value?: string;
  /** The digits to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called when the card number changes. Receives digits only. */
  onChange?: (value: string) => void;
  /** Disables the input. Also inherited from FormControl. */
  disabled?: boolean;
  /** People can read and copy the number, but not change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** The form can't be sent without it. Also inherited from FormControl. */
  required?: boolean;
  /** Adds a button that empties the field. */
  clearable?: boolean;
  /** Defaults to 'Card number'. */
  placeholder?: string;
  /** Id of the input. Inherited from FormControl. */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Called when people leave the field. A good time to check the number. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  /** Override default labels for internationalisation. */
  labels?: Partial<PaymentCardLabels>;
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

const cardMask = (digits: string) => CARD_MASKS[getCardType(digits)];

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
    value,
    defaultValue,
    onChange,
    onBlur,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    clearable = false,
    placeholder = 'Card number',
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    size = 'default',
    error: errorProp = false,
    positive: positiveProp = false,
    labels: labelsProp,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
  },
  ref
) {
  const labels = { ...DEFAULT_PAYMENT_CARD_LABELS, ...labelsProp };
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
  const { field, value: digits } = useInputMask({ mask: cardMask, value, defaultValue, onChange });
  const cardType = getCardType(digits);
  const cardLabel = { ...DEFAULT_PAYMENT_CARD_LABELS.brands, ...labelsProp?.brands }[cardType];
  const cardName = { ...DEFAULT_PAYMENT_CARD_LABELS.brandNames, ...labelsProp?.brandNames }[cardType];
  const loadingId = useId();
  const brandId = useId();
  /* An id of its own means that a label points to it. */
  const defaultName = labelledBy || idProp ? undefined : labels.cardNumber;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  useFieldFocus(wrapperRef);

  /* A new description isn't read while people type, so the name is also said when it changes. */
  const announce = useAnnouncer();
  const saidName = useRef(cardName);
  useEffect(() => {
    if (saidName.current === cardName) return;
    saidName.current = cardName;
    if (cardName && document.activeElement === inputRef.current) announce(cardName);
  }, [cardName, announce]);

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

  const showClear = clearable && !disabled && !readOnly && digits !== '';

  const wrapperClasses = [
    'superui-payment-card',
    `superui-payment-card--${sizeClass}`,
    error ? 'superui-payment-card--error' : '',
    positive ? 'superui-payment-card--positive' : '',
    disabled ? 'superui-payment-card--disabled' : '',
    cardLabel && cardLabel.length > 4 && 'superui-payment-card--long-brand',
    showClear && 'superui-payment-card--has-clear',
    trailingIcon && 'superui-payment-card--has-icon',
    complete && 'superui-payment-card--complete',
    incomplete && 'superui-payment-card--incomplete',
    loading && 'superui-payment-card--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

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
        {...field}
        ref={inputRef}
        id={id}
        type="text"
        autoComplete="cc-number"
        onBlur={onBlur}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        placeholder={placeholder}
        aria-required={required ? true : undefined}
        aria-invalid={error ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-label={ariaLabel ?? defaultName}
        aria-labelledby={labelledBy}
        aria-describedby={[cardName && brandId, describedBy, loading && loadingId].filter(Boolean).join(' ') || undefined}
        className={`superui-payment-card__input superui-payment-card__input--${sizeClass}`}
      />
      {showClear && (
        <Button
          kind="tertiary"
          size="compact"
          shape="square"
          className="superui-payment-card__clear"
          aria-label={labels.clear}
          onClick={() => clearField(inputRef.current)}
          startEnhancer={<CloseIcon />}
        />
      )}
      {trailingIcon && (
        <span className="superui-payment-card__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {cardName && (
        <span id={brandId}>
          <VisuallyHidden>{cardName}</VisuallyHidden>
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

export { PaymentCard };
export default PaymentCard;
