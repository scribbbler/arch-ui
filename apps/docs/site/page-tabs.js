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

/**
 * Headings that had another name, and the first of these that is on the page now. An old heading
 * such as "Pick a button" is under "Types" now, see `getHeadingId`.
 */
const OLD_HEADINGS = {
  'when-something-else-fits-better': ['when-to-use-something-else'],
  'pick-it-when': ['when-to-use'],
  'when-to-use-it': ['when-to-use'],
  'make-it-helpful': ['behavior'],
  'watch-out-for': ['best-practices'],
  'make-it-work-for-everyone': ['accessibility'],
  'choose-the-words': ['content-guidelines'],
  'copy-this': ['quick-start'],
  names: ['props'],
  limits: ['known-limits'],
  'release-notes': ['changelog'],
};
const OLD_CODE_HEADINGS = { accessibility: ['keyboard-and-screen-readers', 'accessibility'], states: ['states', 'colors'] };

const getTab = (value) => OLD_TABS[value] ?? value;

/** The heading on this page for one in an address, which can be an old one. */
function getHeadingId(id, oldTab, hasHeading) {
  const own = oldTab === 'build' ? OLD_CODE_HEADINGS[id] : undefined;
  const wanted = [...(own ?? []), id, ...(OLD_HEADINGS[id] ?? []), ...(id.startsWith('pick-') ? ['types'] : [])];
  return wanted.find(hasHeading) ?? id;
}

export { PAGE_TABS, getHeadingId, getTab };
