/** Where `value` is between `min` and `max`, from 0 to 1. */
export function getRatio(value: number, min: number, max: number): number {
  if (!(max > min)) return 0;
  return (Math.min(Math.max(value, min), max) - min) / (max - min);
}

/** The value of the step nearest to `value`. Follows the browser's own rules for range inputs. */
export function toStep(value: number, min: number, max: number, step: number): number {
  if (!(max > min)) return min;
  const clamped = Math.min(Math.max(value, min), max);
  if (!(step > 0)) return clamped;
  /* Small allowance, because 0.3 / 0.1 is just under 3. */
  const lastStep = Math.floor((max - min) / step + 1e-9);
  const steps = Math.min(Math.round((clamped - min) / step + 1e-9), lastStep);
  /* 3 * 0.1 is 0.30000000000000004. */
  return Number((min + steps * step).toFixed(10));
}

/**
 * Where two values start on their line, in pixels. Each one is where a slider with one handle has
 * it, so it stays on the line. When they would touch, both move apart by the same amount.
 */
export function placeTwoValues(ratios: [number, number], widths: [number, number], gap: number, room: number): [number, number] {
  const last = room - widths[1];
  const first = ratios[0] * (room - widths[0]);
  const second = ratios[1] * last;
  const overlap = first + widths[0] + gap - second;
  if (overlap <= 0) return [first, second];
  const start = Math.min(Math.max(0, first - overlap / 2), last - gap - widths[0]);
  return [start, start + widths[0] + gap];
}
