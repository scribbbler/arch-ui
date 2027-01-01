import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { ProgressCircle, ProgressPill } from '.';

const bar = () => screen.getByRole('progressbar');
const fill = () => bar().querySelector('.superui-progress-circle__fill');
const inside = () => bar().querySelector('.superui-progress-circle__inside') as Element;

const clear = () => document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
const heard = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

beforeEach(() => {
  clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  clear();
});

describe.each([
  ['ProgressCircle', ProgressCircle],
  ['ProgressPill', ProgressPill],
] as const)('%s', (_, Component) => {
  it('is a progress bar with a name and a value in words', () => {
    render(<Component label="Uploading" value={40} />);
    expect(bar()).toHaveAccessibleName('Uploading');
    expect(bar()).toHaveAttribute('aria-valuenow', '40');
    expect(bar()).toHaveAttribute('aria-valuemin', '0');
    expect(bar()).toHaveAttribute('aria-valuemax', '100');
    expect(bar()).toHaveAttribute('aria-valuetext', '40%');
  });

  it.each([
    [undefined, '0'],
    [-5, '0'],
    [140, '100'],
    [NaN, '0'],
  ])('keeps a value of %s in range', (value, expected) => {
    render(<Component label="Uploading" value={value} />);
    expect(bar()).toHaveAttribute('aria-valuenow', expected);
  });

  it.each([
    ['paused', '40%, paused'],
    ['failed', 'Failed'],
    ['done', 'Done'],
  ] as const)('says that it is %s, and shows an icon', (status, words) => {
    render(<Component label="Uploading" value={40} status={status} />);
    expect(bar()).toHaveAttribute('aria-valuetext', words);
    expect(bar().querySelector('svg:not(.superui-progress-circle__ring)')).toBeInTheDocument();
  });

  it('is done at 100, but not at 99.6', () => {
    const { rerender } = render(<Component label="Uploading" value={99.6} />);
    expect(bar()).toHaveAttribute('aria-valuetext', '99%');
    rerender(<Component label="Uploading" value={100} />);
    expect(bar()).toHaveAttribute('aria-valuetext', 'Done');
    rerender(<Component label="Uploading" value={100} status="active" />);
    expect(bar()).toHaveAttribute('aria-valuetext', '100%');
  });

  it('takes its words from labels', () => {
    render(<Component label="Envoi" value={40} showValue labels={{ value: (n) => `${n} %` }} />);
    expect(bar()).toHaveAttribute('aria-valuetext', '40 %');
    expect(bar()).toHaveTextContent('40 %');
  });

  it('says halfway, done and failed, once each, and nothing at the start', () => {
    const { rerender } = render(<StrictMode><Component label="Uploading" value={0} /></StrictMode>);
    [10, 40, 52, 60, 99, 100, 100].forEach((value) =>
      rerender(<StrictMode><Component label="Uploading" value={value} /></StrictMode>)
    );
    rerender(<StrictMode><Component label="Uploading" value={100} status="failed" /></StrictMode>);
    act(() => vi.advanceTimersByTime(100));
    expect(heard()).toEqual(['Uploading, 52%', 'Uploading done', 'Uploading failed']);
  });

  it('stays quiet when it starts further on, is paused, or is told to', () => {
    const { rerender } = render(<Component label="Uploading" value={70} />);
    rerender(<Component label="Uploading" value={70} status="paused" />);
    rerender(<Component label="Uploading" value={100} isAnnounced={false} />);
    act(() => vi.advanceTimersByTime(100));
    expect(heard()).toEqual([]);
  });

  it('passes on className, other attributes and the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Component ref={ref} label="Uploading" className="mine" data-testid="root" />);
    expect(screen.getByTestId('root')).toBe(ref.current);
    expect(ref.current).toHaveClass('mine');
  });

  it('renders on a server', () => {
    expect(renderToString(<Component label="Uploading" value={40} />)).toContain('aria-valuenow="40"');
  });

  it.each(['small', 'medium', 'large'] as const)('has no accessibility violations (%s)', async (size) => {
    vi.useRealTimers();
    const { container } = render(<Component label="Uploading" value={40} size={size} showValue showLabel />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('ProgressCircle only', () => {
  it('fills as far as the value, and shows no dot at 0', () => {
    const { rerender } = render(<ProgressCircle label="Uploading" value={40} />);
    const circle = bar();
    expect(circle.style.getPropertyValue('--superui-progress-value')).toBe('40');
    expect(fill()).toBeInTheDocument();
    rerender(<ProgressCircle label="Uploading" value={0} />);
    expect(fill()).toBeNull();
    rerender(<ProgressCircle label="Uploading" value={40} status="failed" />);
    expect(circle.style.getPropertyValue('--superui-progress-value')).toBe('100');
  });

  it('has no value while the length is unknown', () => {
    const { rerender } = render(<ProgressCircle label="Uploading" indeterminate value={40} showValue />);
    expect(bar()).not.toHaveAttribute('aria-valuenow');
    expect(bar()).not.toHaveAttribute('aria-valuetext');
    expect(inside()).toBeEmptyDOMElement();
    rerender(<ProgressCircle label="Uploading" indeterminate status="done" />);
    expect(bar()).toHaveAttribute('aria-valuetext', 'Done');
  });

  it('turns while unknown, but not with reduced motion', () => {
    render(<ProgressCircle label="Uploading" indeterminate />);
    const arc = fill() as Element;
    const css = ['ProgressCircle/ProgressCircle.css'];
    expect(createStyleResolver(css)(arc, 'animation')).toContain('superui-progress-circle-turn');
    expect(createStyleResolver(css, { reducedMotion: true })(arc, 'animation')).toBe('none');
  });

  it('shows the number when there is room', () => {
    const { rerender } = render(<ProgressCircle label="Uploading" value={40} showValue />);
    expect(inside()).toHaveTextContent('40%');
    rerender(<ProgressCircle label="Uploading" value={40} showValue size="small" />);
    expect(inside()).toBeEmptyDOMElement();
    rerender(<ProgressCircle label="Uploading" value={40} showValue status="paused" />);
    expect(inside()).toHaveTextContent(/^$/);
    rerender(<ProgressCircle label="Uploading" value={40} showValue status="paused" size="large" />);
    expect(inside()).toHaveTextContent('40%');
    expect(inside().querySelector('svg')).toBeInTheDocument();
  });

  it('takes something else in the middle', () => {
    render(<ProgressCircle label="Heating" value={100} showValue><b>1200°</b></ProgressCircle>);
    expect(inside()).toHaveTextContent(/^1200°$/);
  });

  it('shows the label once, and says it once', () => {
    render(<ProgressCircle label="Uploading" showLabel />);
    expect(screen.getByText('Uploading')).toHaveAttribute('aria-hidden', 'true');
    expect(bar()).toHaveAccessibleName('Uploading');
  });

  it('can have a background', () => {
    const { container } = render(<ProgressCircle label="Uploading" hasBackground />);
    expect(container.firstChild).toHaveClass('superui-progress-circle--on-photo');
  });
});

describe('ProgressPill only', () => {
  it('has readable words on the fill and beside it, and hides both copies from screen readers', () => {
    render(<ProgressPill label="Uploading" value={40} showValue />);
    const getStyle = createStyleResolver(['ProgressCircle/ProgressCircle.css']);
    const [words, filled] = Array.from(bar().children);
    expect(bar().children).toHaveLength(2);
    [words, filled].forEach((copy) => {
      expect(copy).toHaveAttribute('aria-hidden', 'true');
      expect(copy).toHaveTextContent('Uploading40%');
    });
    (['light', 'dark'] as const).forEach((theme) => {
      expect(contrast(getStyle(bar(), 'color'), [getStyle(bar(), 'background-color')], theme)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(getStyle(filled, 'color'), [getStyle(filled, 'background-color')], theme)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('fills from the side where reading starts', () => {
    render(<ProgressPill label="Uploading" value={40} />);
    const getStyle = createStyleResolver(['ProgressCircle/ProgressCircle.css']);
    const filled = bar().children[1] as HTMLElement;
    expect(filled.style.getPropertyValue('--superui-progress-share')).toBe('40%');
    expect(getStyle(filled, 'clip-path')).toMatch(/^inset\(0 calc/);
    bar().dir = 'rtl';
    expect(getStyle(filled, 'clip-path')).toMatch(/^inset\(0 0 0 calc/);
  });

  it('says how it ended in one phrase', () => {
    const { rerender } = render(<ProgressPill label="Upload" value={100} showValue />);
    expect(bar()).toHaveTextContent(/^Upload done$/);
    rerender(<ProgressPill label="Upload" value={30} showValue status="failed" />);
    expect(bar()).toHaveTextContent(/^Upload failed$/);
    rerender(<ProgressPill label="Upload" value={30} showValue showLabel={false} status="failed" />);
    expect(bar()).toHaveTextContent(/^Failed$/);
    rerender(<ProgressPill label="Envoi" value={30} showValue status="failed" labels={{ failedMessage: () => "L'envoi a échoué" }} />);
    expect(bar()).toHaveTextContent(/^L'envoi a échoué$/);
  });

  it('can show only the number', () => {
    render(<ProgressPill label="Uploading" value={40} showLabel={false} showValue />);
    expect(bar()).not.toHaveTextContent('Uploading');
    expect(bar()).toHaveAccessibleName('Uploading');
  });
});

describe('High contrast mode', () => {
  const getStyle = createStyleResolver(['ProgressCircle/ProgressCircle.css'], {
    queries: { '(forced-colors: active)': true },
  });

  it('draws the filled part thicker than the rest', () => {
    render(<ProgressCircle label="Uploading" value={40} />);
    const track = bar().querySelector('.superui-progress-circle__track') as Element;
    expect(getStyle(track, 'stroke-width')).toBe('var(--border-width-default)');
    expect(getStyle(fill() as Element, 'stroke-width')).toBe('var(--superui-progress-line)');
    expect(getStyle(fill() as Element, 'stroke').toLowerCase()).toBe('canvastext');
  });

  it('shows the filled part and the edge of a pill', () => {
    render(<ProgressPill label="Uploading" value={40} />);
    expect(getStyle(bar(), 'border')).toContain('solid');
    expect(getStyle(bar().children[1], 'background-color').toLowerCase()).toBe('canvastext');
    expect(getStyle(bar().children[1], 'color').toLowerCase()).toBe('canvas');
  });
});
