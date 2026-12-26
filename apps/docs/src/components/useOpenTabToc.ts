import { useMemo } from 'react';
import { useLocation } from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { useDoc } from '@docusaurus/plugin-content-docs/client';

/** The headings for "On this page": those of the open tab, and those outside the tabs. */
export function useOpenTabToc() {
  const { toc, frontMatter } = useDoc();
  const { search } = useLocation();
  const isBrowser = useIsBrowser();
  const headings = (frontMatter as { tab_headings?: Record<string, string[]> }).tab_headings;

  return useMemo(() => {
    const tabs = Object.keys(headings ?? {});
    if (!headings || tabs.length < 2) return toc;
    const asked = isBrowser ? new URLSearchParams(search).get('tab') : null;
    const open = asked && tabs.includes(asked) ? asked : tabs[0];
    const closed = new Set(tabs.filter((tab) => tab !== open).flatMap((tab) => headings[tab]));
    return toc.filter(({ id }) => !closed.has(id));
  }, [headings, isBrowser, search, toc]);
}
