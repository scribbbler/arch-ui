# @superuikit/eslint-plugin

Rules that check the code of Super UI, such as "use a token, not a color code".

It is for this project only, and it isn't on npm.

## The rules

| Rule | What it asks |
|------|--------------|
| `no-hardcoded-values` | Use a token for every color and size in CSS |
| `no-unknown-token` | Use only tokens that exist |
| `no-physical-properties` | Write `margin-inline-start`, not `margin-left`, so right-to-left works |
| `no-inline-style` | Put styles in a CSS file |
| `no-direct-component-import` | Import a component from its folder, not from a file inside |
| `manifest-required` | Give every component a manifest |

## License

MIT
