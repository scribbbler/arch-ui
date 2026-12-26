import { useEffect } from 'react';
import './announcer.css';

/* See decisions/0022-announce-updates-from-one-place.md. */

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface AnnounceOptions {
  /**
   * Interrupts what the screen reader is saying. Only for problems people must know about
   * now. Defaults to false.
   */
  isUrgent?: boolean;
}

export type Announce = (message: string, options?: AnnounceOptions) => void;

/* ─── Regions ────────────────────────────────────────────────────────────────── */

/** Screen readers notice a message only in a region that was already in the page. */
const READY_AFTER = 100;

/** Long enough to be read. After that, people reading the page would find an old update. */
const REMOVED_AFTER = 5000;

const MODAL = '[aria-modal="true"], dialog[open]';

/**
 * Where the regions go. Screen readers can ignore everything outside an open modal, so it
 * has regions of its own. That is the modal with focus or, without one, the last to open.
 */
function findHost(): Element {
  const focused = document.activeElement?.closest(MODAL);
  if (focused) return focused;
  const open = Array.from(document.querySelectorAll(MODAL)).filter(
    (modal) => !modal.closest('[hidden], [inert], [aria-hidden="true"]')
  );
  return open.at(-1) ?? document.body;
}

/** Finds the region, or adds it. It is found in the page, so two copies of this file share it. */
function getRegion(politeness: 'polite' | 'assertive'): Element {
  const host = findHost();
  const existing = Array.from(host.children).find(
    (child) => child.matches('.superui-announcer') && child.getAttribute('aria-live') === politeness
  );
  if (existing) return existing;
  const region = document.createElement('div');
  region.className = 'superui-announcer';
  region.setAttribute('aria-live', politeness);
  host.append(region);
  return region;
}

/** Adds both regions before the first message. */
function prepareRegions() {
  getRegion('polite');
  getRegion('assertive');
}

/* ─── Announce ───────────────────────────────────────────────────────────────── */

/**
 * Says a short update to people who use a screen reader. It shows nothing on screen and
 * leaves focus where it is. Call it from anywhere in the browser. On a server it does nothing.
 *
 * @example
 * announce('2 files added');
 * announce('Connection lost', { isUrgent: true });
 */
export const announce: Announce = (message, { isUrgent = false } = {}) => {
  if (typeof document === 'undefined' || !message.trim()) return;

  const politeness = isUrgent ? 'assertive' : 'polite';
  const region = getRegion(politeness);

  setTimeout(() => {
    /* The page is gone, such as when the test of an app ends right after a message. */
    if (typeof document === 'undefined') return;

    /* A dialog has opened or closed in the meantime. */
    if (getRegion(politeness) !== region) return announce(message, { isUrgent });

    /* Each message is an element of its own. So the same one twice is new both times, and
       several at once don't replace each other. */
    const line = document.createElement('div');
    line.textContent = message;
    region.append(line);
    setTimeout(() => line.remove(), REMOVED_AFTER);
  }, READY_AFTER);
};

/**
 * Gives you `announce`, and makes sure the hidden regions are there before the first
 * message. Use it in a component that announces something.
 *
 * @example
 * const announce = useAnnouncer();
 * const addFiles = (files: File[]) => announce(`${files.length} files added`);
 */
export function useAnnouncer(): Announce {
  useEffect(prepareRegions, []);
  return announce;
}
