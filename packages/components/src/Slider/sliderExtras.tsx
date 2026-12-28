import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { getRatio, placeTwoValues } from './sliderScale';
import './Slider.css';

/* What a Slider and a RangeSlider can show around the line. */

export interface SliderMark {
  value: number;
  /** A short word below the line. */
  label?: string;
}

/** While people move a handle, or all the time. */
export type SliderShowValue = 'drag' | 'always';

export interface SliderExtraProps {
  /** Places on the line that matter, with a short word each. */
  marks?: SliderMark[];
  /** Shows the value above the handle: while people move it, or always. */
  showValue?: SliderShowValue;
  /** Turns a value into words, such as "€20". Screen readers say them too. */
  formatValue?: (value: number) => string;
  /** A word or an icon before the line. */
  startContent?: ReactNode;
  /** A word or an icon after the line. */
  endContent?: ReactNode;
}

const grow = (part: number) => ({ '--superui-slider-part': part }) as CSSProperties;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The room of two values depends on each other, so each one pushes the other away from its handle.
 * This puts both where a slider with one handle has its value, and apart when they would touch.
 */
function useValuesOverHandles(rowRef: RefObject<HTMLDivElement | null>, ratios: number[]) {
  const place = () => {
    const row = rowRef.current;
    if (!row || ratios.length < 2) return;
    const [first, second] = row.querySelectorAll<HTMLElement>('.superui-slider__value');
    const room = row.clientWidth;
    first.style.removeProperty('--superui-slider-shift');
    second.style.removeProperty('--superui-slider-shift');
    if (!room) return;
    const isRtl = getComputedStyle(row).direction === 'rtl';
    const line = row.getBoundingClientRect();
    const startOf = (value: HTMLElement) => {
      const box = value.getBoundingClientRect();
      return isRtl ? line.right - box.right : box.left - line.left;
    };
    const gap = parseFloat(getComputedStyle(second).marginInlineStart) || 0;
    const wanted = placeTwoValues([ratios[0], ratios[1]], [first.offsetWidth, second.offsetWidth], gap, room);
    [first, second].forEach((value, index) => {
      const shift = (wanted[index] - startOf(value)) * (isRtl ? -1 : 1);
      value.style.setProperty('--superui-slider-shift', `${shift}px`);
    });
  };
  const placeRef = useRef(place);
  useIsomorphicLayoutEffect(() => {
    placeRef.current = place;
    place();
  });
  useEffect(() => {
    if (!rowRef.current || ratios.length < 2 || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => placeRef.current());
    observer.observe(rowRef.current);
    return () => observer.disconnect();
  }, [rowRef, ratios.length]);
}

export function SliderValues({
  showValue,
  ...props
}: SliderValuesProps) {
  return showValue ? <Values showValue={showValue} {...props} /> : null;
}

type SliderValuesProps = Pick<SliderExtraProps, 'showValue' | 'formatValue'> & {
  values: number[];
  min: number;
  max: number;
};

function Values({
  values,
  min,
  max,
  showValue,
  formatValue = String,
}: SliderValuesProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  useValuesOverHandles(rowRef, values.map((value) => getRatio(value, min, max)));
  /* Empty parts push the values into place, so these never touch or leave the line. */
  let before = 0;
  return (
    <div
      ref={rowRef}
      className={`superui-slider__values superui-slider__values--${showValue}`}
      aria-hidden="true"
    >
      {values.map((value, index) => {
        const ratio = getRatio(value, min, max);
        const partStyle = grow(ratio - before);
        before = ratio;
        return [
          <span key={`part-${index}`} className="superui-slider__part" style={partStyle} />,
          <span key={`value-${index}`} className="superui-slider__value">
            {formatValue(value)}
          </span>,
        ];
      })}
      <span className="superui-slider__part" style={grow(1 - before)} />
    </div>
  );
}

export function SliderMarks({
  marks,
  min,
  max,
}: {
  marks?: SliderMark[];
  min: number;
  max: number;
}) {
  const shown = marks?.filter((mark) => mark.value >= min && mark.value <= max);
  if (!shown?.length) return null;
  return (
    <div className="superui-slider__marks" aria-hidden="true">
      {shown.map(({ value, label }) => {
        const ratio = getRatio(value, min, max);
        const markStyle = { '--superui-slider-at': ratio } as CSSProperties;
        const place = ratio === 0 ? 'first' : ratio === 1 ? 'last' : 'middle';
        return (
          <span key={value} className="superui-slider__mark" style={markStyle}>
            <span className="superui-slider__tick" />
            {label && (
              <span className={`superui-slider__mark-label superui-slider__mark-label--${place}`}>
                {label}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function SliderEnd({ side, children }: { side: 'start' | 'end'; children: ReactNode }) {
  if (children === undefined || children === null) return null;
  return <span className={`superui-slider__end superui-slider__end--${side}`}>{children}</span>;
}
