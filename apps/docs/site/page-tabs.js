import OLD_HEADINGS from './old-headings.js';

/** All tabs, in this order. */
const PAGE_TABS = [
  { value: 'usage', label: 'Usage' },
  { value: 'specs', label: 'Specs' },
  { value: 'content', label: 'Content' },
  { value: 'tokens', label: 'Tokens' },
  { value: 'code', label: 'Code' },
  { value: 'changelog', label: 'Status & changelog' },
];

/**
 * The tabs of each kind of page (see getPageKind). A page without a kind uses the ones it needs, but
 * never Tokens. `mayMiss` are those that a page leaves out when it has nothing to put there.
 */
const TABS_OF = {
  component: { tabs: ['usage', 'specs', 'content', 'code', 'changelog'] },
  style: { tabs: ['usage', 'tokens', 'code', 'changelog'], mayMiss: ['code'] },
  article: { tabs: [] },
};

/** Links from before the five tabs, such as `?tab=build`. */
const OLD_TABS = { use: 'usage', build: 'code' };

/** Headings under "Build it" that had the same name as one under "Use it", or have it now. */
const OLD_CODE_HEADINGS = {
  accessibility: [
    'accessibility-implementation',
    'keyboard-and-screen-readers',
    'screen-readers',
    'contrast',
    'reduced-motion',
    'target-size',
    'semantics-and-contrast',
  ],
  sizes: ['compact-sizes'],
  states: ['states', 'colors'],
};

const getTab = (value) => OLD_TABS[value] ?? value;

/** The section with all the code on a page without tabs. */
const CODE_SECTION = 'code';

/**
 * On a page without tabs, what is under the heading "Code" counts as the tab Code, and the rest as
 * Usage. So links from when it had tabs still work. `ids` are the headings in the order of the page.
 */
const getPart = (id, ids) => (ids.includes(CODE_SECTION) && ids.indexOf(id) >= ids.indexOf(CODE_SECTION) ? 'code' : PAGE_TABS[0].value);

/**
 * The heading on this page for one in an address. An old "Pick a button" is under "Types" now.
 *
 * `oldTab` is the tab in the address. A link without one is a link to Usage. `onPage` has the old
 * headings of this page alone, from site/old-headings/<page>.json: `{ "add-an-icon": "iconography" }`.
 * With a tab, such as `usage/icons`, a line is only for a link to that tab. It then goes before a
 * heading that has the old name now. Without a tab, it is for when no heading has that name.
 * A line for all pages, from old-headings.js, never goes before a heading in the same tab. So a page
 * can have "Icons" in Usage again. `hasHeading` gets the name, and the tab when only that one counts.
 *
 * An old name can lead to another old one: when "Icons" becomes "Iconography", what led to "Icons"
 * goes on to "Iconography" by itself.
 */
function getHeadingId(id, oldTab, hasHeading, onPage = {}) {
  const tab = getTab(oldTab) ?? PAGE_TABS[0].value;
  const seen = new Set();
  const find = (name) => {
    if (!name || seen.has(name)) return undefined;
    seen.add(name);
    const isInTab = OLD_HEADINGS[`${tab}/${name}`] && hasHeading(name, tab);
    const inTab = [onPage[`${tab}/${name}`], ...(isInTab ? [name] : (OLD_HEADINGS[`${tab}/${name}`] ?? []))];
    const anywhere = [onPage[name], ...(OLD_HEADINGS[name] ?? []), name.startsWith('pick-') && 'types'];
    return findFirst(inTab) ?? (hasHeading(name) ? name : findFirst(anywhere));
  };
  const findFirst = (names) => {
    for (const name of names) {
      const found = find(name);
      if (found) return found;
    }
    return undefined;
  };
  return findFirst([...((oldTab === 'build' && OLD_CODE_HEADINGS[id]) || []), id]) ?? id;
}

export { CODE_SECTION, PAGE_TABS, TABS_OF, getHeadingId, getPart, getTab };
