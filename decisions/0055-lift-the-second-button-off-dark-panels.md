# Lift the second button off dark panels

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

In dark mode, the second button had the gray of dialogs, menus, cards and sheets: `#292929` on `#292929`. Only its words showed, so it looked like plain text or a quiet button.

How can people see its shape there, without a change in light mode?

---

## Considered Options

- One step lighter gray for the button, on every dark surface
- A thin edge around it
- A lighter gray only inside panels

---

## Decision Outcome

**Chosen: one step lighter gray, on every dark surface.** Only three dark values change:

| Token | Before | Now |
|---|---|---|
| `color-action-secondary` | `#292929` | `#383838` |
| `color-action-secondary-text` | `#DEDEDE` | `#FFFFFF` |
| `color-action-destructive-quiet-text` | `#FC7F79` | `#FFB2AB` |

The words got lighter too, because they lie on a lighter gray. The words of a second button now have at least 7:1, also when it is pressed. A quiet delete button is easier to read than before in every state.

The button stands out from a card by 1.24:1. In light mode that is 1.11:1. Pointer and pressed still add their see-through layers, so each step stays lighter than the one before.

### Positive Consequences
- The button looks the same on a page and on a panel, as it does in light mode
- Two exceptions in the contrast check are gone

### Negative Consequences
- The button is also a little lighter on the dark page itself
- "Delete" on a quiet button is a lighter red than an error message
- A disabled button, a gray `Tag` and other quiet gray areas still have the gray of a dark panel

---

## Pros and Cons of the Options

### A thin edge around it
- Pro: the words keep their colors
- Con: a screen with many buttons gets busy, and steppers and phone fields get double lines
- Con: a filled button in light becomes an outlined one in dark
- Verdict: ruled out after we tried it

### A lighter gray only inside panels
- Pro: nothing changes on the page
- Con: every panel has to say that it is one, also those that apps make
- Verdict: ruled out

---

## Revisit Conditions

- When dark panels get another gray
- When people take a second button for a disabled one
