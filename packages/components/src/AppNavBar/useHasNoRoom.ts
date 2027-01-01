import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const NO_ROOM = 'superui-app-nav-bar--no-room';

/** Puts the row back for a moment to measure it. The browser paints nothing in between. */
function isTooLong(list: HTMLElement): boolean {
  const bar = list.parentElement;
  const isAway = bar?.classList.contains(NO_ROOM) ?? false;
  bar?.classList.remove(NO_ROOM);
  /* The browser rounds both, so they can differ by 1 when everything fits. */
  const result = list.scrollWidth - list.clientWidth > 1;
  bar?.classList.toggle(NO_ROOM, isAway);
  return result;
}

/** Whether the row of items is longer than the room in the bar, such as beside a side navigation. */
export function useHasNoRoom(listRef: RefObject<HTMLElement | null>, isOn: boolean): boolean {
  const [hasNoRoom, setHasNoRoom] = useState(false);

  /* After every render, because the items, the title and the name can change. */
  useIsomorphicLayoutEffect(() => {
    if (isOn && listRef.current) setHasNoRoom(isTooLong(listRef.current));
  });

  useEffect(() => {
    const bar = listRef.current?.parentElement;
    if (!isOn || !bar || typeof ResizeObserver === 'undefined') return undefined;
    let isGone = false;
    const check = () => {
      if (!isGone && listRef.current) setHasNoRoom(isTooLong(listRef.current));
    };
    const observer = new ResizeObserver(check);
    observer.observe(bar);
    /* The words can get wider when the font arrives. */
    void document.fonts?.ready.then(check);
    return () => {
      isGone = true;
      observer.disconnect();
    };
  }, [isOn, listRef]);

  return isOn && hasNoRoom;
}
