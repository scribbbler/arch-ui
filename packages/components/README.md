# @superuikit/components

The React components of Super UI: buttons, fields, menus, messages, tables, charts, maps and more.

**Not on npm yet.** You can't install it in your own project. The [main README](../../README.md) shows how to try it on your computer.

## How it will work

```tsx
import '@superuikit/tokens/css';
import { AppProvider, Button } from '@superuikit/components';

export function App() {
  return (
    <AppProvider>
      <Button>Book a class</Button>
    </AppProvider>
  );
}
```

It needs React 19.

## Find your way

Each component has its own folder in [`src`](src), with its code, styles, tests and a `.manifest.json`. The manifest lists its props, sizes and rules.

## License

MIT
