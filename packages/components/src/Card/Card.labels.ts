export interface CardLabels {
  /** Accessible name of the close button. */
  close: string;
  /** Accessible name of the play button. `name` is what the picture shows, or an empty text. */
  play: (name: string) => string;
}

export const DEFAULT_LABELS: CardLabels = {
  close: 'Close',
  play: (name) => (name ? `Play video: ${name}` : 'Play video'),
};
