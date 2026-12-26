import { useMemo } from 'react';
import { useLocation } from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { getTab } from '../../site/page-tabs';
import { useDoc } from '@docusaurus/plugin-content-docs/client';

interface PageHeadings {
  tabs: string[];
  headings: { id: string; value: string; level: number; tab?: string }[];
}

/* Docusaurus reads the names in "On this page" as HTML. */
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * The headings for "On this page": those of the open tab, and those outside the tabs. The list
 * comes from site/page-text.js, because Docusaurus misses the headings written as `<h2>`.
 */
export function useOpenTabToc() {
  const { toc, frontMatter } = useDoc();
  const { search } = useLocation();
  const isBrowser = useIsBrowser();
  const page = (frontMatter as { page_headings?: PageHeadings }).page_headings;

  return useMemo(() => {
    if (!page) return toc;
    const asked = isBrowser ? new URLSearchParams(search).get('tab') : null;
    const tab = asked && getTab(asked);
    const open = tab && page.tabs.includes(tab) ? tab : page.tabs[0];
    return page.headings
      .filter(({ level, tab }) => level > 1 && (!tab || tab === open))
      .map(
        ({ id, value, level }) =>
          toc.find((entry) => entry.id === id) ?? { id, value: escapeHtml(value), level },
      );
  }, [isBrowser, page, search, toc]);
}
