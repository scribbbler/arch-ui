import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import './Wheel.css';

/* Not part of the public API. The spinning columns of Timepicker and Datepicker. */

export interface WheelOption {
  text: string;
  /** False for something that people can't choose now. It turns gray, and the wheel goes past it. */
  isAllowed?: boolean;
}

export interface WheelColumn {
  id: string;
  /** What screen readers call the column, such as "Hour". */
  label: string;
  options: WheelOption[];
  /** The option in the middle. */
  index: number;
  /** Called when the column stops on another option. */
  onPick: (index: number) => void;
  /** Keeps numbers and AM or PM in the order of a clock, also from right to left. */
  isTime?: boolean;
}

/** The column has stopped when it hasn't moved for this long, in milliseconds. */
const STOPPED = 120;
/** Keys typed within this time, in milliseconds, belong together, such as 1 and 5 for 15. */
const TOGETHER = 700;

const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function Column({ label, options, index, onPick }: WheelColumn) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const typed = useRef({ text: '', at: 0 });
  /* Counts the stops, so that the column also moves back when a choice changes nothing. */
  const [stops, setStops] = useState(0);

  const getRowSize = () => listRef.current?.querySelector<HTMLElement>('[role="option"]')?.offsetHeight ?? 0;

  const center = useCallback((to: number, isSmooth: boolean) => {
    const list = listRef.current;
    const top = to * getRowSize();
    if (!list || Math.abs(list.scrollTop - top) < 1) return;
    list.scrollTo?.({ top, behavior: isSmooth && !prefersStill() ? 'smooth' : 'instant' });
  }, []);

  /* The popup shows after this effect, and only then the rows have a size. */
  const latest = useRef(index);
  useLayoutEffect(() => {
    latest.current = index;
    center(index, true);
  }, [index, stops, center]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => center(latest.current, false));
    observer.observe(list);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [center]);

  const pick = (to: number) => {
    const next = Math.min(Math.max(to, 0), options.length - 1);
    if (next !== index) onPick(next);
    setStops((count) => count + 1);
  };

  const handleScroll = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const row = getRowSize();
      if (listRef.current && row > 0) pick(Math.round(listRef.current.scrollTop / row));
    }, STOPPED);
  };

  /** Past the options that people can't choose, or the wheel would turn back. */
  const findNext = (from: number, by: 1 | -1) => {
    for (let to = from + by; to >= 0 && to < options.length; to += by) {
      if (options[to].isAllowed !== false) return to;
    }
    return index;
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const targets: Record<string, () => number> = {
      ArrowDown: () => findNext(index, 1),
      ArrowUp: () => findNext(index, -1),
      PageDown: () => findNext(Math.min(index + 4, options.length - 2), 1),
      PageUp: () => findNext(Math.max(index - 4, 1), -1),
      Home: () => findNext(-1, 1),
      End: () => findNext(options.length, -1),
    };
    if (event.key in targets) {
      event.preventDefault();
      pick(targets[event.key]());
      return;
    }
    if (event.key.length !== 1 || event.key === ' ') return;
    const now = Date.now();
    typed.current = {
      text: (now - typed.current.at < TOGETHER ? typed.current.text : '') + event.key.toLowerCase(),
      at: now,
    };
    const { text } = typed.current;
    const find = (fits: (option: string) => boolean) =>
      options.findIndex((option) => option.isAllowed !== false && fits(option.text.toLowerCase()));
    /* 1 finds 1 or 01 before 10. */
    const exact = find((option) => option === text || option === text.padStart(2, '0'));
    const found = exact >= 0 ? exact : find((option) => option.startsWith(text));
    if (found >= 0) pick(found);
  };

  return (
    <div
      ref={listRef}
      className="superui-wheel__column"
      role="listbox"
      aria-label={label}
      aria-activedescendant={`${id}-${index}`}
      tabIndex={0}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, at) => (
        <div
          key={option.text}
          id={`${id}-${at}`}
          className="superui-wheel__option"
          role="option"
          aria-selected={at === index}
          aria-disabled={option.isAllowed === false || undefined}
          onClick={() => option.isAllowed !== false && pick(at)}
        >
          {option.text}
        </div>
      ))}
    </div>
  );
}

/**
 * Columns that people spin with a finger, a mouse wheel or the arrow keys. What stops in the
 * middle is chosen. Each column is a list to screen readers.
 */
export function Wheel({ columns }: { columns: WheelColumn[] }) {
  const wheelRef = useRef<HTMLDivElement>(null);
  /* It only shows in a popup that people open, so it takes focus from the field. */
  useEffect(() => wheelRef.current?.querySelector<HTMLElement>('[role="listbox"]')?.focus(), []);
  const render = ({ id, ...column }: WheelColumn) => <Column key={id} id={id} {...column} />;
  const times = columns.filter((column) => column.isTime);
  return (
    <div ref={wheelRef} className="superui-wheel">
      {columns.filter((column) => !column.isTime).map(render)}
      {times.length > 0 && <div className="superui-wheel__time" dir="ltr">{times.map(render)}</div>}
    </div>
  );
}
