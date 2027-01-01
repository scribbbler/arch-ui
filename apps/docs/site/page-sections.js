/**
 * The sections of decisions/0063-give-every-page-the-same-sections.md and of
 * decisions/0066-give-foundations-and-patterns-the-same-sections.md.
 */
const CODE = [
  { title: 'Props', hasOwnTopics: true },
  { title: 'Basic usage', parts: ['How it works', 'Rules'], hasOwnTopics: true },
  { title: 'Variants', hasOwnTopics: true },
  { title: 'Keyboard interaction' },
  { title: 'Accessibility implementation' },
  { title: 'Related tokens' },
  { title: 'Known limits' },
];
const CHANGES = [{ title: 'Status' }, { title: 'Changelog' }];

/**
 * The sections of a component page, in order, for each tab. `parts` are the headings inside a section,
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
    { title: 'Best practices', hasOwnTopics: true },
    { title: 'Accessibility', hasOwnTopics: true },
    { title: 'Examples', parts: ['Narrow', 'Wide'], hasOwnTopics: true },
    { title: 'Related components' },
  ],
  specs: [
    { title: 'Metrics', parts: ['Sizes', 'Spacing', 'Corners'], hasOwnTopics: true },
    { title: 'Type and color', parts: ['Colors by state'], hasOwnTopics: true },
    { title: 'Screen readers' },
  ],
  code: CODE,
  changelog: CHANGES,
};

/** The same for a page of the group Styles, such as Color. It has Types for kinds, or Scale for steps. */
const STYLE_SECTIONS = {
  usage: [
    { title: 'Principles', hasOwnTopics: true },
    { title: 'Anatomy', hasOwnTopics: true },
    { title: 'Usage', hasOwnTopics: true },
    { title: 'Types', hasOwnTopics: true },
    { title: 'Scale', hasOwnTopics: true },
    { title: 'Best practices', hasOwnTopics: true },
    { title: 'Accessibility', hasOwnTopics: true },
  ],
  tokens: [
    { title: 'Primitive tokens', hasOwnTopics: true },
    { title: 'Semantic tokens', hasOwnTopics: true },
    { title: 'Component tokens', hasOwnTopics: true },
  ],
  code: CODE,
  changelog: CHANGES,
};

/**
 * A page without tabs starts with topics of its own, in the order people need them. These come last.
 * Everything with code is under "Code". A topic of its own there goes before "Known limits".
 */
const ARTICLE_ENDS = ['Best practices', 'Accessibility', 'Code'];
const ARTICLE_CODE = ['Basic usage', 'Rules', 'Variants', 'Keyboard interaction', 'Accessibility implementation'];
const ARTICLE_CODE_END = 'Known limits';

export { ARTICLE_CODE, ARTICLE_CODE_END, ARTICLE_ENDS, SECTIONS, STYLE_SECTIONS };
