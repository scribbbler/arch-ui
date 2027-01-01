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

/** False for an element that people can't see or use: hidden itself, or inside something hidden. */
function isShown(element: HTMLElement, container: HTMLElement) {
  if (element.closest('[inert]') || getComputedStyle(element).visibility === 'hidden') return false;
  /* It also knows about closed <details>. */
  if (element.checkVisibility) return element.checkVisibility();
  for (let item: Element | null = element; item && item !== container; item = item.parentElement) {
    if (getComputedStyle(item).display === 'none') return false;
  }
  return true;
}

/** Finds the elements that Tab can reach, so tabindex="-1" and hidden ones are left out. */
export const getFocusableElements = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0 && isShown(element, container)
  );

/**
 * What gets focus when an overlay opens. 'first' is the first control. 'panel' is the overlay
 * itself, so a screen reader starts at the top. 'none' leaves focus where it is, and only
 * works for an overlay that lets people use the page.
 */
export type InitialFocus = 'first' | 'panel' | 'none' | RefObject<HTMLElement | null>;

/** A place for a panel. 'start' and 'end' follow the reading direction. */
export type OverlayPlacement = 'center' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

/** Finds what to focus. An overlay that blocks the page always gets focus somewhere inside. */
export function findInitialFocus(
  container: HTMLElement,
  initialFocus: InitialFocus,
  isBlocking: boolean
): HTMLElement | null {
  if (initialFocus === 'none' && !isBlocking) return null;
  if (typeof initialFocus === 'object' && initialFocus.current) return initialFocus.current;
  const panel =
    container.querySelector<HTMLElement>('[role="dialog"][tabindex], [role="alertdialog"][tabindex]') ??
    container;
  if (initialFocus === 'panel' || initialFocus === 'none') return panel;
  /* With nothing to use inside, people keep their place on the page. */
  return getFocusableElements(container)[0] ?? (isBlocking ? container : null);
}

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
export const isTopmost = (trap: HTMLElement) =>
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

/** Keeps the page behind an overlay from scrolling. */
export function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLocked]);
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

/**
 * For an overlay without a backdrop. Closes it when a press starts and ends outside it and
 * outside `triggerRef`, which closes it by itself. The press still does its own work.
 */
export function useOutsidePress(
  trapRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
  onPress?: () => void
) {
  useEffect(() => {
    if (!onPress) return undefined;
    let isPressOutside = false;
    /* The path is still right when the press removes what was pressed. */
    const isOutside = (event: Event) => {
      const path = event.composedPath();
      return [trapRef.current, triggerRef.current].every((item) => !item || !path.includes(item));
    };
    const isTop = () => Boolean(trapRef.current && isTopmost(trapRef.current));
    /* Asks at the start too: an overlay above can close in the middle of the same click. */
    const handleDown = (event: Event) => {
      isPressOutside = isTop() && isOutside(event);
    };
    const handleClick = (event: Event) => {
      if (isPressOutside && isTop() && isOutside(event)) onPress();
      isPressOutside = false;
    };
    document.addEventListener('pointerdown', handleDown, true);
    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('pointerdown', handleDown, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [trapRef, triggerRef, onPress]);
}
