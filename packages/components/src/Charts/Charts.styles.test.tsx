import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { BarChart, LineChart, PieChart, SankeyChart } from '.';

const many = Array.from({ length: 8 }, (_, i) => `Team ${i + 1}`);
const row = (month: string, more: number) => ({ month, ...Object.fromEntries(many.map((name, i) => [name, i + more])) });
const data = [row('2026-01', 1), row('2026-02', 3)];
const words = { title: 'Orders', summary: 'Every team had more orders in February.', locale: 'en-US' };

const files = ['Charts/Charts.css'];
const resolve = createStyleResolver(files, { queries: { '(forced-colors: active)': false } });
const resolveHighContrast = createStyleResolver(files, { queries: { '(forced-colors: active)': true } });
const all = (selector: string) => Array.from(document.querySelectorAll(selector));
const get = (selector: string) => {
  const [element] = all(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
};

describe('Charts — styles', () => {
  it('starts "Show as table" at the edge when it has no room beside the title', () => {
    render(<BarChart {...words} data={data} x="month" y={many} />);
    const both = createStyleResolver(['Button/Button.css', 'Charts/Charts.css']);
    const button = get('.superui-chart__switch');
    expect(both(button, 'margin-inline-start')).toBe(`calc(-1 * ${both(button, 'padding-inline')})`);
  });

  it('shows a ring around the picture for the Tab key only', () => {
    render(<BarChart {...words} data={data} x="month" y={many} />);
    const plot = get('.superui-chart__plot');
    expect(resolve(plot, 'outline', ['focus-visible'])).toContain('--color-border-focus');
    expect(resolve(plot, 'outline', ['focus'])).toMatch(/none/);
  });

  it('gives every group its own color', () => {
    render(<PieChart {...words} data={many.slice(0, 6).map((name, i) => ({ name, n: i + 1 }))} x="name" y="n" />);
    const colors = all('.superui-chart__slice').map((slice) => resolve(slice, '--superui-chart-color'));
    expect(new Set(colors).size).toBe(6);
  });

  it('tells fills apart by pattern, without color', () => {
    render(<BarChart {...words} data={data} x="month" y={many} layout="stacked" />);
    const patterns = all('pattern').map((pattern) => pattern.querySelector('path')?.getAttribute('d'));
    /* The first group is solid. */
    expect(new Set(patterns).size).toBe(7);
    expect(resolveHighContrast(get('.superui-chart__pattern'), 'stroke')).toBe('canvas');
  });

  it('tells lines apart by shape, and by dashes in high contrast', () => {
    render(<LineChart {...words} data={data} x="month" y={many} />);
    const lines = all('.superui-chart__svg .superui-chart__line');
    expect(new Set(lines.map((line) => resolveHighContrast(line, 'stroke-dasharray'))).size).toBe(8);
    expect(new Set(all('.superui-chart__svg .superui-chart__dot').map((dot) => dot.getAttribute('d'))).size).toBe(8);
  });

  it('keeps steps, bands and the chosen one apart in high contrast', () => {
    render(<SankeyChart {...words} data={[{ a: 'x', b: 'y', n: 1 }]} from="a" to="b" y="n" />);
    expect(resolveHighContrast(get('.superui-chart__step'), 'fill')).toBe('canvastext');
    expect(resolveHighContrast(get('.superui-chart__flow'), 'stroke')).toBe('canvastext');
    get('.superui-chart__flow').classList.add('superui-chart__flow--active');
    expect(resolveHighContrast(get('.superui-chart__flow'), 'stroke')).toBe('highlight');
  });

  it('writes the empty title smaller than the title of the chart', () => {
    render(<BarChart {...words} data={[]} x="month" y={many} />);
    expect(resolve(get('.superui-empty-state__text > *'), 'font-size')).toContain('label-medium');
    expect(resolve(get('.superui-chart__title'), 'font-size')).toContain('label-large');
  });

  it('marks the chosen point with the highlight color in high contrast', () => {
    render(<div className="superui-chart"><svg><path className="superui-chart__dot superui-chart__dot--active" /></svg></div>);
    expect(resolveHighContrast(get('.superui-chart__dot--active'), 'fill')).toBe('highlight');
  });
});
