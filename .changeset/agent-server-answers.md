---
"@superuikit/mcp-server": patch
---

The server for AI agents gives better answers.

- `validate_usage` accepts correct `FormControl` code. It also knows parts, such as `FormLabel` and `ModalHeader`. If it can't check the props of a part, it says so. An HTML attribute that a manifest leaves out, such as `onClick`, gives a warning and no error.
- `find_component` puts an exact name first, then everyday words, such as "dropdown" or "ask before deleting". Only an exact name has a `confidence` of 1.
- `get_component` works for `FormControl`, and its examples show required props only.
- The `card-list` pattern uses `Grid` and has no inline styles.
