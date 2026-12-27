/**
 * Headings of the component pages from before the standard names, and where they are now, as
 * `old>new`. They were matched by their place on the page. See old-headings.js for those that
 * many pages share. With a tab, such as `usage/icons>iconography`, it is only for a link to that
 * tab, as another tab has a heading with the old name now. A link without a tab is one to Usage.
 */
const PAGES = {
  'accessibility-checker': `
    move-it-out-of-the-way>position start-at-the-top>order-of-results open-things-up>hidden-content
    what-it-tells-you>anatomy-of-a-result what-it-cant-tell-you>limits-of-automatic-checks`,
  accordion: `
    let-people-compare>several-open-sections offer-open-all>open-all open-the-most-useful-one>open-by-default`,
  'ai-chat': `
    give-people-a-way-in>launcher introduce-it-once>intro`,
  'ai-feedback': `
    only-the-thumbs>thumbs a-chosen-thumb>selected-state`,
  'ai-message': `
    waiting>thinking-and-streaming something-went-wrong>failed it-isnt-sure>unsure it-cant-help>cant-help
    label-other-things-that-ai-made>ai-label`,
  'ai-prompt': `
    let-people-stop>stop suggest-a-first-question>suggestions-as-a-list
    suggest-what-to-ask-next>suggestions-in-a-row`,
  'ai-source': `
    show-the-words-that-count>passages a-source-that-is-gone>missing-source a-link-in-an-answer>links-in-an-answer`,
  alert: `
    soft-or-strong>emphasis say-what-to-do-next>actions keep-it-close>placement`,
  avatar: `
    tell-people-apart>colors`,
  badge: `
    cut-large-numbers>large-numbers put-it-where-it-fits>placement take-it-away>removal`,
  banner: `
    soft-or-strong>emphasis add-something-to-do>actions show-a-picture>picture`,
  'bottom-navigation': `
    pick-a-number-of-places>number-of-places`,
  box: `
    use-more-space-on-a-wide-screen>responsive-spacing keep-lines-short>maximum-width`,
  breadcrumbs: `
    put-it-above-the-title>placement show-the-place-not-the-history>place-not-history
    use-the-names-of-the-pages>names leave-a-link-out-when-there-is-no-page>levels-without-a-page
    let-a-list-go-on-below>trailing-separator`,
  'button-dock': `
    add-a-note>note offer-a-way-out>secondary-button offer-more-than-two-things>several-buttons
    pick-a-place>placement`,
  'button-group': `
    turn-off-one-choice>disabled-option fit-a-phone>small-screens`,
  button: `
    for-things-that-are-hard-to-undo>danger-types show-that-something-is-happening>loading add-an-icon>iconography
    fill-a-narrow-space>width let-people-switch-something-on>on-and-off put-it-on-a-photo>on-a-photo
    give-one-button-an-accent>accent use-a-color-of-your-own>custom-colors
    usage/icons>iconography full-width>width shapes>corners colors>type-and-color primary-by-state>colors-by-state
    choose-the-words>labels content-guidelines>labels code/examples>variants icons-1>with-an-icon
    full-width-1>full-width-button on-and-off-1>toggle-button accent-1>accent-color
    with-label>anatomy icon-only>anatomy`,
  calendar: `
    block-days-that-are-full>blocked-days mark-days>marked-days choose-from-one-day-to-another>range
    offer-quick-choices>quick-choices`,
  card: `
    where-the-picture-goes>picture-placement put-your-own-color-on-one-card>custom-colors
    keep-the-best-part-of-the-picture>picture-cropping`,
  carousel: `
    one-at-a-time>full own-width>auto`,
  charts: `
    scatter-or-bubbles>scatter-chart waterfall>waterfall-chart treemap>treemap-chart flow-chart>sankey-chart
    ranking>ranking-chart which-chart-should-i-use>when-to-use bars>bar-chart lines>line-chart areas>area-chart
    donut-or-pie>pie-chart`,
  checkbox: `
    tick-everything-at-once>select-all say-what-is-wrong>error ask-for-one-thing>single-checkbox`,
  combobox: `
    help-people-tell-things-apart>groups-pictures-and-second-lines let-people-pick-several>multiple-selection
    let-people-add-their-own>custom-options say-when-the-list-is-still-coming>loading
    give-it-more-room-on-a-phone>small-screens`,
  'country-picker': `
    start-with-the-likely-one>default-country show-only-where-you-go>limited-list speak-their-language>language`,
  'data-table': `
    say-why-its-empty>empty-state pages-or-scrolling>pagination with-a-server>server-data
    turn-on-what-people-need>features filter-in-more-ways>filters select-and-act>selection-and-actions
    wide-tables>column-width thousands-of-rows>many-rows dozens-of-columns>many-columns the-table>table
    find-rows>search-and-filters select-and-act-1>selection-and-actions-1 pages-and-loading>pagination-and-loading
    a-column>column`,
  'date-picker': `
    let-people-type>typing ask-for-a-start-and-an-end>range add-a-time>date-and-time spin-a-wheel>wheel
    wait-for-apply>apply-button change-only-one-date>locked-date speak-their-language>language`,
  dialog: `
    ask-from-the-corner>corner-placement keep-the-page-in-view>top-and-bottom-placement
    add-an-icon-or-a-picture>icons-and-pictures`,
  divider: `
    upright>vertical`,
  'draggable-list': `
    add-buttons-to-move-rows>move-buttons save-right-away>saving let-people-undo>undo`,
  'duration-picker': `
    ask-for-the-right-parts>units start-with-the-usual-length>default-length speak-their-language>language`,
  'empty-state': `
    nothing-found>not-found something-went-wrong>error fit-a-small-space>small-size
    wait-before-you-say-its-empty>loading`,
  'file-upload': `
    say-what-fits-before-people-choose>limits show-how-each-file-is-doing>file-status
    show-large-pictures>grid-and-compact-layouts ask-for-one-file>single-file
    show-files-that-cant-be-changed>read-only`,
  'floating-button': `
    show-the-words>label let-a-picture-show-through>see-through`,
  'form-field': `
    say-which-fields-people-can-skip>required-and-optional say-what-went-wrong-or-right>error-and-success
    show-how-much-room-is-left>character-counter join-fields-that-make-one-answer>joined-fields
    show-what-cant-be-changed>read-only-and-disabled`,
  grid: `
    give-the-main-thing-more-room>column-span line-things-up>alignment keep-the-last-row-tidy>last-row`,
  input: `
    let-people-start-over>clear-button let-people-check-their-password>password
    show-that-youre-looking-something-up>loading add-a-hint-of-what-goes-in>leading-and-trailing-content
    leading-content>anatomy trailing-content>anatomy`,
  layout: `
    make-room-on-a-phone>small-screens pick-the-margins>margins`,
  link: `
    say-where-it-goes>link-text warn-people-about-a-new-tab>new-tab`,
  'list-item': `
    let-people-press-the-whole-row>controls add-up-to-two-buttons>actions say-why-a-row-is-off>disabled
    parts-of-a-row>anatomy`,
  list: `
    while-it-loads>loading when-its-empty>empty-state`,
  'map-labels': `
    point-at-the-exact-spot>spot-size-and-color`,
  'map-markers': `
    when-there-are-many-places>dots put-something-in-it>content-of-a-marker give-it-your-own-look>custom-colors
    let-people-move-it>draggable-marker
    marker>anatomy place-marker>anatomy`,
  menu: `
    turn-things-on-or-choose-one>checkbox-and-radio-items put-related-actions-together>groups
    put-danger-last>danger-items let-people-go-somewhere>links add-a-search-to-a-long-menu>search
    let-people-choose-the-order>reordering use-submenus-with-care>submenus
    add-a-little-extra>icons-badges-and-shortcuts`,
  'message-card': `
    say-what-happened-first>heading-and-text press-anywhere>clickable let-people-put-it-away>close-button
    use-your-own-colors-for-a-big-moment>custom-colors`,
  modal: `
    dont-let-work-get-lost>unsaved-changes let-people-look-at-the-page>non-blocking`,
  'navigation-header': `
    let-the-name-go-home>home-link keep-it-the-same>consistency`,
  'payment-card': `
    join-the-three-fields>joined-fields say-what-to-do-when-a-card-is-refused>declined-card
    hold-still-while-the-payment-is-on-its-way>loading`,
  'phone-input': `
    start-with-the-right-country>default-country show-only-the-countries-you-work-in>limited-list
    speak-their-language>language`,
  'pin-code': `
    check-it-when-the-last-digit-is-in>automatic-check help-when-no-code-arrives>new-code`,
  popover: `
    let-people-see-what-changes>non-blocking give-it-a-way-out>done-button`,
  'progress-bar': `
    say-what-is-happening>label help-when-it-fails>failed warn-in-time>warning
    keep-it-readable-on-a-picture>on-a-photo`,
  'progress-circle': `
    say-how-it-ended>done-and-failed name-it>label give-people-more-time>more-time put-it-on-a-photo>on-a-photo
    warn-in-time>warning`,
  'progress-steps': `
    put-the-work-in-the-step>content-in-a-step show-problems>failed-step`,
  radio: `
    say-what-is-wrong>error explain-an-option>description`,
  'search-field': `
    show-results-while-people-type>results-while-typing wait-for-enter-when-a-search-takes-time>slow-searches
    keep-the-words>saved-search`,
  'section-heading': `
    add-a-second-line>description offer-one-thing-to-do>action keep-the-place-while-it-loads>loading`,
  select: `
    put-a-long-list-in-groups>groups start-with-the-likely-answer>default-answer
    show-whats-already-decided>states read-only>states choose-the-words>labels content-guidelines>labels`,
  sheet: `
    on-a-wide-screen>wide-screens go-through-a-few-steps>steps take-the-whole-screen>full-height
    leave-the-page-free>non-blocking dont-let-work-get-lost>unsaved-changes`,
  skeleton: `
    copy-the-real-thing>shapes-and-sizes keep-it-simple>level-of-detail`,
  slider: `
    show-the-number>value say-what-each-end-means>end-labels mark-the-places-that-matter>marks
    ask-for-a-lowest-and-a-highest>range`,
  'sliding-button': `
    let-people-press-instead>pressing-instead-of-sliding show-how-it-went>loading-done-and-failed`,
  snackbar: `
    offer-a-way-back>undo show-how-far-it-is>progress`,
  spinner: `
    put-words-next-to-it>label use-one>one-for-each-section`,
  stack: `
    change-with-the-screen>responsive-direction show-what-belongs-together>grouping`,
  'star-rating': `
    say-what-people-rate>question show-how-many-people-voted>number-of-votes`,
  stepper: `
    let-people-type>typing write-the-value-the-way-people-say-it>value-format
    start-with-the-most-common-number>default-number`,
  'system-banner': `
    soft-or-strong>emphasis one-place-to-go>link-and-actions say-when-its-over>after-the-problem`,
  'table-data': `
    a-column>column what-it-returns>return-value what-it-does>features`,
  table: `
    everywhere>grid let-people-sort>sorting let-people-filter-a-column>column-filter
    say-when-rows-are-on-their-way>loading say-why-there-are-none>empty-state its-parts>parts`,
  tabs: `
    say-a-little-more>descriptions-and-badges keep-a-button-at-hand>action`,
  tag: `
    filter-a-list>filter keep-filters-on-one-line>overflow let-people-take-tags-away>removable
    on-a-photo-or-a-map>on-a-photo
    to-show>anatomy to-remove>anatomy`,
  textarea: `
    make-room-for-the-answer>height let-people-start-over>clear-button say-when-theres-a-limit>character-limit`,
  tile: `
    let-people-pick-several>multiple-selection say-what-is-wrong>error lead-with-a-picture>pictures
    add-a-hint-at-the-end>end-icon-or-tag use-it-as-a-shortcut>shortcut`,
  'time-picker': `
    let-people-type>typing offer-only-times-that-work>first-and-last-time show-how-long-it-takes>length-of-time
    use-the-wheel-of-the-phone>device-control spin-a-wheel>wheel ask-for-a-time-zone>time-zone`,
  'timed-button': `
    offer-more-time>more-time pause-it>pause`,
  toast: `
    follow-one-task-with-one-toast>updates let-problems-stay>errors`,
  toggle: `
    line-up-a-list-of-settings>list-of-settings show-the-state-with-an-icon>icons`,
  tooltip: `
    say-what-isnt-there-yet>useful-text point-at-one-of-many>arrow show-something-new>new-features`,
  'top-navigation': `
    pick-what-goes-in-the-bar>parts`,
  tour: `
    give-one-tip>single-tip block-the-page-only-when-you-must>blocking pick-a-good-moment>timing
    remember-the-answer>finished-and-skipped-tours`,
  'tree-view': `
    show-how-deep-people-are>guide-lines put-a-button-in-the-row>row-actions open-the-right-branch>open-branches`,
};

/** `{ button: [['add-an-icon', 'icons']] }` */
const OLD_COMPONENT_HEADINGS = Object.fromEntries(
  Object.entries(PAGES).map(([page, text]) => [page, text.trim().split(/\s+/).map((pair) => pair.split('>'))]),
);

export default OLD_COMPONENT_HEADINGS;
