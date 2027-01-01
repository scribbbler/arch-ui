# Super UI

Buttons, forms, menus and the other parts an app needs. Free to use, and explained in plain words.

Super UI is a design system for React. It comes with ready-made components, the colors and spaces behind them, and a website that says when to use what.

## Is it ready?

Not yet. We're still building it, and nothing is on npm. You can read the code and try every part on your own computer.

We tested in Chromium only, and not yet with real screen readers.

## Try it

You need Node 20 or newer, and pnpm. Get a copy of this project, then run this in its folder:

```bash
pnpm install
```

| To see | Run | Then open |
|--------|-----|-----------|
| Every component | `pnpm --filter @superuikit/storybook dev` | `http://localhost:6006` |
| The website | `pnpm --filter @superuikit/docs dev` | `http://localhost:3000` |

## What is in here

| Folder | What it holds |
|--------|---------------|
| [`packages/components`](packages/components) | The React components |
| [`packages/tokens`](packages/tokens) | Colors, spaces, text sizes and other values |
| [`packages/icons`](packages/icons) | Google's Material Symbols as React components |
| [`packages/mcp-server`](packages/mcp-server) | Answers questions from AI agents |
| [`packages/eslint-plugin`](packages/eslint-plugin) | Rules that check our own code |
| [`apps/docs`](apps/docs) | The website |
| [`apps/storybook`](apps/storybook) | Every component, to try out |
| [`decisions`](decisions) | What we chose, and why |

Working with an AI agent? Give it [`llms.txt`](llms.txt).

## Something wrong or missing?

[Tell us](https://github.com/scribbbler/arch-ui/issues). Say what you did, what you expected and what you saw.

## License

MIT. The icons have the Apache 2.0 license. [Third-party notices](THIRD-PARTY-NOTICES.md) lists what comes from others.
