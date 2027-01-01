import type { AriaAttributes } from 'react';
import { useFieldGroup, useFormControl } from '../FormControl/index';

/* Not part of the public API. See decisions/0036-share-field-behavior.md. */

export interface UseFieldOptions {
  id?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  positive?: boolean;
  /** The field's own error state. Left out, the wrapper decides. */
  invalid?: AriaAttributes['aria-invalid'];
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

/** What people pass to a field that hands its other props to an input. */
export type PassedFieldProps = Pick<
  UseFieldOptions,
  'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & { 'aria-invalid'?: UseFieldOptions['invalid']; 'aria-required'?: AriaAttributes['aria-required'] };

/**
 * Joins a field's own props with the FormControl around it. The field's own props win.
 */
export function useField(props: UseFieldOptions) {
  const control = useFormControl();
  const group = useFieldGroup();

  /* In joined fields, the label names one of them. The others have a name of their own. */
  const isExtra = Boolean(group && (props['aria-label'] || props['aria-labelledby']));
  const isInvalid =
    props.invalid === undefined
      ? control.invalid
      : props.invalid !== false && props.invalid !== 'false';

  const messages = control.id
    ? [
        control.invalid && `${control.id}-error`,
        /* Always there. Screen readers skip it if there is no helper text. */
        `${control.id}-helper`,
        ...control.messageIds,
      ]
    : [];

  return {
    id: props.id ?? (isExtra ? undefined : control.id || undefined),
    disabled: props.disabled ?? control.disabled,
    readOnly: props.readOnly ?? control.readOnly,
    required: props.required ?? control.required,
    invalid: isInvalid,
    positive: (props.positive || control.positive) && !isInvalid,
    describedBy: props['aria-describedby'] ?? (messages.filter(Boolean).join(' ') || undefined),
    /** Names a field that is not a single input, such as the boxes of a code. */
    labelledBy:
      props['aria-labelledby'] ??
      (!props['aria-label'] && control.id && control.hasLabel ? `${control.id}-label` : undefined),
  };
}
