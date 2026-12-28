import React, { forwardRef, useEffect } from 'react';
import { PlayArrowIcon } from '@superuikit/icons/PlayArrowIcon';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { warnOnce } from '../own-colors/warn';
import { Skeleton } from '../Skeleton';
import { flatten, hasContent, isShown, ownColorsClass, useCard } from './cardContext';
import { DEFAULT_LABELS, type CardLabels } from './Card.labels';
import './Card.css';

export type CardMediaPlacement = 'top' | 'start' | 'end';
export type CardMediaSize = 'small' | 'large';

export interface CardMediaProps {
  /** The address of a picture. */
  src?: string;
  /** What the picture shows. Needed with `src`. Use an empty text if the words of the card say it already. */
  alt?: string;
  /** Your own content instead of `src`, such as a video, a map or a Carousel. */
  children?: React.ReactNode;
  /**
   * 'top' fills the width, wherever it stands in the card. 'start' and 'end' put it beside the
   * text; write it first then. Defaults to 'top'.
   */
  placement?: CardMediaPlacement;
  /** How high it is. Without it, a picture is 16 by 9. */
  size?: CardMediaSize;
  /** Leaves space around it and rounds its corners, instead of filling the card from edge to edge. */
  isInset?: boolean;
  /** The part to keep in view when the picture is cut, such as 'top' or '30% 20%'. Defaults to the center. */
  focalPoint?: string;
  /** Shows a play button in the middle, for a video. It is named after `alt`. */
  onPlay?: () => void;
  /** One button in the top corner, such as a heart. */
  action?: React.ReactNode;
  /** Your own words, for example in another language. */
  labels?: Partial<CardLabels>;
  /** Additional CSS class names. */
  className?: string;
}

const PICTURES = ['img', 'picture', 'video', 'canvas', 'svg', 'iframe'];
const isPictureElement = (child: React.ReactNode) =>
  React.isValidElement(child) && typeof child.type === 'string' && PICTURES.includes(child.type);

/** The part of a picture to keep in view. It is data, so it can't be written in the stylesheet. */
export const focalStyle = (focalPoint?: string) =>
  focalPoint ? ({ '--superui-card-focal-point': focalPoint } as React.CSSProperties) : undefined;

/**
 * CardMedia — a picture, video, map or carousel. It goes where you write it in the card.
 * The ref points to the picture with `src`, and to the box around your own content without it.
 */
const CardMedia = forwardRef<HTMLElement, CardMediaProps>(function CardMedia(
  { src, alt, children, placement = 'top', size, isInset = false, focalPoint, onPlay, action, labels, className },
  ref
) {
  const card = useCard();
  const { isLoading } = card;
  const words = useWords('card', DEFAULT_LABELS, labels);
  const isPicture = src !== undefined || isLoading;
  /* Words on a picture need the color that fits the picture. While it loads, the shape needs the color of the card. */
  const hasPicture = !isLoading && (src !== undefined || flatten(children).some(isPictureElement));
  const classes = [
    'superui-card__media',
    `superui-card__media--${placement}`,
    size && `superui-card__media--${size}`,
    isInset && 'superui-card__media--inset',
    !isPicture && 'superui-card__media--own',
    !hasPicture && ownColorsClass(card, isLoading),
    className,
  ].filter(Boolean).join(' ');

  const isEmpty = !isPicture && !hasContent(children);
  const isButtonLost = isEmpty && (onPlay !== undefined || isShown(action));
  useEffect(() => {
    if (isButtonLost) {
      warnOnce('CardMedia: `action` and `onPlay` need a picture to stand on. Set `src` or children, or put the button in a CardFooter.');
    }
  }, [isButtonLost]);

  if (isEmpty) return null;
  return (
    <div ref={src === undefined ? (ref as React.Ref<HTMLDivElement>) : undefined} className={classes} style={focalStyle(focalPoint)}>
      {isLoading && <Skeleton variant="rectangular" className="superui-card__picture" />}
      {!isLoading && (src === undefined ? children : (
        <img ref={ref as React.Ref<HTMLImageElement>} src={src} alt={alt ?? ''} className="superui-card__picture" />
      ))}
      {onPlay && !isLoading && (
        <Button
          kind="secondary"
          shape="circle"
          size="large"
          className="superui-card__play"
          aria-label={words.play(alt ?? '')}
          onClick={onPlay}
          startEnhancer={<PlayArrowIcon filled />}
        />
      )}
      {isShown(action) && !isLoading && <div className="superui-card__action">{action}</div>}
    </div>
  );
});

export { CardMedia };
