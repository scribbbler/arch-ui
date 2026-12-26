# Check accessibility while people build

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (approved adding axe-core; the rest to review)

---

## Context and Problem Statement

People find most accessibility problems late, in a test before a release. A tool on the page shows them while the code is still fresh. It needs a set of rules, and we don't want to write our own. The owner approved `axe-core`, and no other package.

The tool must never reach the people who use an app, and must cost nothing for those who don't use it. How do we ship it?

---

## Considered Options

- A normal dependency, loaded on demand in development
- An optional peer dependency
- A package of its own

---

## Decision Outcome

**Chosen: a normal dependency, loaded on demand in development.**

- `AccessibilityChecker` is a small component. Its only link to the tool is `import('./Checker')`, inside a branch that compares `process.env.NODE_ENV` with `'development'`. Bundlers remove that branch in production, and the tool, its styles and axe-core go with it. The comparison and the import must stay in one block.
- `production.test.ts` builds a small app with Vite and fails if a trace is left. We also tried esbuild and webpack by hand, with the same result.
- It runs only in `development`, not in `test`, so it never slows the tests of an app.
- It leaves out frames and preloading, so nothing goes over the network.
- The rules run in parts, and the slowest one (contrast) takes 300 texts at a time. The check waits for a quiet second, and stops as soon as people type, press or scroll.
- Every rule has our own words. A test fails when an update of axe-core brings a rule without them.

### License

axe-core is under the Mozilla Public License 2.0. It covers its own files, not ours or those of an app. We use it unchanged, as a package, so Super UI stays MIT. Two things to keep: don't copy its files or texts into our code, and if we ever change its files, publish those changes. Apps don't pass it on, because a production build doesn't hold it.

### Positive Consequences
- One line to add, nothing to install
- No bytes for the people who use an app

### Negative Consequences
- Everybody who installs Super UI downloads about 3 MB more to their computer
- The words are only in English, because they are for people who build. ADR 0009 is about words for everybody

---

## Pros and Cons of the Options

### A normal dependency
- Pro: works right away, and its version always fits
- Con: takes disk space for those who don't use it

### An optional peer dependency
- Pro: only those who want it download it
- Con: the components come from one entry, so a bundler that follows the import stops with an error in development when axe-core is missing. That would break people who never use the checker
- Verdict: ruled out

### A package of its own
- Pro: no cost for anybody else
- Con: one more package to find, release and keep in step
- Verdict: the best next step if the 3 MB bother people

---

## Revisit Conditions

- If the components get more than one entry, an optional peer dependency works too
- If people ask for the words in another language

---

Builds on: [0009-use-labels-prop-for-internationalisation.md](0009-use-labels-prop-for-internationalisation.md)
