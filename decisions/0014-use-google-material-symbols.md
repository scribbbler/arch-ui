# Use Google's Material Symbols as the default icons

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

Arch UI should use Google's Material icons by default, both in the library and on its website, in outlined and filled versions. Today `@arch-ui/icons` holds 474 icons from `@mdi/svg`. That is Material Design Icons by Pictogrammers, a community set, not Google's. The components do not use the package at all: they draw their own SVGs, text characters and CSS shapes, so the same idea looks different from one component to the next.

Google publishes two sets. Material Icons is no longer updated. Material Symbols replaces it. Google does not publish a maintained npm package of either as SVGs. How should we deliver Google's icons to people who use Arch UI?

---

## Considered Options

- Option A — generate our own React components from a pinned SVG package that is used only while building
- Option B — depend on an SVG or React icon package at runtime
- Option C — use Google's icon font

---

## Decision Outcome

**Chosen: Option A.**

`@arch-ui/icons` generates one component per icon from `@iconify-json/material-symbols`, which is a development dependency with an exact version. People who install Arch UI never install it.

- **Style:** the Outlined family, weight 400, 24-pixel optical size. Every icon has a `filled` prop, `false` by default. Filled is for selected items and solid status icons, and is never the only sign of a state.
- **Rule for components:** filled for status icons, outlined for everything else, including close and action icons. An icon passed in by a developer is shown as given. Filled today:
  - The leading status icon in Alert and Notification
  - The complete and incomplete icons inside form fields
  - Selected stars in Rating, which show a selection rather than a status
- **Decided but not built yet:** these arrive with the new look, because they add an icon where there is none today.
  - Filled status icons in Banner, Toast and Snackbar
  - A filled warning triangle beside a field's error hint
- **Sizes:** 16, 20 and 24, as before.
- **How many:** the full current set, except six third-party platform logos (`adb`, `airplay`, `android`, `ios`, `matter`, `upi_pay`) and `done_outline`, which the source package lacks.
- **Names:** Google's name in PascalCase plus `Icon`. Earlier names stay as deprecated aliases unless Google uses the same name for another icon.
- **Generated files:** written to `packages/icons/dist` on install and build, and not committed.
- **Right-to-left:** icons that Google marks as mirrored flip on their own.
- **Components:** import icons one at a time, such as `@arch-ui/icons/CloseIcon`.

### Exceptions to the versioning policy

- **Breaking, but released as minor.** Existing icons look different by default, which `docs/versioning-and-breaking-changes.md` treats as breaking. The commit is marked breaking, but the changeset stays at minor. Every package is still at 0.0.0 and none has been published, so nobody has to migrate. (The `@arch-ui/icons` already on npm belongs to another project. Record 0018 renames ours to `@superuikit/icons`.) This exception ends with the first release.
- **No console warning for earlier names.** The policy asks for one. Each earlier name is a plain re-export of the new icon, marked `@deprecated`, so editors strike it through and it adds almost nothing to an app. A warning would need a wrapper component for each of the 334 names. Warning on import instead would stop unused icons from being removed, and could log hundreds of messages at once.

### Positive Consequences
- One source and one style for the library, the docs and Storybook
- An app ships only the icons it uses, with no font request and no layout shift
- Nothing new is installed by people who use Arch UI

### Negative Consequences
- Icons that were solid by default are now outlined, and 17 earlier names, including `ArrowLeftIcon` and `ArrowRightIcon`, now show a different drawing. The changeset lists them, and the names with no close match
- The Apache License 2.0 and a notice must ship with `@arch-ui/icons`, next to our own MIT licence
- The `@arch-ui/icons` download grows from about 70 KB to about 1 MB, because it holds the full set. Apps still ship only the icons they use
- The package that supplies the SVGs is maintained by Iconify, not Google, so its drawings need a spot check after each update
- A fresh install must run the generator. An install with `--ignore-scripts` needs `pnpm build` afterwards

---

## Pros and Cons of the Options

### Option A
- Pro: works with server rendering, offline and strict content policies
- Pro: we control names, props, accessibility and mirroring
- Con: we maintain a small generator

### Option B
- Pro: no generator
- Con: adds a third-party package to every install, with names and props we do not control
- Verdict: ruled out. The package should be used only while building

### Option C
- Pro: weight, fill and size can change with CSS
- Con: a large font file, and icon names show as text until it loads
- Con: needs a font request, or subsetting in every app
- Verdict: ruled out. It costs more for a library that shows a few icons per page

---

## Revisit Conditions

- Google publishes a maintained npm package of Material Symbols SVGs
- The source package goes six months without following Google's updates
- Arch UI needs more than one weight
