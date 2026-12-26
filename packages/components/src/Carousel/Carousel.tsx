import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ChevronBackwardIcon } from '@superuikit/icons/ChevronBackwardIcon';
import { ChevronForwardIcon } from '@superuikit/icons/ChevronForwardIcon';
import { Button } from '../Button';
import { readTime } from '../motion/readTime';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type CarouselLabels } from './Carousel.labels';
import './Carousel.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type CarouselItemSize = 'small' | 'medium' | 'large' | 'full' | 'auto';

export interface CarouselProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'children'> {
  /** What the row holds, such as "Classes this week". Screen readers say it. */
  label: string;
  /** The items. Each child is one item. */
  children?: React.ReactNode;
  /** Shown on the same line as the buttons, such as a heading. */
  header?: React.ReactNode;
  /**
   * How wide the items are. The number side by side follows the width of the carousel.
   * `full` shows one at a time, and `auto` keeps the width each item has. Defaults to 'medium'.
   */
  itemSize?: CarouselItemSize;
  /** The first item in view, counted from 0. Set it to control the carousel. */
  index?: number;
  /** The first item in view at the start, when you don't control it. Defaults to 0. */
  defaultIndex?: number;
  /** Called with the first item in view, after the row stops at another item. */
  onIndexChange?: (index: number) => void;
  /** Override default labels for internationalisation. */
  labels?: Partial<CarouselLabels>;
}

/* ─── Measuring ──────────────────────────────────────────────────────────────── */

interface View {
  first: number;
  last: number;
  isAtStart: boolean;
  isAtEnd: boolean;
  /** Everything is in view, so there is nothing to move. */
  isAllShown: boolean;
  /** The row holds nothing that Tab can reach, so the row itself has to be reachable. */
  isTabStop: boolean;
  /** Which items can be seen, also in part. Undefined until the row has been measured. */
  shown?: boolean[];
}

interface Row {
  /** Where each item starts and ends, from the start edge of the row. */
  items: { start: number; end: number }[];
  length: number;
}

/** Browsers round, so an item can be a little off and still be in place. */
const TOLERANCE = 2;

const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [tabindex]:not([tabindex="-1"])';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Reads from the start edge, so left-to-right and right-to-left work the same. */
function readRow(track: HTMLElement): Row {
  const style = getComputedStyle(track);
  const isRtl = style.direction === 'rtl';
  const box = track.getBoundingClientRect();
  const start = parseFloat(style.paddingInlineStart) || 0;
  const end = parseFloat(style.paddingInlineEnd) || 0;
  return {
    items: Array.from(track.children, (item) => {
      const { left, right } = item.getBoundingClientRect();
      return isRtl
        ? { start: box.right - right - start, end: box.right - left - start }
        : { start: left - box.left - start, end: right - box.left - start };
    }),
    length: box.width - start - end,
  };
}

function readView(track: HTMLElement): View {
  const { items, length } = readRow(track);
  const isFull = items.map(({ start, end }) => start >= -TOLERANCE && end <= length + TOLERANCE);
  let first = isFull.indexOf(true);
  let last = isFull.lastIndexOf(true);
  if (first < 0) {
    /* Between two stops. The item that starts nearest to the edge counts. */
    const distances = items.map(({ start }) => Math.abs(start));
    first = Math.max(0, distances.indexOf(Math.min(...distances)));
    last = first;
  }
  return {
    first,
    last,
    isAtStart: items.length === 0 || items[0].start >= -TOLERANCE,
    isAtEnd: items.length === 0 || items[items.length - 1].end <= length + TOLERANCE,
    isAllShown: track.scrollWidth <= track.clientWidth + TOLERANCE,
    isTabStop: !track.querySelector(FOCUSABLE),
    shown: items.map(
      ({ start, end }, i) =>
        (end > TOLERANCE && start < length - TOLERANCE) ||
        /* Never take focus away from someone, also when they scroll it out of view. */
        track.children[i].contains(document.activeElement) ||
        isFull[i]
    ),
  };
}

/** The item to go to next, so that nothing is skipped. */
function findNext({ items, length }: Row, from: number): number {
  const next = items.findIndex(
    ({ end }, i) => i > from && end - items[from].start > length + TOLERANCE
  );
  return next < 0 ? items.length - 1 : next;
}

/** The item to go back to, so that the one before `from` is the last in view. */
function findPrevious({ items, length }: Row, from: number): number {
  if (from <= 0) return 0;
  const { end } = items[from - 1];
  return Math.min(
    from - 1,
    items.findIndex(({ start }) => end - start <= length + TOLERANCE)
  );
}

/* ─── Buttons ────────────────────────────────────────────────────────────────── */

/* Button turns `disabled` into aria-disabled for anything that isn't a plain "button". Focus then
   stays on it at the end of the row, instead of being lost. */
const FocusableButton = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function FocusableButton(props, ref) {
    return <button {...props} ref={ref} type="button" />;
  }
);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Carousel
 *
 * A row of cards or pictures that people swipe, scroll, or move with buttons. The next item peeks
 * in, so people know there is more. It never moves by itself.
 *
 * @example
 * <Carousel label="Classes this week" header={<Heading level={2}>Classes this week</Heading>}>
 *   <Card>…</Card>
 *   <Card>…</Card>
 * </Carousel>
 */
const Carousel = forwardRef<HTMLElement, CarouselProps>(function Carousel(
  {
    label,
    children,
    header,
    itemSize = 'medium',
    index,
    defaultIndex = 0,
    onIndexChange,
    labels: labelsProp,
    className,
    ...rest
  },
  ref
) {
  const labels = useWords('carousel', DEFAULT_LABELS, labelsProp);
  const items = React.Children.toArray(children);
  const count = items.length;
  const trackId = useId();

  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLElement);

  const startIndex = clamp(index ?? defaultIndex, 0, Math.max(0, count - 1));
  const [view, setView] = useState<View>({
    first: startIndex,
    last: startIndex,
    isAtStart: startIndex === 0,
    isAtEnd: count <= 1,
    isAllShown: count <= 1,
    isTabStop: false,
  });
  /* Goes up each time the row stops, to compare it with `index`. */
  const [stops, setStops] = useState(0);

  /** Where the row last stopped. */
  const restingRef = useRef(startIndex);
  /** Where the row is going, while a button or `index` moves it. */
  const targetRef = useRef<number | null>(null);
  const isMovingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onIndexChangeRef = useRef(onIndexChange);
  useLayoutEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  });

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return null;
    const next = readView(track);
    setView((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    return next;
  }, []);

  const goTo = useCallback((to: number, behavior?: ScrollBehavior) => {
    const track = trackRef.current;
    if (!track) return;
    const row = readRow(track);
    const item = row.items[clamp(to, 0, row.items.length - 1)];
    if (!item || Math.abs(item.start) <= TOLERANCE) return;
    const isRtl = getComputedStyle(track).direction === 'rtl';
    track.scrollBy({ left: isRtl ? -item.start : item.start, behavior });
  }, []);

  /* The first item to show, and following the size of the row and its items. */
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const align = () => {
      if (!isMovingRef.current) goTo(restingRef.current, 'instant');
      update();
    };
    align();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(align);
    observer.observe(track);
    Array.from(track.children).forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [count, itemSize, goTo, update]);

  /* Items out of view can't take focus. Set on the element, because React 18 drops `inert` as a prop. */
  useLayoutEffect(() => {
    Array.from(trackRef.current?.children ?? []).forEach((item, i) =>
      item.toggleAttribute('inert', view.shown?.[i] === false)
    );
  }, [view.shown, count, children]);

  /* Swiping, scrolling and the buttons all end up here. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const stop = () => {
      clearTimeout(timerRef.current);
      isMovingRef.current = false;
      targetRef.current = null;
      const now = update();
      /* An `index` too close to the end to reach is not a move. */
      const isEnd = now?.isAtEnd && now.first < restingRef.current;
      if (now && now.first !== restingRef.current && !isEnd) {
        restingRef.current = now.first;
        onIndexChangeRef.current?.(now.first);
      }
      setStops((n) => n + 1);
    };
    const move = () => {
      isMovingRef.current = true;
      update();
      if ('onscrollend' in window) return;
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(stop, readTime(track, '--motion-semantic-delay-short'));
    };

    track.addEventListener('scroll', move, { passive: true });
    track.addEventListener('scrollend', stop);
    return () => {
      clearTimeout(timerRef.current);
      track.removeEventListener('scroll', move);
      track.removeEventListener('scrollend', stop);
    };
  }, [update]);

  /* Goes where `index` says, also when the app keeps it after someone swiped. */
  useEffect(() => {
    if (index === undefined || index === restingRef.current) return;
    const track = trackRef.current;
    /* The last items can't reach the start edge, so being at the end is close enough. */
    if (!track || (index > restingRef.current && readView(track).isAtEnd)) return;
    targetRef.current = index;
    goTo(index);
  }, [index, stops, goTo]);

  const step = (find: (row: Row, from: number) => number) => {
    const track = trackRef.current;
    if (!track) return;
    /* A second press while the row still moves counts from where it is going. */
    const to = find(readRow(track), targetRef.current ?? view.first);
    targetRef.current = to;
    goTo(to);
  };

  /* Tab can reach an item that peeks in. It then moves fully into view, and the ones after it
     come within reach. A click doesn't move the row, so it still lands on what was pressed. */
  const showFocused = (event: React.FocusEvent) => {
    const track = trackRef.current;
    if (!track || !event.target.matches(':focus-visible')) return;
    const { items: places, length } = readRow(track);
    const at = Array.from(track.children).findIndex((item) => item.contains(event.target));
    if (at < 0 || (places[at].start >= -TOLERANCE && places[at].end <= length + TOLERANCE)) return;
    targetRef.current = at;
    goTo(at);
  };

  const hasControls = count > 1 && !view.isAllShown;
  const isTabStop = hasControls && view.isTabStop;

  return (
    <section
      {...rest}
      ref={rootRef}
      className={['superui-carousel', className].filter(Boolean).join(' ')}
      aria-label={label}
      aria-roledescription={labels.carousel}
    >
      {(header || hasControls) && (
        <div className="superui-carousel__header">
          {header && <div className="superui-carousel__heading">{header}</div>}
          {hasControls && (
            <div className="superui-carousel__controls">
              {/* The direction comes from the words, so "1 of 8" also reads well in a right-to-left page. */}
              <span className="superui-carousel__count" dir="auto" aria-live="polite" aria-atomic="true">
                {labels.showing(view.first + 1, view.last + 1, count)}
              </span>
              <Button
                as={FocusableButton}
                kind="secondary"
                shape="circle"
                aria-label={labels.previous}
                aria-controls={trackId}
                disabled={view.isAtStart}
                onClick={() => step(findPrevious)}
              >
                <ChevronBackwardIcon />
              </Button>
              <Button
                as={FocusableButton}
                kind="secondary"
                shape="circle"
                aria-label={labels.next}
                aria-controls={trackId}
                disabled={view.isAtEnd}
                onClick={() => step(findNext)}
              >
                <ChevronForwardIcon />
              </Button>
            </div>
          )}
        </div>
      )}
      <div
        ref={trackRef}
        id={trackId}
        className={`superui-carousel__track superui-carousel__track--${itemSize}`}
        style={{ '--superui-carousel-count': count } as React.CSSProperties}
        onFocus={showFocused}
        onBlur={update}
        {...(isTabStop && { tabIndex: 0, role: 'group', 'aria-label': label })}
      >
        {items.map((item, i) => (
          <div
            key={React.isValidElement(item) ? item.key : i}
            className="superui-carousel__item"
            role="group"
            aria-roledescription={labels.item}
            aria-label={labels.position(i + 1, count)}
          >
            {item}
          </div>
        ))}
      </div>
    </section>
  );
});

export { Carousel };
export default Carousel;
export type { CarouselLabels } from './Carousel.labels';
export { DEFAULT_LABELS as DEFAULT_CAROUSEL_LABELS } from './Carousel.labels';
