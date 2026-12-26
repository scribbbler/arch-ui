import type { Rect } from './placeLabels';

/** Half of the space between two outlines, so the lines don't touch. */
const HALF_GAP = 1.25;

/**
 * Pulls an outline back from what is close to it, so it never runs through the words of a
 * neighbor. Two parts that are close meet in the middle between their letters. What lies on top
 * of the part, or around it, doesn't count.
 *
 * `ink` is the part without the air around it, and `others` is the same for everything near it.
 */
export function keepApart(outline: Rect, ink: Rect, others: Rect[]): Rect {
  const { left, top, right, bottom } = outline;
  const kept = { left, top, right, bottom };
  for (const other of others) {
    const across = Math.max(other.left - ink.right, ink.left - other.right);
    const down = Math.max(other.top - ink.bottom, ink.top - other.bottom);
    /* Letters on two lines can share a hair of space. More than that is one on top of the other. */
    if (Math.max(across, down) < -1) continue;
    if (down >= across) {
      if (other.top >= ink.bottom - 1) kept.bottom = Math.min(kept.bottom, (ink.bottom + other.top) / 2 - HALF_GAP);
      else kept.top = Math.max(kept.top, (ink.top + other.bottom) / 2 + HALF_GAP);
    } else if (other.left >= ink.right - 1) {
      kept.right = Math.min(kept.right, (ink.right + other.left) / 2 - HALF_GAP);
    } else kept.left = Math.max(kept.left, (ink.left + other.right) / 2 + HALF_GAP);
  }
  return kept;
}
