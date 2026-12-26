import type { Result } from 'axe-core';

/* Our own words for each rule. The ids are those of axe-core, but the texts are not. */

export interface RuleWords {
  problem: string;
  /** Who has trouble with it. */
  who: string;
  fix: string;
  /** Code that shows the fix. */
  example?: string;
  /** What the hard words in it mean. */
  hints: string[];
}

const PEOPLE = {
  s: 'listen to the page with a screen reader',
  k: 'use only a keyboard',
  v: 'control it with their voice',
  l: "don't see well",
  b: "can't tell some colors apart",
  c: 'get distracted, or need more time to read',
  m: "can't press or type exactly",
  d: "can't hear",
};

type Person = keyof typeof PEOPLE;

/** Who it is for, one letter each, then the problem and the fix. */
export const WORDS: Record<string, [who: string, problem: string, fix: string]> = {
  accesskeys: ['sk', 'Two elements have the same shortcut key.', 'Give each accesskey its own letter, or remove it.'],
  'area-alt': ['s', 'A part of a picture that people can press has no name.', 'Add an alt to each area that says where it goes.'],
  'aria-allowed-attr': ['s', 'An element has an ARIA attribute that doesn\'t belong to its role.', 'Remove the attribute, or use the right role.'],
  'aria-allowed-role': ['s', 'An element has a role that doesn\'t fit it.', 'Remove the role, or use another element.'],
  'aria-braille-equivalent': ['s', 'There are words for braille, but none for speech.', 'Add an aria-label or text next to the braille words.'],
  'aria-command-name': ['sv', 'A button, link or menu item has no words.', 'Write text in it, or add an aria-label that says what it does.'],
  'aria-conditional-attr': ['s', 'An ARIA attribute doesn\'t work on this kind of element.', 'Use the element\'s own attribute, such as checked, instead.'],
  'aria-deprecated-role': ['s', 'An element has an outdated role.', 'Use a current role, or a plain HTML element.'],
  'aria-dialog-name': ['s', 'A dialog has no name.', 'Point aria-labelledby at its heading, or add an aria-label.'],
  'aria-hidden-body': ['s', 'The whole page is hidden from screen readers.', 'Remove aria-hidden from the body.'],
  'aria-hidden-focus': ['sk', 'People can reach something with the keyboard that screen readers can\'t see.', 'Take it out of the Tab order, or remove aria-hidden.'],
  'aria-input-field-name': ['sv', 'A field has no label, so nobody hears what to fill in.', 'Add a label that people can see, and connect it to the field.'],
  'aria-meter-name': ['s', 'A meter has no name.', 'Add an aria-label that says what it measures.'],
  'aria-progressbar-name': ['s', 'A progress bar has no name.', 'Add an aria-label that says what is loading.'],
  'aria-prohibited-attr': ['s', 'An element has an ARIA attribute that isn\'t allowed on it. Screen readers skip it.', 'Remove it, or give the element a role that takes a name.'],
  'aria-required-attr': ['s', 'An element has a role, but not the attribute that goes with it.', 'Add the attribute, such as aria-checked for a checkbox.'],
  'aria-required-children': ['s', 'An element has a role, but not the parts that must be inside.', 'Put the right parts in it, such as options in a list box.'],
  'aria-required-parent': ['s', 'An element is outside the group it belongs to.', 'Put it in the right parent, such as a tab in a tab list.'],
  'aria-roles': ['s', 'A role doesn\'t exist.', 'Fix the spelling, or use a plain HTML element.'],
  'aria-text': ['sk', 'Something with the role "text" has a button or link inside.', 'Remove the role, or move the button out.'],
  'aria-toggle-field-name': ['sv', 'A checkbox, radio button or switch has no label.', 'Put it in a label with text, or add an aria-label.'],
  'aria-tooltip-name': ['s', 'A tooltip has no words.', 'Write text in it.'],
  'aria-treeitem-name': ['s', 'An item of a tree has no name.', 'Write text in it, or add an aria-label.'],
  'aria-valid-attr-value': ['s', 'An ARIA attribute has a value that doesn\'t work.', 'Check the value. If it is an id, check that the element is on the page.'],
  'aria-valid-attr': ['s', 'An ARIA attribute doesn\'t exist.', 'Fix the spelling.'],
  'autocomplete-valid': ['cm', 'The browser can\'t fill in a field, because its autocomplete value doesn\'t exist.', 'Use a standard value, such as email or given-name.'],
  'avoid-inline-spacing': ['lc', 'People can\'t change the space between letters, words or lines.', 'Remove !important from the spacing in the style attribute.'],
  blink: ['c', 'Text blinks.', 'Remove the blink element.'],
  'button-name': ['sv', 'A button has no words, so nobody hears what it does.', 'Write text in it. If it only has an icon, add an aria-label that says what it does.'],
  bypass: ['k', 'People can\'t jump over the menu to the main content.', 'Put the main content in a main element, and add a link to it at the top of the page.'],
  'color-contrast': ['l', 'Text is hard to read on its background.', 'Make the text darker or the background lighter. On a dark background, do the opposite.'],
  'definition-list': ['s', 'A description list has the wrong parts inside.', 'Put only dt and dd, or div around them, in a dl.'],
  dlitem: ['s', 'A term or description is outside its list.', 'Put dt and dd in a dl.'],
  'document-title': ['sc', 'The page has no title.', 'Add a title that says what the page is about. It shows in the browser tab.'],
  'duplicate-id-aria': ['s', 'Two elements share an id that a label or description points to.', 'Give each its own id. In React, use useId.'],
  'empty-heading': ['s', 'A heading is empty.', 'Write text in it, or remove it.'],
  'empty-table-header': ['s', 'A table header is empty.', 'Write what the column or row is about, or use a td.'],
  'form-field-multiple-labels': ['sv', 'A field has more than one label.', 'Keep one label, and connect the rest with aria-describedby.'],
  'frame-focusable-content': ['k', 'People can\'t reach what is in a frame with the keyboard.', 'Remove tabindex="-1" from the frame.'],
  'frame-tested': ['s', 'A frame wasn\'t checked.', 'Open the page in the frame, and check it there.'],
  'frame-title-unique': ['s', 'Two frames have the same title but show different things.', 'Give each its own title.'],
  'frame-title': ['s', 'A frame has no title.', 'Add a title that says what is in it.'],
  'heading-order': ['s', 'A heading skips a level, such as from h1 to h3.', 'Go down one level at a time. If the text looks too big, change its size, not its level.'],
  'html-has-lang': ['s', 'The page doesn\'t say its language.', 'Add lang to the html element, such as lang="en".'],
  'html-lang-valid': ['s', 'The language of the page isn\'t a real code.', 'Use a code such as en, de or pt-BR.'],
  'html-xml-lang-mismatch': ['s', 'The page names two different languages.', 'Make lang and xml:lang the same.'],
  'image-alt': ['s', 'A picture has no words for people who can\'t see it.', 'Add an alt text that says what it shows. If it is only decoration, leave the alt text empty.'],
  'image-redundant-alt': ['s', 'A picture repeats the words next to it.', 'Use alt="" on the picture.'],
  'input-button-name': ['sv', 'A button has no name.', 'Add a value that says what it does.'],
  'input-image-alt': ['sv', 'A button with a picture has no name.', 'Add an alt that says what it does.'],
  'label-title-only': ['sc', 'The only label of a field shows when people point at it.', 'Add a label that people can always see.'],
  label: ['sv', 'A field has no label, so nobody hears what to type.', 'Add a label that people can see, and connect it to the field.'],
  'landmark-banner-is-top-level': ['s', 'The page header is inside another part of the page.', 'Move the header out, to the top level.'],
  'landmark-complementary-is-top-level': ['s', 'Side content (an aside) is inside another part of the page.', 'Move it out, to the top level.'],
  'landmark-contentinfo-is-top-level': ['s', 'The page footer is inside another part of the page.', 'Move the footer out, to the top level.'],
  'landmark-main-is-top-level': ['s', 'The main part is inside another part of the page.', 'Move it out, to the top level.'],
  'landmark-no-duplicate-banner': ['s', 'The page has more than one page header.', 'Keep one, or put the others in an article or section.'],
  'landmark-no-duplicate-contentinfo': ['s', 'The page has more than one page footer.', 'Keep one, or put the others in an article or section.'],
  'landmark-no-duplicate-main': ['s', 'The page has more than one main part.', 'Keep one main element.'],
  'landmark-one-main': ['s', 'The page has no main part.', 'Put the main content in a main element.'],
  'landmark-unique': ['s', 'Two parts of the page have the same name, such as two menus.', 'Give each its own aria-label.'],
  'link-in-text-block': ['lb', 'A link in a text differs from it only by color.', 'Underline the link.'],
  'link-name': ['sv', 'A link has no words, so nobody hears where it goes.', 'Write text in it, or add an aria-label that says where it goes.'],
  list: ['s', 'A list has something in it that isn\'t a list item.', 'Put only li elements in it.'],
  listitem: ['s', 'A list item is outside a list.', 'Put it in a ul or ol.'],
  marquee: ['cm', 'Text moves across the page.', 'Remove the marquee element.'],
  'meta-refresh': ['sc', 'The page loads again by itself.', 'Let people refresh it themselves.'],
  'meta-viewport-large': ['l', 'People can\'t zoom in very far.', 'Remove maximum-scale from the viewport tag.'],
  'meta-viewport': ['l', 'People can\'t zoom in.', 'Remove user-scalable=no and maximum-scale from the viewport tag.'],
  'nested-interactive': ['sk', 'A button or link has another one inside.', 'Move one out, so they are side by side.'],
  'no-autoplay-audio': ['sc', 'Sound starts by itself.', 'Don\'t start it, or add a button that stops it.'],
  'object-alt': ['s', 'An embedded object has no text.', 'Add an aria-label that says what it is.'],
  'page-has-heading-one': ['s', 'The page has no main heading.', 'Add one h1 that says what the page is about.'],
  'presentation-role-conflict': ['sk', 'Something is marked as decoration, but people can still reach it or it has a name.', 'Remove role="none", or its tabindex and ARIA attributes.'],
  region: ['s', 'Some content isn\'t in any part of the page, so people can jump past it without knowing.', 'Put it in a header, nav, main, aside or footer element.'],
  'role-img-alt': ['s', 'A drawing or icon with the role "img" has no text.', 'Add an aria-label that says what it shows, or hide it with aria-hidden.'],
  'scope-attr-valid': ['s', 'A table header says in a wrong way which cells it is for.', 'Use scope="col" or scope="row", only on th.'],
  'scrollable-region-focusable': ['k', 'People can\'t scroll a part of the page with the keyboard.', 'Add tabindex="0", role="group" and an aria-label that says what is in it.'],
  'select-name': ['sv', 'A select has no label, so nobody hears what to choose.', 'Add a label that people can see, and connect it to the select.'],
  'server-side-image-map': ['k', 'Parts of a picture can only be pressed with a mouse.', 'Use links or buttons instead.'],
  'skip-link': ['k', 'A skip link goes nowhere.', 'Give the main content the id that the link points to.'],
  'summary-name': ['sv', 'Something that opens (a summary) has no words.', 'Write text in it that says what opens.'],
  'svg-img-alt': ['s', 'A drawing has no text.', 'Add a title or an aria-label, or hide it with aria-hidden.'],
  tabindex: ['k', 'The Tab key goes through the page in another order than people see.', 'Use tabindex 0 or -1, and put things in order in the code.'],
  'table-duplicate-name': ['s', 'A table\'s caption and summary say the same.', 'Remove the summary.'],
  'target-size': ['m', 'Something that people press is very small, and close to something else.', 'Make it at least 24 by 24 pixels, or add space around it.'],
  'td-headers-attr': ['s', 'A table cell points to a header that isn\'t in the table.', 'Check the ids in its headers attribute.'],
  'th-has-data-cells': ['s', 'A table header belongs to no cells.', 'Add the cells, or use a td.'],
  'valid-lang': ['s', 'Part of the page names a language that doesn\'t exist.', 'Use a code such as en, de or pt-BR.'],
  'video-caption': ['d', 'A video has no captions.', 'Add a track with captions.'],
};

const EXAMPLES: Record<string, string> = {
  'aria-dialog-name': '<div role="dialog" aria-label="Book a class">',
  'aria-input-field-name': '<label for="name">Name</label>\n<input id="name">',
  'button-name': '<button aria-label="Close">',
  'document-title': '<title>Your bookings</title>',
  'heading-order': '<h1>Classes</h1>\n<h2>This week</h2>',
  'html-has-lang': '<html lang="en">',
  'image-alt': '<img src="bowl.jpg" alt="A blue bowl with a crackle glaze">',
  label: '<label for="name">Name</label>\n<input id="name">',
  'landmark-one-main': '<main>The main content</main>',
  'link-name': '<a href="/cart" aria-label="Your cart">',
  'select-name': '<label for="day">Day</label>\n<select id="day">',
};

/* Explains a word where it is used, so nobody has to look it up. */
const HINTS: Array<[RegExp, string]> = [
  [/aria-|ARIA/, 'ARIA attributes, such as aria-label, are notes in the code for screen readers. Nobody sees them on the page.'],
  [/\brole\b/, 'A role tells a screen reader what something is, such as a button or a list.'],
  [/tabindex/i, 'tabindex says if people can reach something with the Tab key.'],
  [/on its background/, 'How much a text stands out is a number. 1 to 1 is invisible, and 21 to 1 is black on white.'],
];

/** For a rule that a newer axe-core brings. */
const BY_TAG: Array<[RegExp, Person]> = [
  [/^cat\.keyboard/, 'k'],
  [/^cat\.(color|sensory)/, 'l'],
  [/^cat\.time-and-media/, 'd'],
];

export const listPeople = (letters: string) => {
  const parts = [...letters].map((letter) => PEOPLE[letter as Person]);
  const last = parts.pop();
  return `People who ${parts.length ? `${parts.join(', ')} or ${last}` : last}`;
};

export function describeRule({ id, help, description, tags }: Pick<Result, 'id' | 'help' | 'description' | 'tags'>): RuleWords {
  const words = WORDS[id];
  if (words) {
    const [people, problem, fix] = words;
    const hints = HINTS.filter(([pattern]) => pattern.test(`${problem} ${fix}`)).map(([, hint]) => hint);
    return { who: listPeople(people), problem, fix, example: EXAMPLES[id], hints };
  }
  const person = BY_TAG.find(([pattern]) => tags.some((tag) => pattern.test(tag)))?.[1] ?? 's';
  return { who: listPeople(person), problem: help, fix: description, hints: [] };
}
