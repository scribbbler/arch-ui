import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The last arrow is lower than the first one, so the row broke into two lines. */
function isBroken(list: HTMLElement): boolean {
  const first = list.firstElementChild;
  const last = list.lastElementChild;
  return first instanceof HTMLElement && last instanceof HTMLElement && last.offsetTop > first.offsetTop;
}

/**
 * How many times to leave something out, such as page numbers, so the row stays on one line. It starts again from 0
 * when `contents` changes, and when the element around the component gets another width.
 */
export function useFewerPages(contents: string, most: number): [RefObject<HTMLOListElement | null>, number] {
  const listRef = useRef<HTMLOListElement>(null);
  const [state, setState] = useState({ contents, times: 0 });
  const times = state.contents === contents ? Math.min(state.times, most) : 0;

  /* Runs before the browser paints, so nobody sees the row change. */
  useIsomorphicLayoutEffect(() => {
    if (listRef.current && times < most && isBroken(listRef.current)) setState({ contents, times: times + 1 });
  });

  /* The component itself can be as narrow as its row, so only the space around it tells when more fits. */
  useEffect(() => {
    const around = listRef.current?.closest('nav')?.parentElement;
    if (!around || typeof ResizeObserver === 'undefined') return undefined;
    let width = around.clientWidth;
    const observer = new ResizeObserver(() => {
      if (around.clientWidth === width) return;
      width = around.clientWidth;
      setState({ contents: '', times: 0 });
    });
    observer.observe(around);
    return () => observer.disconnect();
  }, []);

  return [listRef, times];
}
