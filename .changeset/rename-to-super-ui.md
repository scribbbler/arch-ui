---
"@superuikit/components": minor
"@superuikit/tokens": minor
"@superuikit/icons": minor
"@superuikit/mcp-server": minor
"@superuikit/eslint-plugin": minor
---

**Breaking:** renamed Arch UI to Super UI. Packages are now `@superuikit/...`, and class names start with `superui-` instead of `arch-`. The old packages were never published, so there is nothing to upgrade from.

- The MCP server command `arch-mcp-server` is now `superui-mcp-server`.
- The lint plugin `eslint-plugin-arch` is now `@superuikit/eslint-plugin`, and its rules start with `superui/` instead of `arch/`.

If you copied code from the repo, replace `@arch-ui/` with `@superuikit/`. Replace `arch-` with `superui-` only at the start of a class or variable name, such as `.arch-button` or `--arch-gap`. Replacing it everywhere would damage words such as `search-`.
