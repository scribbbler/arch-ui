# Pass AI answers as ready content, never as raw text to convert

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

An AI answer often has more than plain sentences: lists, links, tables and code. A model usually writes these as Markdown, sometimes as HTML. Someone has to turn that text into something a page can show.

A model can be tricked into writing harmful output, for example by text on a page that it read. HTML from a model can run a script. A link can lead to `javascript:`. A picture address can carry private words to another site as soon as the picture loads. Super UI also has no Markdown library, and adding one needs approval. How should a formatted answer get into `AiMessage` safely?

---

## Considered Options

- Option A — The app passes React content as children
- Option B — `AiMessage` takes Markdown, and we add a library
- Option C — `AiMessage` takes Markdown, and we write a small reader of our own
- Option D — `AiMessage` takes HTML and cleans it

---

## Decision Outcome

**Chosen: Option A.** React shows text as text, so nothing in an answer runs unless the app builds it.

The rules are:

- **Children are React content.** A plain string keeps its line breaks. Anything else shows as the app made it.
- **No HTML from a string, anywhere.** No AI component has a prop for it, and none uses `dangerouslySetInnerHTML`. A test checks this.
- **Plain elements look right.** `AiMessage` styles `p`, `ul`, `ol`, `h1` to `h6`, `pre`, `code`, `table`, `blockquote`, `hr` and `a`, so the output of any Markdown library that makes React elements fits in. Super UI components inside an answer keep their own look.
- **Links are checked.** `AiSource` and `AiSourceList` link only to `http`, `https`, `mailto`, `tel` and addresses on the same site. For anything else they show the title without a link. The same check is exported as `isSafeAiLink`, for links that the app builds.
- **Pictures are the app's choice.** The docs say to show only pictures from places the app trusts.
- **No calls and no names.** The components know nothing about where an answer comes from. The app says what state it is in.

### Positive Consequences
- No new dependency, and no code of ours that has to read untrusted text
- Works with any Markdown library, with structured answers, and with plain text
- An answer can hold real components, such as a card for a class

### Negative Consequences
- An app that gets Markdown has to choose a library, or ask the model for structured answers
- An app can still pass something unsafe that it made itself

---

## Pros and Cons of the Options

### Option A
- Pro: Safe unless the app goes out of its way
- Pro: The smallest thing to maintain
- Con: One more step for the app

### Option B
- Pro: Easiest for the app
- Con: A dependency for everyone, also for apps that don't use it
- Verdict: Ruled out for now. It could be a separate package later.

### Option C
- Con: Markdown has many rules, and half-finished text while streaming makes it harder
- Verdict: Ruled out. A reader of untrusted text is the wrong place for shortcuts.

### Option D
- Con: Cleaning HTML is hard to get right, and needs updates as browsers change
- Verdict: Ruled out

---

## Revisit Conditions

If most apps end up adding the same Markdown library, offer a small separate package that turns Markdown into React content with these rules built in.
