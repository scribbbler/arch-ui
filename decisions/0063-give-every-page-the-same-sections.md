# Give every component page the same sections

**Date:** 2026-12-27
**Status:** Proposed
**Deciders:** Project owner

Builds on [0060](./0060-use-standard-names-for-the-website.md). The tabs and the standard names stay. The sections inside the tabs change.

---

## Context and Problem Statement

Record 0060 gave every component page the same five tabs. Inside a tab, each page still had its own set of headings. Anatomy was under Specs, where people who design don't look. The colors of a state, what a screen reader says and the ARIA attributes were together in one table, for three kinds of readers.

Which sections does a page have, in which order, so that people and agents find the same thing in the same place on every page?

---

## Considered Options

- Keep free headings inside the tabs
- One fixed list of sections, where a page leaves out what it has nothing to say about
- One fixed list of sections, all of them on every page

---

## Decision Outcome

**Chosen: one fixed list, where a page leaves out what it has nothing to say about.**

| Tab | Sections, in this order |
|---|---|
| Usage | A large example and Common alternative names, without headings. Then Principles, Anatomy, Usage, Behavior, Best practices, Accessibility, Examples, Related components |
| Specs | Metrics, Type and color, Screen readers |
| Content | One section for each thing people write, such as Labels or Error messages |
| Code | Props, Basic usage, Variants, Keyboard interaction, Accessibility implementation, Related tokens, Known limits |
| Status & changelog | Status, Changelog |

- The types of a component are under Usage, in the section Types. It is a table with three columns: Type, Component variant and When to use, with a live example in the middle.
- A heading is on a page only once, in all tabs together. Its address then stays the same.
- What only one component does keeps a heading of its own, after the ones with a fixed place.
- No page says "coming soon". A section without content is not there.
- Links to an old heading open its new place.

Pages move one by one. `apps/docs/site/moved-pages.js` has the list of pages that have moved, and the sections. `pnpm test` in `apps/docs` asks for the new sections on those pages, and for the ones of record 0060 on all others. When every page has moved, the list goes away.

### Positive Consequences
- People learn one page, and know them all
- Each fact is where its reader looks: choosing, measuring, writing or building
- An agent can ask for one section by its name

### Negative Consequences
- Until all pages have moved, the site has two structures side by side
- Usage is a long tab
- Two headings about one topic need two names, such as Accent and Accent color
- A renamed heading needs a line in `apps/docs/site/old-headings.js` or `old-component-headings.js`

---

## Pros and Cons of the Options

### Free headings inside the tabs
- Pro: Each page can tell its own story
- Con: People search again on every page
- Con: Nobody notices when something is missing
- Verdict: Ruled out. This is what we had.

### One fixed list, with sections left out
- Pro: The order never changes, and there is no filler
- Con: People can't tell if a section is missing by accident or on purpose

### One fixed list, all of it on every page
- Pro: Every page looks the same
- Con: Many sections would say "It has none"
- Verdict: Ruled out. Empty words cost time.

---

## Revisit Conditions

- People can't find a fact that is on the page, in a test or in questions they send
- Most pages need a section that is not in the list
