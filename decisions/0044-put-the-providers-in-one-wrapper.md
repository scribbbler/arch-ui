# Put the providers in one wrapper, and warn about pale themes

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

An app needs three wrappers: one for the theme, one for the words and one for layers. People have to know all three, and in which order they go. Many leave one out and notice it late.

A theme can also make text too pale to read. Our own colors are checked when we build them, but nobody checks the colors a team adds.

---

## Considered Options

**The wrapper**
- One `AppProvider` around the three that exist
- One new provider that replaces them
- Leave it to people, with an example in the docs

**Pale text**
- A warning in the console, from the page itself
- A check inside `createTheme`
- A command people run

---

## Decision Outcome

**Chosen: one `AppProvider` around the three that exist, and a warning from the page.**

- **`AppProvider` has no logic of its own.** It takes the props of the three and passes them on. The three stay, for one section of a page.
- **It styles the whole page**, unlike `ThemeProvider`, because it goes around the whole app. Dialogs and menus open outside the app and need the same look. `applyToRoot={false}` turns that off.
- **It sets no language and no direction.** Those belong on the `html` element, where a server writes them.
- **Every `ThemeProvider` checks its text in development.** It reads the colors from the page, so it also sees colors from a stylesheet and from the theme around it. It checks the pairs people read most: page text, buttons, links, fields and messages. Below 4.5:1 it names the theme, both tokens and the contrast.
- **It says each thing once**, and never in production. A theme with no color of its own is not checked.
- **It only warns.** It doesn't change a color, because a brand color is someone's choice.

### Positive Consequences
- One thing to add, and one place to look
- Teams see pale text while they build, not after a complaint

### Negative Consequences
- Two ways to set a theme, so the docs have to say when to use which
- The check doesn't see every pair, and can't read names of colors such as `silver`
- With `applyToRoot`, a page made on a server shows the look only after the first picture, unless the server also writes `data-theme`, `data-accent` and `data-density` on the html element

---

## Pros and Cons of the Options

### One new provider that replaces them
- Pro: only one way
- Con: breaks every app that uses the three
- Verdict: ruled out

### A check inside `createTheme`
- Pro: also works without a page
- Con: a theme is only the changes. The other half of a pair is in the stylesheet, and can't be seen there
- Verdict: ruled out

### A command people run
- Pro: can also stop a release
- Con: nobody sees it while they pick a color
- Verdict: a good addition later

---

## Revisit Conditions

- When a fourth provider is added
- When teams want to check their themes before a release
