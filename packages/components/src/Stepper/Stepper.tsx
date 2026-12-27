import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { RemoveIcon } from '@superuikit/icons/RemoveIcon';
import { useAnnouncer } from '../announcer';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useKeptValue } from '../kept-value/useKeptValue';
import { useField } from '../field/useField';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type StepperLabels } from './Stepper.labels';
import './Stepper.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type StepperSize = 'mini' | 'compact' | 'default' | 'large';

export interface StepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Current numeric value. Leave it out to let the stepper keep its own. */
  value?: number;
  /** The value at the start, for a stepper that keeps its own. Defaults to `min`. */
  defaultValue?: number;
  /** Name of the field in a form. Sends the number, also with `formatValue`. */
  name?: string;
  /** Called when the value changes. */
  onChange?: (value: number) => void;
  /** Minimum allowed value. Defaults to 0. */
  min?: number;
  /** Maximum allowed value. Defaults to Infinity. */
  max?: number;
  /** Step increment/decrement amount. Defaults to 1. */
  step?: number;
  /** Size variant controlling height and font size. Defaults to 'default'. */
  size?: StepperSize;
  /**
   * Lets people type a number between the buttons. A number that is too high or too low becomes
   * the nearest one that is allowed. Defaults to false.
   */
  isEditable?: boolean;
  /** How the value is written, such as "1 h 30 min" for 90. While people type, they see the number. */
  formatValue?: (value: number) => string;
  /** Replaces the built-in words. */
  labels?: Partial<StepperLabels>;
  /** As wide as the space around it, with the number in the middle. Defaults to false. */
  fullWidth?: boolean;
  /** Disables the stepper. */
  disabled?: boolean;
  /** Shows the number, but nobody can change it. */
  readOnly?: boolean;
  /** Additional CSS class names applied to the outer wrapper. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Stepper
 *
 * A numeric input with increment/decrement buttons. Renders a flex row with
 * a minus button, a value display, and a plus button.
 *
 * @example
 * <Stepper value={count} onChange={setCount} min={0} max={10} />
 *
 * @example
 * <Stepper aria-label="Minutes" isEditable value={time} onChange={setTime} step={15} max={240}
 *   formatValue={(minutes) => `${minutes} min`} />
 */
const Stepper = forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    value: valueProp,
    defaultValue,
    onChange: onChangeProp,
    name,
    min = 0,
    max = Infinity,
    step = 1,
    size = 'default',
    disabled: disabledProp,
    readOnly: readOnlyProp,
    isEditable = false,
    formatValue = String,
    labels,
    fullWidth = false,
    className,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': ariaRequired,
    ...rest
  },
  ref
) {
  const field = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: ariaRequired === undefined ? undefined : ariaRequired === true || ariaRequired === 'true',
    invalid: ariaInvalid,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });
  const { disabled, readOnly } = field;
  const isLocked = disabled || readOnly;
  const lowest = Number.isFinite(min) ? min : 0;
  const [value, onChange, resetValue] = useKeptValue(valueProp, defaultValue ?? lowest, onChangeProp, lowest);
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
  useFormReset(rootRef, resetValue);

  const handleDecrement = () => {
    const next = value - step;
    if (next >= min) {
      onChange(next);
    }
  };

  const handleIncrement = () => {
    const next = value + step;
    if (next <= max) {
      onChange(next);
    }
  };

  const text = useWords('stepper', DEFAULT_LABELS, labels);
  const announce = useAnnouncer();
  /* What people are typing. The app only hears about it when they are done. */
  const [draft, setDraft] = useState<string | null>(null);
  /* With focus, the plain number shows, ready to be replaced. */
  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useFieldFocus(inputRef);
  useEffect(() => {
    if (isEditing) inputRef.current?.select();
  }, [isEditing]);
  const shown = draft ?? (isEditing ? String(value) : formatValue(value));
  /* People also type a comma, and spaces around the number. */
  const typed = draft === null || !draft.trim() ? NaN : Number(draft.trim().replace(',', '.'));
  const isInvalid = field.invalid || (draft !== null && draft.trim() !== '' && !(Number.isFinite(typed) && typed >= min && typed <= max));

  const commit = () => {
    if (draft === null) return;
    setDraft(null);
    if (Number.isNaN(typed)) return;
    const next = Math.min(max, Math.max(min, typed));
    /* A number with hundreds of digits is no number for a computer. */
    if (!Number.isFinite(next)) return;
    if (typed < min) announce(text.tooLow(formatValue(min)));
    if (typed > max) announce(text.tooHigh(formatValue(max)));
    if (next !== value) onChange(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isLocked) return;
    /* The arrows start from what people just typed. */
    const from = Number.isNaN(typed) ? value : typed;
    const jumps: Record<string, number> = {
      ArrowUp: from + step,
      ArrowDown: from - step,
      PageUp: from + step * 10,
      PageDown: from - step * 10,
      Home: min,
      End: max,
    };
    if (event.key === 'Enter') {
      commit();
    } else if (event.key === 'Escape' && draft !== null) {
      /* Only this, not the dialog around it. */
      event.stopPropagation();
      setDraft(null);
    } else if (event.key in jumps && Number.isFinite(jumps[event.key])) {
      /* While people type, Home and End move the cursor. */
      if (draft !== null && (event.key === 'Home' || event.key === 'End')) return;
      event.preventDefault();
      setDraft(null);
      const next = Math.min(max, Math.max(min, jumps[event.key]));
      if (next !== value) onChange(next);
    }
  };

  const atMin = value <= min;
  const atMax = value >= max;

  const classes = [
    'superui-stepper',
    `superui-stepper--${size}`,
    fullWidth && 'superui-stepper--full-width',
    isInvalid && 'superui-stepper--invalid',
    disabled && 'superui-stepper--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const names = {
    'aria-label': field.labelledBy ? undefined : (ariaLabel ?? text.group),
    'aria-labelledby': field.labelledBy,
  };

  return (
    <div
      role="group"
      {...rest}
      {...names}
      /* With typing, the id and the messages of a FormControl belong to the field inside. */
      id={idProp ?? (isEditable ? undefined : field.id)}
      aria-describedby={isEditable ? undefined : field.describedBy}
      ref={rootRef}
      className={classes}
    >
      <Button
        kind="secondary"
        size={size}
        shape="square"
        disabled={isLocked || atMin}
        onClick={handleDecrement}
        aria-label={text.decrease}
        startEnhancer={<RemoveIcon />}
        className="superui-stepper__button superui-stepper__button--minus"
      />
      {isEditable ? (
        <input
          ref={inputRef}
          className="superui-stepper__value superui-stepper__input"
          type="text"
          inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
          autoComplete="off"
          role="spinbutton"
          {...names}
          id={idProp ? undefined : field.id}
          aria-describedby={field.describedBy}
          aria-required={field.required || undefined}
          aria-valuenow={value}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={formatValue(value)}
          aria-invalid={isInvalid || undefined}
          disabled={disabled}
          readOnly={readOnly}
          /* As wide as what is in it, so a long value isn't cut. */
          size={Math.max(1, shown.length)}
          value={shown}
          onFocus={() => setIsEditing(true)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            setIsEditing(false);
            commit();
          }}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span className="superui-stepper__value" aria-live="polite" aria-label={text.value(formatValue(value))}>
          {formatValue(value)}
        </span>
      )}
      <Button
        kind="secondary"
        size={size}
        shape="square"
        disabled={isLocked || atMax}
        onClick={handleIncrement}
        aria-label={text.increase}
        startEnhancer={<AddIcon />}
        className="superui-stepper__button superui-stepper__button--plus"
      />
      <FormValue name={name} value={value} disabled={disabled} />
    </div>
  );
});

export { Stepper };
export default Stepper;
