# Give foundation and pattern pages the same sections

**Date:** 2026-12-28
**Status:** Proposed
**Deciders:** Project owner

Builds on [0063](./0063-give-every-page-the-same-sections.md), which did this for component pages.

---

## Context and Problem Statement

All component pages have one structure. The pages about styles, accessibility and patterns still had headings of their own. Colors, sizes and contrast were typed by hand in tables, so they could go out of date. Do and don't pairs were written in two ways.

Which sections do these pages have, so that people find things where they know them from the component pages?

---

## Considered Options

- The five tabs of a component page on every page
- Tabs only where a page has values to look up, and one plain page for advice
- Keep these pages as they are

---

## Decision Outcome

**Chosen: tabs only where a page has values to look up.**

| Kind of page | Tabs | Sections, in this order |
|---|---|---|
| Styles, such as Color and Spacing | Usage, Tokens, Code, Status & changelog | Usage: a large example, Common alternative names, Principles, Anatomy, Usage, Types or Scale, Best practices, Accessibility. Tokens: Primitive tokens, Semantic tokens, Component tokens. Code: as on a component page |
| Accessibility, Writing and patterns | None | A large example, topics of its own, Best practices, Accessibility, Code. In Code: Basic usage, Rules, Variants, Keyboard interaction, Accessibility implementation, topics of its own, Known limits |

- A page about styles without code has no tab Code.
- Get started stays as it is.
- Do and don't pairs are in `src/pairs/<page>.tsx`, as on component pages.
- A line that sends people to another page is `instead` in the front matter. It is shown under the title. A component page has none: its table "When to use something else" says it.
- Nobody types the value of a token. `<TokenTable>` and `<ContrastTable>` read the built tokens, in light and dark.
- The changelog of a page about styles lists the changes that name its tokens.
- Old links open the new place, also on a page that has no tabs any more.

The rules count for every page under Foundations and Patterns. The names are in `apps/docs/site/page-sections.js`, and `pnpm check:page <page>` checks them.

### Positive Consequences
- Designers read Usage without a single code name
- A new value of a token is on the page after the next build
- Advice is one short page, without a tab that hides half of it

### Negative Consequences
- Two kinds of pages in one part of the menu
- Developers scroll past the advice to find the code of a pattern

---

## Pros and Cons of the Options

### The five tabs on every page
- Pro: One structure for the whole site
- Con: Specs and Content would be empty on most of these pages
- Verdict: Ruled out. An empty tab costs people a click.

### Tabs only where a page has values
- Pro: Each page is as simple as its subject
- Con: Two shapes to know

### Keep them as they are
- Pro: No work
- Con: Values go out of date, and nobody notices
- Verdict: Ruled out.

---

## Revisit Conditions

- People look for the code of a pattern and don't find it
- A page about advice gets values that people look up
