import React, { forwardRef } from 'react';
import { Button, type ButtonKind } from '../Button';
import { getOwnColorStyle, OWN_COLORS_CLASS, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import './MessageCard.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MessageCardImagePlacement = 'top' | 'start' | 'end';

export interface MessageCardProps {
  /** The address of the picture. */
  image?: string;
  /** What the picture shows. Leave it out if the words of the card say it already. */
  imageAlt?: string;
  /**
   * 'top' puts the picture above the text, 'start' and 'end' put a narrow one beside it. Without
   * it, the picture and the text share the width.
   */
  imagePlacement?: MessageCardImagePlacement;
  /** The part of the picture to keep in view, such as 'top' or '30% 20%'. Defaults to the center. */
  focalPoint?: string;
  /** Heading text for the message. */
  heading?: string;
  /** The heading level in the page outline. Defaults to 3. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Body paragraph text for the message. */
  paragraph?: string;
  /** Label for the call-to-action button. */
  buttonLabel?: string;
  /** The look of the button: any kind of Button. */
  buttonKind?: ButtonKind;
  /** Click handler for the call-to-action button. */
  onClick?: () => void;
  /** Makes the button, or the heading when there is no button, a link. */
  href?: string;
  /**
   * Lets people press anywhere on the card. It is still one button or link for a keyboard and a
   * screen reader. Defaults to false.
   */
  clickable?: boolean;
  /** Your own background and text color. The button uses them the other way around. */
  colors?: OwnColors;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── MessageCard ────────────────────────────────────────────────────────────── */

/**
 * MessageCard
 *
 * A card component optimized for displaying messages with metadata.
 *
 * @example
 * <MessageCard
 *   image="/photos/welcome.jpg"
 *   heading="Welcome aboard"
 *   paragraph="We are glad to have you. Here is what to expect next."
 *   buttonLabel="Get started"
 *   onClick={() => navigate('/onboarding')}
 * />
 */
const MessageCard = forwardRef<HTMLDivElement, MessageCardProps>(function MessageCard(
  {
    image,
    imageAlt = '',
    imagePlacement,
    focalPoint,
    heading,
    level = 3,
    paragraph,
    buttonLabel,
    buttonKind,
    onClick,
    href,
    clickable = false,
    colors,
    className,
  },
  ref
) {
  const rootRef = useOwnColorCheck('MessageCard', colors, ref);
  const Heading = `h${level}` as const;
  const classes = [
    'superui-message-card',
    imagePlacement === 'top' && 'superui-message-card--layout-top',
    (imagePlacement === 'start' || imagePlacement === 'end') && 'superui-message-card--layout-side',
    imagePlacement === 'end' && 'superui-message-card--layout-trailing',
    clickable && 'superui-message-card--clickable',
    colors && `superui-message-card--own-colors ${OWN_COLORS_CLASS}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* The one thing to press. With `clickable` it is stretched over the card. */
  const isLink = href !== undefined;
  const isStyledButton = isLink || clickable || Boolean(buttonKind) || Boolean(colors);
  const hasHeadingAction = !buttonLabel && (isLink || clickable);
  const press = { onClick, className: 'superui-message-card__action' };

  return (
    <article ref={rootRef} className={classes} style={getOwnColorStyle(colors)} role="article">
      {image && (
        <div className="superui-message-card__image-wrapper">
          <img
            className="superui-message-card__image"
            src={image}
            alt={imageAlt}
            style={
              focalPoint
                ? ({ '--superui-message-card-focal-point': focalPoint } as React.CSSProperties)
                : undefined
            }
          />
        </div>
      )}
      <div className="superui-message-card__body">
        {heading && (
          <Heading className="superui-message-card__heading">
            {!hasHeadingAction && heading}
            {hasHeadingAction && isLink && <a href={href} {...press}>{heading}</a>}
            {hasHeadingAction && !isLink && <button type="button" {...press}>{heading}</button>}
          </Heading>
        )}
        {paragraph && <p className="superui-message-card__paragraph">{paragraph}</p>}
        {buttonLabel && isStyledButton && (
          <Button
            {...(isLink ? { as: 'a' as const, href } : {})}
            kind={buttonKind ?? 'secondary'}
            size="compact"
            colors={colors && !buttonKind ? { background: colors.text, text: colors.background } : undefined}
            onClick={onClick}
            className="superui-message-card__styled-button"
          >
            {buttonLabel}
          </Button>
        )}
        {buttonLabel && !isStyledButton && (
          <button
            type="button"
            className="superui-message-card__button"
            onClick={onClick}
          >
            {buttonLabel}
          </button>
        )}
      </div>
    </article>
  );
});

export { MessageCard };
export default MessageCard;
