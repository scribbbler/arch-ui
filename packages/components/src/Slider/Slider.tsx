import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './Slider.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  /** Current value. Use with onChange for controlled usage. */
  value?: number;
  /** Initial value for uncontrolled usage. */
  defaultValue?: number;
  /** Minimum allowed value. Defaults to 0. */
  min?: number;
  /** Maximum allowed value. Defaults to 100. */
  max?: number;
  /** Increment size for each step. Defaults to 1. */
  step?: number;
  /** Callback fired with the numeric value when the slider changes. */
  onChange?: (value: number) => void;
  /** Disables the slider. */
  disabled?: boolean;
  /** Additional CSS class names applied to the wrapper div. */
  className?: string;
}

/* ─── Helpers ─────────────────────────────────────────────────────────────────── */

/** How far along the line the handle sits, from 0 to 1. Follows the browser's own rules for range inputs. */
function getProgress(value: number | undefined, min: number, max: number, step: number): number {
  if (!(max > min)) return 0;
  const wanted = value === undefined || Number.isNaN(value) ? (min + max) / 2 : value;
  const clamped = Math.min(Math.max(wanted, min), max);
  if (!(step > 0)) return (clamped - min) / (max - min);
  /* Small allowance, because 0.3 / 0.1 is just under 3. */
  const lastStep = Math.floor((max - min) / step + 1e-9);
  const steps = Math.min(Math.round((clamped - min) / step + 1e-9), lastStep);
  return Math.min((steps * step) / (max - min), 1);
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Slider
 *
 * A range slider built on a native <input type="range">. Track and thumb are
 * styled via vendor-prefixed CSS pseudo-elements. Keyboard arrow key behaviour
 * (step navigation, Home/End for min/max) is provided natively by the browser.
 * aria-valuemin, aria-valuemax, and aria-valuenow are provided natively.
 *
 * @example
 * // Controlled
 * <Slider
 *   aria-label="Volume"
 *   value={volume}
 *   min={0}
 *   max={100}
 *   step={5}
 *   onChange={(v) => setVolume(v)}
 * />
 */
const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    onChange,
    disabled = false,
    className,
    style,
    ...rest
  },
  ref
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  /* Follows the handle when the parent does not control the value. */
  const [ownValue, setOwnValue] = useState(defaultValue);
  const progress = getProgress(value ?? ownValue, min, max, step);

  /* A form reset moves the handle without a change event. */
  useEffect(() => {
    function handleReset(e: Event) {
      const input = inputRef.current;
      if (!input || e.target !== input.form) return;
      setTimeout(() => {
        if (!e.defaultPrevented && inputRef.current) setOwnValue(Number(inputRef.current.value));
      });
    }
    document.addEventListener('reset', handleReset);
    return () => document.removeEventListener('reset', handleReset);
  }, []);

  const wrapperClasses = ['superui-slider-wrapper', className]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [
    'superui-slider',
    disabled ? 'superui-slider--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (disabled) return;
    const next = Number(e.target.value);
    setOwnValue(next);
    onChange?.(next);
  }

  /* The only thing CSS cannot work out: where the fill ends. */
  const inputStyle = { ...style, '--superui-slider-progress': progress } as React.CSSProperties;

  return (
    <div className={wrapperClasses}>
      <input
        {...rest}
        ref={inputRef}
        type="range"
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-disabled={disabled ? true : undefined}
        onChange={handleChange}
        className={inputClasses}
        style={inputStyle}
      />
    </div>
  );
});

export { Slider };
export default Slider;
