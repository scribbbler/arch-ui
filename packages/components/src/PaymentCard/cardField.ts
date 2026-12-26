import { useFieldGroup, useFormControl } from '../FormControl/index';
import type { InputProps } from '../Input/index';
import type { PaymentCardSize } from './index';

/* Not part of the public API. What the expiry date and the security code have in common. */

export interface CardFieldProps
  extends Omit<
    InputProps,
    /* Card data goes to the payment service, and not with a form to your own server. */
    | 'name'
    | 'type'
    | 'size'
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'revealable'
    | 'autoComplete'
    | 'inputMode'
    | 'maxLength'
    | 'minLength'
    | 'pattern'
  > {
  /** Called with the digits only. */
  onChange?: (value: string) => void;
  /** The digits only. */
  value?: string;
  /** The digits to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Height and text size. Defaults to 'default'. */
  size?: PaymentCardSize;
  /** Shows a red outline. */
  error?: boolean;
}

export const INPUT_SIZES = {
  mini: 'xs',
  compact: 'sm',
  default: 'md',
  large: 'lg',
} as const;

/** The name to use when nothing else names the field. */
export function useDefaultName(name: string, props: CardFieldProps): string | undefined {
  const control = useFormControl();
  const group = useFieldGroup();
  if (props['aria-label'] || props['aria-labelledby']) return props['aria-label'];
  /* In joined fields, the label names the card number. */
  const hasLabel = !group && (props.id || (control.id && control.hasLabel));
  return hasLabel ? undefined : name;
}
