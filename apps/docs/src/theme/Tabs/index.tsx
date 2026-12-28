/**
 * The tabs of a page, such as "Usage" and "Code". Swizzled from @docusaurus/theme-classic, which has
 * no Space key, no link between a tab and its panel, and does not open the tab a heading is in.
 *
 * An address can open a tab (`?tab=code`), or a heading in it (`#props`). Links from
 * before the tabs and headings had these names still work, see site/page-tabs.js and the files of
 * single pages in site/old-headings.
 */
import React, { useEffect, useId, useRef, type ReactElement } from 'react';
import { useHistory, useLocation } from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import {
  sanitizeTabsChildren,
  useScrollPositionBlocker,
  useTabs,
  type TabItemProps,
} from '@docusaurus/theme-common/internal';
import type { Props } from '@theme/Tabs';
import { getHeadingId, getTab } from '../../../site/page-tabs';

const isWithHeading = (panel: HTMLElement, hash: string) => {
  const heading = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  return Boolean(heading) && panel.contains(heading as HTMLElement);
};

/** Is this heading on the page, or in this tab of it? */
const hasHeading = (id: string, tab?: string) => {
  const heading = document.getElementById(id);
  return Boolean(heading) && (!tab || heading?.closest<HTMLElement>('[data-tab]')?.dataset.tab === tab);
};

/** Turns an address from before into the one of now, such as `?tab=build#copy-this`. */
function useOldAddress(values: string[]) {
  const { hash, pathname, search } = useLocation();
  const { old_headings: oldHeadings } = useDoc().frontMatter as { old_headings?: Record<string, string> };
  const history = useHistory();
  const known = useRef(values);
  known.current = values;
  useEffect(() => {
    const query = new URLSearchParams(search);
    const asked = query.get('tab');
    const tab = asked && getTab(asked);
    if (tab && tab !== asked && known.current.includes(tab)) query.set('tab', tab);
    const id = hash && decodeURIComponent(hash.slice(1));
    const heading = id && getHeadingId(id, asked, hasHeading, oldHeadings);
    const next = { pathname, search: query.toString() && `?${query}`, hash: heading && `#${heading}` };
    if (query.get('tab') !== asked || heading !== id) history.replace(next);
  }, [hash, history, oldHeadings, pathname, search]);
}

function TabSet(props: Props) {
  const { selectedValue, selectValue, tabValues } = useTabs(props);
  const { blockElementScrollPositionUntilNextRender } = useScrollPositionBlocker();
  const { hash, pathname, search } = useLocation();
  const id = useId();
  const tabs = useRef(new Map<string, HTMLButtonElement | null>());
  const panels = useRef<HTMLDivElement>(null);
  const items = React.Children.toArray(props.children) as ReactElement<TabItemProps>[];

  /* A link to a heading in the other tab opens that tab, then goes to the heading. The address can
     also name a tab that the heading was in before. */
  const select = useRef(selectValue);
  select.current = selectValue;
  const askedTab = useRef<string | null>(null);
  askedTab.current = new URLSearchParams(search).get('tab');
  useOldAddress(tabValues.map(({ value }) => value));
  useEffect(() => {
    if (!hash || !panels.current) return undefined;
    const own = Array.from(panels.current.children) as HTMLElement[];
    const panel = own.find((candidate) => isWithHeading(candidate, hash));
    if (!panel?.dataset.tab) return undefined;
    const isInAnotherTab = askedTab.current !== null && getTab(askedTab.current) !== panel.dataset.tab;
    if (!panel.hidden && !isInAnotherTab) return undefined;
    select.current(panel.dataset.tab);
    const frame = requestAnimationFrame(() =>
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);

  /* On a phone the row can be wider than the screen. Only the row moves, not the page. */
  useEffect(() => {
    const tab = tabs.current.get(selectedValue);
    const row = tab?.parentElement;
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return;
    const [inside, around] = [tab.getBoundingClientRect(), row.getBoundingClientRect()];
    if (inside.left < around.left) row.scrollBy({ left: inside.left - around.left });
    if (inside.right > around.right) row.scrollBy({ left: inside.right - around.right });
  }, [selectedValue]);

  const open = (value: string) => {
    const tab = tabs.current.get(value);
    if (!tab || value === selectedValue) return;
    blockElementScrollPositionUntilNextRender(tab);
    selectValue(value);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const now = tabValues.findIndex(({ value }) => value === selectedValue);
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const last = tabValues.length - 1;
    const next = {
      [isRtl ? 'ArrowLeft' : 'ArrowRight']: now === last ? 0 : now + 1,
      [isRtl ? 'ArrowRight' : 'ArrowLeft']: now === 0 ? last : now - 1,
      Home: 0,
      End: last,
    }[event.key];
    const tab = next === undefined ? undefined : tabValues[next];
    if (!tab) return;
    event.preventDefault();
    open(tab.value);
    tabs.current.get(tab.value)?.focus();
  };

  return (
    <div className="docs-tabs">
      <div role="tablist" className="docs-tabs__list" onKeyDown={handleKeyDown}>
        {tabValues.map(({ value, label }) => (
          <button
            key={value}
            ref={(tab) => void tabs.current.set(value, tab)}
            type="button"
            role="tab"
            id={`${id}-${value}`}
            aria-controls={`${id}-${value}-panel`}
            aria-selected={value === selectedValue}
            tabIndex={value === selectedValue ? 0 : -1}
            className="docs-tabs__tab"
            onClick={() => open(value)}
          >
            {label ?? value}
          </button>
        ))}
      </div>
      <div ref={panels}>
        {items.map((item) => (
          <div
            key={item.props.value}
            role="tabpanel"
            className="docs-flow"
            id={`${id}-${item.props.value}-panel`}
            aria-labelledby={`${id}-${item.props.value}`}
            data-tab={item.props.value}
            hidden={item.props.value !== selectedValue}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Tabs(props: Props): ReactElement {
  /* The address can ask for a tab that the ready-made page doesn't show, so start again in the browser. */
  const isBrowser = useIsBrowser();
  return (
    <TabSet key={String(isBrowser)} {...props}>
      {sanitizeTabsChildren(props.children)}
    </TabSet>
  );
}
