const OPEN_SEARCH = 'docs-open-search';

/** Opens the search from anywhere on the site. */
export const openSearch = () => document.dispatchEvent(new Event(OPEN_SEARCH));

/** Runs `open` when something asks for the search. Returns a function that stops it. */
export function onOpenSearch(open: () => void) {
  document.addEventListener(OPEN_SEARCH, open);
  return () => document.removeEventListener(OPEN_SEARCH, open);
}
