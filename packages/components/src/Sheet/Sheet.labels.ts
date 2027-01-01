export interface SheetLabels {
  /** Name of the close button. */
  close: string;
  /** Name of the back button. */
  back: string;
  /** Name of the handle, which changes the height when pressed. */
  resize: string;
  /** What a screen reader says after the height changed. */
  small: string;
  medium: string;
  large: string;
  xlarge: string;
  full: string;
  /** Name of the bar that shows how far along the steps people are. */
  progress: string;
  /** Says which step it is. */
  step: (step: number, stepCount: number) => string;
}

export const DEFAULT_LABELS: SheetLabels = {
  close: 'Close sheet',
  back: 'Back',
  resize: 'Resize',
  small: 'Small',
  medium: 'Half the screen',
  large: 'Nearly the whole screen',
  xlarge: 'Up to the top',
  full: 'The whole screen',
  progress: 'Progress',
  step: (step, stepCount) => `Step ${step} of ${stepCount}`,
};
