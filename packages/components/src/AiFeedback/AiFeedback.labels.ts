export interface AiFeedbackLabels {
  /** The words next to the thumbs. */
  question: string;
  up: string;
  down: string;
  /** Above the comment box, after thumbs up. */
  commentUp: string;
  /** Above the comment box, after thumbs down. */
  commentDown: string;
  /** Said by screen readers when the comment box opens. */
  commentPossible: string;
  send: string;
  cancel: string;
  thanks: string;
}

export const DEFAULT_LABELS: AiFeedbackLabels = {
  question: 'Did this help?',
  up: 'Yes, it helped',
  down: "No, it didn't help",
  commentUp: 'What helped? (optional)',
  commentDown: 'What was wrong? (optional)',
  commentPossible: 'You can add a comment after the thumbs.',
  send: 'Send comment',
  cancel: 'No comment',
  thanks: 'Thank you',
};
