export interface PageControlLabels {
  /** Name of the row of dots. */
  pages: string;
  /** Name of one dot. */
  page: (page: number, pageCount: number) => string;
}

export const DEFAULT_LABELS: PageControlLabels = {
  pages: 'Page navigation',
  page: (page) => `Page ${page}`,
};
