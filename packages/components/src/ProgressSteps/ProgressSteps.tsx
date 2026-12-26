import React, { forwardRef } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { VisuallyHidden } from '../VisuallyHidden';
import { warnOnce } from '../own-colors/warn';
import { useWords } from '../Locale/useWords';
import { DEFAULT_PROGRESS_STEPS_LABELS, type ProgressStepsLabels } from './ProgressSteps.labels';
import '../page-styles/pageStyles.css';
import './ProgressSteps.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface ProgressStep {
  /** Visible label for the step. Keep short for horizontal orientation. */
  label: string;
  /** Optional supporting description shown beneath the label. */
  description?: string;
  /** Shows instead of the number. A step that is done still shows a check mark. */
  icon?: React.ReactNode;
  /** Shows an exclamation mark in red. Say what is wrong in the description. */
  hasError?: boolean;
  /** Tells people they may skip it. */
  isOptional?: boolean;
  /** What people do in this step, such as a form. Shows under the current step, in a vertical list. */
  content?: React.ReactNode;
}

export type ProgressStepsMarker = 'number' | 'dot';

export type ProgressStepsOrientation = 'horizontal' | 'vertical';

export interface ProgressStepsProps extends React.HTMLAttributes<HTMLOListElement> {
  /** Ordered array of step descriptors. */
  steps: ProgressStep[];
  /** Zero-based index of the active step. */
  currentStep: number;
  /** Layout direction. Defaults to 'horizontal'. */
  orientation?: ProgressStepsOrientation;
  /** What marks a step: its number or icon, or a small dot. Defaults to 'number'. */
  marker?: ProgressStepsMarker;
  /** Replaces the built-in words. */
  labels?: Partial<ProgressStepsLabels>;
  /** Additional CSS class names applied to the root <ol> element. */
  className?: string;
}

/* ─── Helpers ─────────────────────────────────────────────────────────────────── */

function getStepState(
  index: number,
  currentStep: number
): 'completed' | 'current' | 'upcoming' {
  if (index < currentStep) return 'completed';
  if (index === currentStep) return 'current';
  return 'upcoming';
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * ProgressSteps
 *
 * A step indicator for multi-step flows. Renders an ordered list of steps
 * with completed/current/upcoming visual states and connecting lines.
 *
 * @example
 * <ProgressSteps
 *   steps={[{ label: 'Account' }, { label: 'Payment' }, { label: 'Review' }]}
 *   currentStep={1}
 * />
 */
const ProgressSteps = forwardRef<HTMLOListElement, ProgressStepsProps>(
  function ProgressSteps(
    {
      steps,
      currentStep,
      orientation = 'horizontal',
      marker = 'number',
      labels,
      className,
      ...rest
    },
    ref
  ) {
    const text = useWords('progressSteps', DEFAULT_PROGRESS_STEPS_LABELS, labels);
    if (orientation === 'horizontal' && steps.some((step) => step.content)) {
      warnOnce('ProgressSteps shows `content` only with orientation="vertical".');
    }

    const classes = [
      'superui-progress-steps',
      `superui-progress-steps--${orientation}`,
      marker === 'dot' ? 'superui-progress-steps--dots' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <ol {...rest} ref={ref} className={classes}>
        {steps.map((step, index) => {
          const state = getStepState(index, currentStep);
          const stepClasses = [
            'superui-progress-steps__step',
            `superui-progress-steps__step--${state}`,
            step.hasError ? 'superui-progress-steps__step--error' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const words = step.hasError ? text.error : state === 'completed' ? text.done : undefined;

          return (
            <li
              key={index}
              className={stepClasses}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <div className="superui-progress-steps__body">
                <span className="superui-progress-steps__circle" aria-hidden="true">
                  {marker === 'dot' ? null : step.hasError ? (
                    '!'
                  ) : state === 'completed' ? (
                    <CheckIcon className="superui-progress-steps__check" />
                  ) : (
                    step.icon ?? index + 1
                  )}
                </span>
                <span className="superui-progress-steps__text">
                  {state === 'current' && <VisuallyHidden>{`${text.position(index + 1, steps.length)}: `}</VisuallyHidden>}
                  <span className="superui-progress-steps__label">{step.label}</span>
                  {words && <VisuallyHidden>{`, ${words}`}</VisuallyHidden>}
                  {step.isOptional && <span className="superui-progress-steps__optional">{text.optional}</span>}
                  {step.description !== undefined && (
                    <span className="superui-progress-steps__description">
                      {step.description}
                    </span>
                  )}
                </span>
              </div>
              {state === 'current' && orientation === 'vertical' && step.content && (
                <div className="superui-progress-steps__content">{step.content}</div>
              )}
            </li>
          );
        })}
      </ol>
    );
  }
);

export { ProgressSteps };
export default ProgressSteps;
