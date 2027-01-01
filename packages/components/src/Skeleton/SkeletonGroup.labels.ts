export interface SkeletonGroupLabels {
  loading: string;
  loaded: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const DEFAULT_LABELS: SkeletonGroupLabels = {
  loading: 'Loading',
  loaded: 'Loaded',
};
