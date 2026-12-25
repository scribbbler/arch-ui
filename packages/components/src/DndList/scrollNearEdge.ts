/** How close to an edge scrolling starts, and how far it goes in one frame, in pixels. */
const EDGE = 48;
const FASTEST = 12;

function getScroller(element: Element): Element | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) {
      return parent;
    }
  }
  return document.scrollingElement;
}

/** Scrolls what holds the list while the pointer is near its top or bottom. True if it moved. */
export function scrollNearEdge(list: Element, y: number): boolean {
  const scroller = getScroller(list);
  if (!scroller) return false;
  const isPage = scroller === document.scrollingElement;
  const box = scroller.getBoundingClientRect();
  const top = isPage ? 0 : Math.max(0, box.top);
  const bottom = isPage ? window.innerHeight : Math.min(window.innerHeight, box.bottom);

  let step = 0;
  if (y < top + EDGE) step = -Math.min(1, (top + EDGE - y) / EDGE) * FASTEST;
  else if (y > bottom - EDGE) step = Math.min(1, (y - bottom + EDGE) / EDGE) * FASTEST;
  if (!step) return false;

  const before = scroller.scrollTop;
  scroller.scrollTop += step;
  return scroller.scrollTop !== before;
}
