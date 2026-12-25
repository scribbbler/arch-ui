import type { ReactNode } from 'react';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { useFormControl } from '../FormControl/index';

/* Not part of the public API. What groups of checkboxes, radios and tiles have in common. */

export interface GroupStateOptions {
  id: string;
  disabled?: boolean;
  required?: boolean;
  errorMessage?: ReactNode;
}

/** A message makes the group invalid. The FormControl around it can too. */
export function useGroupState({ id, disabled, required, errorMessage }: GroupStateOptions) {
  const control = useFormControl();
  const hasMessage = Boolean(errorMessage);
  return {
    disabled: Boolean(disabled) || control.disabled,
    required: Boolean(required) || control.required,
    invalid: hasMessage || control.invalid,
    describedBy:
      [
        hasMessage && `${id}-error`,
        control.id && control.invalid && `${control.id}-error`,
        /* Always there. Screen readers skip it if there is no helper text. */
        control.id && `${control.id}-helper`,
      ]
        .filter(Boolean)
        .join(' ') || undefined,
  };
}

/** Looks and sounds like FormErrorMessage. */
export function GroupError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <div id={`${id}-error`} role="alert" aria-live="polite" className="superui-form-error-message">
      <WarningIcon filled className="superui-form-error-message__icon" />
      <div className="superui-form-error-message__text">{children}</div>
    </div>
  );
}
