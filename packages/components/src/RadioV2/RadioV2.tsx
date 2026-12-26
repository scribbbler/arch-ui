import React, { forwardRef, useId } from 'react';
import { useParentRadioGroup } from '../RadioGroup';
import { useFormControl } from '../FormControl/index';
import './RadioV2.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface RadioV2Props {
  /**
   * Whether the radio is selected. Leave it out to let the browser keep track.
   * Ignored inside a RadioGroup, which decides what is selected.
   */
  checked?: boolean;
  /**
   * Whether the radio starts out selected, when you don't control it with checked.
   * Ignored inside a RadioGroup.
   */
  defaultChecked?: boolean;
  /**
   * Called with true when the radio is selected. Inside a RadioGroup, use the group's
   * onChange: this one is not called for the arrow keys there.
   */
  onChange?: (checked: boolean) => void;
  /**
   * Name attribute for the native input. Groups radios with the same name.
   * Ignored inside a RadioGroup, which has its own.
   */
  name?: string;
  /** Value attribute for the native input. A RadioGroup needs it to select this radio. */
  value?: string;
  /** Primary label text rendered next to the radio. */
  label: string;
  /** Secondary description text rendered below the label. */
  description?: string;
  /** Disables the radio. Also disabled if the parent RadioGroup is disabled. */
  disabled?: boolean;
  /** Shows error styling. Border changes to color-border-danger. */
  error?: boolean;
  /** Position of the label relative to the circle. Defaults to 'end'. */
  labelPlacement?: 'end' | 'start' | 'top' | 'bottom';
  /** Additional CSS class names for the wrapper. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * RadioV2
 *
 * An enhanced radio button with built-in label and description text support.
 * Renders a real `<input type="radio">` for accessibility, with a custom CSS
 * visual circle. Supports checked, disabled, and error states. Inside a RadioGroup,
 * the group sets the name, what is selected and whether it is disabled.
 *
 * @example
 * <RadioV2
 *   checked={selected === 'option1'}
 *   onChange={() => setSelected('option1')}
 *   name="options"
 *   value="option1"
 *   label="Option 1"
 *   description="This is the first option with a description."
 * />
 *
 * @example
 * <RadioGroup legend="Plan" name="plan" value={plan} onChange={setPlan}>
 *   <RadioV2 value="free" label="Free" />
 *   <RadioV2 value="pro" label="Pro" description="For teams" />
 * </RadioGroup>
 */
const RadioV2 = forwardRef<HTMLInputElement, RadioV2Props>(function RadioV2(
  {
    checked: checkedProp,
    defaultChecked,
    onChange,
    name,
    value,
    label,
    description,
    disabled: disabledProp = false,
    error = false,
    labelPlacement = 'end',
    className,
  },
  ref
) {
  const generatedId = useId();
  const inputId = `superui-radio-v2-${generatedId}`;
  const descriptionId = description ? `superui-radio-v2-desc-${generatedId}` : undefined;

  const group = useParentRadioGroup();
  const control = useFormControl();
  const disabled = disabledProp || Boolean((group ?? control).disabled);
  const isInvalid = error || Boolean((group ?? control).invalid);
  /* A group can only select a radio that has a value.
     undefined means that the browser keeps track. The stylesheet reads :checked, because a
     radio gets no event when another one in its set is selected. */
  const checked = group && value !== undefined ? group.value === value : checkedProp;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.checked) return;
    if (value !== undefined) group?.onChange(value);
    onChange?.(true);
  };

  const wrapperClasses = [
    'superui-radio-v2',
    labelPlacement !== 'end' && `superui-radio-v2--label-${labelPlacement}`,
    checked && 'superui-radio-v2--selected',
    disabled && 'superui-radio-v2--disabled',
    isInvalid && 'superui-radio-v2--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label htmlFor={inputId} className={wrapperClasses}>
      <input
        ref={ref}
        id={inputId}
        type="radio"
        className="superui-radio-v2__input"
        name={group ? group.name : name}
        value={value}
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        disabled={disabled}
        required={group?.required}
        onChange={handleChange}
        aria-checked={checked}
        aria-invalid={error || undefined}
        aria-describedby={descriptionId}
      />
      <span className="superui-radio-v2__circle" aria-hidden="true" />
      <span className="superui-radio-v2__content">
        <span className="superui-radio-v2__label">{label}</span>
        {description && (
          <span id={descriptionId} className="superui-radio-v2__description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
});

export { RadioV2 };
export default RadioV2;
