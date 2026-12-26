import React, { forwardRef, useEffect, useRef } from 'react';
import { useAnnouncer } from '../announcer';
import { useWords } from '../Locale/useWords';
import { DEFAULT_PROGRESS_LABELS, type ProgressLabels } from './ProgressCircle.labels';
import type { Accent } from '../Theme';
import { CircleView, PillView, type ProgressSize, type ProgressStatus } from './ProgressViews';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

interface ProgressBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is in progress. The name for screen readers. */
  label: string;
  /** How far it is, from 0 to 100. Defaults to 0. */
  value?: number;
  /** How it is going. Without it, a value of 100 is 'done' and anything less is 'active'. */
  status?: ProgressStatus;
  /**
   * 'warning' turns the filled part yellow while it is going, such as for storage that is almost
   * full. Say why in words too. The states keep their own colors.
   */
  tone?: 'default' | 'warning';
  /** An accent color for this one alone. Without it, it has the accent of the theme. */
  accent?: Accent;
  /** Defaults to 'medium'. */
  size?: ProgressSize;
  /** Shows the value as a number. */
  showValue?: boolean;
  /**
   * Tells people who use a screen reader when it is halfway, done or failed. Turn it off
   * when there are several at once. Defaults to true.
   */
  isAnnounced?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ProgressLabels>;
}

export interface ProgressCircleProps extends ProgressBaseProps {
  /** Shows a turning arc, for a task of unknown length. */
  indeterminate?: boolean;
  /** Shows the label under the circle. */
  showLabel?: boolean;
  /** Puts a solid background behind the circle, for use on a photo or a map. */
  hasBackground?: boolean;
  /** Something else in the middle, such as an icon. Replaces the value and the status icon. */
  children?: React.ReactNode;
}

export interface ProgressPillProps extends ProgressBaseProps {
  /** Shows the label in the pill. Defaults to true. */
  showLabel?: boolean;
}

/* ─── Value ──────────────────────────────────────────────────────────────────── */

/** Works out the state and its words, and says the steps that matter. */
function useProgress({
  label,
  value = 0,
  status: statusProp,
  isAnnounced = true,
  labels,
  isUnknown = false,
}: Pick<ProgressBaseProps, 'label' | 'value' | 'status' | 'isAnnounced' | 'labels'> & { isUnknown?: boolean }) {
  const text = useWords('progressCircle', DEFAULT_PROGRESS_LABELS, labels);
  const percent = Math.min(100, Math.max(0, value || 0));
  const status = statusProp ?? (percent === 100 && !isUnknown ? 'done' : 'active');
  /* Rounds down, so 99.6 doesn't look finished. */
  const valueText = text.value(Math.floor(percent));
  const words = {
    active: isUnknown ? undefined : valueText,
    paused: isUnknown ? undefined : text.paused(valueText),
    done: text.done,
    failed: text.failed,
  }[status];

  const message = { done: text.doneMessage(label), failed: text.failedMessage(label) }[status as string];

  /* Changes only at a step worth hearing. */
  const step = status === 'active' ? (!isUnknown && percent >= 50 ? 'half' : 'start') : status;
  const lastStep = useRef(step);
  const announce = useAnnouncer();
  useEffect(() => {
    const isNew = lastStep.current !== step;
    lastStep.current = step;
    /* Going back to the start, or pausing, is something people do themselves. */
    if (isNew && isAnnounced && words && step !== 'start' && step !== 'paused') announce(message ?? `${label}, ${words}`);
  });

  return { percent, status, valueText, words, message };
}

/* ─── ProgressCircle ─────────────────────────────────────────────────────────── */

/**
 * ProgressCircle
 *
 * Shows how far one task has got, in a small space.
 *
 * @example
 * <ProgressCircle label="Uploading photos" value={40} showValue />
 */
const ProgressCircle = forwardRef<HTMLDivElement, ProgressCircleProps>(function ProgressCircle(
  { label, value, status: statusProp, size = 'medium', showValue = false, indeterminate = false, isAnnounced, labels, ...rest },
  ref
) {
  const isFinished = statusProp === 'done' || statusProp === 'failed';
  const isUnknown = indeterminate && !isFinished;
  const { percent, status, valueText, words } = useProgress({ label, value, status: statusProp, isAnnounced, labels, isUnknown });

  return (
    <CircleView
      {...rest}
      ref={ref}
      label={label}
      size={size}
      status={status}
      /* The whole ring takes the color, so the state shows from far away. */
      percent={isUnknown ? undefined : status === 'done' || status === 'failed' ? 100 : percent}
      now={isUnknown || (indeterminate && isFinished) ? undefined : percent}
      max={100}
      words={words}
      value={showValue && !isUnknown ? valueText : undefined}
    />
  );
});

/* ─── ProgressPill ───────────────────────────────────────────────────────────── */

/**
 * ProgressPill
 *
 * A pill that fills up, with words inside.
 *
 * @example
 * <ProgressPill label="Uploading photos" value={40} showValue />
 */
const ProgressPill = forwardRef<HTMLDivElement, ProgressPillProps>(function ProgressPill(
  { label, value, status: statusProp, size = 'medium', showValue = false, showLabel = true, isAnnounced, labels, ...rest },
  ref
) {
  const { percent, status, valueText, words, message } = useProgress({ label, value, status: statusProp, isAnnounced, labels });

  return (
    <PillView
      {...rest}
      ref={ref}
      label={label}
      size={size}
      status={status}
      percent={percent}
      now={percent}
      max={100}
      words={words}
      /* An ending is one phrase, such as "Upload failed". */
      text={showLabel ? (showValue && message) || label : undefined}
      value={!showValue || (showLabel && message) ? undefined : message ? words : valueText}
    />
  );
});

export { ProgressCircle, ProgressPill };
export default ProgressCircle;
