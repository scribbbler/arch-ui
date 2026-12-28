# Use one set of size names

**Date:** 2026-12-27
**Status:** Proposed
**Deciders:** Project owner

Builds on [0010](./0010-use-full-word-tshirt-sizing.md), which chose full words for tokens. This record finishes that work and does the same for components and docs. It changes one point of [0043](./0043-use-one-set-of-screen-sizes.md): `Grid` no longer takes `sm`, `md`, `lg` and `xl`.

---

## Context and Problem Statement

The sizes of components had four sets of names. A button was `micro`, `mini`, `compact`, `default`, `large` or `xlarge`. A field was `xs`, `sm`, `md` or `lg`. A dialog and a tag already had full words. So a 36px button was `compact` and the 36px field beside it was `sm`. Tokens had the short words too, and the map marker had tokens whose names were two steps away from its sizes.

People had to look up the name for every component, and agents guessed wrong. How do we name sizes, so that a name is the same everywhere?

---

## Considered Options

- Full words everywhere, with `medium` as the usual size
- Short words everywhere: `xs`, `sm`, `md`
- Full words, with the old names still working beside them

---

## Decision Outcome

**Chosen: full words everywhere, and no old names.**

| In code and tokens | For people, in docs and Storybook |
|---|---|
| `xxsmall` | XXSmall |
| `xsmall` | XSmall |
| `small` | Small |
| `medium` | Medium |
| `large` | Large |
| `xlarge` | XLarge |
| `xxlarge` | XXLarge |

- A component has only the sizes it needs. No size was added, and no size changed in pixels.
- The name says where a size stands among the sizes of its own component. It doesn't promise the same pixels in every component: a small table has 8px in its cells, and a small button is 36px high.
- Things that are not a size keep their words: a density is `comfortable` or `compact`, a menu is `default` or `compact`, a panel can be `full`, and an item of a carousel `auto`.
- `Accordion` had a density with the name `size`. It is `density` now, like in `Menu`.
- The text sizes of `Code` follow the type scale, where 14px is `small` and 12px is `xsmall`.
- The tokens of the map marker follow the sizes of the marker.
- The old names are gone, not kept as aliases. No package was published yet, so no app uses them. After the first release, a rename follows the rules in [versioning and breaking changes](../docs/versioning-and-breaking-changes.md).

`scripts/check-size-names.mjs` fails when an old name comes back. It runs with the other checks.

### Positive Consequences

- One list to learn, in the code and on the screen.
- Fields and buttons of the same height have the same name.

### Negative Consequences

- All apps that use a copy of the code have to change their sizes. The release note has a table with every old and new name.
- `medium` says less than `default` about which size to start with. The docs say it.

---

## Pros and Cons of the Options

### Full words everywhere

- Pro: The type scale, Dialog, Tag and Avatar already had them.
- Con: The longest rename.

### Short words everywhere

- Pro: Less to type.
- Con: Record 0010 already decided against them for tokens.

### Full words beside the old names

- Pro: Nothing breaks.
- Con: Two names for each size, forever in the docs and the types. The map marker can't have both: its old `small` is its new `large`.

---

## Revisit Conditions

Revisit if a component needs more than seven sizes, or if its sizes have no order from small to large.
