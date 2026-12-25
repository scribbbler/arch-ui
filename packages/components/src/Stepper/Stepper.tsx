import React, { forwardRef, useCallback } from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { RemoveIcon } from '@superuikit/icons/RemoveIcon';
import { Button } from '../Button';
import './Stepper.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type StepperSize = 'mini' | 'compact' | 'default' | 'large';

export interface StepperProps {
  /** Current numeric value. */
  value: number;
  /** Called when the value changes. */
  onChange: (value: number) => void;
  /** Minimum allowed value. Defaults to 0. */
  min?: number;
  /** Maximum allowed value. Defaults to Infinity. */
  max?: number;
  /** Step increment/decrement amount. Defaults to 1. */
  step?: number;
  /** Size variant controlling height and font size. Defaults to 'default'. */
  size?: StepperSize;
  /** Disables the stepper. */
  disabled?: boolean;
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
 */
const Stepper = forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    value,
    onChange,
    min = 0,
    max = Infinity,
    step = 1,
    size = 'default',
    disabled = false,
    className,
  },
  ref
) {
  const handleDecrement = useCallback(() => {
    const next = value - step;
    if (next >= min) {
      onChange(next);
    }
  }, [value, step, min, onChange]);

  const handleIncrement = useCallback(() => {
    const next = value + step;
    if (next <= max) {
      onChange(next);
    }
  }, [value, step, max, onChange]);

  const atMin = value <= min;
  const atMax = value >= max;

  const classes = [
    'superui-stepper',
    `superui-stepper--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} className={classes} role="group" aria-label="Stepper">
      <Button
        kind="secondary"
        size={size}
        shape="square"
        disabled={disabled || atMin}
        onClick={handleDecrement}
        aria-label="Decrease value"
        startEnhancer={<RemoveIcon size={16} />}
        className="superui-stepper__button superui-stepper__button--minus"
      />
      <span
        className="superui-stepper__value"
        aria-live="polite"
        aria-label={`Current value: ${value}`}
      >
        {value}
      </span>
      <Button
        kind="secondary"
        size={size}
        shape="square"
        disabled={disabled || atMax}
        onClick={handleIncrement}
        aria-label="Increase value"
        startEnhancer={<AddIcon size={16} />}
        className="superui-stepper__button superui-stepper__button--plus"
      />
    </div>
  );
});

export { Stepper };
export default Stepper;
