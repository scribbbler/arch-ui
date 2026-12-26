# Use standard names for the structure of the website

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

The website had two tabs, "Use it" and "Build it". Its component groups, menus and headings used everyday words too, such as "Finding your way" and "Watch out for". They were friendly, but people who know other design systems had to learn where things are. Sizes and colors were hidden under the code, and nothing said what changed.

How should we name the tabs, menus, groups and headings, so that people find things without learning our words?

---

## Considered Options

- Everyday words everywhere, with two tabs
- Standard design-system words for the structure, and everyday words in the sentences
- Standard words everywhere

---

## Decision Outcome

**Chosen: standard words for the structure, everyday words in the sentences.**

- Every component page has five tabs, in this order: Usage, Specs, Content, Code, Status & changelog.
- Other pages use Usage and Code, when they have code.
- Headings are short nouns, such as Types, Behavior, Best practices and Props.
- Types and sizes have the name the code uses: Primary, not Main.
- Components sit in groups with standard names. "Form fields" is inside "Input and selection".
- Tables of sizes, tokens, status and changes come from the CSS, the tokens, `status.mjs` and the changesets.
- Addresses of pages stay the same. Links with `?tab=use`, `?tab=build` or an old heading open the new place.

`pnpm test` in `apps/docs` fails when a page lacks a tab, has them in another order, or uses a name from before.

### Positive Consequences
- People find a tab or heading by the word they already know
- Specs and status can't fall behind the code
- One name for a type, in the docs and in the code

### Negative Consequences
- Five tabs don't fit on a phone, so the row scrolls sideways
- Some words, such as Tertiary, need a sentence of explanation
- A renamed heading needs a line in `apps/docs/site/old-headings.js`

---

## Pros and Cons of the Options

### Everyday words everywhere, with two tabs
- Pro: Nobody has to know the words of design systems
- Con: People who do know them can't find anything at a glance
- Con: A type has two names, one on the page and one in the code
- Verdict: Ruled out. The owner found it went too far.

### Standard words for the structure
- Pro: Quick to scan, and the text stays easy to read
- Con: Every page had to change

### Standard words everywhere
- Pro: One tone
- Con: Hard to read for people who are new
- Verdict: Ruled out. The site is also for people who don't code.

---

## Revisit Conditions

- People can't find the tab they need, in a test or in questions they send
- A kind of page needs a sixth tab
