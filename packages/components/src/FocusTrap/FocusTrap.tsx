import React, { forwardRef, useRef, useEffect, useInsertionEffect, useCallback } from 'react';
import { findInitialFocus, getFocusableElements, registerTrap, type InitialFocus } from './overlay';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface FocusTrapProps {
  /** Whether focus trapping is currently active. */
  active: boolean;
  /**
   * When true, focus returns to the previously focused element when active
   * transitions to false or the trap unmounts. Defaults to true.
   */
  restoreFocus?: boolean;
  /**
   * What gets focus when the trap activates: the first control, the panel itself, or an
   * element of your own. 'none' leaves focus where it is, for a panel that doesn't trap it.
   * Defaults to 'first'.
   */
  initialFocus?: InitialFocus;
  /**
   * When false, Tab can leave, so people can use the rest of the page too. Everything else
   * stays the same. Defaults to true.
   */
  trapsTab?: boolean;
  /** A single child element serving as the focus trap container. */
  children: React.ReactNode;
  /** Additional CSS class names applied to the wrapper div. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * FocusTrap
 *
 * Constrains keyboard Tab / Shift+Tab cycling within a container. When
 * `active` becomes false, or the trap unmounts, with `restoreFocus=true`,
 * focus returns to the element that was focused before activation.
 *
 * @example
 * <FocusTrap active={isOpen} restoreFocus>
 *   <div>…dialog content…</div>
 * </FocusTrap>
 */
const FocusTrap = forwardRef<HTMLDivElement, FocusTrapProps>(function FocusTrap(
  { active, restoreFocus = true, initialFocus = 'first', trapsTab = true, children, className },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const restoreFocusRef = useRef(restoreFocus);
  const startRef = useRef({ initialFocus, trapsTab });
  const previousFocusRef = useRef<HTMLElement | null>(null);

  /* Keep the options fresh without restarting the trap. */
  useEffect(() => {
    restoreFocusRef.current = restoreFocus;
    startRef.current = { initialFocus, trapsTab };
  });

  /* Save the element that had focus when the trap activates. An insertion effect
     runs before React applies autoFocus, which would otherwise be saved instead. */
  useInsertionEffect(() => {
    if (active) previousFocusRef.current = document.activeElement as HTMLElement | null;
  }, [active]);

  useEffect(() => {
    const container = containerRef.current;
    if (!active || !container) return undefined;

    const unregister = registerTrap(container);

    /* Move focus inside the trap on the next tick so the container is rendered. */
    const id = window.setTimeout(() => {
      if (!containerRef.current) return;
      const start = startRef.current;
      findInitialFocus(containerRef.current, start.initialFocus, start.trapsTab)?.focus();
    }, 0);

    /* Runs when the trap deactivates and when it unmounts, because overlays
       remove the trap from the page as they close. */
    return () => {
      window.clearTimeout(id);
      unregister();
      const previousFocus = previousFocusRef.current;
      if (!restoreFocusRef.current || !previousFocus?.isConnected) return;

      /* Leave focus alone if it has already moved somewhere else on the page.
         It is on the body when the focused element has just been removed. */
      const current = document.activeElement;
      const isFocusLost = !current || current === document.body;
      if (isFocusLost || container.contains(current)) previousFocus.focus();
    };
  }, [active]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!active || !trapsTab || event.key !== 'Tab' || event.defaultPrevented) return;

      const container = containerRef.current;
      const current = document.activeElement;
      /* React also sends keys from overlays opened inside this one. */
      if (!container || !current || !container.contains(current)) return;

      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        /* Shift+Tab: if no focusable element comes before focus, wrap to last.
           Focus can be on the container, after a click on plain text. */
        const isBeforeFirst =
          current.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING;
        if (current === first || isBeforeFirst) {
          event.preventDefault();
          last.focus();
        }
      } else {
        /* Tab: if no focusable element comes after focus, wrap to first */
        const isAfterLast =
          current.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_PRECEDING;
        if (current === last || isAfterLast) {
          event.preventDefault();
          first.focus();
        }
      }
    },
    [active, trapsTab]
  );

  /* Merge the forwarded ref with our internal ref. */
  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  return (
    <div
      ref={setRef}
      className={className}
      onKeyDown={handleKeyDown}
      /* Allow the container itself to receive programmatic focus. */
      tabIndex={-1}
    >
      {children}
    </div>
  );
});

export { FocusTrap };
export default FocusTrap;
