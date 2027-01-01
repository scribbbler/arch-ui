/** Whether text around an element runs from right to left, so the arrow keys swap sides. */
export const isRtl = (element: Element): boolean => getComputedStyle(element).direction === 'rtl';
