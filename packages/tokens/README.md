# @superuikit/tokens

The values behind Super UI: colors, spaces, corners, text sizes and movement. They are plain CSS, so they also work without React.

**Not on npm yet.** You can't install it in your own project. The [main README](../../README.md) shows how to try it on your computer.

## What you can import

| Import | What you get |
|--------|--------------|
| `@superuikit/tokens/css` | Every token as a CSS variable, for light and dark |
| `@superuikit/tokens/brand-template` | The tokens to change for your own brand |
| `@superuikit/tokens/json` and `/ts` | The same values for tools and TypeScript |

```css
.card {
  background: var(--color-surface-raised);
  border-radius: var(--radius-component-medium);
}
```

## Change a value

Edit it in [`src`](src), then run `pnpm tokens:build` in the top folder. Never edit the files in `build`.

## License

MIT. [Third-party notices](THIRD-PARTY-NOTICES.md) lists what comes from others.
