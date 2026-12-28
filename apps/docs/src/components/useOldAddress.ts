import { useEffect } from 'react';
import { useHistory, useLocation } from '@docusaurus/router';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import { CODE_SECTION, getHeadingId, getPart, getTab } from '../../site/page-tabs';

interface PageData {
  old_headings?: Record<string, string>;
  page_headings?: { tabs: string[]; headings: { id: string }[] };
}

/**
 * Turns an address from before into the one of now, such as `?tab=build#copy-this`. A page that has
 * no tabs any more also forgets the tab, and `?tab=code` goes to its section with code.
 *
 * Tabs and pages without tabs both call this, and only one of them does something.
 */
export function useOldAddress(isInTabs: boolean): void {
  const { hash, pathname, search } = useLocation();
  const { old_headings: oldHeadings, page_headings: page } = useDoc().frontMatter as PageData;
  const history = useHistory();

  useEffect(() => {
    const tabs = page?.tabs ?? [];
    if (isInTabs !== tabs.length > 0) return;
    const ids = page?.headings.map(({ id }) => id) ?? [];
    /** Is this heading on the page, or in this tab of it? */
    const hasHeading = (id: string, only?: string) => {
      const heading = document.getElementById(id);
      if (!heading || !only) return Boolean(heading);
      return (tabs.length ? heading.closest<HTMLElement>('[data-tab]')?.dataset.tab : getPart(id, ids)) === only;
    };

    const query = new URLSearchParams(search);
    const asked = query.get('tab');
    const tab = asked && getTab(asked);
    if (tab && !tabs.length) query.delete('tab');
    else if (tab && tabs.includes(tab)) query.set('tab', tab);
    const id = hash && decodeURIComponent(hash.slice(1));
    const isOnlyCode = !id && !tabs.length && tab === 'code' && hasHeading(CODE_SECTION);
    const heading = isOnlyCode ? CODE_SECTION : id && getHeadingId(id, asked, hasHeading, oldHeadings);
    const next = { pathname, search: query.toString() && `?${query}`, hash: heading && `#${heading}` };
    if (query.get('tab') !== asked || heading !== id) history.replace(next);
  }, [hash, history, isInTabs, oldHeadings, page, pathname, search]);
}
