# Show the examples from their own code

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

The website gets an Examples section: one made-up travel business as a website, a mobile app and a dashboard. Each example has a page with its components and its code, and AI agents get the code too. A list or a copy of code that someone keeps by hand soon stops being true.

Where do the examples live, and how do the pages know what is in them?

---

## Considered Options

- Write the lists and the code samples by hand
- A new package or app for the examples
- Keep the examples in `apps/docs/src/examples`, and read the lists and the code from those files when the site is built

---

## Decision Outcome

**Chosen: keep them in the docs, and read everything from the files that run.**

- `examples.json` names the three examples and the file each one starts with.
- `apps/docs/site/examples.js` follows the imports from there. It gives the list of components, the code on the page, and `/llms/examples/<name>.txt` for AI agents. In the code people read, components come from `@superuikit/components`.
- The page about an example shows it in an `iframe`. So the example answers to the width of its own window, and its code loads only there.
- The name of the business is in one file, `travel/business.json`.
- An example uses only components, tokens, icons and type styles. It asks nothing of a server and keeps nothing.

`pnpm test` in `apps/docs` fails when an example has a fixed style value, a missing link or the name in a second place.

### Positive Consequences
- The code and the lists can't fall behind
- Other pages stay as light as before, apart from a little CSS
- A new name for the business is one edit

### Negative Consequences
- Docusaurus puts all CSS in one file, so the CSS of the examples is on every page
- The three pictures on the overview are taken by hand, with `apps/docs/site/example-pictures.mjs`

---

## Pros and Cons of the Options

### By hand
- Pro: The samples can be short
- Con: They fall behind with the first change
- Verdict: Ruled out

### A new package or app
- Pro: Apart from the docs, with its own styles
- Con: One more thing to install, build and keep up for three screens
- Verdict: Ruled out for now

---

## Revisit Conditions

- The examples get so big that their CSS slows other pages down
- People ask for an example they can install
