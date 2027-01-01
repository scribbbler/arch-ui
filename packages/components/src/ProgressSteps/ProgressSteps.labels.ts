export interface ProgressStepsLabels {
  /** Read before the name of the current step. */
  position: (step: number, total: number) => string;
  /** Read after the name of a step that is done. */
  done: string;
  /** Read after the name of a step with a problem. */
  error: string;
  /** Shown with a step people may skip. */
  optional: string;
}

export const DEFAULT_PROGRESS_STEPS_LABELS: ProgressStepsLabels = {
  position: (step, total) => `Step ${step} of ${total}`,
  done: 'Done',
  error: 'Has a problem',
  optional: 'Optional',
};
