export interface TourLabels {
  /** Where people are, such as "2 of 4". Not shown when there is one step. */
  count: (step: number, total: number) => string;
  back: string;
  next: string;
  /** The button on the last step. */
  done: string;
  /** The name of the button with a cross, when there are several steps. */
  skip: string;
  /** The name of the button with a cross, when there is one step. */
  close: string;
  /** The checkbox. */
  dontShowAgain: string;
}

export const DEFAULT_TOUR_LABELS: TourLabels = {
  count: (step, total) => `${step} of ${total}`,
  back: 'Back',
  next: 'Next',
  done: 'Got it',
  skip: 'Skip the tour',
  close: 'Close',
  dontShowAgain: "Don't show again",
};
