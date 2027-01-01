import React, { forwardRef, useId, useEffect, useImperativeHandle, useRef } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { RemoveIcon } from '@superuikit/icons/RemoveIcon';
import { useGroupedCheckbox } from '../CheckboxGroup/checkboxGroupContext';
import { useFormReset } from '../field/useFormReset';
import { useKeptValue } from '../kept-value/useKeptValue';
import './CheckboxV2.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CheckboxV2Props {
  /** Whether the checkbox is checked. A CheckboxGroup with a `value` decides this for you. */
  checked?: boolean;
  /** Whether the checkbox starts out checked, for one that keeps track itself. */
  defaultChecked?: boolean;
  /** Called with the new checked state when toggled. */
  onChange?: (checked: boolean) => void;
  /** Primary label text rendered next to the checkbox. */
  label: string;
  /** Secondary description text rendered below the label. */
  description?: string;
  /** Disables the checkbox. */
  disabled?: boolean;
  /** Whether the checkbox is in an indeterminate state. Sets aria-checked="mixed". */
  indeterminate?: boolean;
  /** Shows error styling. Border changes to color-border-danger. */
  error?: boolean;
  /** name attribute forwarded to the native input. */
  name?: string;
  /** value attribute forwarded to the native input. A CheckboxGroup uses it to tell which one is checked. */
  value?: string;
  /** Additional CSS class names for the wrapper. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * CheckboxV2
 *
 * An enhanced checkbox with built-in label and description text support.
 * Renders a real `<input type="checkbox">` for accessibility, with a custom
 * CSS visual overlay. Supports checked, indeterminate, disabled, and error states.
 *
 * @example
 * <CheckboxV2
 *   checked={isChecked}
 *   onChange={setChecked}
 *   label="Accept terms"
 *   description="By checking this you agree to our terms of service."
 * />
 */
const CheckboxV2 = forwardRef<HTMLInputElement, CheckboxV2Props>(function CheckboxV2(
  {
    checked: checkedProp,
    defaultChecked,
    onChange,
    label,
    description,
    disabled: disabledProp = false,
    indeterminate = false,
    error: errorProp = false,
    name: nameProp,
    value,
    className,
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
    invalid: error,
    toggle,
  } = useGroupedCheckbox({
    value,
    name: nameProp,
    checked: ownChecked,
    disabled: disabledProp,
    invalid: errorProp,
  });
  const inputId = `superui-checkbox-v2-${generatedId}`;
  const descriptionId = description ? `superui-checkbox-v2-desc-${generatedId}` : undefined;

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    toggle(e.target.checked);
    setChecked(e.target.checked);
    onChange?.(e.target.checked);
  };

  const wrapperClasses = [
    'superui-checkbox-v2',
    checked && !indeterminate && 'superui-checkbox-v2--checked',
    indeterminate && 'superui-checkbox-v2--indeterminate',
    disabled && 'superui-checkbox-v2--disabled',
    error && 'superui-checkbox-v2--error',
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
        className="superui-checkbox-v2__input"
        checked={checked}
        name={name}
        value={value}
        disabled={disabled}
        onChange={handleChange}
        aria-checked={indeterminate ? 'mixed' : checked}
        aria-invalid={error || undefined}
        aria-describedby={descriptionId}
      />
      <span className="superui-checkbox-v2__box" aria-hidden="true">
        {indeterminate ? <RemoveIcon /> : checked && <CheckIcon />}
      </span>
      <span className="superui-checkbox-v2__content">
        <span className="superui-checkbox-v2__label">{label}</span>
        {description && (
          <span id={descriptionId} className="superui-checkbox-v2__description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
});

export { CheckboxV2 };
export default CheckboxV2;
