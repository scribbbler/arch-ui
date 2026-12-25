export interface AiSourceLabels {
  /** Read by screen readers before the title of a chip. */
  source: string;
  /** Above the list. */
  sources: string;
  unavailable: string;
  /** Read by screen readers after a link that opens a new tab. */
  newTab: string;
  showPassage: string;
  hidePassage: string;
}

export const DEFAULT_LABELS: AiSourceLabels = {
  source: 'Source',
  sources: 'Sources',
  unavailable: 'No longer available',
  newTab: 'opens in a new tab',
  showPassage: 'Show the passage',
  hidePassage: 'Hide the passage',
};
