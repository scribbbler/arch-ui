# Use an ESLint suppressions file to baseline existing lint errors

**Date:** 2026-12-24
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

The CI lint step crashed on Node 20 because `eslint.config.js` imports the `arch` plugin as TypeScript. Moving CI to Node 24 fixed the crash and revealed 336 existing errors in 111 files. None are auto-fixable.

Lint runs before tests and build, so these errors block every pull request. Fixing them all touches several packages and needs new tokens, which is too much for one change. How should we make lint useful in CI before the existing errors are fixed?

---

## Considered Options

- Suppressions baseline — record existing errors in `eslint-suppressions.json` and fail only on new ones
- Fix everything first — leave CI failing until all 336 errors are resolved
- Relax the rules — downgrade the failing rules to warnings or turn them off

---

## Decision Outcome

**Chosen: Suppressions baseline.**

Existing errors are recorded in `eslint-suppressions.json` at the repo root using ESLint's built-in bulk suppressions. All rules stay at `error`, so new violations still block a pull request.

### Positive Consequences
- CI can pass, and tests and build run on every pull request
- New violations fail
- The file only shrinks: lint also fails when a fixed error is still listed, until the file is pruned

### Negative Consequences
- Existing errors, including references to missing tokens, are hidden from normal lint output
- Suppressions are counted per file and rule, so fixing one error and adding another of the same rule in the same file is not caught
- The baseline must be worked down deliberately

---

## Pros and Cons of the Options

### Suppressions baseline
- Pro: built into ESLint, no new dependency
- Pro: keeps every rule strict for new code
- Con: hides existing errors until they are fixed

### Fix everything first
- Pro: no hidden errors
- Con: blocks all other work behind a large change across packages
- Verdict: ruled out; the errors can be fixed in batches

### Relax the rules
- Pro: simple
- Con: new violations would go unnoticed, and `docs/eslint-rules.md` does not allow warnings
- Verdict: ruled out

---

## Revisit Conditions

Delete `eslint-suppressions.json` and supersede this record when the baseline reaches zero errors.
