/**
 * Addresses of pages that moved or were joined with another one, and the page to open instead.
 * An address that has a page again is skipped, so an entry here never hides a page.
 */
export default {
  /* Get started */
  '/intro': 'get-started/welcome',
  '/foundations': 'foundations/color',
  '/foundations/faqs': 'get-started/questions',
  '/getting-started/installation': 'get-started/set-it-up',
  '/getting-started/theming': 'get-started/make-it-yours',
  '/getting-started/dark-mode': 'get-started/dark-mode',
  '/getting-started/rtl': 'get-started/right-to-left',
  '/getting-started/agent-usage': 'get-started/ai-agents',
  '/changelog': 'get-started/whats-new',
  '/components/changelog': 'get-started/whats-new',
  '/components/status': 'get-started/how-ready',

  /* Foundations */
  '/foundations/tokens': 'foundations/design-tokens',
  '/foundations/alt-text': 'foundations/alternative-text',
  '/foundations/a11y-first': 'foundations/accessibility',
  '/foundations/illicons': 'foundations/icons',

  /* Components with another name */
  '/components/check': 'components/checkbox',
  '/components/switch': 'components/toggle',
  '/components/placeholder': 'components/skeleton',
  '/components/modal-sheet': 'components/sheet',

  /* Patterns */
  '/patterns/data-tables': 'patterns/lots-of-data',
  '/patterns/error-handling': 'patterns/errors',
  '/patterns/loading-states': 'patterns/waiting',
};
