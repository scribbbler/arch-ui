export interface BreadcrumbsWords {
  /** Name of the navigation. */
  ariaLabel: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const BREADCRUMBS_WORDS: BreadcrumbsWords = {
  ariaLabel: 'Breadcrumbs navigation',
};
