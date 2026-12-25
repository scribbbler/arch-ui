import { createContext, useContext, useEffect } from 'react';
import { useFormControl } from '../FormControl/index';

/* Kept apart from CheckboxGroup, which shows a Checkbox of its own. */

export interface CheckboxGroupContextValue {
  disabled: boolean;
  /** Shows every checkbox in the error look. */
  invalid?: boolean;
  /** Name for every checkbox in a form. */
  name?: string;
  /** The checked ones. Left out when each checkbox takes care of itself. */
  values?: string[];
  onToggle?: (value: string, checked: boolean) => void;
  /** Tells the group about a checkbox, for "select all". Returns a function that takes it back. */
  register?: (option: CheckboxOption) => () => void;
}

export interface CheckboxOption {
  value: string;
  disabled: boolean;
}

const noGroup: CheckboxGroupContextValue = { disabled: false };

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue>(noGroup);

/**
 * useCheckboxGroup — read the nearest CheckboxGroup context.
 * Returns defaults when used outside a CheckboxGroup.
 */
export function useCheckboxGroup(): CheckboxGroupContextValue {
  return useContext(CheckboxGroupContext);
}

/** Joins a checkbox's own props with the group or the FormControl around it. Not part of the public API. */
export function useGroupedCheckbox(props: {
  value?: string;
  name?: string;
  checked: boolean;
  disabled: boolean;
  invalid: boolean;
}) {
  const group = useCheckboxGroup();
  const control = useFormControl();
  const isAlone = group === noGroup;
  const { value, disabled } = props;
  const { register, values, onToggle } = group;

  useEffect(
    () => (register && value !== undefined ? register({ value, disabled }) : undefined),
    [register, value, disabled]
  );

  return {
    name: props.name ?? group.name,
    checked: values && value !== undefined ? values.includes(value) : props.checked,
    disabled: disabled || (isAlone ? control.disabled : group.disabled),
    invalid: props.invalid || (isAlone ? control.invalid : Boolean(group.invalid)),
    toggle: (checked: boolean) => {
      if (value !== undefined) onToggle?.(value, checked);
    },
  };
}
