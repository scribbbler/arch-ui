# Hold choices in lists and groups

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

People choose from two answers or from five thousand, one or several, with or without pictures. Select, Combobox, checkboxes, radios and tiles each did a part of this. Combobox put every option in the page at once and could only search by itself. Groups of checkboxes could not hold a value. Tiles looked like choices but were plain buttons. How should our components hold a choice?

---

## Considered Options

- Keep each component small and clear, and add only what its own kind of choice needs
- One "choice" component with a prop for every look
- A list library that only draws the visible rows

---

## Decision Outcome

**Chosen: each component adds what its kind of choice needs.**

The rules are:

- **Select stays native.** It is the simple choice. Pictures, search and several choices are in Combobox.
- **Combobox adds options to the page as people get to them,** 100 at a time. Each option says how long the whole list is. Rows can have any height.
- **The server can search.** With `filterOptions={false}`, Combobox shows what it is given. It remembers the names of the choices.
- **New entries:** the typed text is the value, unless the app handles `onCreate`.
- **Groups hold the value.** CheckboxGroup, RadioGroup and TileGroup take `value` and `onChange`. A checkbox used by itself works as before.
- **Tiles in a group are real radios and checkboxes,** so keys, forms and screen readers work. A tile outside a group stays a button.
- **"Select all" is a checkbox in the group.** It is mixed when some are chosen, and it skips disabled ones.

### Positive Consequences
- No new dependency
- Existing apps change nothing

### Negative Consequences
- Someone who scrolls through all of a very long list ends up with all of it in the page
- Two ways to use a checkbox group: with `value`, or with `checked` on each checkbox

---

## Pros and Cons of the Options

### Each component adds what it needs
- Pro: each stays easy to explain
- Con: some rules are repeated between groups

### One choice component
- Pro: one thing to learn
- Con: most props would not fit most looks
- Verdict: ruled out

### A list library
- Pro: the page stays small at any length
- Con: a dependency, and rows need a known height
- Con: screen readers and the browser's own search miss rows that are not there
- Verdict: ruled out for now

---

## Revisit Conditions

- When an app needs more than about 10,000 options without a server
- When browsers let us style the list of a native select
