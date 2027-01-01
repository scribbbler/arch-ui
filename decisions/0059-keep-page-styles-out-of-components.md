# Keep the styles of a page out of components

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Most pages have styles for plain elements, such as `h3 { color: brown }`. Our heading in a `MessageCard` took its color from the card around it. A rule for `h3` itself is stronger than that, so the heading turned brown on a colored card. The same happened to paragraphs, lists and links in many components.

How do our components keep their look on such a page?

---

## Considered Options

- One shared rule that is a little stronger than styles for elements
- Repeat color, font and space in every component
- `!important`, or a shadow root

---

## Decision Outcome

**Chosen: one shared rule**, in `packages/components/src/page-styles/pageStyles.css`. Every component with a heading, paragraph, list or link imports it. The rule says that these elements take their text from what is around them, and have no space of their own.

It counts as four elements. So it is stronger than `h3`, `article ul li` and the like, and weaker than one class. Each style of a component still wins, whatever the order of the files.

A page's `a:hover` is as strong as one of our classes. Links in our components say their color and line again on hover for that reason.

### Positive Consequences
- Ordinary pages don't change our components
- A test puts a page with loud styles around 21 components, and another finds a component that forgets the import

### Negative Consequences
- Apps that changed our headings with `h3 { … }` have to use `className`

- On hover, our color for a link also wins over a single class of the app. So `<Button as="a" className="mine">` loses the text color of `.mine` while the mouse is on it. The app writes `.mine:hover { color: … }` too. The props `colors` and `accent` don't need that. We keep the rule, because `a:hover` is on most pages and a class on one of our links is rare

### What it doesn't do
- A page rule with a class, such as `.article h3`, still wins. To stop that, our own styles would become hard to change
- Other elements, such as `button` or `span`, and unusual rules, such as a background on `a:hover`, are not covered

---

## Pros and Cons of the Options

### Repeat it in every component
- Pro: no shared file
- Con: about a hundred places, and easy to forget in the next one
- Verdict: ruled out

### `!important`, or a shadow root
- Pro: nothing gets in
- Con: nobody can change a component with `className` or `style` anymore
- Verdict: ruled out

---

## Revisit Conditions

- When every browser we support has `@layer` and `@scope`, and apps use them
- When people report a page style that still gets in
