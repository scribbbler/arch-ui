import React, { forwardRef, useEffect, useId, useRef } from 'react';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { useAnnouncer } from '../announcer';
import type { Accent } from '../Theme';
import { useWords } from '../Locale/useWords';
import { DEFAULT_PROGRESS_BAR_LABELS, type ProgressBarLabels } from './ProgressBar.labels';
import './ProgressBar.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type ProgressBarSize = 'small' | 'medium' | 'large';

/** The same states as in ProgressCircle. */
export type ProgressBarStatus = 'active' | 'paused' | 'done' | 'failed';

export interface ProgressBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'label'> {
  /** How far it is, between `min` and `max`. Ignored when indeterminate=true. Defaults to `min`. */
  value?: number;
  /** The value at the start. Defaults to 0. */
  min?: number;
  /** The value at the end. Defaults to 100. */
  max?: number;
  /** Cuts the bar into this many equal parts. */
  steps?: number;
  /** How it is going. Without it, the bar is done at `successValue`. */
  status?: ProgressBarStatus;
  /**
   * 'warning' turns the filled part yellow while it is going, such as for storage that is almost
   * full. Say why in words too. The states keep their own colors.
   */
  tone?: 'default' | 'warning';
  /** An accent color for this one alone. Without it, it has the accent of the theme. */
  accent?: Accent;
  /** What went wrong and what to do now. Shows under the bar when `status` is 'failed'. */
  errorMessage?: React.ReactNode;
  /** Puts a solid background behind the bar, for use on a photo or a map. */
  hasBackground?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ProgressBarLabels>;
  /** When true, displays an animated bar for operations of unknown duration. */
  indeterminate?: boolean;
  /** Height of the track. small=2px, medium=4px, large=8px. Defaults to 'medium'. */
  size?: ProgressBarSize;
  /** The name for screen readers. Always give one, here or as `aria-label` or `aria-labelledby`. */
  label?: string;
  /** Value at which the bar shows a success state. Defaults to `max`. */
  successValue?: number;
  /** Shows the value under the bar, as a percentage or as steps. */
  showLabel?: boolean;
  /** Additional CSS class names applied to the root element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * ProgressBar
 *
 * A linear progress indicator for determinate or indeterminate operations.
 * Implements the ARIA progressbar role with aria-valuenow/min/max attributes.
 *
 * @example
 * <ProgressBar value={40} label="Upload progress" />
 * <ProgressBar indeterminate label="Loading data" />
 * <ProgressBar steps={4} max={4} value={2} label="Your profile" showLabel />
 */
const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    min = 0,
    max = 100,
    value = min,
    steps = 1,
    status: statusProp,
    tone = 'default',
    accent,
    errorMessage,
    hasBackground = false,
    labels,
    style,
    indeterminate = false,
    size = 'medium',
    'aria-label': ariaLabel,
    label = ariaLabel,
    successValue = max,
    showLabel = false,
    className,
    'aria-describedby': describedBy,
    'aria-valuetext': ownWords,
    ...rest
  },
  ref
) {
  const text = useWords('progressBar', DEFAULT_PROGRESS_BAR_LABELS, labels);
  const clamped = Math.min(max, Math.max(min, value));
  const share = max > min ? (clamped - min) / (max - min) : 0;
  const percent = share * 100;
  const status = statusProp ?? (!indeterminate && clamped >= successValue ? 'done' : 'active');
  const isFailed = status === 'failed';
  /* Unknown progress ends with the task, so the bar stands still and shows the ending. */
  const isUnknown = indeterminate && (status === 'active' || status === 'paused');
  const isStepped = steps > 1 && !isUnknown;

  /* Rounds down, so half a step doesn't count as done. */
  const valueText = isStepped ? text.step(Math.floor(share * steps + 1e-9), steps) : text.value(Math.round(percent), clamped);
  /* A plain bar needs no words: screen readers read its value as a percentage. */
  const isPlain = !isStepped && min === 0 && max === 100 && !labels?.value;
  const words = isFailed
    ? text.failed
    : isUnknown
      ? undefined
      : status === 'paused'
        ? text.paused(valueText)
        : isPlain
          ? undefined
          : valueText;

  const announce = useAnnouncer();
  const wasFailed = useRef(isFailed);
  useEffect(() => {
    const isNew = isFailed && !wasFailed.current;
    wasFailed.current = isFailed;
    if (isNew) announce(text.failedMessage(label ?? '', typeof errorMessage === 'string' ? errorMessage : undefined).trim());
  });

  const errorId = useId();
  const showsError = isFailed && errorMessage !== undefined && errorMessage !== null;

  const classes = [
    'superui-progressbar',
    `superui-progressbar--${size}`,
    isUnknown ? 'superui-progressbar--indeterminate' : '',
    isStepped ? 'superui-progressbar--stepped' : '',
    tone === 'warning' && status === 'active' ? 'superui-progressbar--warning' : '',
    status === 'done' ? 'superui-progressbar--success' : '',
    status === 'paused' || isFailed ? `superui-progressbar--${status}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const fillStyle = (value: number) => ({ '--superui-progress-value': `${value}%` }) as React.CSSProperties;
  /* A failed bar without a value is full, so the color shows. */
  const shown = indeterminate && !isUnknown ? 100 : percent;

  const wrapperClasses = [
    showLabel || showsError || hasBackground ? 'superui-progressbar__wrapper' : '',
    hasBackground ? 'superui-progressbar__wrapper--on-photo' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses || undefined}>
      <div
        {...rest}
        ref={ref}
        data-own-accent={accent}
        role="progressbar"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={ownWords ?? words}
        aria-describedby={[describedBy, showsError ? errorId : ''].filter(Boolean).join(' ') || undefined}
        className={classes}
        style={isUnknown ? style : { ...fillStyle(shown), ...style }}
      >
        {isStepped ? (
          Array.from({ length: steps }, (_, index) => (
            <div
              key={index}
              className="superui-progressbar__segment"
              style={fillStyle(Math.min(100, Math.max(0, (shown / 100) * steps - index) * 100))}
            >
              <div className="superui-progressbar__fill" />
            </div>
          ))
        ) : (
          <div className="superui-progressbar__fill" />
        )}
      </div>
      {showLabel && !indeterminate && (
        <span className="superui-progressbar__label" aria-hidden="true">
          {valueText}
        </span>
      )}
      {showsError && (
        <div id={errorId} className="superui-progressbar__error">
          <ErrorIcon filled className="superui-progressbar__error-icon" />
          <span className="superui-progressbar__error-text">{errorMessage}</span>
        </div>
      )}
    </div>
  );
});

export { ProgressBar };
export default ProgressBar;
