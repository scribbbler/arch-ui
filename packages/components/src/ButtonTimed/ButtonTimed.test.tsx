import React, { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ButtonTimed } from './ButtonTimed';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('ButtonTimed — rendering', () => {
  it('renders without crashing', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('renders a <button> element', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByRole('button').tagName).toBe('BUTTON');
  });

  it('renders children as the label', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByText('Undo')).toBeInTheDocument();
  });

  it('displays the countdown timer text', () => {
    render(<ButtonTimed initialTime={10} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByText('(10s)')).toBeInTheDocument();
  });

  it('is not a live region, so nobody hears every second', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByText('(5s)').closest('[aria-live]')).toBeNull();
  });

  it('applies a custom className', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} className="custom">Undo</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('custom');
  });

  it('forwards a ref to the root element', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<ButtonTimed ref={ref} initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('BUTTON');
  });
});

/* ─── Variants ───────────────────────────────────────────────────────────────── */

describe('ButtonTimed — kind variants', () => {
  it('defaults to primary kind', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--primary');
  });

  it('applies secondary kind class', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} kind="secondary">Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--secondary');
  });

  it('applies dangerPrimary kind class', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} kind="dangerPrimary">Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--danger-primary');
  });
});

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

describe('ButtonTimed — sizes', () => {
  it('defaults to default size', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--default');
  });

  it('applies compact size class', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} size="compact">Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--compact');
  });

  it('applies large size class', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} size="large">Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--large');
  });
});

/* ─── Disabled ───────────────────────────────────────────────────────────────── */

describe('ButtonTimed — disabled', () => {
  it('disables the button when disabled is true', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} disabled>Go</ButtonTimed>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies disabled class when disabled', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} disabled>Go</ButtonTimed>);
    expect(screen.getByRole('button')).toHaveClass('superui-button-timed--disabled');
  });
});

/* ─── Countdown ──────────────────────────────────────────────────────────────── */

describe('ButtonTimed — countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const getButton = () => screen.getByRole('button');
  const getOverlay = () =>
    getButton().querySelector<HTMLElement>('.superui-button-timed__progress') as HTMLElement;
  const getProgress = () => Number(getOverlay().style.getPropertyValue('--superui-button-timed-progress'));

  it('separates the label and the time in the accessible name', () => {
    render(<ButtonTimed initialTime={15} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(getButton()).toHaveAccessibleName('Undo (15s)');
  });

  it('hides the overlay from assistive technology', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(getOverlay()).toHaveAttribute('aria-hidden', 'true');
    expect(getOverlay()).toBeEmptyDOMElement();
  });

  it('runs the overlay for initialTime and steps its progress with the number', () => {
    render(<ButtonTimed initialTime={4} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(getOverlay()).toHaveClass('superui-button-timed__progress--running');
    expect(getOverlay().style.getPropertyValue('--superui-button-timed-duration')).toBe('4s');
    [1, 0.75, 0.5, 0.25, 0].forEach((progress, second) => {
      expect(getProgress()).toBe(progress);
      expect(screen.getByText(`(${4 - second}s)`)).toBeInTheDocument();
      advance(1000);
    });
  });

  it('calls onTimeout once at zero and never calls onClick', () => {
    const onTimeout = vi.fn();
    const onClick = vi.fn();
    const props = { initialTime: 2, onTimeout, onClick };
    const { rerender } = render(<StrictMode><ButtonTimed {...props}>Undo</ButtonTimed></StrictMode>);
    advance(1999);
    expect(onTimeout).not.toHaveBeenCalled();
    advance(1);
    expect(onTimeout).toHaveBeenCalledTimes(1);

    rerender(<StrictMode><ButtonTimed {...props} disabled>Undo</ButtonTimed></StrictMode>);
    rerender(<StrictMode><ButtonTimed {...props}>Undo</ButtonTimed></StrictMode>);
    advance(5000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps counting after a click', () => {
    const onClick = vi.fn();
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()} onClick={onClick}>Undo</ButtonTimed>);
    fireEvent.click(getButton());
    advance(1000);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('(4s)')).toBeInTheDocument();
  });

  it('pauses while disabled and resumes from the same part-second', () => {
    const onTimeout = vi.fn();
    const { rerender } = render(<ButtonTimed initialTime={3} onTimeout={onTimeout}>Undo</ButtonTimed>);
    const overlay = getOverlay();
    advance(1600);
    rerender(<ButtonTimed initialTime={3} onTimeout={onTimeout} disabled>Undo</ButtonTimed>);
    expect(overlay).not.toHaveClass('superui-button-timed__progress--running');
    advance(10000);
    expect(screen.getByText('(2s)')).toBeInTheDocument();

    rerender(<ButtonTimed initialTime={3} onTimeout={onTimeout}>Undo</ButtonTimed>);
    expect(getOverlay()).toBe(overlay);
    expect(overlay).toHaveClass('superui-button-timed__progress--running');
    advance(399);
    expect(screen.getByText('(2s)')).toBeInTheDocument();
    advance(1);
    expect(screen.getByText('(1s)')).toBeInTheDocument();
    advance(1000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('counts a started second in full', () => {
    render(<ButtonTimed initialTime={2.5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(screen.getByText('(3s)')).toBeInTheDocument();
    advance(500);
    expect(screen.getByText('(2s)')).toBeInTheDocument();
  });

  it('does not skip a second when a timer runs late', () => {
    render(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    const now = performance.now();
    const clock = vi.spyOn(performance, 'now').mockReturnValue(now + 1020);
    advance(1000);
    clock.mockRestore();
    expect(screen.getByText('(4s)')).toBeInTheDocument();
  });

  it('calls onTimeout straight away when initialTime is 0', () => {
    const onTimeout = vi.fn();
    render(<ButtonTimed initialTime={0} onTimeout={onTimeout}>Undo</ButtonTimed>);
    advance(0);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('waits for enabling when it starts disabled', () => {
    const { rerender } = render(<ButtonTimed initialTime={3} onTimeout={vi.fn()} disabled>Undo</ButtonTimed>);
    advance(5000);
    expect(screen.getByText('(3s)')).toBeInTheDocument();
    rerender(<ButtonTimed initialTime={3} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    advance(1000);
    expect(screen.getByText('(2s)')).toBeInTheDocument();
  });

  it('restarts the number and the overlay when initialTime changes', () => {
    const onTimeout = vi.fn();
    const { rerender } = render(<ButtonTimed initialTime={5} onTimeout={onTimeout}>Undo</ButtonTimed>);
    const overlay = getOverlay();
    advance(2500);
    rerender(<ButtonTimed initialTime={8} onTimeout={onTimeout}>Undo</ButtonTimed>);
    expect(screen.getByText('(8s)')).toBeInTheDocument();
    expect(getOverlay()).not.toBe(overlay);
    expect(getProgress()).toBe(1);
    advance(7999);
    expect(onTimeout).not.toHaveBeenCalled();
    advance(1);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('starts again from a new initialTime after finishing', () => {
    const onTimeout = vi.fn();
    const { rerender } = render(<ButtonTimed initialTime={1} onTimeout={onTimeout}>Undo</ButtonTimed>);
    advance(1000);
    rerender(<ButtonTimed initialTime={2} onTimeout={onTimeout}>Undo</ButtonTimed>);
    advance(2000);
    expect(onTimeout).toHaveBeenCalledTimes(2);
  });

  it('is not disturbed by re-renders and calls the latest onTimeout', () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<ButtonTimed initialTime={2} onTimeout={first}>Undo</ButtonTimed>);
    const overlay = getOverlay();
    advance(700);
    rerender(<ButtonTimed initialTime={2} onTimeout={latest} kind="secondary">Undo</ButtonTimed>);
    expect(getOverlay()).toBe(overlay);
    advance(1300);
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });

  it('moves the overlay animation to the elapsed time every second', () => {
    const animation = { currentTime: 0 };
    // jsdom has no Web Animations API.
    Object.assign(HTMLElement.prototype, { getAnimations: () => [animation] });
    const { rerender } = render(<ButtonTimed initialTime={3} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    advance(1000);
    expect(animation.currentTime).toBe(1000);
    advance(500);
    rerender(<ButtonTimed initialTime={3} onTimeout={vi.fn()} disabled>Undo</ButtonTimed>);
    advance(5000);
    rerender(<ButtonTimed initialTime={3} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(animation.currentTime).toBe(1500);
    advance(1500);
    expect(animation.currentTime).toBe(3000);
    Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations');
  });

  it('holds the overlay still in server-rendered HTML', () => {
    const html = renderToString(<ButtonTimed initialTime={5} onTimeout={vi.fn()}>Undo</ButtonTimed>);
    expect(html).toContain('superui-button-timed__progress');
    expect(html).not.toContain('--running');
  });
});

describe('ButtonTimed — pausing, more time and what is said', () => {
  const said = () =>
    Array.from(document.querySelectorAll('.superui-announcer[aria-live="polite"] > *'), (line) => line.textContent);
  const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => {
    vi.useRealTimers();
    document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
  });

  it('waits while paused, and can still be pressed', () => {
    const onClick = vi.fn();
    const onTimeout = vi.fn();
    const get = (isPaused: boolean) => (
      <ButtonTimed initialTime={5} isPaused={isPaused} onTimeout={onTimeout} onClick={onClick}>Undo</ButtonTimed>
    );
    const { rerender } = render(get(true));
    wait(60000);
    expect(screen.getByRole('button')).toHaveTextContent('Undo (5s)');
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(get(false));
    wait(2000);
    rerender(get(true));
    wait(9000);
    expect(screen.getByRole('button')).toHaveTextContent('Undo (3s)');
    expect(onTimeout).not.toHaveBeenCalled();
    rerender(get(false));
    wait(3000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it.each([true, false])('adds time without losing part of a second, in strict mode: %s', (isStrict) => {
    const onTimeout = vi.fn();
    const onMoreTime = vi.fn();
    render(
      <ButtonTimed initialTime={10} moreTime={20} onMoreTime={onMoreTime} onTimeout={onTimeout}>Hold</ButtonTimed>,
      { reactStrictMode: isStrict }
    );
    const [hold, more] = screen.getAllByRole('button');
    expect(more).toHaveAccessibleName('Add 20 seconds');
    wait(4500);
    fireEvent.click(more);
    expect(onMoreTime).toHaveBeenCalledTimes(1);
    expect(hold).toHaveTextContent('Hold (26s)');
    wait(25400);
    expect(onTimeout).not.toHaveBeenCalled();
    wait(200);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(more).toBeDisabled();
  });

  it('adds time while paused too', () => {
    render(<ButtonTimed isPaused initialTime={10} moreTime={20} onTimeout={vi.fn()}>Hold</ButtonTimed>);
    fireEvent.click(screen.getByRole('button', { name: 'Add 20 seconds' }));
    wait(3000);
    expect(screen.getAllByRole('button')[0]).toHaveTextContent('Hold (30s)');
  });

  it('says the time at the start, near the end and after adding time', () => {
    render(<ButtonTimed initialTime={25} moreTime={60} onTimeout={vi.fn()}>Hold</ButtonTimed>);
    wait(150);
    expect(said()).toEqual(['Hold, 25 seconds left']);
    wait(14900);
    expect(said()).toEqual([]);
    wait(100);
    expect(said()).toEqual(['Hold, 10 seconds left']);
    fireEvent.click(screen.getByRole('button', { name: 'Add 60 seconds' }));
    wait(150);
    expect(said()).toContain('1 minute 10 seconds left');
  });

  it('takes other words', () => {
    render(
      <ButtonTimed initialTime={9} moreTime={5} onTimeout={vi.fn()} labels={{ time: (s) => `${s} s`, moreTime: () => 'Mehr Zeit' }}>
        Halten
      </ButtonTimed>
    );
    expect(screen.getByRole('button', { name: 'Halten 9 s' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mehr Zeit' })).toBeInTheDocument();
  });
});

it('does not hang when a sum of the app went wrong', () => {
  expect(() => render(<ButtonTimed initialTime={NaN} onTimeout={() => undefined}>Book</ButtonTimed>)).not.toThrow();
});
