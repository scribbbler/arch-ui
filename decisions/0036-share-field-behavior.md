# Share one behavior between all fields

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Input, Textarea and Select read their id, name, messages and state from FormControl. Combobox, Slider, Stepper, Rating, PhoneInput, PaymentCard, PinCode and FileUpload did not, so a label next to them named nothing. Clearing a field, showing "read only" and formatting text were solved in several ways, some of them wrong: one clear button called `onChange` twice, another did nothing in a field that keeps its own text. How should fields share what they have in common?

---

## Considered Options

- An internal hook, `useField`, that every field calls
- One big Field component that takes the kind of field as a prop
- Each field keeps its own code

---

## Decision Outcome

**Chosen: an internal hook.** `field/useField.ts` joins the props of a field with those of FormControl. It isn't exported.

The rules are:

- **A field's own prop wins** over FormControl. An error wins over success.
- **Its own name wins too.** A field with an `aria-label` doesn't take the label.
- **Clearing is one normal change.** `clearField` empties the field the way typing does, so `onChange` runs once with a real event.
- **States are said in words.** The label adds "(optional)" or "(read only)". Gray alone doesn't say why a field can't be changed.
- **Joined fields:** `FieldGroup` draws them as one. The label names the one field without a name of its own, and the group.
- **Choices with their own label** (checkbox, radio and their groups) take only `disabled` and `invalid`. Taking the id too would give two elements the same id.
- **Fields in a popup stay apart.** The lists and the time in a calendar would take the id and the errors of the field that opened it, so `OutsideFormControl` keeps them out.
- **Typing formats:** `useInputMask` returns props for any text field. There is no masked field component. The app gets the plain text, without the format.
- **Card data stays with the app.** The card fields don't store it, log it, or send it.

### Positive Consequences
- A new field gets all of this from one line
- Everything new is optional. Fields outside a FormControl work as before

### Negative Consequences
- Someone who writes a field must know about the hook
- Browsers may forget undo steps in a field with a typing format

---

## Pros and Cons of the Options

### An internal hook
- Pro: each field keeps its own markup and props
- Con: nothing forces a field to use it. A test goes through all fields

### One Field component
- Pro: one place for everything
- Con: props that only fit some fields, and a breaking change for every app
- Verdict: ruled out

### Separate code
- Pro: nothing to share
- Con: that is how the fields drifted apart
- Verdict: ruled out

---

## Revisit Conditions

- If browsers get a way to format text while people type
