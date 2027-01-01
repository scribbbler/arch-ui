import React, { createContext, forwardRef, useContext } from 'react';

/* What the parts of a card need to know about it. */

export interface CardPress {
  href?: string;
  linkComponent: React.ElementType;
  onClick?: React.MouseEventHandler<HTMLElement>;
  isSelected?: boolean;
}

interface CardContextValue {
  isLoading: boolean;
  /** The card has colors of its own, and they reach its parts. */
  hasOwnColors?: boolean;
  /** Set when the header holds the link or the button of the card. */
  press?: CardPress;
}

export const CardContext = createContext<CardContextValue>({ isLoading: false });
export const useCard = () => useContext(CardContext);

/** For each part. `isOnlyShapes` is true when there is nothing in it but shapes of its own. */
export const ownColorsClass = ({ hasOwnColors }: CardContextValue, isOnlyShapes = false) =>
  hasOwnColors && `superui-card__own-colors${isOnlyShapes ? ' superui-card__own-colors--loading' : ''}`;

/** True inside a feed that is loading. */
export const CardFeedLoadingContext = createContext(false);

/** The one link or button of a card. The stylesheet lays its area over the whole card. */
export const PressTarget = forwardRef<HTMLElement, { press: CardPress; children?: React.ReactNode; labelledBy?: string }>(
  function PressTarget({ press: { href, linkComponent: LinkTag, onClick, isSelected }, children, labelledBy }, ref) {
    const shared = { className: 'superui-card__press', onClick, 'aria-labelledby': labelledBy };
    if (href !== undefined) {
      return <LinkTag {...shared} ref={ref} href={href} aria-current={isSelected || undefined}>{children}</LinkTag>;
    }
    return (
      <button {...shared} ref={ref as React.Ref<HTMLButtonElement>} type="button" aria-pressed={isSelected}>
        {children}
      </button>
    );
  }
);

/** Something to show. `true` stands for a layer whose content isn't known yet. */
export const isShown = (part: React.ReactNode) => part != null && typeof part !== 'boolean' && part !== '';

/** The children one by one, also those in a fragment. Leaves out what React doesn't draw. */
export const flatten = (children: React.ReactNode): ReturnType<typeof React.Children.toArray> =>
  React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child) || child.type !== React.Fragment) return [child];
    return flatten(child.props.children).map((inner) =>
      React.isValidElement(inner) ? React.cloneElement(inner, { key: `${child.key}${inner.key}` }) : inner
    );
  });

/** Whether there is anything to show in it. */
export const hasContent = (children: React.ReactNode) => flatten(children).some(isShown);
