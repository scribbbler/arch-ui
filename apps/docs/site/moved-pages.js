/**
 * The component pages that have the structure of decisions/0063-give-every-page-the-same-sections.md.
 * Add a page here when you move it. The checks then ask for the new sections there. When every page
 * is on the list, delete it, and what check-structure.js asks of the others.
 */
const MOVED_PAGES = ['button', 'select'];

/**
 * The sections of a moved page, in order, for each tab. `parts` are the headings inside a section,
 * in order too. With `hasOwnTopics` a section can have more of them, after the ones that are
 * listed. A page leaves out what it has nothing to say about. The tab Content has a section for
 * each thing people write, so its headings are free.
 */
const SECTIONS = {
  usage: [
    { title: 'Principles', hasOwnTopics: true },
    { title: 'Anatomy', parts: ['Iconography', 'Shape'] },
    { title: 'Usage', parts: ['Types', 'When to use', 'When to use something else', 'Use cases'] },
    {
      title: 'Behavior',
      parts: ['States', 'Loading', 'Width', 'Wrapping and truncation', 'Touch targets', 'Motion', 'Breakpoints'],
      hasOwnTopics: true,
    },
    { title: 'Best practices' },
    { title: 'Accessibility', hasOwnTopics: true },
    { title: 'Examples', parts: ['Narrow', 'Wide'], hasOwnTopics: true },
    { title: 'Related components' },
  ],
  specs: [
    { title: 'Metrics', parts: ['Sizes', 'Spacing', 'Corners'], hasOwnTopics: true },
    { title: 'Type and color', parts: ['Colors by state'], hasOwnTopics: true },
    { title: 'Screen readers' },
  ],
  code: [
    { title: 'Props', hasOwnTopics: true },
    { title: 'Basic usage', parts: ['How it works', 'Rules'], hasOwnTopics: true },
    { title: 'Variants', hasOwnTopics: true },
    { title: 'Keyboard interaction' },
    { title: 'Accessibility implementation' },
    { title: 'Related tokens' },
    { title: 'Known limits' },
  ],
  changelog: [{ title: 'Status' }, { title: 'Changelog' }],
};

export { MOVED_PAGES, SECTIONS };
