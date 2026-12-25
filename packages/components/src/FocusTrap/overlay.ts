import { useEffect, useRef, type MouseEvent, type RefObject } from 'react';

/* Shared behavior for the overlays built on FocusTrap. Not part of the public API. */

/* ─── Focusable elements ─────────────────────────────────────────────────────── */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
].join(', ');

/** Finds the elements that Tab can reach, so tabindex="-1" is left out. */
export const getFocusableElements = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0
  );

/* ─── Active traps ───────────────────────────────────────────────────────────── */

/** Every active trap on the page, in the order they opened. */
const activeTraps: HTMLElement[] = [];

/** Records a trap as active. Returns a function that removes it. */
export function registerTrap(trap: HTMLElement) {
  activeTraps.push(trap);
  return () => {
    activeTraps.splice(activeTraps.lastIndexOf(trap), 1);
  };
}

/** A trap inside this one is part of the same overlay, so it isn't above it. */
const isTopmost = (trap: HTMLElement) =>
  activeTraps.includes(trap) &&
  activeTraps.slice(activeTraps.indexOf(trap) + 1).every((other) => trap.contains(other));

/* ─── Escape ─────────────────────────────────────────────────────────────────── */

/**
 * Calls `onEscape` when Escape is pressed, but only for the topmost overlay, and
 * only if nothing inside it, such as an open list, has already used the key.
 * Leave out `onEscape` for an overlay that Escape doesn't close: it still
 * protects the overlays below it.
 */
export function useOverlayEscape(
  trapRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
  onEscape?: () => void
) {
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (!trapRef.current || !isTopmost(trapRef.current)) return;
      if (activeTraps.length > 1) event.stopImmediatePropagation();
      onEscape?.();
    }

    /* The html element hears the key after everything on the page has had its
       turn, but before the document, where Popover listens. So an overlay above
       a popover can keep the popover open. */
    const root = document.documentElement;
    root.addEventListener('keydown', handleKeyDown);
    return () => root.removeEventListener('keydown', handleKeyDown);
  }, [trapRef, isOpen, onEscape]);
}

/* ─── Click outside ──────────────────────────────────────────────────────────── */

/** What a click outside does, for each overlay that allows it. */
const outsideClickActions = new Map<RefObject<HTMLElement | null>, () => void>();

/**
 * Sets what a click outside does while this overlay is the topmost one. Leave out
 * `onClose` for an overlay that the click doesn't close: it still protects the
 * overlays below it.
 */
export function useOutsideClickAction(
  trapRef: RefObject<HTMLElement | null>,
  onClose?: () => void
) {
  useEffect(() => {
    if (!onClose) return undefined;
    outsideClickActions.set(trapRef, onClose);
    return () => {
      outsideClickActions.delete(trapRef);
    };
  }, [trapRef, onClose]);
}

function closeTopmost() {
  const topmost = activeTraps.find(isTopmost);
  const action = Array.from(outsideClickActions).find(([ref]) => ref.current === topmost);
  action?.[1]();
}

/**
 * Returns handlers for a wrapper that covers the backdrop. They act when a click
 * starts and ends outside the panel, so selecting text and letting go outside
 * doesn't close the overlay. The wrapper can also cover the backdrop of an
 * overlay above it, so the click always goes to the topmost one.
 */
export function useBackdropClick(trapRef: RefObject<HTMLElement | null>, onClose?: () => void) {
  useOutsideClickAction(trapRef, onClose);
  const isPressOutside = useRef(false);
  const isOutside = (event: MouseEvent) =>
    event.target === event.currentTarget || event.target === trapRef.current;

  return {
    onMouseDown: (event: MouseEvent) => {
      isPressOutside.current = isOutside(event);
      /* The press would move focus out of the overlay above and into this one. */
      const isCovered = trapRef.current && !isTopmost(trapRef.current);
      if (isPressOutside.current && isCovered) event.preventDefault();
    },
    onMouseUp: (event: MouseEvent) => {
      isPressOutside.current = isPressOutside.current && isOutside(event);
    },
    onClick: (event: MouseEvent) => {
      if (isPressOutside.current && isOutside(event)) closeTopmost();
      isPressOutside.current = false;
    },
  };
}
