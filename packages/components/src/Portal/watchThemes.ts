/**
 * Tells every Portal when a theme, accent or density changes on the page. One observer per
 * document does the work for all of them, and only while a Portal needs it.
 */

interface Watcher {
  observer: MutationObserver;
  listeners: Set<() => void>;
}

const watchers = new Map<Document, Watcher>();

/** Classes change all the time, but only `dark` sets a theme. */
const isThemeChange = ({ attributeName, oldValue, target }: MutationRecord) =>
  attributeName !== 'class' ||
  /(^|\s)dark(\s|$)/.test(oldValue ?? '') !== (target as Element).classList.contains('dark');

function createWatcher(page: Document): Watcher {
  const listeners = new Set<() => void>();
  const observer = new MutationObserver((records) => {
    if (records.some(isThemeChange)) listeners.forEach((listener) => listener());
  });
  observer.observe(page.documentElement, {
    subtree: true,
    attributeFilter: ['data-theme', 'data-accent', 'data-density', 'class'],
    attributeOldValue: true,
  });
  return { observer, listeners };
}

/** Calls `onChange` after a theme changes anywhere in the document. Returns a function that stops it. */
export function watchThemes(page: Document, onChange: () => void) {
  const watcher = watchers.get(page) ?? createWatcher(page);
  watchers.set(page, watcher);
  watcher.listeners.add(onChange);

  return () => {
    watcher.listeners.delete(onChange);
    if (watcher.listeners.size > 0) return;
    watcher.observer.disconnect();
    watchers.delete(page);
  };
}
