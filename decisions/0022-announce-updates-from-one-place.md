# Announce updates to screen readers from one place

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Some changes can be seen but not heard: a row that moved, files that were added, a date range that is complete. Each component would need its own hidden region to say so, and that is easy to get wrong. A region added together with its text is often not read. The same text twice is not read the second time. A region outside an open dialog can be ignored. How should components and apps announce updates?

---

## Considered Options

- One function, `announce`, that keeps two hidden regions in the page
- A provider that apps wrap around everything
- A hidden region in each component

---

## Decision Outcome

**Chosen: one function.** `announce('2 files added')` works from anywhere, also outside React. It lives in `packages/components/src/announcer/`.

The rules are:

- **Two regions:** a polite one that waits its turn, and an urgent one that interrupts (`isUrgent`). They go at the end of the page.
- **Ready first:** the text comes 100ms after the region. `useAnnouncer()` adds both regions when a component mounts, so use the hook in components.
- **Each message is its own element.** So the same one twice is read twice, and several at once are read in order. A message is removed after 5 seconds.
- **Dialogs:** while a modal dialog is open, the regions go inside it. If it closes before the message is there, the message goes to the page.

Visible messages, such as Alert and Toast, keep their own roles and don't use this.

### Positive Consequences
- One place to fix how announcements work
- Nothing to set up, no new dependency

### Negative Consequences
- It adds elements to the page outside React
- Browser tests can check the regions, but only a person with a screen reader can check the speech

---

## Pros and Cons of the Options

### One function
- Pro: works in event handlers, timers and code outside React
- Con: keeps its regions outside React

### A provider
- Pro: the regions are ordinary React elements
- Con: nothing is announced when an app forgets it, and nobody sees an error
- Con: a region at the top of the app is outside every dialog
- Verdict: ruled out

### A region in each component
- Pro: nothing is shared
- Con: every component must solve the same problems again
- Verdict: ruled out for new components. The ones that have their own can move later

---

## Revisit Conditions

- When the browsers we support have a function of their own for this
- If a screen reader is found that misses these messages
