import React, { forwardRef, useId, useEffect, useImperativeHandle, useRef } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { RemoveIcon } from '@superuikit/icons/RemoveIcon';
import { useGroupedCheckbox } from '../CheckboxGroup/checkboxGroupContext';
import { useFormReset } from '../field/useFormReset';
import { useKeptValue } from '../kept-value/useKeptValue';
import './Checkbox.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CheckboxProps {
  /** Whether the checkbox is checked. A CheckboxGroup with a `value` decides this for you. */
  checked?: boolean;
  /** Whether the checkbox starts out checked, for one that keeps track itself. */
  defaultChecked?: boolean;
  /** Whether the checkbox is in an indeterminate state. Sets aria-checked="mixed". */
  indeterminate?: boolean;
  /** Disables the checkbox. */
  disabled?: boolean;
  /** Shows error styling. Border changes to color-border-danger. */
  isError?: boolean;
  /** Called when the checked state changes. */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Label content rendered next to the checkbox. */
  children?: React.ReactNode;
  /** Position of the label relative to the checkbox. Defaults to 'end'. */
  labelPlacement?: 'end' | 'start' | 'top' | 'bottom';
  /** Additional CSS class names for the wrapper. */
  className?: string;
  /** id forwarded to the native input. Auto-generated if not provided. */
  id?: string;
  /** name attribute forwarded to the native input. */
  name?: string;
  /** value attribute forwarded to the native input. A CheckboxGroup uses it to tell which one is checked. */
  value?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Checkbox
 *
 * Renders a real `<input type="checkbox">` for accessibility, with a custom
 * CSS visual overlay. Supports checked, indeterminate, disabled, and error states.
 *
 * @example
 * <Checkbox checked={isChecked} onChange={e => setChecked(e.target.checked)}>
 *   Accept terms
 * </Checkbox>
 */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    checked: checkedProp,
    defaultChecked,
    indeterminate = false,
    disabled: disabledProp = false,
    isError: isErrorProp = false,
    onChange,
    children,
    labelPlacement = 'end',
    className,
    id: idProp,
    name: nameProp,
    value,
  },
  ref
) {
  const generatedId = useId();
  const [ownChecked, setChecked, resetChecked] = useKeptValue(
    /* Without checked and defaultChecked the box stays empty, as it always has. */
    checkedProp === undefined && defaultChecked === undefined ? false : checkedProp,
    defaultChecked ?? false,
    undefined,
    false
  );
  const {
    name,
    checked,
    disabled,
    invalid: isError,
    toggle,
  } = useGroupedCheckbox({
    value,
    name: nameProp,
    checked: ownChecked,
    disabled: disabledProp,
    invalid: isErrorProp,
  });
  const inputId = idProp ?? `superui-checkbox-${generatedId}`;

  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);
  useFormReset(inputRef, () => {
    /* The browser puts the box back to how it was at first, and React doesn't notice. */
    if (inputRef.current) inputRef.current.checked = checked;
    resetChecked();
  });

  /* Apply indeterminate DOM property — cannot be done via HTML attribute */
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const wrapperClasses = [
    'superui-checkbox',
    labelPlacement === 'start' && 'superui-checkbox--label-start',
    labelPlacement === 'top' && 'superui-checkbox--label-top',
    labelPlacement === 'bottom' && 'superui-checkbox--label-bottom',
    checked && !indeterminate && 'superui-checkbox--checked',
    indeterminate && 'superui-checkbox--indeterminate',
    disabled && 'superui-checkbox--disabled',
    isError && 'superui-checkbox--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label htmlFor={inputId} className={wrapperClasses}>
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        className="superui-checkbox__input"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          toggle(event.target.checked);
          setChecked(event.target.checked);
          onChange?.(event);
        }}
        name={name}
        value={value}
        aria-checked={indeterminate ? 'mixed' : checked}
        aria-invalid={isError || undefined}
      />
      <span className="superui-checkbox__box" aria-hidden="true">
        {indeterminate ? <RemoveIcon /> : checked && <CheckIcon />}
      </span>
      {children != null && (
        <span className="superui-checkbox__label">{children}</span>
      )}
    </label>
  );
});

export { Checkbox };
export default Checkbox;
