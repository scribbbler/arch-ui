import React, { forwardRef } from 'react';
import { getOwnColorStyle, OWN_COLORS_CLASS, OWN_COLORS_PRESSABLE_CLASS, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import '../page-styles/pageStyles.css';
import './Card.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CardProps {
  /** When true, the card is interactive (clickable). */
  clickable?: boolean;
  /**
   * When provided alongside clickable=true, renders the card as an <a> element.
   * When absent, a clickable card renders as a div with role="button".
   */
  href?: string;
  /** The link of your router, for a card with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Click handler for cards that trigger actions (no navigation). */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /**
   * CSS custom property name (without '--') for the card padding.
   * Must be a valid spacing token. Defaults to 'card-padding'.
   */
  padding?: string;
  /** Your own background and text color. */
  colors?: OwnColors;
  /**
   * The address of a picture behind the content. The words go on a dark layer at the bottom, so
   * they can be read on any picture. They are white, and the main button is as bright as it gets.
   */
  backgroundImage?: string;
  /** The part of the picture to keep in view, such as 'top' or '30% 20%'. Defaults to the center. */
  focalPoint?: string;
  /** Card content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface CardSubProps {
  children?: React.ReactNode;
  className?: string;
}

export type CardMediaPlacement = 'top' | 'start' | 'end';

export interface CardMediaProps {
  /** The address of the picture. */
  src: string;
  /** What the picture shows. Use an empty text if the words of the card say it already. */
  alt: string;
  /** 'top' fills the width. 'start' and 'end' put it beside the text. Defaults to 'top'. */
  placement?: CardMediaPlacement;
  /** The part to keep in view when the picture is cut, such as 'top' or '30% 20%'. Defaults to the center. */
  focalPoint?: string;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/**
 * CardHeader — a styled header region above the card body.
 */
const CardHeader = forwardRef<HTMLDivElement, CardSubProps>(function CardHeader(
  { children, className },
  ref
) {
  const classes = ['superui-card__header', className].filter(Boolean).join(' ');
  return (
    <div ref={ref} className={classes}>
      {children}
    </div>
  );
});

/**
 * CardBody — the primary content area of the card.
 */
const CardBody = forwardRef<HTMLDivElement, CardSubProps>(function CardBody(
  { children, className },
  ref
) {
  const classes = ['superui-card__body', className].filter(Boolean).join(' ');
  return (
    <div ref={ref} className={classes}>
      {children}
    </div>
  );
});

/**
 * CardFooter — a styled footer region below the card body.
 */
const CardFooter = forwardRef<HTMLDivElement, CardSubProps>(function CardFooter(
  { children, className },
  ref
) {
  const classes = ['superui-card__footer', className].filter(Boolean).join(' ');
  return (
    <div ref={ref} className={classes}>
      {children}
    </div>
  );
});

/** The part of a picture to keep in view. It is data, so it can't be written in the stylesheet. */
const focalStyle = (focalPoint?: string) =>
  focalPoint ? ({ '--superui-card-focal-point': focalPoint } as React.CSSProperties) : undefined;

/**
 * CardMedia — a picture above or beside the text. Put it first in the card.
 */
const CardMedia = forwardRef<HTMLImageElement, CardMediaProps>(function CardMedia(
  { src, alt, placement = 'top', focalPoint, className },
  ref
) {
  const classes = ['superui-card__media', `superui-card__media--${placement}`, className]
    .filter(Boolean)
    .join(' ');
  return <img ref={ref} src={src} alt={alt} className={classes} style={focalStyle(focalPoint)} />;
});

/* ─── Card ───────────────────────────────────────────────────────────────────── */

/**
 * Card
 *
 * A surface container for grouping related content. Use CardHeader, CardBody,
 * and CardFooter to structure the card's interior.
 *
 * @example
 * <Card>
 *   <CardHeader>Title</CardHeader>
 *   <CardBody>Some content here.</CardBody>
 *   <CardFooter>Footer action</CardFooter>
 * </Card>
 *
 * @example
 * // A picture beside the text
 * <Card>
 *   <CardMedia src="/kiln.jpg" alt="" placement="start" />
 *   <CardBody>Kiln opening on Friday</CardBody>
 * </Card>
 *
 * @example
 * // Clickable link card
 * <Card clickable href="/details">
 *   <CardBody>View details</CardBody>
 * </Card>
 *
 * @example
 * // Clickable action card
 * <Card clickable onClick={handleSelect}>
 *   <CardBody>Select this option</CardBody>
 * </Card>
 */
const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { clickable = false, href, linkComponent: LinkTag = 'a', onClick, padding = 'card-padding', colors, backgroundImage, focalPoint, children, className },
  ref
) {
  const classes = [
    'superui-card',
    clickable && 'superui-card--clickable',
    colors && 'superui-card--own-colors',
    colors && (clickable ? OWN_COLORS_PRESSABLE_CLASS : OWN_COLORS_CLASS),
    backgroundImage && 'superui-card--photo',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const rootRef = useOwnColorCheck('Card', colors, ref);
  const style = getOwnColorStyle(colors, {
    '--superui-card-padding': `var(--${padding})`,
  } as React.CSSProperties);

  const content = backgroundImage ? (
    <>
      <img
        src={backgroundImage}
        alt=""
        className="superui-card__background"
        style={focalStyle(focalPoint)}
      />
      <div className="superui-card__on-photo" data-theme="dark" data-on-photo="">
        {children}
      </div>
    </>
  ) : (
    children
  );

  if (clickable && href) {
    return (
      <LinkTag
        ref={rootRef as any}
        href={href}
        className={classes}
        style={style}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
      >
        {content}
      </LinkTag>
    );
  }

  if (clickable) {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onClick?.(event as unknown as React.MouseEvent<HTMLElement>);
      }
    };

    return (
      <div
        ref={rootRef as any}
        role="button"
        tabIndex={0}
        className={classes}
        style={style}
        onClick={onClick as React.MouseEventHandler<HTMLDivElement>}
        onKeyDown={handleKeyDown}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      ref={rootRef as any}
      className={classes}
      style={style}
    >
      {content}
    </div>
  );
});

export { Card, CardMedia, CardHeader, CardBody, CardFooter };
export default Card;
