/**
 * Reads a time token from the stylesheet, in milliseconds, for a wait that only code can
 * do, such as the one before a tooltip opens. A section can have its own value, so pass
 * the element that waits. Gives 0 when the tokens are not loaded, as in a test.
 *
 *   setTimeout(open, readTime(trigger, '--motion-semantic-delay-short'))
 */
export function readTime(element: Element, token: `--${string}`): number {
  const value = getComputedStyle(element).getPropertyValue(token).trim();
  const amount = parseFloat(value) || 0;
  return value.endsWith('ms') ? amount : amount * 1000;
}
