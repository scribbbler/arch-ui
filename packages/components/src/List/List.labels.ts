export interface ListLabels {
  /** Read by screen readers, once, while the rows are loading. */
  loading: string;
}

export const DEFAULT_LABELS: ListLabels = {
  loading: 'Loading',
};
