/**
 * The component groups, in menu order. The menu, the group name above each title and the
 * Overview page all read this list. A group can hold smaller `groups`, after its own pages.
 *
 * A page that is in no group still shows up: `eyebrow` in its front matter can name a group.
 * Without that it goes under "More", and the build says so.
 */
const COMPONENT_GROUPS = [
  { label: 'Buttons', pages: ['button', 'button-dock', 'button-group', 'floating-button', 'sliding-button', 'timed-button'] },
  {
    label: 'Input and selection',
    pages: [
      'calendar',
      'country-picker',
      'date-picker',
      'duration-picker',
      'file-upload',
      'menu',
      'radio',
      'segmented-control',
      'slider',
      'star-rating',
      'stepper',
      'time-picker',
      'toggle',
    ],
    groups: [
      {
        label: 'Form fields',
        pages: [
          'checkbox',
          'combobox',
          'form-field',
          'input',
          'input-mask',
          'payment-card',
          'phone-input',
          'pin-code',
          'search-field',
          'select',
          'textarea',
        ],
      },
    ],
  },
  {
    label: 'Indicators and status',
    pages: ['badge', 'empty-state', 'progress-bar', 'progress-circle', 'progress-steps', 'skeleton', 'spinner', 'tag'],
  },
  {
    label: 'Content display',
    pages: ['accordion', 'avatar', 'carousel', 'draggable-list', 'list', 'list-item', 'section-heading', 'tile'],
  },
  {
    label: 'Messaging',
    pages: ['alert', 'announcer', 'banner', 'dialog', 'message-card', 'snackbar', 'system-banner', 'toast', 'tooltip', 'tour'],
  },
  {
    label: 'Containers and layout',
    pages: ['box', 'card', 'divider', 'drawer', 'grid', 'layout', 'modal', 'modal-full-screen', 'popover', 'sheet', 'stack'],
  },
  {
    label: 'Navigation',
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
  { label: 'Data and tables', pages: ['charts', 'data-table', 'long-list', 'table', 'table-data'] },
  { label: 'Maps', pages: ['location-dot', 'map-controls', 'map-labels', 'map-markers', 'map-routes'] },
  { label: 'AI', pages: ['ai-chat', 'ai-feedback', 'ai-message', 'ai-prompt', 'ai-source'] },
  { label: 'Developer tools', pages: ['accessibility-checker'] },
];

/** Every group in menu order, with the smaller ones after the one that holds them. */
const ALL_GROUPS = COMPONENT_GROUPS.flatMap((group) => [group, ...(group.groups ?? [])]);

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

/** The nearest group of a page. `hint` is what its own front matter says. */
function getGroupLabel(page, hint = '') {
  const listed = ALL_GROUPS.find(({ pages }) => pages.includes(page));
  const hinted = ALL_GROUPS.find(({ label }) => label.toLowerCase() === hint.toLowerCase());
  return (listed ?? hinted)?.label ?? 'More';
}

/** The groups of the pages under Foundations, in menu order. */
const FOUNDATION_GROUPS = [
  {
    label: 'Styles',
    pages: [
      'color',
      'typography',
      'spacing',
      'corner-radius',
      'border',
      'elevation',
      'see-through-surfaces',
      'layout-grids',
      'icons',
      'illustrations',
      'motion',
      'design-tokens',
    ],
  },
  { label: 'Content', pages: ['writing'] },
  { label: 'Accessibility', pages: ['accessibility', 'alternative-text', 'screen-readers', 'text-resizing'] },
];

/**
 * Which sections a page has, from its id, such as `foundations/color`:
 *
 * - `component`: five tabs
 * - `style`: a page of the group Styles, with the tabs Usage, Tokens, Code, and Status & changelog
 * - `article`: one page without tabs, for the other foundations and all patterns
 * - undefined: a page with sections of its own, such as those under Get started
 */
function getPageKind(id = '') {
  const [folder, page] = id.split('/');
  if (folder === 'components') return GUIDE_PAGES.includes(page) ? undefined : 'component';
  if (folder === 'patterns') return 'article';
  if (folder !== 'foundations') return undefined;
  return FOUNDATION_GROUPS[0].pages.includes(page) ? 'style' : 'article';
}

/** The group that holds this one, such as "Input and selection" for "Form fields". */
const getParentLabel = (label) => COMPONENT_GROUPS.find(({ groups }) => groups?.some((group) => group.label === label))?.label;

export { ALL_GROUPS, COMPONENT_GROUPS, FOUNDATION_GROUPS, GUIDE_PAGES, NOTHING_ELSE, getGroupLabel, getPageComponents, getPageKind, getParentLabel };
