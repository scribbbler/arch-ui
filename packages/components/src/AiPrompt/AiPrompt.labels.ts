export interface AiPromptLabels {
  /** The name of the button with an arrow. */
  send: string;
  stop: string;
  /** Shown and said when people press Enter while an answer comes in. */
  wait: string;
}

export const DEFAULT_LABELS: AiPromptLabels = {
  send: 'Send',
  stop: 'Stop',
  wait: 'Wait for the answer, or press Stop.',
};

export interface AiSuggestionsLabels {
  /** Names the list for screen readers, if you don't give a label. */
  suggestions: string;
}

export const DEFAULT_SUGGESTIONS_LABELS: AiSuggestionsLabels = {
  suggestions: 'Suggested questions',
};
