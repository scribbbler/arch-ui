import React, { forwardRef } from 'react';
import { LoadingGroupProvider, useLoadingGroup } from '../Skeleton/useLoadingGroup';
import '../page-styles/pageStyles.css';
import { CardFeedLoadingContext, flatten } from './cardContext';
import './Card.css';

export interface CardFeedProps {
  /** What the cards are, for screen readers, such as "Your week". */
  label?: string;
  /** All cards in it load. It says so once. Defaults to false. */
  isLoading?: boolean;
  /** The cards. Each one is an item of the list, also in a fragment. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/**
 * CardFeed — cards without boxes. In a narrow place they go under each other from edge to edge,
 * with a thick line between them. When there is room, they form a grid without lines.
 *
 * @example
 * <CardFeed label="Your week">
 *   <Card>…</Card>
 *   <Card>…</Card>
 * </CardFeed>
 */
const CardFeed = forwardRef<HTMLDivElement, CardFeedProps>(function CardFeed(
  { label, isLoading = false, children, className },
  ref
) {
  const { isInGroup, word } = useLoadingGroup({ isLoading });
  return (
    <CardFeedLoadingContext.Provider value={isLoading}>
      <LoadingGroupProvider value={isInGroup || isLoading}>
        <div ref={ref} className={['superui-card-feed', className].filter(Boolean).join(' ')} aria-busy={isLoading || undefined}>
          {word}
          {/* Safari drops the role of a list without markers. */}
          <ul role="list" className="superui-card-feed__list" aria-label={label}>
            {flatten(children).map((card, index) => (
              <li key={React.isValidElement(card) ? card.key : index} className="superui-card-feed__item">{card}</li>
            ))}
          </ul>
        </div>
      </LoadingGroupProvider>
    </CardFeedLoadingContext.Provider>
  );
});

export { CardFeed };
