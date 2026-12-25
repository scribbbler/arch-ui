import React, { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Carousel, type CarouselProps } from './Carousel';

/* ─── A row with a size, which jsdom doesn't have ────────────────────────────── */

const ITEM = 100;
let rowWidth = 250;
let resize: () => void;

const isTrack = (element: Element) => element.classList.contains('superui-carousel__track');
const isRtl = (element: Element) => getComputedStyle(element).direction === 'rtl';
const maxScroll = (track: Element) => Math.max(0, track.childElementCount * ITEM - rowWidth);

beforeEach(() => {
  rowWidth = 250;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => rowWidth);
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return Math.max(rowWidth, this.childElementCount * ITEM);
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (isTrack(this)) return new DOMRect(0, 0, rowWidth, 50);
    const track = this.parentElement;
    if (!track || !isTrack(track)) return new DOMRect();
    const start = Array.from(track.children).indexOf(this) * ITEM;
    const left = isRtl(track) ? rowWidth - start - ITEM : start;
    return new DOMRect(left - track.scrollLeft, 0, ITEM, 50);
  });
  /* Moves at once, and says so like a browser. */
  HTMLElement.prototype.scrollBy = function (this: HTMLElement, options?: ScrollToOptions | number) {
    const left = typeof options === 'object' ? (options.left ?? 0) : 0;
    const max = maxScroll(this);
    const to = this.scrollLeft + left;
    this.scrollLeft = isRtl(this) ? Math.min(0, Math.max(-max, to)) : Math.max(0, Math.min(max, to));
    this.dispatchEvent(new Event('scroll'));
    this.dispatchEvent(new Event('scrollend'));
  } as typeof HTMLElement.prototype.scrollBy;
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollBy');
});

const classes = (count: number) =>
  Array.from({ length: count }, (_, i) => <a key={i} href={`#${i + 1}`}>Class {i + 1}</a>);

const renderRow = (props: Partial<CarouselProps> = {}, count = 8) =>
  render(<Carousel label="Classes" {...props}>{classes(count)}</Carousel>);

const getItem = (place: string) => {
  const item = document.querySelector(`[aria-label="${place}"]`);
  if (!item) throw new Error(`No item ${place}`);
  return item;
};
const track = () => document.querySelector('.superui-carousel__track') as HTMLElement;
const previous = () => screen.getByRole('button', { name: 'Previous' });
const next = () => screen.getByRole('button', { name: 'Next' });
const swipeTo = (left: number) =>
  act(() => {
    track().scrollLeft = left;
    fireEvent.scroll(track());
    track().dispatchEvent(new Event('scrollend'));
  });

/* ─── What it is ─────────────────────────────────────────────────────────────── */

describe('Carousel — structure', () => {
  it('is a named region, with a name and place for each item', () => {
    renderRow();
    const region = screen.getByRole('region', { name: 'Classes' });
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(getItem('3 of 8')).toHaveAttribute('role', 'group');
    expect(getItem('3 of 8')).toHaveAttribute('aria-roledescription', 'slide');
  });

  it('puts the buttons before the items', () => {
    renderRow();
    expect(next().compareDocumentPosition(track()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows a header, and passes on className, ref and other attributes', () => {
    const ref = React.createRef<HTMLElement>();
    renderRow({ header: <h2>This week</h2>, className: 'mine', id: 'week', ref } as Partial<CarouselProps>);
    expect(screen.getByRole('heading', { name: 'This week' })).toBeInTheDocument();
    expect(ref.current).toHaveClass('superui-carousel', 'mine');
    expect(ref.current).toHaveAttribute('id', 'week');
  });

  it.each(['small', 'medium', 'large', 'full', 'auto'] as const)('has the size %s', (itemSize) => {
    renderRow({ itemSize });
    expect(track()).toHaveClass(`superui-carousel__track--${itemSize}`);
  });

  it('skips empty children and keeps the count right', () => {
    render(<Carousel label="Classes">{classes(4)}{null}{false}</Carousel>);
    expect(getItem('4 of 4')).toBeInTheDocument();
  });

  it('has no items without crashing', () => {
    render(<Carousel label="Classes" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('uses your words', () => {
    renderRow({
      labels: {
        carousel: 'Karussell', item: 'Karte', previous: 'Zurück', next: 'Weiter',
        position: (item, total) => `${item} von ${total}`,
        showing: (first, last, total) => `${first} bis ${last} von ${total}`,
      },
    });
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeInTheDocument();
    expect(getItem('1 von 8')).toHaveAttribute('aria-roledescription', 'Karte');
    expect(screen.getByText('1 bis 2 von 8')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderRow({ header: <h2>This week</h2> });
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Moving ─────────────────────────────────────────────────────────────────── */

describe('Carousel — moving', () => {
  it('goes on by what fits, and stops at the end', async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    renderRow({ onIndexChange });
    expect(screen.getByText('1–2 of 8')).toHaveAttribute('aria-live', 'polite');
    expect(previous()).toHaveAttribute('aria-disabled', 'true');

    await user.click(next());
    expect(screen.getByText('3–4 of 8')).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(previous()).not.toHaveAttribute('aria-disabled');

    await user.click(next());
    await user.click(next());
    expect(screen.getByText('7–8 of 8')).toBeInTheDocument();
    expect(next()).toHaveAttribute('aria-disabled', 'true');
    expect(next()).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onIndexChange).toHaveBeenCalledTimes(3);
  });

  it('goes back without skipping an item', async () => {
    const user = userEvent.setup();
    renderRow({ defaultIndex: 3 });
    expect(screen.getByText('4–5 of 8')).toBeInTheDocument();
    await user.click(previous());
    expect(screen.getByText('2–3 of 8')).toBeInTheDocument();
    await user.click(previous());
    expect(screen.getByText('1–2 of 8')).toBeInTheDocument();
  });

  it.each(['{Enter}', ' '])('works with the key "%s"', async (key) => {
    const user = userEvent.setup();
    renderRow();
    await user.tab();
    await user.tab();
    expect(next()).toHaveFocus();
    await user.keyboard(key);
    expect(screen.getByText('3–4 of 8')).toBeInTheDocument();
  });

  it('counts a second press from where the row is going', () => {
    renderRow();
    const scrollBy = vi.spyOn(HTMLElement.prototype, 'scrollBy').mockImplementation(() => {});
    fireEvent.click(next());
    fireEvent.click(next());
    expect(scrollBy.mock.calls.map(([options]) => (options as ScrollToOptions).left)).toEqual([200, 400]);
  });

  it('follows a swipe, and says so once it stops', () => {
    const onIndexChange = vi.fn();
    renderRow({ onIndexChange });
    act(() => {
      track().scrollLeft = 300;
      fireEvent.scroll(track());
    });
    expect(screen.getByText('4–5 of 8')).toBeInTheDocument();
    expect(onIndexChange).not.toHaveBeenCalled();
    act(() => void track().dispatchEvent(new Event('scrollend')));
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('shows one number when one item fits', () => {
    rowWidth = 130;
    renderRow();
    expect(screen.getByText('1 of 8')).toBeInTheDocument();
  });

  it('moves the other way in right-to-left pages', async () => {
    const user = userEvent.setup();
    render(<div dir="rtl"><style>{'[dir=rtl] * { direction: rtl }'}</style><Carousel label="Classes">{classes(8)}</Carousel></div>);
    await user.click(next());
    expect(track().scrollLeft).toBe(-200);
    expect(screen.getByText('3–4 of 8')).toBeInTheDocument();
    await user.click(previous());
    expect(screen.getByText('1–2 of 8')).toBeInTheDocument();
  });
});

/* ─── Controlled ─────────────────────────────────────────────────────────────── */

describe('Carousel — controlled', () => {
  it('goes where index says, and reports moves', async () => {
    const user = userEvent.setup();
    function App() {
      const [index, setIndex] = useState(2);
      return (
        <>
          <button onClick={() => setIndex(4)}>Friday</button>
          <output>{index}</output>
          <Carousel label="Classes" index={index} onIndexChange={setIndex}>{classes(8)}</Carousel>
        </>
      );
    }
    render(<StrictMode><App /></StrictMode>);
    expect(screen.getByText('3–4 of 8')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Friday' }));
    expect(screen.getByText('5–6 of 8')).toBeInTheDocument();
    await user.click(previous());
    expect(screen.getByRole('status')).toHaveTextContent('2');
  });

  it('goes back when the app keeps the old index', () => {
    renderRow({ index: 0 });
    swipeTo(300);
    expect(track().scrollLeft).toBe(0);
    expect(screen.getByText('1–2 of 8')).toBeInTheDocument();
  });

  it('stays at the end for an index that cannot reach the start edge', () => {
    const onIndexChange = vi.fn();
    renderRow({ index: 7, onIndexChange });
    expect(screen.getByText('7–8 of 8')).toBeInTheDocument();
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it('keeps an index that is out of range inside the row', () => {
    renderRow({ defaultIndex: 40 });
    expect(screen.getByText('7–8 of 8')).toBeInTheDocument();
  });
});

/* ─── What fits ──────────────────────────────────────────────────────────────── */

describe('Carousel — when everything fits', () => {
  it('has no buttons or count, but keeps the header', () => {
    renderRow({ header: <h2>This week</h2> }, 2);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText(/of 2$/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading')).toBeInTheDocument();
  });

  it('has no buttons for one item', () => {
    renderRow({}, 1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('gets and loses the buttons when its size changes', () => {
    renderRow({}, 4);
    expect(next()).toBeInTheDocument();
    rowWidth = 500;
    act(() => resize());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rowWidth = 150;
    act(() => resize());
    expect(screen.getByText('1 of 4')).toBeInTheDocument();
  });
});

/* ─── Focus ──────────────────────────────────────────────────────────────────── */

describe('Carousel — focus', () => {
  it('takes items out of view out of reach, but not the one that peeks in', () => {
    renderRow();
    expect(getItem('2 of 8')).not.toHaveAttribute('inert');
    expect(getItem('3 of 8')).not.toHaveAttribute('inert');
    expect(getItem('4 of 8')).toHaveAttribute('inert');
    swipeTo(500);
    expect(getItem('1 of 8')).toHaveAttribute('inert');
    expect(getItem('6 of 8')).not.toHaveAttribute('inert');
  });

  it('never takes focus from an item that scrolls away', () => {
    renderRow();
    const link = screen.getByRole('link', { name: 'Class 1' });
    act(() => link.focus());
    swipeTo(500);
    expect(getItem('1 of 8')).not.toHaveAttribute('inert');
    act(() => link.blur());
    expect(getItem('1 of 8')).toHaveAttribute('inert');
  });

  it('moves an item that peeks in fully into view when Tab reaches it', async () => {
    const user = userEvent.setup();
    renderRow();
    /* jsdom never matches :focus-visible. */
    const matches = HTMLElement.prototype.matches;
    vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (this: HTMLElement, selector: string) {
      return matches.call(this, selector.replace(':focus-visible', ':focus'));
    });
    act(() => screen.getByRole('link', { name: 'Class 2' }).focus());
    await user.tab();
    expect(screen.getByRole('link', { name: 'Class 3' })).toHaveFocus();
    expect(screen.getByText('3–4 of 8')).toBeInTheDocument();
  });

  it('makes the row reachable when the items are only pictures', async () => {
    const { container } = render(
      <Carousel label="Photos">{Array.from({ length: 6 }, (_, i) => <img key={i} src="" alt={`Bowl ${i + 1}`} />)}</Carousel>
    );
    expect(track()).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('group', { name: 'Photos' })).toBe(track());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('adds no extra stop when the items can be reached', () => {
    renderRow();
    expect(track()).not.toHaveAttribute('tabindex');
  });
});

/* ─── Server, and browsers without scrollend ─────────────────────────────────── */

describe('Carousel — environments', () => {
  it('renders on a server with every item in reach', () => {
    const html = renderToString(<Carousel label="Classes" defaultIndex={1}>{classes(3)}</Carousel>);
    expect(html).toContain('2 of 3');
    expect(html).not.toContain('inert');
  });

  it('works without layout, as in a test', () => {
    vi.restoreAllMocks();
    renderRow();
    expect(screen.getAllByRole('link')).toHaveLength(8);
  });

  it('notices the end of a move without scrollend', () => {
    vi.useFakeTimers();
    const own = Object.getOwnPropertyDescriptor(window, 'onscrollend');
    if (own) Reflect.deleteProperty(window, 'onscrollend');
    const onIndexChange = vi.fn();
    renderRow({ onIndexChange });
    act(() => {
      track().scrollLeft = 200;
      fireEvent.scroll(track());
    });
    expect(onIndexChange).not.toHaveBeenCalled();
    act(() => void vi.runAllTimers());
    expect(onIndexChange).toHaveBeenCalledWith(2);
    if (own) Object.defineProperty(window, 'onscrollend', own);
    vi.useRealTimers();
  });
});

/* ─── Styles ─────────────────────────────────────────────────────────────────── */

describe('Carousel — styles', () => {
  const resolve = (options = {}) =>
    createStyleResolver(['Carousel/Carousel.css'], {
      queries: { '(width >= 480px)': false, '(width >= 768px)': false, '(width >= 1024px)': false, '(prefers-reduced-motion: no-preference)': true },
      ...options,
    });

  it('slides, but not with reduced motion', () => {
    renderRow();
    expect(resolve()(track(), 'scroll-behavior')).toBe('smooth');
    const still = createStyleResolver(['Carousel/Carousel.css'], {
      reducedMotion: true,
      queries: { '(prefers-reduced-motion: no-preference)': false },
    });
    expect(still(track(), 'scroll-behavior')).toBe('');
  });

  it('shows focus on the row', () => {
    renderRow();
    expect(resolve()(track(), 'outline', ['focus-visible'])).toBe('var(--border-width-focus) solid var(--color-border-focus)');
  });
});
