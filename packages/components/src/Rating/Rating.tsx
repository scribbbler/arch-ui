import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { SentimentVeryDissatisfiedIcon } from '@superuikit/icons/SentimentVeryDissatisfiedIcon';
import { SentimentDissatisfiedIcon } from '@superuikit/icons/SentimentDissatisfiedIcon';
import { SentimentNeutralIcon } from '@superuikit/icons/SentimentNeutralIcon';
import { SentimentSatisfiedIcon } from '@superuikit/icons/SentimentSatisfiedIcon';
import { SentimentVerySatisfiedIcon } from '@superuikit/icons/SentimentVerySatisfiedIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type RatingLabels } from './Rating.labels';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useKeptValue } from '../kept-value/useKeptValue';
import { useField } from '../field/useField';
import './Rating.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type RatingSize = 'small' | 'medium' | 'large';

export type RatingIcon = 'star' | 'heart' | 'face' | { empty: React.ReactNode; filled: React.ReactNode };

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The current rating value. */
  value?: number;
  /** The rating at the start, for one that keeps its own. Use 0 for none. */
  defaultValue?: number;
  /** Name of the field in a form. Sends the number, or an empty text without a rating. Not with `isCompact`. */
  name?: string;
  /** Callback fired when a star is clicked. */
  onChange?: (value: number) => void;
  /** Total number of stars to display. Defaults to 5. */
  count?: number;
  /** When true, displays the rating without interaction. Supports half-star display. */
  readOnly?: boolean;
  /** Shows the rating, but nobody can change it now. */
  disabled?: boolean;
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
  /** Controls the size of each star icon. Defaults to 'medium'. */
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

/** Not rated. A rating of 0 is something else in a compact one. */
const NONE = -1;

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
    value: valueProp,
    defaultValue,
    onChange,
    name,
    count: givenCount = 5,
    readOnly: readOnlyProp,
    disabled: disabledProp,
    size = 'medium',
    icon = 'star',
    isCompact = false,
    reviewCount,
    labels,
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
  const readOnly = field.readOnly ?? false;
  const isLocked = readOnly || Boolean(field.disabled);
  const [keptValue, setValue, resetValue] = useKeptValue(
    /* Without a value and a default value it stays empty, as it always has. */
    valueProp === undefined && defaultValue === undefined ? NONE : valueProp,
    defaultValue ?? NONE,
    onChange,
    NONE
  );
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, [isCompact]);
  useFormReset(rootRef, resetValue);
  const givenValue = keptValue === NONE ? undefined : keptValue;
  const value = givenValue ?? 0;
  const isFace = icon === 'face';
  const count = isFace ? FACES.length : givenCount;
  const text = useWords('rating', DEFAULT_LABELS, labels);
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const wrapperClasses = [
    'superui-rating',
    `superui-rating--${size}`,
    field.disabled && !isCompact && 'superui-rating--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = (starValue: number) => {
    if (!isLocked) setValue(starValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent, starValue: number) => {
    if (isLocked) return;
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
    setValue(next);
  };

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
        {...rest}
        id={idProp}
        aria-label={ariaLabel ?? (isRated ? text.summary(value, count, reviewCount) : undefined)}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        ref={rootRef}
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
      isLocked ? 'superui-rating__star--readonly' : '',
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
        tabIndex={isLocked ? -1 : i === Math.max(1, checkedStar) ? 0 : -1}
        onClick={() => handleClick(i)}
        onKeyDown={(e) => handleKeyDown(e, i)}
        disabled={isLocked}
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
      ref={rootRef}
      className={wrapperClasses}
      role="radiogroup"
      {...rest}
      id={field.id}
      aria-label={field.labelledBy ? undefined : ariaLabel}
      aria-labelledby={field.labelledBy}
      aria-describedby={field.describedBy}
      aria-readonly={readOnly || undefined}
      aria-disabled={field.disabled || undefined}
      aria-required={field.required || undefined}
      aria-invalid={field.invalid || undefined}
    >
      {stars}
      <FormValue name={name} value={givenValue} disabled={field.disabled} />
    </div>
  );
});

export { Rating };
export default Rating;
