# Tell typing from Tab focus in fields

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

A field should show a thick outline when someone clicks into it or types, and the focus ring when they reach it with Tab. Buttons do this with `:focus-visible`. For text fields, browsers match `:focus-visible` after a click too, so CSS can't tell the two apart. How should every field know which look to show?

---

## Considered Options

- One small script for each document that marks the focused field
- Handlers in each field component
- A package such as `what-input` or `focus-visible`
- CSS only, with one look for both

---

## Decision Outcome

**Chosen: one small script for each document.** It remembers whether the last input was the keyboard or not. When a field gets focus, or is edited, it adds or removes `data-typing` on that field. The stylesheets do the rest.

The rules are:

- **Click, tap or pen:** typing look.
- **Tab, arrows, Enter, Escape and other keys that move or press:** ring, for the next field that gets focus. They don't change a field that is already being typed in.
- **Any edit** switches to the typing look: letters, paste, cut, delete, dictation, autofill and other writing systems. The script listens for the edit itself, not for key names.
- **Focus moved by code** follows the last input. A dialog closed with Escape gives the ring, and closed with a click gives the typing look. Before any input it gives the ring. TimezonePicker opens its list on focus, and the ring stays with the list open until the first edit.
- **Read-only fields and Select** have no typing look of their own. They lose the ring only if they were clicked themselves.
- **Coming back to the window** leaves the field as it was.

**If the script has not run, a focused field shows the ring.** So there is always a clear sign of focus.

Fields call `useFieldFocus(ref)`. The first call adds the listeners, and later calls do nothing. `ThemeProvider` makes that call too, so on most pages the script knows about a click before the first field appears.

Without a provider, the first field can appear after a click, for example in a dialog. The script then looks at the event being handled, or at the element that still has focus: browsers match `:focus-visible` on a button only when it was reached with the keyboard. If neither says anything, it gives the ring.

It runs after the page has loaded, so server rendering is not affected. A shadow root or an iframe gets its own listeners the first time a field appears in it.

### Positive Consequences
- All fields behave the same way, and the rules live in one file
- No new dependency, no extra renders and no new props
- High contrast mode shows both looks, because both are real outlines

### Negative Consequences
- Every new field must call the hook, or it shows the ring after a click too
- Listeners stay on the document once added
- `data-typing` also appears on other inputs on the page. It does nothing there

---

## Pros and Cons of the Options

### One script for each document
- Pro: knows about clicks and keys outside the field
- Con: keeps a little state outside React

### Handlers in each field
- Pro: nothing outside the component
- Con: a field can't see the Tab press that led to it, or a click on another element
- Verdict: ruled out

### A package
- Pro: already written
- Con: a new dependency, and it still needs code for the first edit
- Verdict: ruled out

### CSS only
- Pro: no script
- Con: a click shows the ring, which is what we want to avoid
- Verdict: ruled out, but it is what people get if the script fails

---

## Revisit Conditions

- CSS gains a way to tell a click from Tab in a text field

---

Builds on: [0017-build-the-component-token-layer.md](0017-build-the-component-token-layer.md)
