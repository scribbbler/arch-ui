# Show one snackbar and three toasts, and let the others wait

**Date:** 2026-12-28
**Status:** Proposed
**Deciders:** Design system team

---

## Context and Problem Statement

Our pages and manifests say to show one snackbar at a time, and three toasts at most. The code had no limit. Five quick deletes drew five snackbars on top of each other, each with its own Undo.

A limit needs an answer for the message that comes too early. If it replaces the open one, people lose an Undo that they were about to press. How should we handle messages that come faster than people can read them?

---

## Considered Options

- Option A: later messages wait in line
- Option B: a new message replaces the oldest one
- Option C: no limit, only advice

---

## Decision Outcome

**Chosen: Option A.** `useMessageStack` shows the first message of a `SnackbarProvider` and the first three of a `ToastProvider`. The others wait in the order they came. The time of a message starts when it shows, so an action like Undo stays for its full time.

A message that is closing keeps its place until its animation ends. `update()` also changes a message that waits. `close()` takes a waiting message out of the line, without ever showing it.

**Errors go first.** When a place gets free, an error takes it before the other messages that wait. It never cuts off the one on screen, because that one can have an action. Several errors keep their order.

**A message that stays open doesn't hold up an error.** When every message on screen stays open by itself, such as a loading one, the first error shows beside them. That is one message more than usual, and never more than one. The next error waits until this one is gone. We also thought about putting the open message away for a while. It would come back as a new one, so screen readers would read it twice, and its action would be gone in the meantime.

### Positive Consequences
- Nothing gets lost, and nothing covers the page.
- Screen readers get the messages one after the other.

### Negative Consequences
- With many messages in a row, the last ones come late. Apps should join them into one, such as "5 files deleted".
- A message without an end, such as a loading one that the app never updates, holds up the ones behind it, except for an error.
- For a while there can be two snackbars, or four toasts.

---

## Pros and Cons of the Options

### Option A
- Pro: every message and every action gets its full time
- Pro: no new prop
- Con: a message can come long after what it is about

### Option B
- Pro: people always see the newest message
- Con: an Undo can disappear under someone's finger
- Verdict: ruled out, because it loses actions

### Option C
- Pro: nothing changes for apps
- Con: apps can't know about the messages of other parts of the page
- Verdict: ruled out, because only the provider sees all messages

---

## Revisit Conditions

If messages other than errors need to go first, or if messages that stay open hold up others in practice.
