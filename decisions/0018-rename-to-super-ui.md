# Rename the design system to Super UI

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

The design system is called Arch UI, and its packages are named `@arch-ui/...`. On npm that scope belongs to someone else: KeystoneJS published `@arch-ui/icons` in 2019. We can never publish under it. Every class name also starts with `arch-`.

None of our packages has been published. On 2026-12-25 npm had no `@arch-ui/components`, `@arch-ui/tokens` or `@arch-ui/mcp-server`, and `@arch-ui/icons` was the KeystoneJS package. Every package here is at version 0.0.0 and the repo has no release tags. A rename costs little now and a lot after the first release. What should the system be called, and which names should the code use?

---

## Considered Options

- Super UI, with `@superuikit` packages and a `superui-` prefix
- Super UI in text only, keeping `arch-` in code
- Keep Arch UI and publish under another scope

---

## Decision Outcome

**Chosen: Super UI, with `@superuikit` packages and a `superui-` prefix.** The owner chose the name knowing that other libraries use similar ones. `@superui`, `@super-ui` and `@super-ui-kit` are taken on npm. He owns the `superuikit` organization there, so the scope is ours.

| What | Old | New |
|---|---|---|
| Name in text | Arch UI, Arch | Super UI |
| Packages | `@arch-ui/components` and the rest | `@superuikit/components` and the rest |
| Lint plugin | `eslint-plugin-arch`, rules `arch/...` | `@superuikit/eslint-plugin`, rules `superui/...` |
| Classes, animations, ids and private properties | `arch-`, `--arch-` | `superui-`, `--superui-` |
| MCP server command | `arch-mcp-server` | `superui-mcp-server` |
| Root package, MCP server name, Tokens Studio set | `arch-ui` | `superuikit` |

- **No old names are kept as aliases.** Nobody can have installed the packages. Design tokens such as `--color-action-primary` never carried the name, so none is renamed and the token rename protocol does not apply.
- **Breaking, but released as minor.** `docs/versioning-and-breaking-changes.md` asks for a major version and a period with both names. The commit is marked breaking, but the changeset stays at minor and there is no such period, because there is nobody to migrate. Record 0014 makes the same exception. It ends with the first release.
- **Links wait.** Addresses of the present GitHub repo and website stay until those are really renamed. They are listed in `scripts/rename-links.json`, and `scripts/rename-switch-links.mjs` switches them all in one step.
- **`scripts/rename-check.mjs` fails if the old name comes back.** CI runs it on every pull request, right after lint. It holds a short list of exceptions, each with its reason.
- **History stays.** Older decision records, release history, git history and Beads task ids keep the old name. Record 0014 gets one sentence that points here, because it says who owns `@arch-ui/icons`.

### Positive Consequences
- The packages can be published under a scope we can own
- One name in the docs, the code and the packages

### Negative Consequences
- Anyone who copied code from GitHub must replace `@arch-ui/` and `arch-` themselves, and `arch-` only at the start of a class or variable name. Replacing it everywhere would damage words such as `search-`
- Branches started before the rename will conflict, and need the rename run on them too
- Any screenshot baseline that shows the name must be made again

---

## Revisit Conditions

- We lose the `superuikit` organization on npm. npm may remove a free one that publishes nothing for a long time
- A trademark owner objects to the name. This must be settled before the first release
