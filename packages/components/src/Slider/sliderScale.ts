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
