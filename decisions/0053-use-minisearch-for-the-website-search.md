# Use MiniSearch for the website's search

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

The website has well over a hundred pages and no search. People look for things by their own words: someone who types "popup" wants a dialog, a popover or a menu. Every page already has a hidden list of such words.

The owner approved one new package for this. It has to be well maintained, have a license that fits ours (MIT), and work completely on our own site: no outside service, account, key or tracking. It should also work in the preview on a developer's computer, and the filter on the All components page should understand the same words.

How should people search the website?

---

## Considered Options

- MiniSearch — a small search library. We make the list of pages and the search window ourselves
- `@easyops-cn/docusaurus-search-local` — a ready-made search for Docusaurus
- Pagefind — makes a search from the finished pages
- `docusaurus-lunr-search` — another ready-made search for Docusaurus
- A hosted search, such as Algolia

---

## Decision Outcome

**Chosen: MiniSearch, version 7.2.0.**

It does one thing, has no dependencies of its own, and runs in the browser. The build writes one file with the title, sentence, hidden words and text of each page. The browser loads that file and the library when someone opens the search, and not before. The window uses our own Modal and Input. The filter on All components uses the same code, so both understand the same words.

### Positive Consequences
- Nothing that people type leaves their browser
- The search looks and works like the rest of Super UI
- A new page is found without extra work, by its hidden words too
- One package was added, with nothing behind it

### Negative Consequences
- We look after about 400 lines of our own: reading the pages, and the search window
- The words are taken from the page files, so text that a component adds on the page is not found
- The file grows with the site. It is about 100 KB compressed today

---

## Pros and Cons of the Options

### MiniSearch
- Pro: MIT license, no dependencies, about 18 KB compressed
- Pro: finds a word from its first letters, forgives typing mistakes, and lets hidden words count more than text
- Pro: works the same in the preview and on the finished site
- Con: no window and no list of pages, so we make those

### `@easyops-cn/docusaurus-search-local`
- Pro: works soon after installing it. MIT license
- Con: 17 dependencies, one of them a program for each kind of computer
- Con: its own look, which we would have to write over
- Verdict: more to install and keep up to date than the search itself

### Pagefind
- Pro: loads only small parts of the list, which is best for very large sites. MIT license
- Con: a separate program for each kind of computer, and it only works after a full build
- Con: can't be used for the filter
- Verdict: a good choice for thousands of pages, which we don't have

### `docusaurus-lunr-search`
- Pro: made for Docusaurus. MIT license
- Con: last changed in January 2025, with 14 dependencies
- Verdict: not looked after well enough

### A hosted search
- Pro: strong results, and nothing to look after
- Con: needs an account and a key, and sends what people type to another company
- Verdict: not allowed by the conditions above

---

## Revisit Conditions

- The file with the words is larger than 300 KB compressed
- MiniSearch gets no updates for two years, or has a security problem that isn't fixed
- The website is offered in more languages, or in more than one version at a time
