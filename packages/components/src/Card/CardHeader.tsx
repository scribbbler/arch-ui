import React, { forwardRef, useId } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { IllustrationSlot } from '../illustration-slot/IllustrationSlot';
import { useWords } from '../Locale/useWords';
import { Skeleton } from '../Skeleton';
import { isShown, ownColorsClass, PressTarget, useCard } from './cardContext';
import { DEFAULT_LABELS, type CardLabels } from './Card.labels';
import '../page-styles/pageStyles.css';
import './Card.css';

export interface CardMaxLines {
  eyebrow?: number | false;
  heading?: number | false;
  amount?: number | false;
  paragraph?: number | false;
}

export interface CardHeaderProps {
  /** A small line above the heading. */
  eyebrow?: React.ReactNode;
  /** An icon before the small line. */
  eyebrowIcon?: React.ReactNode;
  /** A logo above the heading, as an SVG or an image with `alt`. */
  logo?: React.ReactNode;
  /** The title. On a card with `clickable` it holds the link or the button. */
  heading?: React.ReactNode;
  /** The heading level in the page outline. Defaults to 3. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** A large number, such as a price. All digits are equally wide. */
  amount?: React.ReactNode;
  /** The text under the heading. */
  paragraph?: React.ReactNode;
  /**
   * A badge illustration at the end: any SVG or image. It is 56px, and decorative unless it has
   * an `alt` or `aria-label`.
   */
  illustration?: React.ReactNode;
  /**
   * How many lines each layer can have. `false` takes the limit away.
   * Defaults to 1 for the small line and 4 for the heading. The others have none, so an amount
   * is never cut.
   */
  maxLines?: CardMaxLines;
  /**
   * Adds a close button, and runs when people press it. Take the card away then, and move the
   * focus to what comes next.
   */
  onClose?: () => void;
  /** Your own words, for example in another language. */
  labels?: Partial<CardLabels>;
  /** Your own title instead of the layers, or more under them. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

const LAYERS = ['eyebrow', 'logo', 'heading', 'amount', 'paragraph', 'illustration'] as const;

const isThere = (part: React.ReactNode, isLoading: boolean) => isShown(part) || (isLoading && part === true);

const hasLayers = (props: CardHeaderProps, isLoading: boolean) =>
  props.onClose !== undefined || LAYERS.some((name) => isThere(props[name], isLoading));

/**
 * Whether the header has words that can hold the link or the button of the card. Elements of your
 * own can't: a heading or a button inside a button isn't valid.
 */
export const canHoldPress = (props: CardHeaderProps) =>
  isShown(props.heading) || (typeof props.children === 'string' && isShown(props.children) && !hasLayers(props, false));

/** The number of lines is data, so it can't be written in the stylesheet. */
const linesStyle = (lines?: number | false) =>
  lines ? ({ '--superui-card-lines': lines } as React.CSSProperties) : undefined;

/**
 * CardHeader — the top part of a card. Its layers always show in the same order: a small line,
 * a logo, the heading, an amount and a paragraph, with a badge illustration at the end.
 */
const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(props, ref) {
  const { eyebrow, eyebrowIcon, logo, heading, level = 3, amount, paragraph, illustration, maxLines, onClose, labels, children, className } = props;
  const card = useCard();
  const { isLoading, press } = card;
  const words = useWords('card', DEFAULT_LABELS, labels);
  const headingId = useId();
  const limits: CardMaxLines = { eyebrow: 1, heading: 4, ...maxLines };

  const isLayered = hasLayers(props, isLoading);
  const classes = ['superui-card__header', isLayered && 'superui-card__header--layers', ownColorsClass(card, isLoading), className].filter(Boolean).join(' ');

  if (!isLayered) {
    if (isLoading) return <div ref={ref} className={classes}><Skeleton className="superui-card__line superui-card__line--heading" /></div>;
    return <div ref={ref} className={classes}>{press && canHoldPress(props) ? <PressTarget press={press}>{children}</PressTarget> : children}</div>;
  }

  const Heading = isLoading ? 'div' : (`h${level}` as const);
  const Paragraph = isLoading ? 'div' : 'p';
  /** A line of text, or its shape. The shape is as high as the text will be. */
  const fill = (part: React.ReactNode, name: string) =>
    isLoading ? <Skeleton className={`superui-card__line superui-card__line--${name}`} /> : part;
  /* A browser can't cut a button after some lines, so the words in it have the limit too. */
  const pressWords =
    press && press.href === undefined && limits.heading ? <span className="superui-card__clamp">{heading}</span> : heading;
  const layer = (name: keyof CardMaxLines) => {
    const lines = isLoading ? false : limits[name];
    return { className: `superui-card__${name}${lines ? ' superui-card__clamp' : ''}`, style: linesStyle(lines) };
  };

  return (
    <div ref={ref} className={classes}>
      {isThere(eyebrow, isLoading) && (
        <div className="superui-card__first-line">
          {isShown(eyebrowIcon) && !isLoading && <span className="superui-card__eyebrow-icon" aria-hidden="true">{eyebrowIcon}</span>}
          <div {...layer('eyebrow')}>{fill(eyebrow, 'eyebrow')}</div>
        </div>
      )}
      <div className={['superui-card__text', !isLoading && ownColorsClass(card)].filter(Boolean).join(' ')}>
        {isThere(logo, isLoading) && <div className="superui-card__logo">{fill(logo, 'logo')}</div>}
        {isThere(heading, isLoading) && (
          <Heading {...layer('heading')} id={onClose && !isLoading ? headingId : undefined}>
            {press ? <PressTarget press={press}>{pressWords}</PressTarget> : fill(heading, 'heading')}
          </Heading>
        )}
        {isThere(amount, isLoading) && <div {...layer('amount')}>{fill(amount, 'amount')}</div>}
        {isThere(paragraph, isLoading) && (
          <Paragraph {...layer('paragraph')}>
            {isLoading ? <>{fill(null, 'paragraph')}{fill(null, 'last')}</> : paragraph}
          </Paragraph>
        )}
        {!isLoading && children}
      </div>
      {isThere(illustration, isLoading) && (
        <IllustrationSlot size="medium" isLoading={isLoading} className="superui-card__illustration">{illustration}</IllustrationSlot>
      )}
      {onClose && !isLoading && (
        <Button
          kind="tertiary"
          size="small"
          shape="circle"
          className="superui-card__close"
          aria-label={words.close}
          aria-describedby={isShown(heading) ? headingId : undefined}
          onClick={onClose}
          startEnhancer={<CloseIcon />}
        />
      )}
    </div>
  );
});

export { CardHeader };
