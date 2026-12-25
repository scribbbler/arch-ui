# Update an open message in place

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Saving can take a moment. People want to see "Saving", and then "Saved" in the same place. `toast()` and `snackbar()` gave nothing back, so an app could only add a second message. How should an app change a message that is already open?

---

## Considered Options

- `toast()` gives back a handle with `update` and `close`
- An `id` option, where a second call with the same `id` replaces the first
- A helper that follows a promise, such as `toast.promise(save(), …)`

---

## Decision Outcome

**Chosen: a handle.** It is the smallest addition, and works the same for `Toast` and `Snackbar`.

- `update(options)` changes the same message. What an app leaves out stays the same.
- `update` gives `false` when the message is already closed. The app can then decide to show a new one, which matters most when something went wrong.
- `isLoading` shows a turning ring instead of the icon, and keeps the message open. `progress` fills the ring.
- New words, or a new variant, start the time again, so people can read them. New progress doesn't.
- New words also keep a message that was just closing.
- The time stops under the mouse, and while the keyboard is inside. A click alone doesn't stop it.
- The message keeps its own live region, as ADR 0022 asks. The ring is hidden from screen readers, so progress is not read out again and again. The words should say it at the start and the end.

### Positive Consequences
- One message for one task, without a jump
- Both components share one timer, so they behave the same

### Negative Consequences
- `toast()` used to give back nothing. An effect written as `useEffect(() => toast(…))` now gives React a value it doesn't expect, and needs braces.

---

## Pros and Cons of the Options

### A handle
- Pro: no names to invent, and TypeScript knows what can change
- Con: the app has to keep the handle

### An `id`
- Pro: works from another place in the app
- Con: two parts of an app can pick the same `id` by mistake
- Verdict: not now. It can be added later.

### Following a promise
- Pro: one call for the usual case
- Con: a second way to do the same, with rules of its own
- Verdict: not now. An app can write it in five lines with a handle.

---

## Revisit Conditions

- If many apps write the same helper for promises

---

Builds on: [0022-announce-updates-from-one-place.md](0022-announce-updates-from-one-place.md)
