import React, { forwardRef, useContext, useId } from 'react';
import { ScrollArea } from '../FocusTrap';
import { getOwnColorStyle, OWN_COLORS_CLASS, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import { Skeleton } from '../Skeleton';
import { LoadingGroupProvider, useLoadingGroup } from '../Skeleton/useLoadingGroup';
import { CardContext, CardFeedLoadingContext, flatten, hasContent, ownColorsClass, PressTarget, useCard, type CardPress } from './cardContext';
import { canHoldPress, CardHeader, type CardHeaderProps } from './CardHeader';
import { CardMedia, focalStyle } from './CardMedia';
import '../page-styles/pageStyles.css';
import './Card.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CardProps {
  /**
   * Lets people press anywhere on the card. The heading holds the link or the button. Other
   * buttons in the card keep working.
   */
  clickable?: boolean;
  /** With `clickable`, the address of the link. Without it, there is a button. */
  href?: string;
  /** The link of your router, for a card with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** With `clickable`, runs when people press the card. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /**
   * CSS custom property name (without '--') for the card padding.
   * Must be a valid spacing token. Defaults to 'card-padding'.
   */
  padding?: string;
  /**
   * Your own background and text color. What is straight in the header, body or
   * footer follows them: texts, links, lists with their rows, and buttons. Anything deeper keeps
   * the colors of the theme. They do
   * nothing on a card with a `backgroundImage`, where the words are always white.
   */
  colors?: OwnColors;
  /**
   * The address of a picture behind the content. The words go on a dark layer at the bottom, so
   * they can be read on any picture. They are white, and the main button is as bright as it gets.
   */
  backgroundImage?: string;
  /** The part of the picture to keep in view, such as 'top' or '30% 20%'. Defaults to the center. */
  focalPoint?: string;
  /** Draws a thick line on the edge. Set it to true or false on a card that people choose. */
  isSelected?: boolean;
  /** Shows a shape for every part. Defaults to false. */
  isLoading?: boolean;
  /** CardHeader, CardBody, CardFooter and CardMedia, in any order. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface CardBodyProps {
  /** Anything: tags, a list, progress, a form. */
  children?: React.ReactNode;
  /**
   * Set to false for content with space of its own at the sides, such as a List or a Table. It
   * then runs to the edges of the card, and its rows line up with the words. Defaults to true.
   */
  hasPadding?: boolean;
  /** What shows while the card loads. Defaults to two lines. */
  placeholder?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/** What every part takes. */
export type CardSubProps = Pick<CardBodyProps, 'children' | 'className'>;

export type CardFooterAlign = 'start' | 'center' | 'full';

export interface CardFooterProps {
  /** One button, or two. */
  children?: React.ReactNode;
  /** Where the buttons go. 'full' makes them as wide as the card. Defaults to 'start'. */
  align?: CardFooterAlign;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/**
 * CardBody — any content. Card doesn't look at what is in it.
 */
const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(function CardBody(
  { children, hasPadding = true, placeholder, className },
  ref
) {
  const card = useCard();
  const { isLoading } = card;
  if (!isLoading && !hasContent(children)) return null;
  const classes = ['superui-card__body', !hasPadding && !isLoading && 'superui-card__body--no-padding', ownColorsClass(card, isLoading && placeholder == null), className];
  return (
    <ScrollArea ref={ref} className={classes.filter(Boolean).join(' ')}>
      {isLoading ? (placeholder ?? <Skeleton rows={2} />) : children}
    </ScrollArea>
  );
});

/**
 * CardFooter — the buttons of the card.
 */
const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { children, align = 'start', className },
  ref
) {
  const card = useCard();
  const { isLoading } = card;
  if (!isLoading && !hasContent(children)) return null;
  return (
    <div ref={ref} className={['superui-card__footer', `superui-card__footer--${align}`, ownColorsClass(card, isLoading), className].filter(Boolean).join(' ')}>
      {isLoading ? <Skeleton variant="rectangular" className="superui-card__button-shape" /> : children}
    </div>
  );
});

/** Looks for a header that can hold the link, also in a fragment. Headers inside a component of your own aren't found. */
const hasHeader = (children: React.ReactNode): boolean =>
  flatten(children).some(
    (child) => React.isValidElement<CardHeaderProps>(child) && child.type === CardHeader && canHoldPress(child.props)
  );

/* ─── Card ───────────────────────────────────────────────────────────────────── */

/**
 * Card
 *
 * One topic with its picture, words and buttons. Build it from CardHeader, CardBody, CardFooter
 * and CardMedia, in the order that people should read them.
 *
 * @example
 * <Card>
 *   <CardHeader heading="Team dinner" paragraph="Friday at 18:00" illustration={<Plate />} />
 *   <CardFooter><Button>Save my seat</Button></CardFooter>
 * </Card>
 *
 * @example
 * // The whole card is a link
 * <Card clickable href="/walks/12">
 *   <CardMedia src="/hills.jpg" alt="" />
 *   <CardHeader heading="A day in the hills" />
 * </Card>
 *
 * @example
 * // Before the content is there
 * <Card isLoading>
 *   <CardHeader heading paragraph />
 * </Card>
 */
const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { clickable = false, href, linkComponent = 'a', onClick, padding = 'card-padding', colors: colorsProp, backgroundImage, focalPoint, isSelected, isLoading: isLoadingProp = false, children, className },
  ref
) {
  const isFeedLoading = useContext(CardFeedLoadingContext);
  const isLoading = isLoadingProp || isFeedLoading;
  const { isInGroup, word } = useLoadingGroup({ isLoading });
  const id = useId();

  const colors = backgroundImage ? undefined : colorsProp;

  const press: CardPress | undefined = clickable && !isLoading ? { href, linkComponent, onClick, isSelected } : undefined;
  const isInHeader = press !== undefined && hasHeader(children);

  const classes = [
    'superui-card',
    press && 'superui-card--clickable',
    isSelected && !isLoading && 'superui-card--selected',
    colors && `superui-card--own-colors ${OWN_COLORS_CLASS}`,
    backgroundImage && 'superui-card--photo',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const rootRef = useOwnColorCheck('Card', colors, ref);
  const style = getOwnColorStyle(colors, {
    '--superui-card-padding': `var(--${padding})`,
  } as React.CSSProperties);

  return (
    <CardContext.Provider value={{ isLoading, hasOwnColors: colors !== undefined, press: isInHeader ? press : undefined }}>
      <LoadingGroupProvider value={isInGroup || isLoading}>
        <div
          ref={rootRef as React.Ref<HTMLDivElement>}
          id={press && !isInHeader ? id : undefined}
          className={classes}
          style={style}
          aria-busy={isLoading || undefined}
        >
          {word}
          {press && !isInHeader && <PressTarget press={press} labelledBy={id} />}
          {backgroundImage ? (
            <>
              {isLoading ? (
                <div className="superui-card__background superui-card__background--loading" />
              ) : (
                <img src={backgroundImage} alt="" className="superui-card__background" style={focalStyle(focalPoint)} />
              )}
              <div className={`superui-card__on-photo${isLoading ? ' superui-card__on-photo--loading' : ''}`} {...(!isLoading && { 'data-theme': 'dark', 'data-on-photo': '' })}>
                {children}
              </div>
            </>
          ) : (
            children
          )}
        </div>
      </LoadingGroupProvider>
    </CardContext.Provider>
  );
});

export { Card, CardMedia, CardHeader, CardBody, CardFooter };
export default Card;
