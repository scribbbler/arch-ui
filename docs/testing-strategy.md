# Testing Strategy

Every layer of the system has a different testing concern. This document defines what to test, how, and what "done" means for each.

---

## Test Types and Tools

| Type | Tool | Runs in |
|---|---|---|
| Unit tests | Vitest | CI on every PR |
| Component behaviour | Vitest + Testing Library | CI on every PR |
| Accessibility | axe-core via `@axe-core/react` | CI on every PR |
| Visual regression | Playwright screenshots | CI on every PR |
| Token validation | Custom JSON schema validator | CI on every PR |
| Manifest validation | JSON Schema (ajv) | CI on every PR |
| MCP tool tests | Vitest | CI on every PR |

---

## Unit Tests — What to Test Per Component

Every component test file must cover:

### Rendering
- Renders without crashing with default props
- Renders each variant without crashing
- Renders each size without crashing
- Snapshot test of default render (update intentionally, never auto-update)

### Props
- Required props produce correct output
- Optional props with defaults render correctly without being passed
- Boolean props toggle the right class or attribute
- Invalid prop values do not crash (TypeScript catches this, but test the boundary)

### Behaviour
- Click handlers fire when not disabled
- Click handlers do not fire when disabled
- Form elements respond to onChange
- Controlled and uncontrolled modes work correctly where applicable

### States
- Disabled state: correct attribute, no interaction
- Loading state: spinner present, button not clickable
- Error state: error styling applied, aria-invalid set

---

## Accessibility Tests — Required for Every Component

Use `@axe-core/react` in tests. Every component test must include:

```typescript
import { axe } from 'jest-axe' // or vitest equivalent

it('has no accessibility violations', async () => {
  const { container } = render(<Component />)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

Additionally, test manually checkable items:

- Focus is visible on keyboard navigation (`:focus-visible` exists in CSS — verify the rule exists in the CSS file)
- `aria-label` or `aria-labelledby` present on icon-only elements
- `role` attribute matches manifest definition
- `aria-disabled` set when `disabled` prop is true (not just HTML `disabled`)
- Error messages linked to inputs via `aria-describedby`

---

## Visual Regression Tests — What They Cover

Visual regression tests catch unintended changes to component appearance across the entire component surface.

### Setup
Playwright takes a screenshot of every story in the built Storybook. The config is `apps/storybook/playwright.config.ts` and the tests are in `apps/storybook/visual-tests/`. The clock is fixed, and fonts and images are served locally, so screenshots do not depend on the date or the network.

Baselines are Linux images in `apps/storybook/visual-tests/__snapshots__/linux/`, committed to the repo. CI generates them in the Playwright Docker image. Images made on macOS or Windows do not match and are ignored by git.

### What gets a screenshot
- Every story, in light and dark themes. A variant, size or state without a story is not covered.
- Not covered yet: hover and focus states, and components that open on click, such as Modal and Drawer. Their stories show only the button that opens them.

### Areas to press
`visual-tests/press-areas.spec.ts` presses controls with a real mouse, and looks in every story for a control whose unseen area covers another one. Run only this with `pnpm --filter @superuikit/storybook exec playwright test press-areas`. `visual-tests/layout.spec.ts` measures sizes, colors and what fits on a line in a few stories.

### Contrast in a card with its own colors
`visual-tests/card-own-colors.spec.ts` puts every component with a background of its own in a card with `colors`, and measures the contrast of words, icons and focus rings. It compares no pictures, so it runs on any computer: `pnpm --filter @superuikit/storybook build`, then `pnpm test:contrast`. It has its own CI job, `contrast`, which has to pass.

A new component with a background needs a line in `apps/storybook/src/CardSurfaces.tsx`. Without one, the test fails and names the component. If it can never be in a card, put it in `NOT_IN_A_CARD` in `visual-tests/surfaces.ts`, with the reason.

### Do and don't pairs on the website
`visual-tests/pairs.spec.ts` opens every page of the built website that has pairs, in light and dark. It finds what would disappear on the gray panel, such as a gray button, and names each pair that needs `hasBox` or has it for nothing. It also runs with `pnpm test:contrast`, and needs `pnpm --filter @superuikit/docs build` first.

### Workflow
- A pull request that changes visual output fails the visual test. So does a new story without a baseline.
- For now the `visual-regression` job is advisory: it reports problems but does not fail the CI workflow. Removing `continue-on-error` from the `visual-regression` job in `.github/workflows/ci.yml` makes it block.
- Before committing the first baselines, compare the `visual-baselines` images from two CI runs of the same commit. The tests allow no changed pixels, and that is untested on Linux. If the images differ, fix the cause or loosen the tolerance first.
- Open the `visual-regression-report` artifact of the failed run to see the diffs.
- If the change is intended, download the new images with `gh run download <run-id> -n visual-baselines -D apps/storybook/visual-tests/__snapshots__`. Check them, then commit them in the same pull request.
- When you delete or rename a story, delete its old baselines.
- To test locally, run `pnpm --filter @superuikit/storybook build`, then `pnpm test:visual`. The first run writes local baselines. After an intended change, run `pnpm test:visual --update-snapshots`.
- To upgrade Playwright, change the `@playwright/test` version and the image tag in `.github/workflows/ci.yml` together, then renew the baselines.

### What visual regression protects against
- A token value change rippling unexpectedly through multiple components
- A CSS specificity bug overriding a component style
- Dark mode tokens not applying correctly
- A new component import accidentally inheriting styles from another component

Claude Code: never auto-update snapshots. Always flag visual diffs to the user for review.

---

## Token Validation Tests

Run a validation script in CI that checks:

1. Every semantic token references a primitive that exists — no dangling aliases
2. Every component token references a semantic token that exists — no dangling aliases
3. No token has a hardcoded value at the semantic or component layer (all values must be alias references)
4. The CSS output file contains a variable for every token in the JSON output
5. The TypeScript output exports a constant for every token in the JSON output

This script lives at `packages/tokens/scripts/validate.ts` and runs as part of `pnpm tokens:build`. `pnpm --filter @superuikit/tokens test` checks the build, and the contrast of every color pair in light, dark and each accent.

---

## Token Use in Components

`scripts/check-tokens.mjs` fails when a component holds a fixed value, or uses a token it should not. It reads stylesheets and component code. Record 0017 has the rules.

```bash
node scripts/check-tokens.mjs                 # what CI runs
node scripts/check-tokens.mjs Button Input    # only these
```

System colours such as `GrayText` need no entry inside `@media (forced-colors: active)`. A value that is right without a token goes in `scripts/token-check/<Component>.json` under `allow`, with a reason. Remove the entry when the value goes: an entry that matches nothing also fails.

---

## Manifest Validation Tests

Every component manifest is validated against `manifest.schema.json` in CI. Validation checks:

- All required fields are present (name, description, category, status, variants, states, props, usage)
- Usage do/doNot arrays are non-empty
- Every prop has a description
- Props marked required have no default value (or the default is explicitly `null`)
- `relatedComponents` references components that exist in the system

This runs automatically on every PR that touches a `.manifest.json` file.

---

## MCP Server Tests

The MCP server has integration tests that verify each tool returns correctly structured data:

- `get_component("Button")` returns a complete manifest with all required fields
- `find_component("file upload drag and drop")` returns relevant results, not empty
- `get_token("color-action-primary")` returns value, rawValue, type, usage, doNotUse
- `validate_usage("Button", { variant: "invalid" })` returns `valid: false` with errors
- `get_component("nonexistent")` returns an error with a list of similar names, not a crash

---

## Coverage Requirements

| Package | Minimum coverage |
|---|---|
| `@superuikit/tokens` (validation scripts) | 90% |
| `@superuikit/components` | 80% statement coverage |
| `@superuikit/mcp-server` | 85% statement coverage |

Claude Code: do not game coverage by testing implementation details. Cover behaviour.

---

## What is Not Tested Here

- Visual design decisions (whether a colour looks good) — human review
- Whether a component matches its Figma spec exactly — human review
- Browser compatibility beyond what Playwright covers — manual testing on release
- Performance benchmarks — not in scope for v0.1
