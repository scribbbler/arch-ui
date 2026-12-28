import React, { forwardRef, useId } from 'react';
import { useParentRadioGroup } from '../RadioGroup';
import { useFormControl } from '../FormControl/index';
import './Radio.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface RadioProps {
  /** The value this radio represents. Compared against RadioGroup's selected value. */
  value: string;
  /**
   * Whether the radio is selected. Use it with onChange when there is no RadioGroup.
   * Ignored inside a RadioGroup, which decides what is selected.
   */
  checked?: boolean;
  /**
   * Whether the radio starts out selected, when you don't control it with checked.
   * Ignored inside a RadioGroup.
   */
  defaultChecked?: boolean;
  /** Called when the radio is selected. Ignored inside a RadioGroup, which has its own. */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /**
   * name forwarded to the native input. Radios that share a name are one set.
   * Ignored inside a RadioGroup, which has its own.
   */
  name?: string;
  /** Disables this radio. Also disabled if parent RadioGroup is disabled. */
  disabled?: boolean;
  /** Shows error styling. A RadioGroup or FormControl can do this too. */
  error?: boolean;
  /** Label content rendered next to the radio circle. */
  children?: React.ReactNode;
  /** Position of the label relative to the circle. Defaults to 'end'. */
  labelPlacement?: 'end' | 'start' | 'top' | 'bottom';
  /** Additional CSS class names for the wrapper. */
  className?: string;
  /** id forwarded to the native input. Auto-generated if not provided. */
  id?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Radio
 *
 * Renders a real `<input type="radio">` for accessibility, with a custom CSS
 * visual circle. Inside a RadioGroup, the group sets the name, what is selected and
 * whether it is disabled. On its own, use checked with onChange, or defaultChecked.
 *
 * @example
 * <RadioGroup legend="Size" name="size" value={size} onChange={setSize}>
 *   <Radio value="small">Small</Radio>
 *   <Radio value="large">Large</Radio>
 * </RadioGroup>
 *
 * @example
 * <Radio name="size" value="small" checked={size === 'small'} onChange={() => setSize('small')}>
 *   Small
 * </Radio>
 */
const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  {
    value,
    checked,
    defaultChecked,
    onChange,
    name,
    disabled: disabledProp = false,
    error = false,
    children,
    labelPlacement = 'end',
    className,
    id: idProp,
  },
  ref
) {
  const generatedId = useId();
  const inputId = idProp ?? `superui-radio-${generatedId}`;

  const group = useParentRadioGroup();
  const control = useFormControl();
  const isDisabled = disabledProp || Boolean((group ?? control).disabled);
  const isInvalid = error || Boolean((group ?? control).invalid);
  /* undefined means that the browser keeps track. The stylesheet reads :checked, because a
     radio gets no event when another one in its set is selected. */
  const isSelected = group ? group.value === value : checked;

  const wrapperClasses = [
    'superui-radio',
    labelPlacement !== 'end' && `superui-radio--label-${labelPlacement}`,
    isSelected && 'superui-radio--selected',
    isDisabled && 'superui-radio--disabled',
    isInvalid && 'superui-radio--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (isDisabled || !e.target.checked) return;
    if (group) group.onChange(value);
    else onChange?.(e);
  }

  /* The input has no tabIndex on purpose. Browsers already make radios that share
     a name one tab stop: the selected radio, or the first when none is selected.
     RadioGroup handles the arrow keys. Without one, the browser does. */
  return (
    <label htmlFor={inputId} className={wrapperClasses}>
      <input
        ref={ref}
        id={inputId}
        type="radio"
        className="superui-radio__input"
        name={group ? group.name : name}
        value={value}
        checked={isSelected}
        defaultChecked={isSelected === undefined ? defaultChecked : undefined}
        disabled={isDisabled}
        required={group?.required}
        onChange={handleChange}
        aria-checked={isSelected}
        /* A group says it for all of its choices. */
        aria-invalid={error || undefined}
      />
      <span className="superui-radio__circle" aria-hidden="true" />
      {children != null && (
        <span className="superui-radio__label">{children}</span>
      )}
    </label>
  );
});

export { Radio };
export default Radio;
