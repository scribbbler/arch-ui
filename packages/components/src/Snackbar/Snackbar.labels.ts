export interface SnackbarProviderLabels {
  /** Names the place where the snackbars show, for people who use a screen reader. */
  notifications: string;
}

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const DEFAULT_SNACKBAR_PROVIDER_LABELS: SnackbarProviderLabels = {
  notifications: 'Notifications',
};
