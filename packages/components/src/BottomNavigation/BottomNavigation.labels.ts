export interface BottomNavigationLabels {
  /** Name of the navigation. */
  navigation: string;
  /** The last place, when there are more items than fit. Also the title of its sheet. */
  more: string;
  /** Name of the close button of that sheet. */
  close: string;
  /** What a screen reader says for a dot. */
  isNew: string;
}

export const DEFAULT_LABELS: BottomNavigationLabels = {
  navigation: 'Bottom navigation',
  more: 'More',
  close: 'Close',
  isNew: 'something new',
};
