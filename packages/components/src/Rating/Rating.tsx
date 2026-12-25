import React, { forwardRef, useCallback, useRef } from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { SentimentVeryDissatisfiedIcon } from '@superuikit/icons/SentimentVeryDissatisfiedIcon';
import { SentimentDissatisfiedIcon } from '@superuikit/icons/SentimentDissatisfiedIcon';
import { SentimentNeutralIcon } from '@superuikit/icons/SentimentNeutralIcon';
import { SentimentSatisfiedIcon } from '@superuikit/icons/SentimentSatisfiedIcon';
import { SentimentVerySatisfiedIcon } from '@superuikit/icons/SentimentVerySatisfiedIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { DEFAULT_LABELS, type RatingLabels } from './Rating.labels';
import './Rating.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type RatingSize = 'sm' | 'md' | 'lg';

export type RatingIcon = 'star' | 'heart' | 'face' | { empty: React.ReactNode; filled: React.ReactNode };

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The current rating value. */
  value?: number;
  /** Callback fired when a star is clicked. */
  onChange?: (value: number) => void;
  /** Total number of stars to display. Defaults to 5. */
  count?: number;
  /** When true, displays the rating without interaction. Supports half-star display. */
  readOnly?: boolean;
  /**
   * What to choose from. 'face' shows five faces from very bad to very good, and only the chosen
   * one lights up. Or give your own `empty` and `filled` icon. Defaults to 'star'.
   */
  icon?: RatingIcon;
  /** Shows one icon and the number, such as "4.7", for a list or a card. It is read-only. */
  isCompact?: boolean;
  /** How many people rated it. Shown with `isCompact`. */
  reviewCount?: number;
  /** Replaces the built-in words, and how numbers are written. */
  labels?: Partial<RatingLabels>;
  /** Controls the size of each star icon. Defaults to 'md'. */
  size?: RatingSize;
  /** Additional CSS class names applied to the root wrapper element. */
  className?: string;
}

const FACES = [
  SentimentVeryDissatisfiedIcon,
  SentimentDissatisfiedIcon,
  SentimentNeutralIcon,
  SentimentSatisfiedIcon,
  SentimentVerySatisfiedIcon,
];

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
 *
 * // One icon and the number
 * <Rating isCompact value={4.7} reviewCount={128} />
 */
const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    value: givenValue,
    onChange,
    count: givenCount = 5,
    readOnly = false,
    size = 'md',
    icon = 'star',
    isCompact = false,
    reviewCount,
    labels,
    className,
    ...rest
  },
  ref
) {
  const value = givenValue ?? 0;
  const isFace = icon === 'face';
  const count = isFace ? FACES.length : givenCount;
  const text = { ...DEFAULT_LABELS, ...labels };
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

  const drawIcon = (position: number, isFilled: boolean) => {
    if (icon === 'star') return <StarIcon filled={isFilled} />;
    if (icon === 'heart') return <FavoriteIcon filled={isFilled} />;
    if (icon === 'face') {
      const Face = FACES[position - 1];
      return <Face filled={isFilled} />;
    }
    return isFilled ? icon.filled : icon.empty;
  };
  const getLabel = (position: number) =>
    isFace ? text.faces[position - 1] : text.icon(position, typeof icon === 'string' ? icon : 'other');

  if (isCompact) {
    const isRated = givenValue !== undefined;
    return (
      <div
        role={isRated ? 'img' : undefined}
        aria-label={isRated ? text.summary(value, count, reviewCount) : undefined}
        {...rest}
        ref={ref}
        className={`${wrapperClasses} superui-rating--compact`}
      >
        <span className="superui-rating__star superui-rating__star--readonly superui-rating__star--filled" aria-hidden="true">
          {drawIcon(Math.max(1, checkedStar), isRated)}
        </span>
        {isRated ? <span className="superui-rating__score">{text.score(value)}</span> : <span>{text.none}</span>}
        {isRated && reviewCount !== undefined && (
          <span className="superui-rating__reviews">{text.reviews(reviewCount)}</span>
        )}
      </div>
    );
  }

  const stars: React.ReactNode[] = [];
  for (let i = 1; i <= count; i++) {
    const filled = isFace ? i === checkedStar : i <= Math.floor(value);
    const isHalf = !isFace && !filled && readOnly && i === Math.floor(value) + 1 && value % 1 >= 0.25 && value % 1 < 0.75;
    const isAlmostFull = !isFace && !filled && readOnly && i === Math.floor(value) + 1 && value % 1 >= 0.75;

    const starClasses = [
      'superui-rating__star',
      filled || isAlmostFull ? 'superui-rating__star--filled' : '',
      isHalf ? 'superui-rating__star--half' : '',
      isFace ? 'superui-rating__star--face' : '',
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
        /* The chosen one of 3.5 stars is the fourth, but its name says 3.5. */
        aria-label={getLabel(readOnly && !isFace && i === checkedStar ? Math.min(value, count) : i)}
        tabIndex={readOnly ? -1 : i === Math.max(1, checkedStar) ? 0 : -1}
        onClick={() => handleClick(i)}
        onKeyDown={(e) => handleKeyDown(e, i)}
        disabled={readOnly}
      >
        {drawIcon(i, filled || isAlmostFull)}
        {isHalf && (
          <span className="superui-rating__star-half-overlay" aria-hidden="true">
            {drawIcon(i, true)}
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
      {...rest}
    >
      {stars}
    </div>
  );
});

export { Rating };
export default Rating;
