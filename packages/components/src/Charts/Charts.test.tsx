import React, { act, createRef, StrictMode, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import {
  AreaChart,
  BarChart,
  Histogram,
  LineChart,
  PieChart,
  RankingChart,
  SankeyChart,
  ScatterChart,
  Sparkline,
  TreemapChart,
  WaterfallChart,
} from '.';
import { textWidth } from './text';

/* ─── Data ───────────────────────────────────────────────────────────────────── */

const products = [
  { product: 'Office chairs', orders: 42 },
  { product: 'Floor lamps', orders: 31 },
  { product: 'Desks', orders: 18 },
];
const months = [
  { month: '2026-01', chairs: 30, lamps: 22 },
  { month: '2026-02', chairs: 34, lamps: null },
  { month: '2026-03', chairs: 42, lamps: 28 },
];
const groups = [
  { key: 'chairs', name: 'Chairs' },
  { key: 'lamps', name: 'Floor lamps' },
];
const deliveries = [
  { region: 'North', distance: 1220, hours: 11, boxes: 40, name: 'Delivery 1' },
  { region: 'North', distance: 1240, hours: 12, boxes: 10, name: 'Delivery 2' },
  { region: 'South', distance: 1040, hours: 8.5, boxes: 25, name: 'Delivery 3' },
];
const money = [
  { step: 'Subscriptions', amount: 4200, total: true },
  { step: 'Shop sales', amount: 800 },
  { step: 'Rent', amount: -2200 },
  { step: 'Left over', total: true },
];
const folders = [
  { folder: 'Campaigns', kind: 'Videos', size: 30 },
  { folder: 'Products', kind: 'Photos', size: 120 },
  { folder: 'People', kind: 'Photos', size: 50 },
];
const visits = [
  { from: 'Website', to: 'Free trial', people: 60 },
  { from: 'A friend', to: 'Free trial', people: 40 },
  { from: 'Free trial', to: 'Paid plan', people: 70 },
  { from: 'A friend', to: 'Paid plan', people: 10 },
];
const words = { title: 'Orders by product', summary: 'Office chairs sell the most.', locale: 'en-US' };

const charts: [string, React.ReactElement<{ data: unknown }>][] = [
  ['BarChart', <BarChart {...words} data={products} x="product" y="orders" />],
  ['BarChart sideways', <BarChart {...words} data={products} x="product" y="orders" direction="sideways" />],
  ['BarChart stacked', <BarChart {...words} data={months} x="month" y={groups} layout="stacked" />],
  ['LineChart', <LineChart {...words} data={months} x="month" y={groups} />],
  ['AreaChart', <AreaChart {...words} data={months} x="month" y={groups} />],
  ['PieChart', <PieChart {...words} data={products} x="product" y="orders" />],
  ['Histogram', <Histogram {...words} data={deliveries} x="hours" />],
  ['ScatterChart', <ScatterChart {...words} data={deliveries} x="distance" y="hours" group="region" name="name" />],
  ['bubble ScatterChart', <ScatterChart {...words} data={deliveries} x="distance" y="hours" bubble="boxes" />],
  ['WaterfallChart', <WaterfallChart {...words} data={money} x="step" y="amount" />],
  ['TreemapChart', <TreemapChart {...words} data={folders} x="folder" y="size" />],
  ['SankeyChart', <SankeyChart {...words} data={visits} from="from" to="to" y="people" />],
  ['RankingChart', <RankingChart {...words} data={months} x="month" y={groups} />],
];

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const plot = () => screen.getByRole('application');
const spoken = () => plot().querySelector('[aria-live]')?.textContent;
const details = () => plot().querySelector('.superui-chart__details');
const all = (selector: string) => Array.from(document.querySelectorAll<SVGElement>(`.superui-chart__svg ${selector}`));
const texts = (selector = 'text') => all(selector).map((node) => node.textContent);
const numbersIn = (node: Element | null, attribute: string) =>
  (node?.getAttribute(attribute)?.match(/-?[\d.]+/g) ?? []).map(Number);
/** Every number in the drawing, so a NaN or an endless shape can't hide. */
const drawing = () => document.querySelector('.superui-chart__svg')?.innerHTML ?? '';

/* jsdom has no layout, so the plot has the size a server guesses. */
const box = (width: number, height: number) =>
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, width, height));
const point = (type: 'pointerMove' | 'pointerDown', x: number, y: number, pointerType = 'mouse') =>
  fireEvent[type](plot(), { clientX: x, clientY: y, pointerType });

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errors = vi.spyOn(console, 'error');
  /* jsdom does not know that the Tab key was used. */
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
    return matches.call(this, selector === ':focus-visible' ? ':focus' : selector);
  });
});
afterEach(() => {
  cleanup();
  const calls = errors.mock.calls.slice();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
  expect(calls).toEqual([]);
});

/* ─── Every chart ────────────────────────────────────────────────────────────── */

describe.each(charts)('%s', (_name, chart) => {
  const { data } = chart.props;

  it('is a figure with a title and a summary', () => {
    render(chart);
    expect(screen.getByRole('figure', { name: 'Orders by product' })).toHaveAccessibleDescription(words.summary);
    expect(plot()).toHaveAccessibleName('Orders by product');
    expect(plot()).toHaveAccessibleDescription(/arrow keys/);
  });

  it('draws something, with real numbers only', () => {
    render(chart);
    expect(all('path, rect').length).toBeGreaterThan(3);
    expect(drawing()).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('has no accessibility problems, as a chart and as a table', async () => {
    const { container } = render(chart);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('can go without "Show as table", and still gives screen readers the table', async () => {
    const { container, rerender } = render(<BarChart title="Orders" summary="Chairs sell best." data={products} x="product" y="orders" hideTableButton />);
    expect(screen.queryByRole('button', { name: 'Show as table' })).not.toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Orders' });
    expect(table.closest('.superui-chart__hidden')).not.toBeNull();
    expect(within(table).getAllByRole('columnheader')).toHaveLength(2);
    expect(within(within(table).getByRole('rowheader', { name: 'Desks' }).closest('tr') as HTMLElement).getByRole('cell')).toHaveTextContent('18');
    /* Nothing in it gets focus, because nobody would see where that is. */
    expect(table.querySelector('[tabindex]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    rerender(<BarChart title="Orders" summary="Chairs sell best." data={products} x="product" y="orders" hideTableButton view="table" />);
    expect(screen.getByRole('table', { name: 'Orders' }).closest('.superui-chart__hidden')).toBeNull();
  });

  it('is one tab stop, after "Show as table"', async () => {
    render(chart);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Show as table' })).toHaveFocus();
    await userEvent.tab();
    expect(plot()).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('shows and says the first point on focus, and moves with the keys', async () => {
    render(chart);
    await userEvent.tab();
    await userEvent.tab();
    const first = spoken();
    expect(first).toBeTruthy();
    expect(details()).toBeInTheDocument();
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).not.toBe(first);
    await userEvent.keyboard('{Home}');
    expect(spoken()).toBe(first);
    await userEvent.keyboard('{End}');
    const last = spoken();
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe(last);
    await userEvent.keyboard('{Escape}');
    expect(details()).not.toBeInTheDocument();
    expect(plot()).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(details()).toBeInTheDocument();
    expect(spoken()).toBe(last);
  });

  it('swaps with a table and back', async () => {
    render(chart);
    await userEvent.click(screen.getByRole('button', { name: 'Show as table' }));
    expect(screen.getByRole('table', { name: 'Orders by product' })).toBeInTheDocument();
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    const back = screen.getByRole('button', { name: 'Show as chart' });
    expect(back).toHaveFocus();
    await userEvent.click(back);
    expect(plot()).toBeInTheDocument();
  });

  it('passes on a class, a ref and other attributes', () => {
    const ref = createRef<HTMLElement>();
    render(React.cloneElement(chart as React.ReactElement<Record<string, unknown>>, { ref, className: 'mine', id: 'chart' }));
    expect(ref.current).toBe(screen.getByRole('figure'));
    expect(ref.current).toHaveClass('superui-chart', 'mine');
    expect(ref.current).toHaveAttribute('id', 'chart');
  });

  it('says so when there is nothing to show', () => {
    render(React.cloneElement(chart, { data: [] }));
    expect(screen.getByRole('heading', { name: 'Nothing to show yet', level: 3 })).toBeInTheDocument();
    expect(document.querySelector('.superui-chart .superui-empty-state')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
  });

  it('draws one row, and none without a number', () => {
    const rows = data as object[];
    const { rerender } = render(React.cloneElement(chart, { data: rows.slice(0, 1) }));
    expect(plot()).toBeInTheDocument();
    expect(drawing()).not.toMatch(/NaN|Infinity|undefined/);
    rerender(React.cloneElement(chart, { data: [{ product: 'Rugs' }] }));
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
  });

  it('renders on a server and hydrates without a mismatch', () => {
    const html = renderToString(<StrictMode>{chart}</StrictMode>);
    expect(html).toContain('viewBox="0 0 ');
    expect(html).not.toMatch(/NaN|Infinity|undefined/);
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = html;
    const recovered = vi.fn();
    let root: ReturnType<typeof hydrateRoot>;
    act(() => {
      root = hydrateRoot(container, <StrictMode>{chart}</StrictMode>, { onRecoverableError: recovered });
    });
    expect(recovered).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it('is a mirror image from right to left', async () => {
    document.documentElement.dir = 'rtl';
    /* jsdom does not work out the direction from the attribute. */
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      Object.defineProperty(style, 'direction', { value: 'rtl', configurable: true });
      return style;
    });
    render(chart);
    expect(drawing()).not.toMatch(/NaN|Infinity|undefined/);
    await userEvent.tab();
    await userEvent.tab();
    const first = spoken();
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe(first);
    await userEvent.keyboard('{ArrowLeft}');
    expect(spoken()).not.toBe(first);
  });
});

/* ─── The frame ──────────────────────────────────────────────────────────────── */

describe('the frame around a chart', () => {
  const chart = <BarChart {...words} data={products} x="product" y="orders" unit="orders" />;

  it('makes the title a heading only when asked', () => {
    const { rerender } = render(chart);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    rerender(React.cloneElement(chart, { headingLevel: 3 }));
    expect(screen.getByRole('heading', { level: 3, name: 'Orders by product' })).toBeInTheDocument();
  });

  it('starts as a table when asked', () => {
    render(React.cloneElement(chart, { defaultView: 'table' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('can be controlled', async () => {
    const onViewChange = vi.fn();
    const { rerender } = render(React.cloneElement(chart, { view: 'chart', onViewChange }));
    await userEvent.click(screen.getByRole('button'));
    expect(onViewChange).toHaveBeenCalledExactlyOnceWith('table');
    expect(plot()).toBeInTheDocument();
    rerender(React.cloneElement(chart, { view: 'table', onViewChange }));
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('says that it is loading, and keeps a chart that is already there', () => {
    const { rerender } = render(<BarChart {...words} data={[]} x="product" y="orders" loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading chart');
    expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Nothing to show yet')).not.toBeInTheDocument();
    rerender(React.cloneElement(chart, { loading: true }));
    expect(plot()).toBeInTheDocument();
    rerender(chart);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByRole('figure')).not.toHaveAttribute('aria-busy');
  });

  it('shows that something went wrong, or your own message', () => {
    const { rerender } = render(React.cloneElement(chart, { error: true }));
    expect(screen.getByRole('status')).toHaveTextContent('This chart didn’t load');
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    rerender(React.cloneElement(chart, { error: <button type="button">Try again</button> }));
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('takes other words', () => {
    render(React.cloneElement(chart, { labels: { showTable: 'Als Tabelle zeigen' } }));
    expect(screen.getByRole('button', { name: 'Als Tabelle zeigen' })).toBeInTheDocument();
  });

  it('follows the language of the page', () => {
    document.documentElement.lang = 'de';
    render(<BarChart title="Umsatz" summary="Der März war gut." data={[{ m: '2026-03', v: 1234.5 }]} x="m" y="v" defaultView="table" />);
    expect(screen.getByRole('rowheader', { name: 'März 2026' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '1.234,5' })).toBeInTheDocument();
  });

  it('ignores a page language that does not exist', () => {
    document.documentElement.lang = 'not a language';
    render(<BarChart title="Sales" summary="Fine." data={products} x="product" y="orders" />);
    expect(plot()).toBeInTheDocument();
  });

  it('closes its details and not the dialog around it', async () => {
    const onKeyDown = vi.fn();
    render(<div onKeyDown={onKeyDown}>{chart}</div>);
    await userEvent.tab();
    await userEvent.tab();
    onKeyDown.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(details()).not.toBeInTheDocument();
    expect(onKeyDown).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledOnce();
  });

  it('leaves shortcuts and other keys alone', async () => {
    render(chart);
    act(() => plot().focus());
    expect(fireEvent.keyDown(plot(), { key: 'ArrowRight', altKey: true })).toBe(true);
    expect(fireEvent.keyDown(plot(), { key: 'a' })).toBe(true);
    expect(fireEvent.keyDown(plot(), { key: 'ArrowRight' })).toBe(false);
  });

  it('keeps working when the data gets shorter while its details are open', async () => {
    function Shrinks() {
      const [rows, setRows] = useState(products);
      return (
        <>
          {React.cloneElement(chart, { data: rows })}
          <button type="button" onClick={() => setRows(products.slice(0, 1))}>Less</button>
        </>
      );
    }
    render(<Shrinks />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    fireEvent.click(screen.getByRole('button', { name: 'Less' }));
    expect(details()).not.toBeInTheDocument();
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe('Office chairs, 42 orders');
  });

  it('picks another word for one', async () => {
    render(<BarChart {...words} data={[{ c: 'Rugs', n: 1 }, { c: 'Desks', n: 2 }]} x="c" y="n" unit={(n: number) => (n === 1 ? 'order' : 'orders')} />);
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('Rugs, 1 order');
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe('Desks, 2 orders');
  });
});

/* ─── Mouse and touch ────────────────────────────────────────────────────────── */

describe('mouse and touch', () => {
  const chart = <BarChart {...words} data={products} x="product" y="orders" unit="orders" />;

  it('shows the details of the bar under the mouse, and hides them when it leaves', () => {
    box(640, 240);
    render(chart);
    point('pointerMove', 330, 100);
    expect(details()).toHaveTextContent('Floor lamps31 orders');
    /* Hover is not spoken: someone who listens did not ask for it. */
    expect(spoken()).toBe('');
    fireEvent.pointerLeave(plot(), { pointerType: 'mouse' });
    expect(details()).not.toBeInTheDocument();
  });

  it('works on a page that is scaled', () => {
    box(1280, 480);
    render(chart);
    point('pointerMove', 660, 200);
    expect(details()).toHaveTextContent('Floor lamps');
  });

  it('keeps the details after a tap, until a tap somewhere else', () => {
    box(640, 240);
    render(<>{chart}<p>Outside</p></>);
    point('pointerDown', 600, 100, 'touch');
    fireEvent.pointerLeave(plot(), { pointerType: 'touch' });
    expect(details()).toHaveTextContent('Desks18 orders');
    expect(spoken()).toBe('Desks, 18 orders');
    fireEvent.pointerDown(screen.getByText('Outside'), { pointerType: 'touch' });
    expect(details()).not.toBeInTheDocument();
  });

  it('closes details from the mouse with Escape', () => {
    box(640, 240);
    render(chart);
    point('pointerMove', 330, 100);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(details()).not.toBeInTheDocument();
  });

  it('finds the nearest dot', () => {
    box(640, 240);
    render(<ScatterChart {...words} data={deliveries} x="distance" y="hours" name="name" />);
    const dot = numbersIn(all('.superui-chart__dot')[0], 'transform');
    point('pointerMove', dot[0] + 10, dot[1] + 5);
    expect(details()).toHaveTextContent(/Delivery \d/);
    point('pointerMove', 300, 100);
    expect(details()).not.toBeInTheDocument();
  });

  it('finds the slice under the mouse, and nothing in the hole', () => {
    box(200, 200);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
    render(<PieChart {...words} data={products} x="product" y="orders" />);
    const [, , width, height] = numbersIn(plot().querySelector('svg'), 'viewBox');
    expect([width, height]).toEqual([200, 200]);
    point('pointerMove', 185, 100);
    expect(details()).toHaveTextContent('Office chairs42 (46%)');
    point('pointerMove', 100, 100);
    expect(details()).not.toBeInTheDocument();
  });
});

/* ─── Bars ───────────────────────────────────────────────────────────────────── */

describe('BarChart', () => {
  const names = () => texts('.superui-chart__label--name');
  const bars = () => all('.superui-chart__bar');

  it('puts bars in the order you ask for, with missing ones last', () => {
    const data = [...products].reverse().concat({ product: 'Rugs', orders: null as never });
    const { rerender } = render(<BarChart {...words} data={data} x="product" y="orders" direction="sideways" />);
    expect(names()).toEqual(['Desks', 'Floor lamps', 'Office chairs', 'Rugs']);
    rerender(<BarChart {...words} data={data} x="product" y="orders" direction="sideways" order="most-first" />);
    expect(names()).toEqual(['Office chairs', 'Floor lamps', 'Desks', 'Rugs']);
    rerender(<BarChart {...words} data={data} x="product" y="orders" direction="sideways" order="least-first" />);
    expect(names()).toEqual(['Desks', 'Floor lamps', 'Office chairs', 'Rugs']);
  });

  it('has no bar for a missing number, and says "No data"', async () => {
    render(<BarChart {...words} data={months} x="month" y={groups} />);
    expect(bars()).toHaveLength(5);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    expect(spoken()).toBe('February 2026, Floor lamps, No data');
    fireEvent.click(screen.getByRole('button'));
    expect(within(screen.getByRole('row', { name: /February/ })).getByText('No data')).toBeInTheDocument();
  });

  it('starts at zero, also when every number is large', () => {
    render(<BarChart {...words} data={[{ c: 'a', n: 1000 }, { c: 'b', n: 1010 }]} x="c" y="n" />);
    expect(texts()).toContain('0');
  });

  it('goes both ways from zero', () => {
    render(<BarChart {...words} data={[{ c: 'a', n: -5 }, { c: 'b', n: 5 }]} x="c" y="n" />);
    /* A bar path starts at zero. The highest bar goes up, and its number is above it. */
    const [down, up] = all('.superui-chart__label--value').map((label) => Number(label.getAttribute('y')));
    expect(bars()).toHaveLength(2);
    expect(down).toBeGreaterThan(up);
    expect(all('.superui-chart__baseline').length).toBeGreaterThan(0);
  });

  it('draws all zeros as an empty axis with zeros', () => {
    render(<BarChart {...words} data={products.map((row) => ({ ...row, orders: 0 }))} x="product" y="orders" />);
    expect(bars()).toHaveLength(0);
    expect(texts('.superui-chart__label--value')).toEqual(['0', '0', '0']);
  });

  it('adds up a stack and gives shares of 100%', async () => {
    const { rerender } = render(<BarChart {...words} data={months} x="month" y={groups} layout="stacked" />);
    await userEvent.tab();
    await userEvent.tab();
    expect(details()).toHaveTextContent('Total52');
    await userEvent.keyboard('{ArrowRight}');
    /* The sum is not known when a part is missing. */
    expect(details()).not.toHaveTextContent('Total');
    rerender(<BarChart {...words} data={months} x="month" y={groups} layout="percent" />);
    await userEvent.keyboard('{Home}');
    expect(spoken()).toBe('January 2026, Chairs, 30 (58%)');
    expect(texts()).toContain('100%');
  });

  it('adds up everything after the seventh group in a stack, but not in the table', () => {
    const many = Array.from({ length: 12 }, (_, i) => `Team ${i + 1}`);
    const row = Object.fromEntries(many.map((name) => [name, 1]));
    render(<BarChart {...words} data={[{ month: '2026-01', ...row }]} x="month" y={many} layout="stacked" />);
    const legend = within(screen.getByRole('list')).getAllByRole('listitem').map((item) => item.textContent);
    expect(legend).toEqual([...many.slice(0, 7), 'Other']);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('columnheader')).toHaveLength(13);
  });

  it('shortens long names on the picture, not in the details', async () => {
    const long = 'Adjustable office chairs with wide armrests for meeting rooms and small home offices';
    render(<BarChart {...words} data={[{ c: long, n: 3 }, { c: 'Rugs', n: 2 }, { c: 'Mirrors', n: 2 }]} x="c" y="n" direction="sideways" />);
    expect(names().some((name) => name?.endsWith('…'))).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    expect(details()).toHaveTextContent(long);
  });

  it('writes numbers at the bars unless told not to', () => {
    const { rerender } = render(<BarChart {...words} data={products} x="product" y="orders" />);
    expect(texts('.superui-chart__label--value')).toEqual(['42', '31', '18']);
    rerender(<BarChart {...words} data={products} x="product" y="orders" showValues={false} />);
    expect(texts('.superui-chart__label--value')).toEqual([]);
  });
});

/* ─── Lines and areas ────────────────────────────────────────────────────────── */

describe('LineChart and AreaChart', () => {
  const lines = () => all('.superui-chart__line');

  it('leaves a gap for a missing number', () => {
    const data = [1, 2, null, 4, null, 6, 7].map((n, i) => ({ day: `2026-03-0${i + 1}`, n }));
    render(<LineChart {...words} data={data} x="day" y="n" />);
    expect(lines()).toHaveLength(2);
    /* The 4 stands alone, so it is a dot. The other dot is the end of the line. */
    expect(all('.superui-chart__dot')).toHaveLength(2);
  });

  it('spaces dates by time, and sorts them', async () => {
    const data = [{ d: '2026-01-31', n: 3 }, { d: '2026-01-01', n: 1 }, { d: '2026-01-02', n: 2 }];
    render(<LineChart {...words} data={data} x="d" y="n" />);
    const [a, b, c] = numbersIn(lines()[0], 'd').filter((_, i) => i % 2 === 0);
    expect((c - b) / (b - a)).toBeCloseTo(29, 0);
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('Jan 1, 2026, 1');
  });

  it('shows small changes when it does not start at zero', () => {
    const data = [{ d: 'a', n: 1000 }, { d: 'b', n: 1010 }];
    const { rerender } = render(<LineChart {...words} data={data} x="d" y="n" />);
    expect(texts()).toContain('0');
    rerender(<LineChart {...words} data={data} x="d" y="n" startAtZero={false} />);
    expect(texts()).not.toContain('0');
  });

  it('names lines at their ends when they fit, and in a legend when not', () => {
    const apart = [{ d: 'a', Chairs: 1, Desks: 9 }, { d: 'b', Chairs: 1, Desks: 9 }];
    const { rerender } = render(<LineChart {...words} data={apart} x="d" y={['Chairs', 'Desks']} />);
    expect(texts('.superui-chart__label--end')).toEqual(['Chairs', 'Desks']);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    rerender(<LineChart {...words} data={[{ d: 'a', Chairs: 1, Desks: 1 }, { d: 'b', Chairs: 1, Desks: 1.1 }]} x="d" y={['Chairs', 'Desks']} />);
    expect(texts('.superui-chart__label--end')).toEqual([]);
    expect(screen.getByRole('list')).toHaveTextContent('ChairsDesks');
  });

  it('gives each line its own shape', () => {
    render(<LineChart {...words} data={months} x="month" y={groups} />);
    const shapes = new Set(all('.superui-chart__dot').map((dot) => `${dot.getAttribute('d')}`));
    expect(shapes.size).toBeGreaterThanOrEqual(2);
  });

  it('leaves out the whole row of a stack when a part is missing', () => {
    render(<AreaChart {...words} data={months} x="month" y={groups} />);
    expect(all('.superui-chart__layer')).toHaveLength(0);
    expect(all('.superui-chart__dot')).toHaveLength(4);
  });

  it('draws one area from zero, and several on top of each other', () => {
    const { rerender } = render(<AreaChart {...words} data={months} x="month" y="chairs" />);
    expect(all('.superui-chart__wash')).toHaveLength(1);
    const full = months.map((row) => ({ ...row, lamps: 5 }));
    rerender(<AreaChart {...words} data={full} x="month" y={groups} />);
    expect(all('.superui-chart__layer')).toHaveLength(2);
    rerender(<AreaChart {...words} data={full} x="month" y={groups} layout="overlap" />);
    expect(all('.superui-chart__wash')).toHaveLength(2);
  });

  it('shows times in the time zone you ask for', async () => {
    render(<LineChart {...words} data={[{ t: new Date(Date.UTC(2026, 9, 25, 0, 30)), n: 1 }, { t: new Date(Date.UTC(2026, 9, 25, 1, 30)), n: 2 }]} x="t" y="n" timeZone="Europe/Paris" />);
    await userEvent.tab();
    await userEvent.tab();
    const first = spoken() ?? '';
    await userEvent.keyboard('{ArrowRight}');
    expect(first).toMatch(/2:30/);
    expect(spoken()).toMatch(/2:30/);
    expect(spoken()?.replace(/, 2$/, '')).not.toBe(first.replace(/, 1$/, ''));
  });

  it.each([
    ['very large', [1e300, 5e307, 1.7e308]],
    ['very small', [1e-300, 5e-324, 0]],
    ['below zero', [-3, -2, -1]],
    ['all the same', [7, 7, 7]],
  ])('draws %s numbers', (_name, numbers) => {
    render(<LineChart {...words} data={numbers.map((n, i) => ({ d: `d${i}`, n }))} x="d" y="n" />);
    expect(drawing()).not.toMatch(/NaN|Infinity/);
    expect(lines()).toHaveLength(1);
  });

  it('draws the ninth line and later ones in gray', () => {
    const many = Array.from({ length: 11 }, (_, i) => `Team ${i + 1}`);
    const row = (n: number) => Object.fromEntries(many.map((name, i) => [name, i + n]));
    render(<LineChart {...words} data={[{ d: 'a', ...row(1) }, { d: 'b', ...row(2) }]} x="d" y={many} />);
    expect(all('.superui-chart__line--rest')).toHaveLength(3);
    expect(screen.getAllByRole('listitem').at(-1)).toHaveTextContent('Other');
    expect(screen.getAllByRole('listitem').at(-1)?.querySelector('.superui-chart__dot')).toBeNull();
  });
});

/* ─── The others ─────────────────────────────────────────────────────────────── */

describe('PieChart', () => {
  it('lists the parts with their numbers and shares, and the total in the middle', () => {
    render(<PieChart {...words} data={products} x="product" y="orders" />);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Office chairs4246%',
      'Floor lamps3134%',
      'Desks1820%',
    ]);
    expect(texts()).toEqual(['91', 'Total']);
  });

  it('has no hole as a pie', () => {
    render(<PieChart {...words} data={products} x="product" y="orders" shape="pie" />);
    expect(texts()).toEqual([]);
  });

  it('puts the smallest parts together after six', () => {
    const data = [5, 50, 3, 40, 30, 2, 20, 10].map((n, i) => ({ c: 'abcdefgh'[i], n }));
    render(<PieChart {...words} data={data} x="c" y="n" />);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent?.replace(/\d+%$/, '').match(/^\D+/)?.[0])).toEqual([
      'b', 'd', 'e', 'g', 'h', 'Other',
    ]);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('row')).toHaveLength(9);
  });

  it('leaves out a part below zero, and says so in the table', () => {
    render(<PieChart {...words} data={[...products, { product: 'Refunds', orders: -4 }]} x="product" y="orders" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('row', { name: /Refunds/ })).toHaveTextContent('Refunds-4No data');
  });

  it('draws one part as a full ring, and zeros as an empty one', () => {
    const { rerender } = render(<PieChart {...words} data={products.slice(0, 1)} x="product" y="orders" />);
    expect(all('.superui-chart__slice')).toHaveLength(1);
    rerender(<PieChart {...words} data={[{ product: 'Rugs', orders: 0 }]} x="product" y="orders" />);
    expect(all('.superui-chart__empty-ring')).toHaveLength(1);
    expect(drawing()).not.toMatch(/NaN/);
  });
});

describe('Histogram', () => {
  it('counts for you', async () => {
    const data = [8.1, 8.6, 9.2, 9.4, 9.9, 11].map((hours) => ({ hours }));
    render(<Histogram {...words} data={data} x="hours" bins={3} unit="deliveries" />);
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('8 to 9, 2 deliveries');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual(['8 to 92', '9 to 103', '10 to 111']);
  });
});

describe('ScatterChart', () => {
  it('moves between groups with up and down, to the nearest dot', async () => {
    render(<ScatterChart {...words} data={deliveries} x="distance" y="hours" group="region" name="name" xName="Distance" yName="Hours" />);
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('Delivery 1, North, Distance 1,220, Hours 11');
    await userEvent.keyboard('{ArrowDown}');
    expect(spoken()).toBe('Delivery 3, South, Distance 1,040, Hours 8.5');
  });

  it('shows a third number as size, and says what it means', () => {
    render(<ScatterChart {...words} data={deliveries} x="distance" y="hours" bubble="boxes" bubbleName="Boxes" />);
    expect(screen.getByText('Bigger dots mean more: Boxes')).toBeInTheDocument();
    expect(new Set(all('.superui-chart__dot--bubble').map((dot) => dot.getAttribute('d'))).size).toBe(3);
  });

  it('leaves out a dot without both numbers, but lists it in the table', () => {
    render(<ScatterChart {...words} data={[...deliveries, { distance: 1000, hours: null }]} x="distance" y="hours" />);
    expect(all('.superui-chart__dot')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('row')).toHaveLength(5);
  });
});

describe('WaterfallChart', () => {
  it('works out the total, and marks what goes up and down', async () => {
    render(<WaterfallChart {...words} data={money} x="step" y="amount" />);
    expect(texts('.superui-chart__label--value')).toEqual(['4,200', '+800', '-2,200', '2,800']);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(spoken()).toBe('Rent, -2,200, Total 2,800');
    await userEvent.keyboard('{End}');
    expect(spoken()).toBe('Left over, 2,800');
  });

  it('tells a total, a step up and a step down apart without color or the accent', () => {
    render(<WaterfallChart {...words} data={money} x="step" y="amount" />);
    const fills = all('.superui-chart__bar').slice(0, 3).map((bar) => bar.getAttribute('fill'));
    expect(new Set(fills).size).toBe(3);
    expect(all('.superui-chart__bar')[0]).toHaveClass('superui-chart-slot--category-1');
  });

  it('keeps going after a missing step and below zero', () => {
    render(<WaterfallChart {...words} data={[{ s: 'a', n: 10 }, { s: 'b', n: null }, { s: 'c', n: -30 }, { s: 'd', total: true }]} x="s" y="n" />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual(['a+1010', 'bNo data10', 'c-30-20', 'd-20-20']);
  });
});

describe('TreemapChart', () => {
  const boxes = () => all('.superui-chart__box');
  const area = (node: Element) => Number(node.getAttribute('width')) * Number(node.getAttribute('height'));

  it('sizes boxes by their number', () => {
    render(<TreemapChart {...words} data={folders} x="folder" y="size" />);
    const [products, people, campaigns] = boxes().map(area);
    expect(products / people).toBeCloseTo(120 / 50, 0);
    expect(people / campaigns).toBeCloseTo(50 / 30, 0);
  });

  it('keeps groups together, in the same color, and says which one', async () => {
    render(<TreemapChart {...words} data={folders} x="folder" y="size" group="kind" unit="GB" />);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Photos', 'Videos']);
    expect(boxes()[0].getAttribute('class')).toBe(boxes()[1].getAttribute('class'));
    expect(boxes()[2].getAttribute('class')).not.toBe(boxes()[1].getAttribute('class'));
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('Products, Photos, 120 GB (60%)');
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe('People, Photos, 50 GB (25%)');
    await userEvent.keyboard('{ArrowDown}');
    expect(spoken()).toBe('Campaigns, Videos, 30 GB (15%)');
  });

  it('gives a group the same color when its size changes', () => {
    const colorOf = (name: string) => screen.getByText(name).parentElement?.querySelector('rect')?.getAttribute('class');
    const { rerender } = render(<TreemapChart {...words} data={folders} x="folder" y="size" group="kind" />);
    const before = colorOf('Videos');
    rerender(<TreemapChart {...words} data={folders.map((row) => ({ ...row, size: 200 - row.size }))} x="folder" y="size" group="kind" />);
    expect(colorOf('Videos')).toBe(before);
  });

  it('puts the smallest groups together after eight, at the end', () => {
    const data = Array.from({ length: 10 }, (_, i) => ({ n: `Box ${i}`, g: `Folder ${i}`, v: i + 1 }));
    render(<TreemapChart {...words} data={data} x="n" y="v" group="g" />);
    const names = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(names).toHaveLength(8);
    expect(names.at(-1)).toBe('Other');
    expect(boxes()).toHaveLength(10);
  });

  it('hides names that do not fit, and shows them in the details', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(40);
    render(<TreemapChart {...words} data={folders} x="folder" y="size" />);
    expect(texts()).toEqual([]);
    await userEvent.tab();
    await userEvent.tab();
    expect(details()).toHaveTextContent('Products');
  });

  it('leaves out zero, less than zero and missing numbers, but lists them', () => {
    const data = [...folders, { folder: 'Notes', size: 0 }, { folder: 'Drafts', size: -5 }, { folder: 'Archive', size: null }];
    render(<TreemapChart {...words} data={data} x="folder" y="size" group="kind" groupName="Kind" />);
    expect(boxes()).toHaveLength(3);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Folder', 'Kind', 'Size', 'Share']);
    expect(screen.getAllByRole('row').slice(4).map((row) => row.textContent)).toEqual(['Notes00%', 'Drafts-5No data', 'ArchiveNo dataNo data']);
  });

  it('finds the box under the mouse', () => {
    box(640, 240);
    render(<TreemapChart {...words} data={folders} x="folder" y="size" />);
    point('pointerMove', 20, 100);
    expect(details()).toHaveTextContent('Products120 (60%)');
    point('pointerMove', 630, 235);
    expect(details()).toHaveTextContent('Campaigns');
  });
});

describe('SankeyChart', () => {
  const chart = <SankeyChart {...words} data={visits} from="from" to="to" y="people" unit="people" />;
  const bands = () => all('.superui-chart__flow');

  it('draws a step for every name, and a band for every row', () => {
    render(chart);
    expect(all('.superui-chart__step')).toHaveLength(4);
    expect(bands()).toHaveLength(4);
    expect(texts('.superui-chart__label--name').sort()).toEqual(['A friend', 'Free trial', 'Paid plan', 'Website']);
  });

  it('moves between steps with up and down, and through their bands with left and right', async () => {
    render(chart);
    await userEvent.tab();
    await userEvent.tab();
    const said: (string | null | undefined)[] = [];
    for (let i = 0; i < 4; i++) {
      said.push(spoken());
      await userEvent.keyboard('{ArrowDown}');
    }
    expect(said.slice(0, 2).sort()).toEqual(['A friend, 50 people', 'Website, 60 people']);
    expect(said.slice(2)).toEqual(['Free trial, In 100 people, Out 70 people', 'Paid plan, 80 people']);
    await userEvent.keyboard('{ArrowUp}{ArrowRight}');
    expect(spoken()).toBe('Free trial to Paid plan, 70 people, 70% of Free trial');
    expect(all('.superui-chart__flow--active')).toHaveLength(1);
    await userEvent.keyboard('{ArrowLeft}');
    expect(all('.superui-chart__flow--active')).toHaveLength(3);
    expect(plot()).toHaveAccessibleDescription(/bands that leave a step/);
  });

  it('leaves out what goes back to an earlier step, and says so', () => {
    const data = [...visits, { from: 'Paid plan', to: 'Website', people: 5 }, { from: 'Paid plan', to: 'Paid plan', people: 3 }];
    render(<SankeyChart {...words} data={data} from="from" to="to" y="people" />);
    expect(bands()).toHaveLength(4);
    expect(screen.getByText('2 flows go back to earlier steps. See them in the table.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getAllByRole('row')).toHaveLength(7);
  });

  it('adds up rows with the same steps, and skips rows without a step or an amount', () => {
    const data = [
      { from: 'a', to: 'b', people: 1 },
      { from: 'a', to: 'b', people: 2 },
      { from: 'a', people: 4 },
      { from: 'a', to: 'c', people: 0 },
      { from: 'a', to: 'd', people: null },
    ];
    render(<SankeyChart {...words} data={data} from="from" to="to" y="people" defaultView="table" />);
    expect(screen.getAllByRole('row')).toHaveLength(6);
    fireEvent.click(screen.getByRole('button'));
    expect(bands()).toHaveLength(1);
    expect(texts('.superui-chart__label--number')).toEqual(['3', '3']);
  });

  it('finds a step and a band under the mouse, and nothing between them', () => {
    box(640, 240);
    render(<SankeyChart {...words} data={[{ from: 'a', to: 'b', people: 3 }, { from: 'c', to: 'd', people: 3 }]} from="from" to="to" y="people" />);
    point('pointerMove', 4, 50);
    expect(details()).toHaveTextContent(/^a3$/);
    point('pointerMove', 300, 50);
    expect(details()).toHaveTextContent('a to b');
    point('pointerMove', 300, 120);
    expect(details()).not.toBeInTheDocument();
  });

  it('never lets two names touch, and leaves out the smallest', () => {
    const data = [
      ['Website', 'Free trial', 170], ['An ad', 'Free trial', 45], ['Free trial', 'Left', 145], ['Free trial', 'Paid plan', 130],
      ['Left', 'Newsletter', 60], ['Paid plan', 'Add-ons', 52], ['Paid plan', 'More seats', 40], ['Paid plan', 'Tiny', 1],
    ].map(([from, to, people]) => ({ from, to, people }));
    for (const width of [900, 350]) {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
      const { unmount } = render(<SankeyChart {...words} data={data} from="from" to="to" y="people" />);
      const names = all('.superui-chart__label--name, .superui-chart__label--number').map((label) => {
        const text = label.textContent ?? '';
        const wide = textWidth(text, 12);
        const x = Number(label.getAttribute('x')) - (label.getAttribute('text-anchor') === 'end' ? wide : 0);
        return { text, x, end: x + wide, y: Number(label.getAttribute('y')) };
      });
      expect(names.length).toBeGreaterThan(4);
      names.forEach((a, i) =>
        names.slice(i + 1).forEach((b) => expect([a.text, b.text, a.end + 4 <= b.x || b.end + 4 <= a.x || Math.abs(a.y - b.y) >= 14]).toEqual([a.text, b.text, true]))
      );
      unmount();
    }
    expect(all('.superui-chart__plate')).toHaveLength(0);
  });

  it('gets taller for many steps, so that names do not touch', () => {
    const data = Array.from({ length: 30 }, (_, i) => ({ from: `Step ${i}`, to: 'All', people: 1 }));
    render(<SankeyChart {...words} data={data} from="from" to="to" y="people" />);
    expect(Number(plot().querySelector('svg')?.getAttribute('height'))).toBeGreaterThan(900);
    expect(texts('.superui-chart__label--name')).toHaveLength(31);
  });
});

describe('RankingChart', () => {
  const data = [
    { month: '2026-01', chairs: 30, lamps: 22, desks: 12 },
    { month: '2026-02', chairs: 34, lamps: 34, desks: null },
    { month: '2026-03', chairs: 33, lamps: 38, desks: 14 },
  ];
  const three = [...groups, { key: 'desks', name: 'Desks' }];
  const cells = () => screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));
  const chart = <RankingChart {...words} data={data} x="month" y={three} unit="orders" />;

  it('works out the places, with ties and gaps', () => {
    render(React.cloneElement(chart, { defaultView: 'table' }));
    expect(cells()).toEqual([
      ['1 (30)', '2 (22)', '3 (12)'],
      ['1, tied (34)', '1, tied (34)', 'No data'],
      ['2 (33)', '1 (38)', '3 (14)'],
    ]);
  });

  it('puts the lowest number first when asked', () => {
    render(<RankingChart {...words} data={data} x="month" y={three} order="least-first" defaultView="table" />);
    expect(cells()[0]).toEqual(['3 (30)', '2 (22)', '1 (12)']);
  });

  it('takes places as they are, and none before the first', () => {
    render(<RankingChart {...words} data={[{ d: 'a', x: 1, y: 2 }, { d: 'b', x: 3, y: 0 }]} x="d" y={['x', 'y']} order="given" defaultView="table" />);
    expect(cells()).toEqual([['1', '2'], ['3', 'No data']]);
  });

  it('has number 1 at the top, and names at both ends', () => {
    render(chart);
    expect(texts('.superui-chart__label--number')).toEqual(['1', '2', '3']);
    const heights = all('.superui-chart__label--number').map((label) => Number(label.getAttribute('y')));
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(texts('.superui-chart__label--end')).toEqual(['Chairs', 'Floor lamps', 'Desks', 'Floor lamps', 'Chairs', 'Desks']);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows a legend when names are cut', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
    render(chart);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('draws one mark for a tie, with how many share the place', async () => {
    render(chart);
    expect(all('.superui-chart__tie')).toHaveLength(1);
    expect(texts('.superui-chart__label--tie')).toEqual(['2']);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(all('.superui-chart__tie--active')).toHaveLength(1);
  });

  it('names everyone in a tie, and stops a very long list', async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Idea ${i + 1}`);
    const tied = [{ m: 'a', ...Object.fromEntries(names.map((name, i) => [name, i < 11 ? 5 : i - 20])) }];
    render(<RankingChart {...words} data={tied} x="m" y={names} />);
    await userEvent.tab();
    await userEvent.tab();
    const rows = () => Array.from(details()?.querySelectorAll('.superui-chart__details-name') ?? [], (row) => row.textContent);
    expect(rows()).toEqual(names.slice(0, 11));
    expect(texts('.superui-chart__label--tie')).toContain('11');
  });

  it('counts the rest of a tie that is too long to list', async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Idea ${i + 1}`);
    render(<RankingChart {...words} data={[{ m: 'a', ...Object.fromEntries(names.map((name) => [name, 5])) }]} x="m" y={names} />);
    await userEvent.tab();
    await userEvent.tab();
    expect(details()?.querySelectorAll('.superui-chart__details-row')).toHaveLength(13);
    expect(details()).toHaveTextContent(/Other8$/);
    await userEvent.keyboard('{ArrowUp}{ArrowDown>19/}');
    expect(details()?.querySelector('.superui-chart__details-row--active')).toHaveTextContent('Idea 20');
  });

  it('keeps every mark and line inside the picture', () => {
    const names = Array.from({ length: 12 }, (_, i) => `Idea ${i + 1}`);
    const tied = ['a', 'b'].map((m, row) => ({ m, ...Object.fromEntries(names.map((name, i) => [name, row ? 5 : i])) }));
    render(<RankingChart {...words} data={tied} x="m" y={names} />);
    const height = Number(plot().querySelector('svg')?.getAttribute('height'));
    const numbers = all('.superui-chart__line').flatMap((line) => (line.getAttribute('d') ?? '').match(/-?[\d.]+/g) ?? []).map(Number);
    const ys = [
      ...numbers.filter((_, i) => i % 2 === 1),
      ...all('.superui-chart__tie').flatMap((tie) => [Number(tie.getAttribute('y')), Number(tie.getAttribute('y')) + Number(tie.getAttribute('height'))]),
    ];
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(height);
  });

  it('stops a line at a gap', () => {
    render(chart);
    expect(all('.superui-chart__line').map((line) => (line.getAttribute('d')?.match(/M/g) ?? []).length)).toEqual([1, 1, 0]);
    /* Eight places, and two of them share a mark. */
    expect(all('.superui-chart__dot')).toHaveLength(6);
  });

  it('says the place, how many there are, and the number', async () => {
    render(chart);
    await userEvent.tab();
    await userEvent.tab();
    expect(spoken()).toBe('January 2026, Chairs, place 1 of 3, 30 orders');
    await userEvent.keyboard('{ArrowRight}');
    expect(spoken()).toBe('February 2026, Chairs, place 1 of 2, tied, 34 orders');
    await userEvent.keyboard('{ArrowUp}{ArrowDown}{ArrowDown}');
    expect(spoken()).toBe('February 2026, Desks, No data');
    expect(details()?.querySelector('.superui-chart__details-row--active')).toHaveTextContent('DesksNo data');
  });
});

describe('Sparkline', () => {
  it('is hidden from screen readers and passes on what you give it', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(<Sparkline ref={ref} className="mine" values={[1, 2, 3]} />);
    expect(ref.current).toHaveAttribute('aria-hidden', 'true');
    expect(ref.current).toHaveClass('superui-sparkline', 'mine');
    expect(container.querySelectorAll('.superui-chart__line')).toHaveLength(1);
  });

  it.each([[[]], [[5]], [[0, 0, 0]], [[1, null, 3, 4]], [[null]]])('draws %j', (values) => {
    const { container } = render(<Sparkline values={values} kind="area" />);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('renders on a server', () => {
    expect(renderToString(<Sparkline values={[1, null, 3]} />)).toContain('<svg');
  });
});

/* ─── Size ───────────────────────────────────────────────────────────────────── */

describe('size', () => {
  it.each([1, 40, 120, 320, 2000])('draws every chart at %d pixels wide', (width) => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
    for (const [, chart] of charts) {
      const { unmount } = render(chart);
      expect(drawing()).not.toMatch(/NaN|Infinity|undefined/);
      /* A negative width or height is an error in a browser. */
      expect(drawing()).not.toMatch(/(width|height|r)="-/);
      unmount();
    }
  });

  it('draws again when its space changes, and stops watching when it goes', () => {
    let resize = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect = disconnect;
    });
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    const { unmount } = render(charts[0][1]);
    expect(plot().querySelector('svg')).toHaveAttribute('viewBox', '0 0 600 240');
    width.mockReturnValue(300);
    act(() => resize());
    expect(plot().querySelector('svg')).toHaveAttribute('viewBox', '0 0 300 240');
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('works in strict mode', async () => {
    render(<StrictMode>{charts[0][1]}</StrictMode>);
    await userEvent.tab();
    await userEvent.tab();
    expect(details()).toBeInTheDocument();
  });
});
