import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { Button } from '../Button';
import './ButtonTimed.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ButtonTimedKind =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'dangerPrimary'
  | 'dangerSecondary'
  | 'dangerTertiary';

export type ButtonTimedSize = 'mini' | 'compact' | 'default' | 'large';

export interface ButtonTimedProps {
  /** Countdown duration in seconds. Changing it restarts the countdown. */
  initialTime: number;
  /** Called once when the countdown reaches zero. */
  onTimeout: () => void;
  /** Visual style. Defaults to 'primary'. */
  kind?: ButtonTimedKind;
  /** Size. Defaults to 'default'. */
  size?: ButtonTimedSize;
  /** Disables the button and pauses the countdown. Enabling it resumes from the same point. */
  disabled?: boolean;
  /** Additional class names. */
  className?: string;
  /** Button label content. Countdown is appended. */
  children?: React.ReactNode;
  /** Click handler. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

/* ─── Kind → CSS class mapping ───────────────────────────────────────────────── */

const kindClassMap: Record<ButtonTimedKind, string> = {
  primary: 'superui-button-timed--primary',
  secondary: 'superui-button-timed--secondary',
  tertiary: 'superui-button-timed--tertiary',
  dangerPrimary: 'superui-button-timed--danger-primary',
  dangerSecondary: 'superui-button-timed--danger-secondary',
  dangerTertiary: 'superui-button-timed--danger-tertiary',
};

const sizeClassMap: Record<ButtonTimedSize, string> = {
  mini: 'superui-button-timed--mini',
  compact: 'superui-button-timed--compact',
  default: 'superui-button-timed--default',
  large: 'superui-button-timed--large',
};

/** Whole seconds to display. A started second counts in full. */
const toSeconds = (ms: number) => Math.max(0, Math.ceil(ms / 1000));

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * ButtonTimed
 *
 * A Button with a built-in countdown. Shows the seconds left after the label,
 * with an overlay that shrinks as time runs out, and calls onTimeout once when
 * the countdown reaches zero.
 *
 * @example
 * <ButtonTimed initialTime={15} onTimeout={handleDismiss} onClick={handleUndo}>
 *   Undo
 * </ButtonTimed>
 * // Renders: "Undo (15s)" → "Undo (14s)" → ... → calls onTimeout
 */
const ButtonTimed = forwardRef<HTMLButtonElement, ButtonTimedProps>(function ButtonTimed(
  {
    initialTime,
    onTimeout,
    kind = 'primary',
    size = 'default',
    disabled = false,
    className,
    children,
    onClick,
  },
  ref
) {
  const [remaining, setRemaining] = useState(() => toSeconds(initialTime * 1000));
  const [started, setStarted] = useState(false);
  const [previousTime, setPreviousTime] = useState(initialTime);
  const msLeftRef = useRef(0);
  const finishedRef = useRef(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const onTimeoutRef = useRef(onTimeout);

  if (initialTime !== previousTime) {
    setPreviousTime(initialTime);
    setRemaining(toSeconds(initialTime * 1000));
  }

  /* Keep callback ref fresh without restarting timer */
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  /* Reset the countdown. Must stay above the effect that runs it. */
  useEffect(() => {
    msLeftRef.current = initialTime * 1000;
    finishedRef.current = false;
    /* Holds the overlay still in server-rendered HTML until the timer runs. */
    setStarted(true);
  }, [initialTime]);

  /* Run the countdown. Measures elapsed time, so it stays in step with the
     overlay when timers are late, and keeps part-seconds when paused. */
  useEffect(() => {
    if (disabled || finishedRef.current) return;

    const startedAt = performance.now();
    const msAtStart = msLeftRef.current;
    const getMsLeft = () => msAtStart - (performance.now() - startedAt);
    let timer: ReturnType<typeof setTimeout>;

    /* A browser can start the animation late, such as in a background tab. */
    const syncOverlay = (msLeft: number) => {
      progressRef.current?.getAnimations?.({ subtree: true }).forEach((animation) => {
        animation.currentTime = initialTime * 1000 - Math.max(0, msLeft);
      });
    };

    const schedule = (msLeft: number) => {
      timer = setTimeout(tick, msLeft > 0 ? msLeft % 1000 || 1000 : 0);
    };
    const tick = () => {
      const msLeft = getMsLeft();
      setRemaining(toSeconds(msLeft));
      syncOverlay(msLeft);
      if (msLeft > 0) {
        schedule(msLeft);
        return;
      }
      finishedRef.current = true;
      onTimeoutRef.current();
    };
    syncOverlay(msAtStart);
    schedule(msAtStart);

    return () => {
      clearTimeout(timer);
      msLeftRef.current = getMsLeft();
    };
  }, [disabled, initialTime]);

  const classes = [
    'superui-button-timed',
    kindClassMap[kind],
    sizeClassMap[size],
    disabled && 'superui-button-timed--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const progressClasses = [
    'superui-button-timed__progress',
    started && !disabled && 'superui-button-timed__progress--running',
  ]
    .filter(Boolean)
    .join(' ');

  const progressVars = {
    '--superui-button-timed-duration': `${initialTime}s`,
    '--superui-button-timed-progress': remaining / (toSeconds(initialTime * 1000) || 1),
  } as React.CSSProperties;

  return (
    <Button
      ref={ref}
      kind={kind}
      size={size}
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {/* The key restarts the overlay animation when initialTime changes. */}
      <span
        key={initialTime}
        ref={progressRef}
        className={progressClasses}
        style={progressVars}
        aria-hidden="true"
      />
      <span className="superui-button-timed__label">{children}</span>{' '}
      <span className="superui-button-timed__timer" aria-live="polite">
        ({remaining}s)
      </span>
    </Button>
  );
});

export { ButtonTimed };
export default ButtonTimed;
