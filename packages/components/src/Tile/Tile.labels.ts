export interface TileLabels {
  /** Said to people who use a screen reader. */
  loading: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const DEFAULT_LABELS: TileLabels = {
  loading: 'Loading',
};
