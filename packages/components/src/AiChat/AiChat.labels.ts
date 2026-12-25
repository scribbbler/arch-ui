export interface AiChatLabels {
  /** The button that shows when there is more below. */
  jumpToLatest: string;
}

export const DEFAULT_LABELS: AiChatLabels = {
  jumpToLatest: 'Jump to latest',
};

export interface AiStartLabels {
  /** Says in words that this is AI. */
  ai: string;
  /** Names the list of questions for screen readers. */
  suggestions: string;
}

export const DEFAULT_START_LABELS: AiStartLabels = {
  ai: 'AI',
  suggestions: 'Suggested questions',
};

export interface AiIntroLabels {
  ai: string;
  can: string;
  cannot: string;
  /** The button that closes the introduction. */
  done: string;
}

export const DEFAULT_INTRO_LABELS: AiIntroLabels = {
  ai: 'AI',
  can: 'It can',
  cannot: "It can't",
  done: 'Got it',
};

export interface AiLauncherLabels {
  ai: string;
}

export const DEFAULT_LAUNCHER_LABELS: AiLauncherLabels = {
  ai: 'AI',
};
