import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/* Not part of the public API. See decisions/0036-share-field-behavior.md. */

/** Runs `onReset` after the form around `fieldRef` is reset. That sends no change event. */
export function useFormReset(fieldRef: RefObject<Element | null>, onReset: () => void) {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });

  useEffect(() => {
    function handleReset(e: Event) {
      const field = fieldRef.current;
      if (!field || e.target !== field.closest('form')) return;
      /* After the browser has put the fields back, unless the app stops that. */
      setTimeout(() => {
        if (!e.defaultPrevented && fieldRef.current) latest.current();
      });
    }
    document.addEventListener('reset', handleReset);
    return () => document.removeEventListener('reset', handleReset);
  }, [fieldRef]);
}
