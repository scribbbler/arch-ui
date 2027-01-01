import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from '@docusaurus/router';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import SiteSearch, { type SearchEntry } from '@site/src/components/SiteSearch';
import { onOpenSearch } from './openSearch';
import { Modal } from '../../../../../packages/components/src/Modal';

/**
 * The search button in the top menu, and the window it opens. The list of pages is a file of
 * this site. The browser gets it the first time someone searches, and does the searching.
 */
export default function SearchBar(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[]>();
  const fieldRef = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();

  const load = useCallback(() => {
    void import('@generated/super-ui-site/default/search.json').then(({ default: found }) =>
      setEntries(found as SearchEntry[]),
    );
  }, []);

  const open = useCallback(() => {
    load();
    setIsOpen(true);
  }, [load]);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(close, [close, pathname]);

  useEffect(() => onOpenSearch(open), [open]);

  /* Ctrl K, or Command K on a Mac. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      open();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="docs-search-button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={open}
        onPointerEnter={load}
      >
        <SearchIcon size={20} />
        <span className="docs-search-button__label">Search</span>
      </button>
      <Modal isOpen={isOpen} onClose={close} initialFocus={fieldRef}>
        <SiteSearch entries={entries} fieldRef={fieldRef} onClose={close} />
      </Modal>
    </>
  );
}
