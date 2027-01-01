export interface SlideButtonLabels {
  /** Tells people who use a screen reader what to do. */
  hint: string;
  /** Shown and said after the first press. */
  pressAgain: string;
  /** Shown and said while the action runs. */
  loading: string;
  /** Shown and said when the action is finished. */
  done: string;
  /** Shown and said when the action did not work. */
  failed: string;
}

export const DEFAULT_SLIDE_BUTTON_LABELS: SlideButtonLabels = {
  hint: 'Press twice to confirm',
  pressAgain: 'Press again to confirm',
  loading: 'Just a moment',
  done: 'Done',
  failed: "That didn't work. Try again.",
};
