import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { useAnnouncer } from '../announcer';
import { useWords } from '../Locale/useWords';
import { DEFAULT_COUNTDOWN_LABELS, type CountdownLabels } from './ProgressCircle.labels';
import type { Accent } from '../Theme';
import { CircleView, PillView, type ProgressSize } from './ProgressViews';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CountdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the time is for. The name for screen readers. */
  label: string;
  /** The whole time, in seconds. This is a full circle. */
  duration: number;
  /** Seconds left, if your app keeps them. Change it at any time, such as to add a minute. */
  timeLeft?: number;
  /** Seconds left at the start, if the countdown keeps them itself. Defaults to `duration`. */
  defaultTimeLeft?: number;
  /** Called every second with the seconds left. */
  onTimeLeftChange?: (seconds: number) => void;
  /** Called once when the time runs out. */
  onTimeout?: () => void;
  /** Stops the clock. It goes on from the same moment. */
  isPaused?: boolean;
  /** Defaults to 'circle'. */
  shape?: 'circle' | 'pill';
  /**
   * 'warning' turns the filled part yellow while it is going, such as for storage that is almost
   * full. Say why in words too. The states keep their own colors.
   */
  tone?: 'default' | 'warning';
  /** An accent color for this one alone. Without it, it has the accent of the theme. */
  accent?: Accent;
  /** Defaults to 'medium'. A small circle has no room for the time. */
  size?: ProgressSize;
  /** Shows the label, under the circle or in the pill. Defaults to true in a pill. */
  showLabel?: boolean;
  /** Puts a solid background behind the circle, for use on a photo or a map. */
  hasBackground?: boolean;
  /**
   * Tells people who use a screen reader when 60, 30 and 10 seconds are left, and when the
   * time is up. Defaults to true.
   */
  isAnnounced?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<CountdownLabels>;
}

/** When to say how much time is left, in seconds. */
const SPOKEN_AT = [60, 30, 10, 0];

const toSeconds = (value: number) => Math.max(0, Math.ceil(value) || 0);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Countdown
 *
 * Shows how much time is left, as a circle or a pill that empties.
 *
 * @example
 * <Countdown label="We hold your wheel" duration={120} onTimeout={releaseWheel} />
 *
 * @example
 * <Countdown label="We hold your wheel" duration={120} timeLeft={timeLeft} onTimeLeftChange={setTimeLeft} />
 * <Button onClick={() => setTimeLeft((seconds) => seconds + 60)}>I need more time</Button>
 */
const Countdown = forwardRef<HTMLDivElement, CountdownProps>(function Countdown(
  {
    label,
    duration,
    timeLeft,
    defaultTimeLeft = duration,
    onTimeLeftChange,
    onTimeout,
    isPaused = false,
    shape = 'circle',
    size = 'medium',
    showLabel = shape === 'pill',
    hasBackground,
    isAnnounced = true,
    labels,
    ...rest
  },
  ref
) {
  const text = useWords('countdown', DEFAULT_COUNTDOWN_LABELS, labels);
  const [ownTimeLeft, setOwnTimeLeft] = useState(defaultTimeLeft);
  const seconds = toSeconds(timeLeft ?? ownTimeLeft);

  const callbacks = useRef({ onTimeLeftChange, onTimeout });
  useEffect(() => {
    callbacks.current = { onTimeLeftChange, onTimeout };
  });

  /* The clock. It measures the time that has passed, so late timers don't add up, and a
     pause keeps part of a second. */
  const exactRef = useRef(0);
  const lastSentRef = useRef<number | null>(null);
  useEffect(() => {
    if (isPaused || seconds === 0) return undefined;
    if (seconds !== lastSentRef.current) {
      /* The app has set another time. */
      exactRef.current = seconds * 1000;
      lastSentRef.current = seconds;
    }
    const startedAt = performance.now();
    const exactAtStart = exactRef.current;
    const getExact = () => exactAtStart - (performance.now() - startedAt);

    const timer = setTimeout(() => {
      /* A timer can also be a little early. The second has passed either way. */
      const next = Math.min(seconds - 1, toSeconds(getExact() / 1000));
      lastSentRef.current = next;
      setOwnTimeLeft(next);
      callbacks.current.onTimeLeftChange?.(next);
      if (next === 0) callbacks.current.onTimeout?.();
    }, exactAtStart - (seconds - 1) * 1000);

    return () => {
      clearTimeout(timer);
      exactRef.current = getExact();
    };
  }, [isPaused, seconds]);

  const inWords = seconds === 0 ? text.timeUp : text.timeLeft(seconds);

  const announce = useAnnouncer();
  const previousRef = useRef(seconds);
  useEffect(() => {
    const before = previousRef.current;
    previousRef.current = seconds;
    const isStep = SPOKEN_AT.some((step) => before > step && seconds <= step);
    if (isStep && isAnnounced && !isPaused) announce(`${label}, ${inWords}`);
  });

  const max = Math.max(duration, seconds);
  const view = {
    ...rest,
    ref,
    label,
    size,
    max,
    now: seconds,
    percent: max > 0 ? (seconds / max) * 100 : 0,
    status: isPaused && seconds > 0 ? 'paused' : 'active',
    value: text.time(seconds),
    words: isPaused && seconds > 0 ? text.paused(inWords) : inWords,
  } as const;

  return shape === 'pill' ? <PillView {...view} text={showLabel ? label : undefined} /> : <CircleView {...view} showLabel={showLabel} hasBackground={hasBackground} />;
});

export { Countdown };
