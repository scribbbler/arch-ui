import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { SliderEnd, SliderMarks, SliderValues, type SliderExtraProps } from './sliderExtras';
import { getRatio, toStep } from './sliderScale';
import './Slider.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface SliderProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'>,
    SliderExtraProps {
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
  /** Called with the value when people let go of the handle, or after a key. */
  onChangeEnd?: (value: number) => void;
  /** Disables the slider. Also inherited from FormControl. */
  disabled?: boolean;
  /** People can read the value, but not change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Shows the error color. Also inherited from FormControl. */
  isError?: boolean;
  /** Additional CSS class names applied to the wrapper div. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Slider
 *
 * A range slider built on a native <input type="range">. Track and thumb are
 * styled via vendor-prefixed CSS pseudo-elements. For two handles, use RangeSlider. Keyboard arrow key behaviour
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
    onChangeEnd,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    isError,
    marks,
    showValue,
    formatValue,
    startContent,
    endContent,
    onKeyDown,
    className,
    style,
    required,
    ...rest
  },
  ref
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  const { id, disabled, readOnly, invalid, describedBy } = useField({
    ...rest,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required,
    invalid: isError || rest['aria-invalid'],
  });

  /* Follows the handle when the parent does not control the value. */
  const [ownValue, setOwnValue] = useState(defaultValue);
  const wanted = value ?? ownValue;
  /* Without a value, the browser starts in the middle. */
  const current = toStep(
    wanted === undefined || Number.isNaN(wanted) ? (min + max) / 2 : wanted,
    min,
    max,
    step
  );
  const progress = getRatio(current, min, max);

  /* A form reset moves the handle without a change event. */
  useFormReset(inputRef, () => setOwnValue(Number(inputRef.current?.value)));

  /* React's onChange is the browser's input event. The browser's own change event comes
     when people let go. */
  const latestChangeEnd = useRef(onChangeEnd);
  useEffect(() => {
    latestChangeEnd.current = onChangeEnd;
  });
  useEffect(() => {
    const input = inputRef.current;
    const handleEnd = () => latestChangeEnd.current?.(Number(input?.value));
    input?.addEventListener('change', handleEnd);
    return () => input?.removeEventListener('change', handleEnd);
  }, []);

  const hasExtras = Boolean(marks?.length || showValue || startContent || endContent);

  const wrapperClasses = [
    'superui-slider-wrapper',
    hasExtras && 'superui-slider-wrapper--extended',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [
    'superui-slider',
    disabled ? 'superui-slider--disabled' : '',
    readOnly && !disabled ? 'superui-slider--readonly' : '',
    invalid ? 'superui-slider--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (disabled || readOnly) return;
    const next = Number(e.target.value);
    setOwnValue(next);
    onChange?.(next);
  }

  /* A range input has no read-only state. Tab still leaves the field. */
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (readOnly && e.key !== 'Tab') e.preventDefault();
    onKeyDown?.(e);
  }

  /* The only thing CSS cannot work out: where the fill ends. */
  const inputStyle = { ...style, '--superui-slider-progress': progress } as React.CSSProperties;

  return (
    <div className={wrapperClasses}>
      <input
        {...rest}
        ref={inputRef}
        id={id}
        type="range"
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-disabled={disabled ? true : undefined}
        aria-readonly={readOnly || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-valuetext={rest['aria-valuetext'] ?? formatValue?.(current)}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className={inputClasses}
        style={inputStyle}
      />
      <SliderEnd side="start">{startContent}</SliderEnd>
      <SliderValues {...{ min, max, showValue, formatValue }} values={[current]} />
      <SliderMarks {...{ marks, min, max }} />
      <SliderEnd side="end">{endContent}</SliderEnd>
    </div>
  );
});

export { Slider };
export default Slider;
