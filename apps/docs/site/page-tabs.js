import OLD_COMPONENT_HEADINGS from './old-component-headings.js';
import OLD_HEADINGS from './old-headings.js';

/** The tabs of a component page, in this order. Other pages use the ones they need. */
const PAGE_TABS = [
  { value: 'usage', label: 'Usage' },
  { value: 'specs', label: 'Specs' },
  { value: 'content', label: 'Content' },
  { value: 'code', label: 'Code' },
  { value: 'changelog', label: 'Status & changelog' },
];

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

/**
 * The heading on this page for one in an address. An old "Pick a button" is under "Types" now.
 * `oldTab` is the tab in the address, and `pathname` says which page it is, such as
 * `/components/alert/`.
 */
function getHeadingId(id, oldTab, hasHeading, pathname = '') {
  const own = oldTab === 'build' ? OLD_CODE_HEADINGS[id] : undefined;
  const page = pathname.match(/\/components\/([^/]+)/)?.[1];
  const findOnPage = (name) => OLD_COMPONENT_HEADINGS[page]?.find(([old]) => old === name)?.slice(1) ?? [];
  const onPage = findOnPage(id);
  const wanted = [...(own ?? []), ...findOnPage(`${getTab(oldTab) ?? PAGE_TABS[0].value}/${id}`), id, ...onPage, ...(OLD_HEADINGS[id] ?? []), ...(id.startsWith('pick-') ? ['types'] : [])];
  return wanted.find(hasHeading) ?? id;
}

export { PAGE_TABS, getHeadingId, getTab };
