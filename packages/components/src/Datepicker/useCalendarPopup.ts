import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useTopLayer } from '../top-layer/useTopLayer';

/** Opens and closes the calendar of a field. Focus goes back to what opened it. */
export function useCalendarPopup(rootRef: RefObject<HTMLElement | null>) {
  const [isOpen, setIsOpen] = useState(false);
  /* A new number for each time it opens, so that the calendar starts again. */
  const [count, setCount] = useState(0);
  const popupRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const popover = useTopLayer(popupRef, isOpen);

  /* Close on outside click */
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, rootRef]);

  const open = (opener: HTMLElement | null) => {
    openerRef.current = opener;
    setCount(count + 1);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    openerRef.current?.focus();
  };

  return {
    isOpen,
    open,
    close,
    toggle: (opener: HTMLElement | null) => (isOpen ? close() : open(opener)),
    /** Closes without moving focus. */
    hide: () => setIsOpen(false),
    openerRef,
    popupKey: count,
    popupProps: { ref: popupRef, popover, role: 'dialog', tabIndex: -1 } as const,
    /* Closing puts focus on the opener, so Tab moves on from there. The calendar goes at
       once, so that a focus trap doesn't take it for the last tab stop. */
    handleTabOut: () => flushSync(close),
    rootProps: {
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !isOpen) return;
        /* Close only the calendar, not a dialog around it. */
        event.preventDefault();
        event.stopPropagation();
        close();
      },
      /* Close when focus moves out in another way */
      onBlur: (event: FocusEvent) => {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) setIsOpen(false);
      },
    },
  };
}
