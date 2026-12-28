import { useCallback, useRef } from 'react';

/**
 * Gives the stylesheet the width of what lies at one end of the field, such as "EUR", so text and
 * buttons never run under it. Until the script runs, it is as wide as an icon.
 */
export function useSlotWidth(property: `--superui-input-${'start' | 'end'}-width`) {
  const observerRef = useRef<ResizeObserver | null>(null);
  return useCallback(
    (slot: HTMLElement | null) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      const field = slot?.parentElement;
      if (!slot || !field) return;
      const write = () => {
        if (slot.offsetWidth > 0) field.style.setProperty(property, `${slot.offsetWidth}px`);
        else field.style.removeProperty(property);
      };
      write();
      if (typeof ResizeObserver === 'undefined') return;
      observerRef.current = new ResizeObserver(write);
      observerRef.current.observe(slot);
    },
    [property]
  );
}
