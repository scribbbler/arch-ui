export interface LinkLabels {
  /** Added for screen readers when the link opens in a new tab. */
  opensInNewTab: string;
}

export const DEFAULT_LABELS: LinkLabels = {
  opensInNewTab: '(opens in new tab)',
};
