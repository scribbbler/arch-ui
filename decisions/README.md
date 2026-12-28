# Super UI — Decision Log

Every significant decision made during the creation and maintenance of Super UI lives here as a Markdown Architectural Decision Record (MADR). This includes technical, structural, tooling, and design decisions.

---

## Rules

- **Append only.** Records are never deleted. If a decision changes, a new record supersedes the old one and links back to it.
- **One decision per file.** If a single document covers two decisions, split it.
- **Write the record before implementing.** The decision exists here first, then in code.
- **Numbers are permanent.** Once assigned, a number never changes — even if the decision is superseded.
- **Agents read this folder.** Write clearly. Avoid ambiguity. Prose that requires interpretation will be interpreted incorrectly.

---

## Status Definitions

| Status | Meaning |
|---|---|
| `Proposed` | Under consideration, not yet decided |
| `Accepted` | Active — follow this decision |
| `Deprecated` | Was accepted, no longer applies, no replacement |
| `Superseded` | Replaced by a newer record — link provided |

---

## Folder Structure

As the number of records grows, they move into category subfolders. Numbers remain globally unique across all folders.

```
decisions/
├── foundation/        # Monorepo, tokens, CSS approach, RTL
├── components/        # Manifest, component API patterns, accessibility
├── tooling/           # Style Dictionary, Storybook, Astro, ESLint
└── agent/             # MCP server, llms.txt, Beads
```

For now, all records live at the root. Categorise when the count exceeds 15.

---

## Index

> Records before 0018 use the old name. Read "Arch" and "Arch UI" as Super UI, `arch-` as `superui-`, and `@arch-ui/` as `@superuikit/`.

| # | File | Decision | Status |
|---|---|---|---|
| 0001 | `0001-use-pnpm-monorepo.md` | Use pnpm workspaces for monorepo structure | Accepted |
| 0002 | `0002-use-three-layer-token-architecture.md` | Use three-layer token architecture | Accepted |
| 0003 | `0003-use-css-custom-properties.md` | Use CSS custom properties for component styling | Accepted |
| 0004 | `0004-ship-mcp-server-as-first-class.md` | Ship MCP server as a first-class deliverable | Accepted |
| 0005 | `0005-use-component-manifest-as-source-of-truth.md` | Use component manifest JSON as source of truth | Accepted |
| 0006 | `0006-use-style-dictionary-for-tokens.md` | Use Style Dictionary for the token pipeline | Accepted |
| 0007 | `0007-use-astro-for-docs.md` | Use Astro for the documentation site | Accepted |
| 0008 | `0008-use-storybook-for-component-explorer.md` | Use Storybook for the component explorer | Accepted |
| 0009 | `0009-use-labels-prop-for-internationalisation.md` | Use a `labels` prop for component string internationalisation | Accepted |
| 0010 | `0010-use-full-word-tshirt-sizing.md` | Use full-word t-shirt sizing for token names | Accepted |
| 0011 | `0011-use-eslint-suppressions-baseline.md` | Use an ESLint suppressions file to baseline existing lint errors | Proposed |
| 0012 | `0012-use-ci-generated-visual-baselines.md` | Generate visual regression baselines in CI and commit them | Proposed |
| 0014 | `0014-use-google-material-symbols.md` | Use Google's Material Symbols as the default icons | Proposed |
| 0015 | `0015-use-top-layer-for-field-popups.md` | Use the top layer for lists and calendars that fields open | Proposed |
| 0016 | `0016-use-shared-overlay-behavior.md` | Use shared behavior for overlays: closing, focus and scrolling | Proposed |
| 0017 | `0017-build-the-component-token-layer.md` | Build the component token layer, with accent and density settings | Proposed |
| 0018 | `0018-rename-to-super-ui.md` | Rename the design system to Super UI | Proposed |
| 0019 | `0019-tell-typing-from-tab-focus-in-fields.md` | Tell typing from Tab focus in fields | Proposed |
| 0020 | `0020-place-popovers-and-tooltips-in-one-helper.md` | Place popovers and tooltips in one helper | Proposed |
| 0021 | `0021-keep-our-own-list-of-countries.md` | Keep our own list of countries and dial codes | Proposed |
| 0022 | `0022-announce-updates-from-one-place.md` | Announce updates to screen readers from one place | Proposed |
| 0023 | `0023-let-people-use-the-page-during-a-tour.md` | Let people use the page during a tour | Proposed |
| 0024 | `0024-export-one-component-per-chart.md` | Export one component per chart, drawn with our own SVG | Proposed |
| 0025 | `0025-use-patterns-and-shapes-with-chart-colors.md` | Use patterns and shapes with chart colors | Proposed |
| 0026 | `0026-use-native-scrolling-for-the-carousel.md` | Use native scrolling for the carousel | Proposed |
| 0027 | `0027-place-map-parts-by-pixel-over-any-map.md` | Place map parts by pixel over any map | Proposed |
| 0028 | `0028-pass-ai-answers-as-ready-content.md` | Pass AI answers as ready content, never as raw text to convert | Proposed |
| 0029 | `0029-announce-ai-answers-once-and-let-people-scroll.md` | Announce an AI answer once, and let people scroll in peace | Proposed |
| 0030 | `0030-open-menus-where-they-are-in-the-page.md` | Open menus where they are in the page | Proposed |
| 0031 | `0031-build-dates-on-the-browser.md` | Build dates and calendars on the browser | Proposed |
| 0033 | `0033-keep-table-logic-apart-from-its-look.md` | Keep table logic apart from its look | Proposed |
| 0034 | `0034-draw-only-the-rows-near-the-screen.md` | Draw only the rows near the screen | Proposed |
| 0035 | `0035-keep-the-data-table-a-real-table.md` | Keep the data table a real table | Proposed |
| 0036 | `0036-share-field-behavior.md` | Share one behavior between all fields | Proposed |
| 0037 | `0037-hold-choices-in-lists-and-groups.md` | Hold choices in lists and groups | Proposed |
| 0038 | `0038-let-the-app-send-files.md` | Let the app send files | Proposed |
| 0039 | `0039-let-panels-stay-open-beside-the-page.md` | Let panels stay open while people use the page | Proposed |
| 0040 | `0040-set-sheet-heights-without-a-drag.md` | Set sheet heights without needing a drag | Proposed |
| 0041 | `0041-update-an-open-message-in-place.md` | Update an open message in place | Proposed |
| 0042 | `0042-let-people-bring-their-own-colors.md` | Let people bring their own colors and photos | Proposed |
| 0043 | `0043-use-one-set-of-screen-sizes.md` | Use one set of screen sizes for props | Proposed |
| 0044 | `0044-put-the-providers-in-one-wrapper.md` | Put the providers in one wrapper, and warn about pale themes | Proposed |
| 0045 | `0045-add-treemap-flow-and-ranking-charts.md` | Add treemap, flow and ranking charts | Proposed |
| 0046 | `0046-draw-only-the-columns-near-the-screen.md` | Draw only the columns near the screen | Proposed |
| 0047 | `0047-put-links-and-search-in-menus.md` | Put links and search in menus | Proposed |
| 0048 | `0048-follow-the-language-of-the-page.md` | Follow the language of the page | Proposed |
| 0049 | `0049-float-one-button-over-the-page.md` | Float one button over the page | Proposed |
| 0050 | `0050-use-three-see-through-surfaces.md` | Use three see-through surfaces that stay readable on anything | Proposed |
| 0051 | `0051-change-colors-on-one-part-with-an-attribute.md` | Change the colors of one part with an attribute | Proposed |
| 0052 | `0052-check-accessibility-while-building.md` | Check accessibility while people build | Proposed |
| 0053 | `0053-use-minisearch-for-the-website-search.md` | Use MiniSearch for the website's search | Proposed |
| 0054 | `0054-keep-every-word-in-one-list.md` | Keep every built-in word in one list | Proposed |
| 0055 | `0055-lift-the-second-button-off-dark-panels.md` | Lift the second button off dark panels | Proposed |
| 0056 | `0056-serve-inter-from-our-own-site.md` | Serve Inter from our own site | Proposed |
| 0057 | `0057-send-form-values-without-page-language.md` | Send form values without the language of the page | Proposed |
| 0058 | `0058-call-nothing-stable-before-version-1.md` | Call nothing stable before version 1 | Proposed |
| 0059 | `0059-keep-page-styles-out-of-components.md` | Keep the styles of a page out of components | Proposed |
| 0060 | `0060-use-standard-names-for-the-website.md` | Use standard names for the structure of the website | Proposed |
| 0061 | `0061-show-examples-from-their-own-code.md` | Show the examples from their own code | Proposed |
| 0062 | `0062-press-only-what-people-see.md` | Press only what people see, and more only where nothing else is | Proposed |
| 0063 | `0063-give-every-page-the-same-sections.md` | Give every component page the same sections | Proposed |
| 0064 | `0064-use-one-set-of-size-names.md` | Use one set of size names | Proposed |
| 0065 | `0065-messages-wait-for-a-place.md` | Show one snackbar and three toasts, and let the others wait | Proposed |
| 0066 | `0066-give-foundations-and-patterns-the-same-sections.md` | Give foundation and pattern pages the same sections | Proposed |
| 0068 | `0068-give-badges-a-place-without-drawings.md` | Give badges a place, without drawings | Proposed |
| 0069 | `0069-build-cards-from-four-parts.md` | Build cards from four parts | Proposed |
| 0070 | `0070-show-badges-of-someone-else-on-the-website-for-now.md` | Show badges of someone else on the website for now | Proposed |

0013 is reserved for the Vercel record.

---

## How to Add a New Record

1. Assign the next available number
2. Create the file: `NNNN-verb-noun-describing-decision.md`
3. Use `TEMPLATE.md` — do not invent a new structure
4. Add a row to the index above
5. If it supersedes an existing record, update that record's status to `Superseded` and add the link

**File naming rules:**
- Active voice verb first: `use-`, `adopt-`, `avoid-`, `migrate-to-`
- Lowercase kebab-case
- Concise — the file name should make the decision clear without opening the file

**Claude Code:** before making any decision that changes architecture, token structure, component API, or documentation format — check this index first. If a record exists, follow it. If no record covers the decision you are about to make, create one and flag it for review before proceeding.
