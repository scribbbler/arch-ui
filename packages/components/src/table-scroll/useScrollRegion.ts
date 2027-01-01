import { useEffect, useState, type RefObject } from 'react';

/* Not part of the public API. Shared by the tables. */

/** The name people know the table by. */
function readName(table: Element): string {
  const ids = table.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
  const named = ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
  return (named || table.getAttribute('aria-label') || table.querySelector(':scope > caption')?.textContent || '').trim();
}

export interface ScrollRegionProps {
  role?: 'region';
  tabIndex?: 0;
  'aria-label'?: string;
}

/**
 * Lets people scroll a table with the keyboard. When the table is bigger than its frame, the
 * frame takes focus and has the name of the table. Otherwise it's no extra stop for Tab.
 *
 * Give the result to the frame. The table must be the first `<table>` in it.
 */
export function useScrollRegion(frameRef: RefObject<HTMLElement | null>): ScrollRegionProps {
  const [isScrollable, setIsScrollable] = useState(false);
  const [name, setName] = useState('');

  /* The name can change with any render. Setting the same one again does nothing. */
  useEffect(() => {
    const table = frameRef.current?.querySelector('table');
    if (table) setName(readName(table));
  });

  useEffect(() => {
    const frame = frameRef.current;
    const table = frame?.querySelector('table');
    if (!frame || !table || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() =>
      setIsScrollable(frame.scrollWidth > frame.clientWidth || frame.scrollHeight > frame.clientHeight)
    );
    observer.observe(frame);
    observer.observe(table);
    return () => observer.disconnect();
  }, [frameRef]);

  if (!isScrollable) return {};
  return name ? { role: 'region', tabIndex: 0, 'aria-label': name } : { tabIndex: 0 };
}
