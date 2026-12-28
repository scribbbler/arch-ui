import { type RefObject, useEffect } from 'react';

const LINK_ACTIVE = 'table-of-contents__link--active';

/** How far below the top menu a heading may be to count as the one people read. A link stops above it. */
const ROOM = 32;

interface Place {
  /** How high the top menu is. */
  menu: number;
  /** How far the page can still scroll, and how far it did. */
  left: number;
  scrolled: number;
  /** Which heading the address asks for, if it does. */
  asked?: number;
}

/**
 * Which section people read: the last one with its heading above a line just below the top menu. The
 * last headings of a page never get up there. They share what is left of the way down, so each has a
 * turn, and at the end the one that people asked for wins.
 */
export function findReading(tops: number[], { menu, left, scrolled, asked = -1 }: Place) {
  const ways = tops.map((top) => top - menu - ROOM);
  const reached = ways.filter((way) => way <= left).length;
  if (left + scrolled < 1) return Math.max(0, asked);
  /* Also the last one that did get up there: the page ends as soon as people jump to it. */
  if (left < 1 && asked >= Math.max(0, reached - 1)) return asked;
  const from = reached ? ways[reached - 1] : -scrolled;
  const step = (left - from) / (tops.length - reached);
  const turns = ways.map((way, index) => (index < reached ? way : from + step * (index - reached + 1)));
  return turns.filter((turn) => turn < 1).length - 1;
}

/**
 * Marks the section that people read in "On this page", and keeps that link in view when the list is
 * longer than the window. Docusaurus also counts the headings of closed tabs, so it lost its place.
 */
export function useReadingPosition(listRef: RefObject<HTMLElement | null>, ids: string, hash: string) {
  useEffect(() => {
    let frame = 0;

    function mark() {
      const list = listRef.current;
      if (!list) return;
      const links = Array.from(list.querySelectorAll<HTMLAnchorElement>('a[href*="#"]'));
      const found = links.flatMap((link) => {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return heading ? [{ link, top: heading.getBoundingClientRect().top }] : [];
      });
      const place = {
        menu: document.querySelector('.navbar')?.clientHeight ?? 0,
        left: document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
        scrolled: window.scrollY,
        asked: found.findIndex(({ link }) => link.hash === hash),
      };
      const reading = found[findReading(found.map(({ top }) => top), place)]?.link;
      for (const link of links) link.classList.toggle(LINK_ACTIVE, link === reading);
      if (reading) keepInView(list, reading);
    }

    function handleMove() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(mark);
    }

    mark();
    window.addEventListener('scroll', handleMove, { passive: true });
    window.addEventListener('resize', handleMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleMove);
      window.removeEventListener('resize', handleMove);
    };
  }, [listRef, ids, hash]);
}

/** Scrolls only the list, never the page. One more link stays in view on each side. */
function keepInView(list: HTMLElement, link: HTMLElement) {
  const box = list.getBoundingClientRect();
  const { top, bottom, height } = link.getBoundingClientRect();
  if (top - height * 2 < box.top) list.scrollTop += top - height * 2 - box.top;
  else if (bottom + height * 2 > box.bottom) list.scrollTop += bottom + height * 2 - box.bottom;
}
