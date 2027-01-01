# Serve Inter from our own site

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

The tokens ask for the font Inter. The website never loaded it, so people without Inter saw the font of their device. Storybook asked Google for it, so Google heard of every visit.

The package `@fontsource-variable/inter` 5.3.2 was already installed, for the visual tests. It has the font files and their license, the SIL Open Font License 1.1.

Where should the website and Storybook get the font?

---

## Considered Options

- Serve the files of the package we already have
- Ask Google for the font
- Show the font of the device

---

## Decision Outcome

**Chosen: serve the files of the package we already have.**

The website now names the package too. We use two files: one for western European letters (48 KB) and one for the rest of the Latin alphabet (85 KB). A browser gets a file only when a page has a letter from it. Other scripts use the font of the device, which was so before. The license is published next to the font.

People who build with Super UI still choose how they load the font. "Set it up" tells them.

### Positive Consequences
- Everyone sees the same letters
- No other company sees who visits
- Nothing new to install

### Negative Consequences
- About 48 KB more for a first visit
- The two `@font-face` rules are written once for the website and once for Storybook

---

## Pros and Cons of the Options

### Serve the files of the package we already have
- Pro: private, and works without a connection to anyone else
- Con: we publish the license with it, and update the package ourselves

### Ask Google for the font
- Pro: no files of our own
- Con: tells Google about every visit
- Verdict: ruled out

### Show the font of the device
- Pro: nothing to load
- Con: the look differs from device to device, and from our pictures
- Verdict: ruled out

---

## Links

- `apps/docs/src/css/inter.css`
- `apps/storybook/.storybook/inter.css`
- `THIRD-PARTY-NOTICES.md`
