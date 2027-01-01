# Keep every built-in word in one list

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

`AppProvider` takes words for the built-in ones (ADR 0044). But only eleven components read them. The others had words in a `labels` prop (ADR 0009), and some had English words that no one could change. An app in German had to repeat its words at each button, and people with a screen reader still heard English.

ADR 0009 said to think again above 50 words. There are more than 80 groups of words now.

How can someone translate everything once, and how do we keep new English words out?

---

## Considered Options

- One list, with a part for each component, that every component reads
- Only the `labels` prop, with ready sets of words to pass on
- A package for translations

---

## Decision Outcome

**Chosen: one list that every component reads.**

- **The type `Locale` is the list.** It has a part for each component, made from the types of their `labels`. `en_US` is the same list in English, to start a translation from.
- **A component takes a word from its own props first, then from the app, then in English.** All use the hook `useWords` for that. `labels` works as before.
- **Words that a prop already sets, such as `placeholder` and `backLabel`, are in the list too.** They don't get a second place in `labels`.
- **English words live only in `.labels.ts` files.** A test reads the code and fails for a word anywhere else, for a word that isn't in the list, and for a component that goes around `useWords`. Another test gives each component other words, and fails when it still shows or says English.
- **A component brings its own English.** Without a provider, an app doesn't load the words of the others.
- **The calendar in a date field takes its words from `calendar`.** They are not in the list twice.
- **We write no translations.** Someone who speaks the language should.

`AccessibilityChecker` stays in English, because only developers see it.

### Positive Consequences
- One place to translate, and TypeScript says what is missing
- New words can't be forgotten

### Negative Consequences
- An app with `AppProvider` loads all English words, about 6 KB compressed
- A new word needs a line in the list
- `useLocale` no longer has the names that nothing used, such as `accordion.collapse`
- Names from before the list, such as `alert.close`, still work in a provider, but have to go one day

---

## Pros and Cons of the Options

### Only the `labels` prop, with ready sets of words
- Pro: no context
- Con: every use of every component has to pass them on, and one is soon forgotten
- Verdict: ruled out

### A package for translations
- Pro: also knows plurals
- Con: a new dependency, and most apps have one of their own
- Verdict: ruled out. Words can be functions, so an app can call its own package in them

---

## Revisit Conditions

- When we offer translations ourselves
- When an app needs two languages on one page more often than a second `LocaleProvider` can bear
