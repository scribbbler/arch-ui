# Let the app send files

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

FileUpload gave the app its files and showed one line of text. Each app had to build its own list, with progress, errors, retry and remove. It also took files that `accept` or `multiple` leave out when people dropped them. How much of an upload should the component do?

---

## Considered Options

- The component shows, the app sends, and a hook keeps the list
- The component sends files to an address
- The component shows only what it does today

---

## Decision Outcome

**Chosen: the component shows, the app sends.** `items` says what to show for each file. `useFileUploads` keeps that list for apps that don't have one. It calls the app's `send` function, a few files at a time.

The rules are:

- **No requests of our own.** Addresses, headers and sign-in belong to the app.
- **The same checks for dropped and chosen files.** Every refused file gets a reason that people can read. Servers must still check.
- **A failed file stays in the list,** with a button to try again.
- **A removed file stops.** `send` gets a signal for that. Leaving the page stops all of them.
- **Pictures stay on the device** until the app sends them. Their memory is given back.
- **FileUploaderBasic stays** for a single button. The two are not merged.

### Positive Consequences
- Works with any server, and with no new dependency
- Apps with a list of their own can use only the look

### Negative Consequences
- `fetch` can't tell how much was sent. A real percentage needs more code in the app
- No resuming of half a file

---

## Pros and Cons of the Options

### The component shows, the app sends
- Pro: fits every way of sending
- Con: the app writes the request

### The component sends
- Pro: less to write for a simple app
- Con: grows an option for every server and way to sign in
- Verdict: ruled out

### Only what it does today
- Pro: nothing to maintain
- Con: every app builds the same list again
- Verdict: ruled out

---

## Revisit Conditions

- When browsers tell the progress of `fetch`
- If apps need to resume large files
