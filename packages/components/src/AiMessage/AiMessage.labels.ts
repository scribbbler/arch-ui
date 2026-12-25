export interface AiMessageLabels {
  /** The label of everything that AI wrote. */
  ai: string;
  /** The name of the assistant, if you don't give one. */
  answer: string;
  /** Who wrote the question. Read by screen readers, if you don't give a name. */
  you: string;
  sending: string;
  /** Before the first word. Also said by screen readers. */
  working: string;
  /** While the words come in. */
  writing: string;
  stopped: string;
  failed: string;
  /** The message of a person that could not be sent. */
  notSent: string;
  unsure: string;
  cannotHelp: string;
  retry: string;
  /** What screen readers say when an answer is finished. */
  finished: (text: string) => string;
}

export const DEFAULT_LABELS: AiMessageLabels = {
  ai: 'AI',
  answer: 'Answer',
  you: 'You',
  sending: 'Sending',
  working: 'Working on it',
  writing: 'Writing',
  stopped: 'Stopped',
  failed: 'Something went wrong, so there is no full answer.',
  notSent: 'Not sent',
  unsure: 'This may be wrong. Check it before you use it.',
  cannotHelp: "I can't help with that.",
  retry: 'Try again',
  finished: (text) => `AI answer: ${text}`,
};
