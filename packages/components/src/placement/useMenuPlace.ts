import { useCallback, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { placeByTrigger, useFollowTrigger, type Side } from './placeByTrigger';

/* Places a menu by its button, or a submenu by its item. Not part of the public API.
   See decisions/0030-open-menus-where-they-are-in-the-page.md. */

export interface MenuPlace {
  style: CSSProperties;
  /** True when the menu lies over the element it was opened from, because there is no room beside it. */
  isOver: boolean;
}

/** On a phone a submenu takes the place of its menu, also when there is just enough room beside it. */
const isPhone = () => {
  const root = document.documentElement;
  return root.clientWidth <= parseFloat(getComputedStyle(root).getPropertyValue('--breakpoint-small'));
};

const isRtl = (element: Element) => getComputedStyle(element).direction === 'rtl';

/** The width of the menu under it, so that the page doesn't jump. */
const getOver = (under: Element, panel: HTMLElement): CSSProperties => {
  const box = under.getBoundingClientRect();
  const { width, height } = panel.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  return {
    top: Math.max(0, Math.min(box.top, clientHeight - height)),
    left: Math.max(0, Math.min(box.left, clientWidth - Math.max(width, box.width))),
    minInlineSize: box.width,
  };
};

/**
 * Shows a menu above everything else, next to the element it was opened from. The menu
 * stays where it is in the page's code, so focus, Tab and dialogs treat it as part of that.
 *
 * @param side `below` for a button, `beside` for an item with a submenu
 * @param align The end of the button to line up with
 */
export function useMenuPlace(
  triggerRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  { side, align = 'start' }: { side: 'below' | 'above' | 'beside'; align?: 'start' | 'end' }
): MenuPlace | null {
  const [place, setPlace] = useState<MenuPlace | null>(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const rtl = isRtl(trigger);
    const preferred: Side = side === 'below' ? 'bottom' : side === 'above' ? 'top' : rtl ? 'start' : 'end';

    /* Limits the height to the larger side of the button first, because that changes where it fits. */
    const box = trigger.getBoundingClientRect();
    const { clientHeight } = document.documentElement;
    const room = side === 'beside' ? clientHeight : Math.max(box.top, clientHeight - box.bottom);
    panel.style.setProperty('--superui-menu-room', `${Math.round(room)}px`);

    const { top, left, side: found } = placeByTrigger(trigger, panel, preferred, (align === 'end') === rtl ? 'left' : 'right');
    const isBeside = found === 'start' || found === 'end';
    const parent = trigger.closest('[role="menu"]');
    const isOver = side === 'beside' && parent !== null && (!isBeside || isPhone());

    const next: MenuPlace = {
      style: isOver ? getOver(parent, panel) : { top: top - window.scrollY, left: left - window.scrollX },
      isOver,
    };
    setPlace((last) => (JSON.stringify(last) === JSON.stringify(next) ? last : next));
  }, [triggerRef, panelRef, side, align]);

  /* The top layer keeps a scrolling box around the menu from cutting it off. The attribute is
     set here, because a browser without a top layer would hide the menu for it. */
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (panel && 'showPopover' in panel) {
      panel.setAttribute('popover', 'manual');
      if (!panel.matches(':popover-open')) panel.showPopover();
    }
    update();
  }, [panelRef, update]);

  useFollowTrigger(panelRef, true, update);

  return place;
}
