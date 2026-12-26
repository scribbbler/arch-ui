/**
 * The component groups, in menu order. The menu, the group name above each title and the
 * All components page all read this list.
 *
 * A page that is in no group still shows up: `eyebrow` in its front matter can name a group.
 * Without that it goes under "More", and the build says so.
 */
const COMPONENT_GROUPS = [
  { label: 'Buttons', pages: ['button', 'button-dock', 'button-group', 'floating-button', 'sliding-button', 'timed-button'] },
  {
    label: 'Choices',
    pages: ['checkbox', 'radio', 'segmented-control', 'slider', 'star-rating', 'stepper', 'tile', 'toggle'],
  },
  {
    label: 'Form fields',
    pages: [
      'calendar',
      'combobox',
      'country-picker',
      'date-picker',
      'duration-picker',
      'file-upload',
      'form-field',
      'input',
      'payment-card',
      'phone-input',
      'pin-code',
      'search-field',
      'select',
      'textarea',
      'time-picker',
      'input-mask',
    ],
  },
  {
    label: 'Messages',
    pages: ['alert', 'announcer', 'banner', 'message-card', 'snackbar', 'system-banner', 'toast', 'tooltip', 'tour'],
  },
  {
    label: 'Progress and waiting',
    pages: ['empty-state', 'progress-bar', 'progress-circle', 'progress-steps', 'skeleton', 'spinner'],
  },
  {
    label: 'Content',
    pages: [
      'accordion',
      'avatar',
      'badge',
      'card',
      'carousel',
      'divider',
      'draggable-list',
      'list',
      'list-item',
      'section-heading',
      'tag',
    ],
  },
  { label: 'Panels', pages: ['dialog', 'drawer', 'menu', 'modal', 'modal-full-screen', 'popover', 'sheet'] },
  {
    label: 'Finding your way',
    pages: [
      'bottom-navigation',
      'breadcrumbs',
      'link',
      'mobile-header',
      'navigation-header',
      'page-controls',
      'pagination',
      'side-navigation',
      'tabs',
      'top-navigation',
      'tree-view',
    ],
  },
  { label: 'Page layout', pages: ['box', 'grid', 'layout', 'stack'] },
  { label: 'Tables and charts', pages: ['charts', 'data-table', 'long-list', 'table', 'table-data'] },
  { label: 'Maps', pages: ['location-dot', 'map-controls', 'map-labels', 'map-markers', 'map-routes'] },
  { label: 'AI', pages: ['ai-chat', 'ai-feedback', 'ai-message', 'ai-prompt', 'ai-source'] },
  { label: 'While you build', pages: ['accessibility-checker'] },
];

/** Pages in the components folder that help people choose, but show no component. */
const GUIDE_PAGES = ['index', 'which-one-do-i-need'];

/**
 * Pages where nothing else is a better choice, so they have no `instead`. Every other component
 * page needs one, and the build warns when it is missing.
 */
const NOTHING_ELSE = ['accessibility-checker', 'file-upload', 'form-field'];

/**
 * The code behind a page, when its folder isn't the name of the page in capitals.
 * The status, the test and the Storybook link come from the first one.
 */
const PAGE_COMPONENTS = {
  announcer: ['announcer'],
  'date-picker': ['Datepicker'],
  'draggable-list': ['DndList'],
  'form-field': ['FormControl'],
  'input-mask': ['input-mask'],
  'list-item': ['List'],
  'long-list': ['windowing'],
  'map-labels': ['MapLabel'],
  'map-markers': ['MapMarker', 'PlaceMarker'],
  'map-routes': ['MapRoute'],
  'modal-full-screen': ['Modal'],
  'navigation-header': ['HeaderNavigation'],
  'page-controls': ['PageControl'],
  'payment-card': ['PaymentCard', 'PaymentCardCode', 'PaymentCardExpiry'],
  'sliding-button': ['SlideButton'],
  stack: ['Stack', 'Inline'],
  'star-rating': ['Rating'],
  'table-data': ['table-data'],
  'time-picker': ['Timepicker'],
  'timed-button': ['ButtonTimed'],
  'top-navigation': ['AppNavBar'],
};

const toPascalCase = (page) => page.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase());

/** The folders in packages/components/src that a page is about. The first one matters most. */
const getPageComponents = (page) => PAGE_COMPONENTS[page] ?? [toPascalCase(page)];

/** The group of a page. `hint` is what its own front matter says. */
function getGroupLabel(page, hint = '') {
  const listed = COMPONENT_GROUPS.find(({ pages }) => pages.includes(page));
  const hinted = COMPONENT_GROUPS.find(({ label }) => label.toLowerCase() === hint.toLowerCase());
  return (listed ?? hinted)?.label ?? 'More';
}

export { COMPONENT_GROUPS, GUIDE_PAGES, NOTHING_ELSE, getGroupLabel, getPageComponents };
