import React, { forwardRef, useRef, useState } from 'react';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { useWords } from '../Locale/useWords';
import { defaultRangeSliderLabels, type RangeSliderLabels } from './RangeSlider.labels';
import {
  SliderEnd,
  SliderMarks,
  SliderValues,
  type SliderExtraProps,
} from '../Slider/sliderExtras';
import { getRatio, toStep } from '../Slider/sliderScale';
import './RangeSlider.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

type Range = [low: number, high: number];

export interface RangeSliderProps extends SliderExtraProps {
  /** The lowest and the highest value. Use with onChange. */
  value?: Range;
  /** The values to start with, when value is not passed. Defaults to all of the line. */
  defaultValue?: Range;
  /** Minimum allowed value. Defaults to 0. */
  min?: number;
  /** Maximum allowed value. Defaults to 100. */
  max?: number;
  /** Increment size for each step. Defaults to 1. */
  step?: number;
  /** Called with both values while people move a handle. */
  onChange?: (value: Range) => void;
  /** Called with both values when people let go of a handle, or after a key. */
  onChangeEnd?: (value: Range) => void;
  /** Disables both handles. Also inherited from FormControl. */
  disabled?: boolean;
  /** People can read the values, but not change them. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Shows the error color. Also inherited from FormControl. */
  isError?: boolean;
  /** Name of the lowest value in a form. */
  startName?: string;
  /** Name of the highest value in a form. */
  endName?: string;
  /** Id of the first handle. Inherited from FormControl. */
  id?: string;
  /** Names the pair when there is no visible label. */
  'aria-label'?: string;
  /** Id of a text that names the pair. */
  'aria-labelledby'?: string;
  /** Id of a text that explains the pair. Inherited from FormControl. */
  'aria-describedby'?: string;
  /** The words for each handle. */
  labels?: Partial<RangeSliderLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * RangeSlider
 *
 * A slider with two handles, for a lowest and a highest value. Each handle is a native
 * range input, so the keys and forms work as in Slider. The handles stop at each other.
 *
 * @example
 * <RangeSlider aria-label="Price" value={price} onChange={setPrice} max={200} step={5} />
 */
const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(function RangeSlider(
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
    startName,
    endName,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    labels: labelsProp,
    marks,
    showValue,
    formatValue,
    startContent,
    endContent,
    className,
  },
  ref
) {
  const labels = useWords('rangeSlider', defaultRangeSliderLabels, labelsProp);
  const { id, disabled, readOnly, invalid, describedBy, labelledBy } = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    invalid: isError || undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });

  const areaRef = useRef<HTMLDivElement>(null);
  const [ownValue, setOwnValue] = useState<Range>(defaultValue ?? [min, max]);
  const [first, second] = value ?? ownValue;
  const low = toStep(Math.min(first, second), min, max, step);
  const high = toStep(Math.max(first, second), min, max, step);

  /* Both handles can move before React draws again. */
  const latest = useRef<Range>([low, high]);
  latest.current = [low, high];

  useFormReset(areaRef, () => setOwnValue(defaultValue ?? [min, max]));

  /** Moves a handle. It stops at the other one. */
  const moveTo = (handle: 0 | 1, wanted: number) => {
    const [currentLow, currentHigh] = latest.current;
    const next = toStep(wanted, min, max, step);
    const range: Range =
      handle === 0 ? [Math.min(next, currentHigh), currentHigh] : [currentLow, Math.max(next, currentLow)];
    if (range[handle] === latest.current[handle]) return;
    latest.current = range;
    setOwnValue(range);
    onChange?.(range);
  };

  /* ── Mouse and finger ────────────────────────────────────────────────── */

  const [isDragging, setIsDragging] = useState(false);
  const [isPointer, setIsPointer] = useState(false);
  const drag = useRef<{ handle?: 0 | 1; from: Range } | null>(null);
  const isFixed = disabled || readOnly;

  /** The value under the pointer. */
  const getValueAt = (area: HTMLElement, clientX: number) => {
    /* As long as the way that the middle of a handle can go. */
    const way = area.querySelector('.superui-range-slider__way')?.getBoundingClientRect();
    if (!way?.width) return min;
    const fromLeft = (clientX - way.left) / way.width;
    const isRtl = getComputedStyle(area).direction === 'rtl';
    return min + (isRtl ? 1 - fromLeft : fromLeft) * (max - min);
  };

  const dragTo = (area: HTMLElement, clientX: number) => {
    if (!drag.current) return;
    const wanted = getValueAt(area, clientX);
    const [currentLow, currentHigh] = latest.current;
    if (drag.current.handle === undefined) {
      const toLow = Math.abs(wanted - currentLow);
      const toHigh = Math.abs(wanted - currentHigh);
      if (toLow === toHigh) {
        /* Both handles in one place: the direction decides. */
        if (toStep(wanted, min, max, step) === currentLow) return;
        drag.current.handle = wanted < currentLow ? 0 : 1;
      } else {
        drag.current.handle = toLow < toHigh ? 0 : 1;
      }
      area.querySelectorAll('input')[drag.current.handle].focus({ preventScroll: true });
    }
    moveTo(drag.current.handle, wanted);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFixed || e.button !== 0) return;
    /* The browser would move the focus away again. */
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { from: latest.current };
    setIsDragging(true);
    setIsPointer(true);
    dragTo(e.currentTarget, e.clientX);
  };

  const handlePointerEnd = () => {
    if (!drag.current) return;
    const { from } = drag.current;
    drag.current = null;
    setIsDragging(false);
    const [currentLow, currentHigh] = latest.current;
    if (from[0] !== currentLow || from[1] !== currentHigh) onChangeEnd?.(latest.current);
  };

  /* ── Render ──────────────────────────────────────────────────────────── */

  const rootClasses = [
    'superui-slider-wrapper',
    'superui-slider-wrapper--extended',
    'superui-range-slider',
    disabled && 'superui-range-slider--disabled',
    readOnly && !disabled && 'superui-range-slider--readonly',
    invalid && 'superui-range-slider--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [
    'superui-slider',
    disabled && 'superui-slider--disabled',
    readOnly && !disabled && 'superui-slider--readonly',
    invalid && 'superui-slider--error',
  ]
    .filter(Boolean)
    .join(' ');

  const fillStyle = {
    '--superui-slider-from': getRatio(low, min, max),
    '--superui-slider-to': getRatio(high, min, max),
  } as React.CSSProperties;

  const renderHandle = (handle: 0 | 1) => {
    const current = handle === 0 ? low : high;
    return (
      <input
        type="range"
        id={handle === 0 ? id : undefined}
        name={handle === 0 ? startName : endName}
        className={inputClasses}
        value={current}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={handle === 0 ? labels.start : labels.end}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-readonly={readOnly || undefined}
        aria-valuetext={formatValue?.(current)}
        onChange={(e) => {
          if (isFixed) return;
          const before = latest.current;
          moveTo(handle, Number(e.target.value));
          if (latest.current !== before) onChangeEnd?.(latest.current);
        }}
        onKeyDown={(e) => {
          setIsPointer(false);
          if (readOnly && e.key !== 'Tab') e.preventDefault();
        }}
        onFocus={() => {
          if (!drag.current) setIsPointer(false);
        }}
      />
    );
  };

  return (
    <div
      ref={ref}
      className={rootClasses}
      role="group"
      aria-label={labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy}
      data-dragging={isDragging || undefined}
      data-pointer={isPointer || undefined}
    >
      <SliderEnd side="start">{startContent}</SliderEnd>
      <SliderValues {...{ min, max, showValue, formatValue }} values={[low, high]} />
      <div
        ref={areaRef}
        className="superui-range-slider__area"
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => dragTo(e.currentTarget, e.clientX)}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="superui-range-slider__line">
          <div className="superui-range-slider__way">
            <div className="superui-range-slider__fill" style={fillStyle} />
          </div>
        </div>
        {renderHandle(0)}
        {renderHandle(1)}
      </div>
      <SliderMarks {...{ marks, min, max }} />
      <SliderEnd side="end">{endContent}</SliderEnd>
    </div>
  );
});

export { RangeSlider };
export default RangeSlider;
