import React, { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Countdown, type CountdownProps, DEFAULT_COUNTDOWN_LABELS } from '.';

const bar = () => screen.getByRole('progressbar');
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
/** One second at a time, like a person sees it. */
const waitSeconds = (seconds: number) => {
  for (let i = 0; i < seconds; i++) wait(1000);
};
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

describe('Countdown', () => {
  it('counts down, and calls back every second and once at the end', () => {
    const onTimeLeftChange = vi.fn();
    const onTimeout = vi.fn();
    render(<Countdown label="Wheel held" duration={3} onTimeLeftChange={onTimeLeftChange} onTimeout={onTimeout} />);
    expect(bar()).toHaveTextContent('0:03');
    expect(bar()).toHaveAttribute('aria-valuemax', '3');
    waitSeconds(2);
    expect(bar()).toHaveTextContent('0:01');
    expect(bar()).toHaveAttribute('aria-valuenow', '1');
    expect(bar()).toHaveAttribute('aria-valuetext', '1 second left');
    expect(onTimeout).not.toHaveBeenCalled();
    waitSeconds(5);
    expect(bar()).toHaveTextContent('0:00');
    expect(bar()).toHaveAttribute('aria-valuetext', "Time's up");
    expect(onTimeLeftChange.mock.calls).toEqual([[2], [1], [0]]);
    expect(onTimeout).toHaveBeenCalledOnce();
  });

  it('runs at the same speed in StrictMode', () => {
    render(<StrictMode><Countdown label="Wheel held" duration={60} /></StrictMode>);
    waitSeconds(10);
    expect(bar()).toHaveTextContent('0:50');
  });

  it('empties the circle, from where it starts', () => {
    render(<Countdown label="Wheel held" duration={60} defaultTimeLeft={30} />);
    expect(bar().style.getPropertyValue('--superui-progress-value')).toBe('50');
  });

  it('goes on from the same moment after a pause, part-seconds included', () => {
    const example = (isPaused: boolean) => <Countdown label="Wheel held" duration={10} isPaused={isPaused} />;
    const { rerender } = render(example(false));
    wait(1600);
    rerender(example(true));
    expect(bar()).toHaveAttribute('aria-valuetext', '9 seconds left, paused');
    waitSeconds(20);
    rerender(example(false));
    wait(399);
    expect(bar()).toHaveAttribute('aria-valuenow', '9');
    wait(1);
    expect(bar()).toHaveAttribute('aria-valuenow', '8');
  });

  it('catches up after the browser has held back its timers', () => {
    render(<Countdown label="Wheel held" duration={60} />);
    const now = performance.now();
    const clock = vi.spyOn(performance, 'now').mockReturnValue(now + 20000);
    act(() => vi.runOnlyPendingTimers());
    clock.mockRestore();
    expect(bar()).toHaveAttribute('aria-valuenow', '40');
  });

  const Extendable = ({ onTimeout }: Partial<CountdownProps>) => {
    const [timeLeft, setTimeLeft] = useState(5);
    return (
      <>
        <Countdown label="Wheel held" duration={5} timeLeft={timeLeft} onTimeLeftChange={setTimeLeft} onTimeout={onTimeout} />
        <button onClick={() => setTimeLeft((seconds) => seconds + 60)}>More time</button>
      </>
    );
  };

  it('lets the app keep the time, and add to it', () => {
    const onTimeout = vi.fn();
    render(<Extendable onTimeout={onTimeout} />);
    waitSeconds(3);
    expect(bar()).toHaveTextContent('0:02');
    fireEvent.click(screen.getByRole('button'));
    expect(bar()).toHaveTextContent('1:02');
    expect(bar()).toHaveAttribute('aria-valuemax', '62');
    waitSeconds(62);
    expect(onTimeout).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button'));
    waitSeconds(1);
    expect(bar()).toHaveTextContent('0:59');
  });

  it('says when 60, 30 and 10 seconds are left, and when the time is up', () => {
    render(<Countdown label="Wheel held" duration={62} />);
    const lines = new Set<string | null>();
    for (let i = 0; i < 64; i++) {
      wait(1000);
      heard().forEach((line) => lines.add(line));
    }
    expect([...lines]).toEqual([
      'Wheel held, 1 minute left',
      'Wheel held, 30 seconds left',
      'Wheel held, 10 seconds left',
      "Wheel held, Time's up",
    ]);
  });

  it('can stay quiet', () => {
    render(<Countdown label="Wheel held" duration={2} isAnnounced={false} />);
    waitSeconds(3);
    expect(heard()).toEqual([]);
  });

  it('can be a pill, with its label inside', () => {
    render(<Countdown label="Wheel held" duration={75} shape="pill" />);
    expect(bar()).toHaveClass('superui-progress-pill');
    expect(bar().firstElementChild).toHaveTextContent('Wheel held1:15');
  });

  it('stops when it leaves the page', () => {
    const onTimeout = vi.fn();
    render(<Countdown label="Wheel held" duration={2} onTimeout={onTimeout} />).unmount();
    waitSeconds(5);
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('takes its words from labels', () => {
    render(<Countdown label="Tour" duration={9} labels={{ time: (s) => `${s} s`, timeLeft: (s) => `encore ${s} secondes` }} />);
    expect(bar()).toHaveTextContent('9 s');
    expect(bar()).toHaveAttribute('aria-valuetext', 'encore 9 secondes');
  });

  it.each([
    [1, '0:01', '1 second left'],
    [60, '1:00', '1 minute left'],
    [125, '2:05', '2 minutes 5 seconds left'],
  ])('writes %i seconds well', (seconds, time, words) => {
    expect(DEFAULT_COUNTDOWN_LABELS.time(seconds)).toBe(time);
    expect(DEFAULT_COUNTDOWN_LABELS.timeLeft(seconds)).toBe(words);
  });

  it('passes on className, other attributes and the ref, and renders on a server', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Countdown ref={ref} label="Wheel held" duration={9} className="mine" data-testid="root" />);
    expect(screen.getByTestId('root')).toBe(ref.current);
    expect(ref.current).toHaveClass('mine');
    expect(renderToString(<Countdown label="Wheel held" duration={9} />)).toContain('0:09');
  });

  it.each(['circle', 'pill'] as const)('has no accessibility violations (%s)', async (shape) => {
    vi.useRealTimers();
    const { container } = render(<Countdown label="Wheel held" duration={90} shape={shape} isPaused />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
