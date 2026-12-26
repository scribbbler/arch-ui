import React, { forwardRef } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { PauseIcon } from '@superuikit/icons/PauseIcon';
import { PriorityHighIcon } from '@superuikit/icons/PriorityHighIcon';
import type { Accent } from '../Theme';
import './ProgressCircle.css';

/* What ProgressCircle, ProgressPill and Countdown look like. Not part of the public API. */

export type ProgressStatus = 'active' | 'paused' | 'done' | 'failed';
export type ProgressSize = 'small' | 'medium' | 'large';

export interface ViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label: string;
  size: ProgressSize;
  status: ProgressStatus;
  /** How much is filled, from 0 to 100. Leave it out when nobody knows. */
  percent?: number;
  /** The value for screen readers, and in words. */
  now?: number;
  max: number;
  words?: string;
  tone?: 'default' | 'warning';
  accent?: Accent;
}

const ICONS = {
  paused: <PauseIcon filled />,
  done: <CheckIcon />,
  failed: <PriorityHighIcon />,
};

const getAria = ({ label, now, max, words }: ViewProps) => ({
  role: 'progressbar',
  'aria-label': label,
  'aria-valuemin': 0,
  'aria-valuemax': max,
  'aria-valuenow': now,
  'aria-valuetext': words,
});

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/* ─── Circle ─────────────────────────────────────────────────────────────────── */

export interface CircleViewProps extends ViewProps {
  /** Text in the middle. Hidden when small. */
  value?: string;
  /** Something else in the middle, such as an icon. */
  children?: React.ReactNode;
  showLabel?: boolean;
  hasBackground?: boolean;
}

export const CircleView = forwardRef<HTMLDivElement, CircleViewProps>(function CircleView(props, ref) {
  const { label, size, status, percent, now, max, words, value, children, showLabel, hasBackground, tone, accent, className, ...rest } = props;
  const isUnknown = percent === undefined;
  const cssVars = { '--superui-progress-value': percent ?? 25 } as React.CSSProperties;
  const icon = status === 'active' ? null : ICONS[status];
  /* A paused circle keeps its number if there is room for the icon too. */
  const isValueShown = value && size !== 'small' && (!icon || (status === 'paused' && size === 'large'));

  return (
    <div
      {...rest}
      ref={ref}
      data-own-accent={accent}
      className={join(
        'superui-progress-circle',
        `superui-progress-circle--${size}`,
        `superui-progress-circle--${status}`,
        tone === 'warning' && status === 'active' && 'superui-progress-circle--warning',
        hasBackground && 'superui-progress-circle--on-photo',
        showLabel && 'superui-progress-circle--labeled',
        className
      )}
    >
      <div {...getAria({ label, size, status, now, max, words })} className="superui-progress-circle__circle" style={cssVars}>
        <svg className="superui-progress-circle__ring" aria-hidden="true" focusable="false">
          <circle className="superui-progress-circle__track" cx="50%" cy="50%" />
          {percent !== 0 && (
            <circle
              className={join('superui-progress-circle__fill', isUnknown && 'superui-progress-circle__fill--unknown')}
              cx="50%"
              cy="50%"
              pathLength={100}
            />
          )}
        </svg>
        <div className="superui-progress-circle__inside" aria-hidden="true">
          {children ?? (
            <>
              {icon}
              {isValueShown && <span>{value}</span>}
            </>
          )}
        </div>
      </div>
      {showLabel && (
        /* The circle has the same name already, so this is only for the eye. */
        <div className="superui-progress-circle__label" aria-hidden="true">
          {label}
        </div>
      )}
    </div>
  );
});

/* ─── Pill ───────────────────────────────────────────────────────────────────── */

export interface PillViewProps extends ViewProps {
  /** The words in the pill. */
  text?: string;
  /** The number or time after them. */
  value?: string;
}

export const PillView = forwardRef<HTMLDivElement, PillViewProps>(function PillView(props, ref) {
  const { label, size, status, percent = 0, now, max, words, text, value, tone, accent, className, ...rest } = props;
  const content = (
    <>
      {status !== 'active' && ICONS[status]}
      {text && <span className="superui-progress-pill__label">{text}</span>}
      {value && <span className="superui-progress-pill__value">{value}</span>}
    </>
  );

  return (
    <div
      {...rest}
      {...getAria({ label, size, status, now, max, words })}
      ref={ref}
      className={join('superui-progress-pill', `superui-progress-pill--${size}`, `superui-progress-pill--${status}`, tone === 'warning' && status === 'active' && 'superui-progress-pill--warning', className)}
      data-own-accent={accent}
    >
      <div className="superui-progress-pill__words" aria-hidden="true">
        {content}
      </div>
      {/* The same words again in the color of the fill, cut off where the fill ends. So each
          letter can be read, also the one that is half filled. */}
      {(status === 'active' || status === 'paused') && (
        <div
          className="superui-progress-pill__words superui-progress-pill__fill"
          style={{ '--superui-progress-share': `${percent}%` } as React.CSSProperties}
          aria-hidden="true"
        >
          {content}
        </div>
      )}
    </div>
  );
});
