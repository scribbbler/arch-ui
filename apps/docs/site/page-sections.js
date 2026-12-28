/**
 * The sections of decisions/0063-give-every-page-the-same-sections.md. Component pages move to them
 * one by one.
 */
import { readSections } from './page-text.js';

/** Big headings that only the new structure has. */
const NEW_SECTIONS =
  /^(Principles|Usage|Metrics|Type and color|Screen readers|Basic usage|Variants|Keyboard interaction|Accessibility implementation|Related tokens)$/;

/**
 * If a component page has moved. There is no list of them: one new section is enough, and then the
 * page has to follow all rules. When every page has moved, delete this, and what check-structure.js
 * asks of the others.
 */
const isMoved = (content) => readSections(content).some(({ level, title }) => level === 2 && NEW_SECTIONS.test(title));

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

export { SECTIONS, isMoved };
