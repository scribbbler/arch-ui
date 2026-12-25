import { forwardRef } from 'react';
import { useInputMask } from '../input-mask';
import { Input } from '../Input';
import type { CardType } from '../PaymentCard';
import { INPUT_SIZES, useDefaultName, type CardFieldProps } from '../PaymentCard/cardField';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface PaymentCardCodeProps extends CardFieldProps {
  /** Amex has 4 digits, the others have 3. Without it, both fit. See getCardType. */
  cardType?: CardType;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PaymentCardCode
 *
 * The security code of a payment card. Takes 3 or 4 digits, and lets the browser fill it in.
 *
 * @example
 * <PaymentCardCode cardType={getCardType(number)} value={code} onChange={setCode} />
 */
const PaymentCardCode = forwardRef<HTMLInputElement, PaymentCardCodeProps>(
  function PaymentCardCode(props, ref) {
    const {
      value,
      defaultValue,
      onChange,
      cardType = 'unknown',
      size = 'default',
      error = false,
      placeholder = 'CVC',
      ...rest
    } = props;
    const name = useDefaultName('Security code', props);
    const hasFour = cardType === 'amex' || cardType === 'unknown';
    const { field } = useInputMask({
      mask: hasFour ? '0000' : '000',
      value,
      defaultValue,
      onChange,
    });

    return (
      <Input
        aria-invalid={error || undefined}
        {...rest}
        ref={ref}
        size={INPUT_SIZES[size]}
        aria-label={name}
        placeholder={placeholder}
        autoComplete="cc-csc"
        {...field}
      />
    );
  }
);

export { PaymentCardCode };
export default PaymentCardCode;
