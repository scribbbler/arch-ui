export interface MenuLabels {
  /** The first item of a submenu on a phone. It goes back to the menu before it. */
  back: string;
  /** Shown when there are no items. A `Menu` shows nothing unless you set it. */
  empty: string;
  /** Name of the search field, and the words in it while it is empty. */
  search: string;
  /** Name of the button that empties the search. */
  clearSearch: string;
  /** Shown and said when nothing fits the search. */
  noResults: string;
  /** Said after a search, for people who use a screen reader. */
  results: (count: number) => string;
  /** Said after the name of a link that opens a new tab. */
  newTab: string;
  /** Shown when the mouse is on a handle, with `onReorder`. */
  reorder: string;
  /** Said when people press a handle. */
  pickedUp: (item: string) => string;
  /** Said when an item has a new place. */
  moved: (item: string, place: number, total: number) => string;
}

export const DEFAULT_MENU_LABELS: MenuLabels = {
  back: 'Back',
  empty: 'Nothing here',
  search: 'Search',
  clearSearch: 'Clear the search',
  noResults: 'Nothing found',
  results: (count) => (count === 1 ? '1 result' : `${count} results`),
  newTab: 'Opens in a new tab',
  reorder: 'Drag to move. Or press here, then press the new place.',
  pickedUp: (item) => `${item} picked up. Press the new place.`,
  moved: (item, place, total) => `${item} moved to ${place} of ${total}`,
};
