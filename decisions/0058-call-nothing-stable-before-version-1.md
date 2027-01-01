# Call nothing stable before version 1

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

The website said that nothing is stable yet. The server for AI agents said "stable" for the same components, because it read the word in the manifest. Which one is right?

---

## Considered Options

- Show "beta" for a stable component until version 1, everywhere
- Change every manifest to "beta" now, and back at version 1
- Say "stable" everywhere

---

## Decision Outcome

**Chosen: show "beta" until version 1, everywhere.** "Stable" promises that nothing breaks without a new main version. Before version 1, we can't promise that.

The manifests keep "stable", which means that the component is finished. `packages/components/status.mjs` has the one rule, `getShownStatus`. The website and the server for AI agents both use it. It reads the version of `@superuikit/components`, so version 1 turns the word on by itself.

### Positive Consequences
- People and AI agents hear the same
- Nothing to remember at version 1

### Negative Consequences
- Someone who opens a manifest reads "stable", and on the website "beta"

---

## Pros and Cons of the Options

### Change every manifest
- Pro: the word is the same in the file and on the page
- Con: we lose which components are finished
- Verdict: ruled out

### Say "stable" everywhere
- Pro: sounds good
- Con: not true yet
- Verdict: ruled out

---

## Revisit Conditions

- At version 1, or when a component gets its own version
