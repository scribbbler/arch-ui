/** Leaves part of the next item in view, so people see that there is more. In pixels. */
const PEEK = 32;

/** Scrolls a crowded row, and only the row, until an item in it is in view. */
export function keepInView(item: HTMLElement | null | undefined): void {
  const row = item?.parentElement;
  if (!item || !row) return;
  const { left, right } = item.getBoundingClientRect();
  const view = row.getBoundingClientRect();
  if (left < view.left) row.scrollLeft += left - view.left - PEEK;
  else if (right > view.right) row.scrollLeft += right - view.right + PEEK;
}
