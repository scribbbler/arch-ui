import React, { forwardRef, useCallback, useRef } from 'react';
import { StarIcon } from '@superuikit/icons/StarIcon';
import './Rating.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type RatingSize = 'sm' | 'md' | 'lg';

export interface RatingProps {
  /** The current rating value. */
  value?: number;
  /** Callback fired when a star is clicked. */
  onChange?: (value: number) => void;
  /** Total number of stars to display. Defaults to 5. */
  count?: number;
  /** When true, displays the rating without interaction. Supports half-star display. */
  readOnly?: boolean;
  /** Controls the size of each star icon. Defaults to 'md'. */
  size?: RatingSize;
  /** Additional CSS class names applied to the root wrapper element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Rating
 *
 * A star rating input component. Supports interactive selection and read-only
 * display with half-star precision.
 *
 * @example
 * // Interactive
 * <Rating aria-label="Product rating" value={rating} onChange={setRating} />
 *
 * // Read-only with half stars
 * <Rating aria-label="Average rating" value={3.5} readOnly />
 */
const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    value = 0,
    onChange,
    count = 5,
    readOnly = false,
    size = 'md',
    className,
    ...rest
  },
  ref
) {
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const wrapperClasses = [
    'superui-rating',
    `superui-rating--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = useCallback(
    (starValue: number) => {
      if (!readOnly && onChange) {
        onChange(starValue);
      }
    },
    [readOnly, onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, starValue: number) => {
      if (readOnly) return;
      let next: number;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        next = Math.min(starValue + 1, count);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        next = Math.max(starValue - 1, 1);
      } else {
        return;
      }
      e.preventDefault();
      /* Focus moves with the value, so the next key press starts from the new star. */
      starRefs.current[next - 1]?.focus();
      onChange?.(next);
    },
    [readOnly, onChange, count]
  );

  /* The chosen star, or the last one when the value is above the count */
  const checkedStar = Math.min(Math.round(value), count);

  const stars: React.ReactNode[] = [];
  for (let i = 1; i <= count; i++) {
    const filled = i <= Math.floor(value);
    const isHalf = !filled && readOnly && i === Math.floor(value) + 1 && value % 1 >= 0.25 && value % 1 < 0.75;
    const isAlmostFull = !filled && readOnly && i === Math.floor(value) + 1 && value % 1 >= 0.75;

    const starClasses = [
      'superui-rating__star',
      filled || isAlmostFull ? 'superui-rating__star--filled' : '',
      isHalf ? 'superui-rating__star--half' : '',
      readOnly ? 'superui-rating__star--readonly' : '',
    ]
      .filter(Boolean)
      .join(' ');

    stars.push(
      <button
        key={i}
        ref={(el) => {
          starRefs.current[i - 1] = el;
        }}
        type="button"
        role="radio"
        className={starClasses}
        aria-checked={i === checkedStar}
        aria-label={`${i} star${i > 1 ? 's' : ''}`}
        tabIndex={readOnly ? -1 : i === Math.max(1, checkedStar) ? 0 : -1}
        onClick={() => handleClick(i)}
        onKeyDown={(e) => handleKeyDown(e, i)}
        disabled={readOnly}
      >
        <StarIcon filled={filled || isAlmostFull} />
        {isHalf && (
          <span className="superui-rating__star-half-overlay" aria-hidden="true">
            <StarIcon filled />
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      ref={ref}
      className={wrapperClasses}
      role="radiogroup"
      aria-readonly={readOnly || undefined}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={count}
      {...rest}
    >
      {stars}
    </div>
  );
});

export { Rating };
export default Rating;
