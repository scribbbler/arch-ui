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

- No heading on a page has the name of a size, or "All sizes". The build makes those headings.

Pages move one by one, and several people can do that at the same time. For that, a page has only files of its own:

| File in `apps/docs` | What it has |
|---|---|
| `docs/components/<page>.mdx` | The text |
| `src/samples/<page>.tsx` | Longer live examples |
| `src/measurements/<page>.tsx`, `src/pairs/<page>.tsx`, `src/anatomy/<page>.tsx` | Pictures |
| `site/old-headings/<page>.json` | Headings that had another name, and where they are now |

The rules count for every component page. `site/page-sections.js` has the sections. `pnpm check:page <page>` checks one page in a few seconds, and lists what the page from before said that the new one doesn't.

Advice that people see faster than they read is a do and don't pair, with our real components. Pairs about choosing, placing and behavior are in Best practices, and pairs about words are in Content. Many pairs in one place get headings, such as Placement. Nobody can use the Don't side, with a keyboard or a screen reader, so its reason says what is wrong. The examples lie on a gray panel with a green or a red bar under it. What would disappear on the gray gets a box in the color of the page, always on both sides. A test measures which pairs need it.

Tables are as wide as the page. On a phone, a row of a table with three or more columns becomes a small block, with the name of the column above each value. Tables with many numbers scroll in a box of their own instead, because people compare them side by side.

### Positive Consequences
- People learn one page, and know them all
- Each fact is where its reader looks: choosing, measuring, writing or building
- An agent can ask for one section by its name

### Negative Consequences
- Until all pages have moved, the site has two structures side by side
- Usage is a long tab
- Two headings about one topic need two names, such as Accent and Accent color
- A renamed heading needs a line in `apps/docs/site/old-headings/<page>.json`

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
