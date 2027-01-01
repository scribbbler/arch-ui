// @vitest-environment node
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/* Builds a small app the way people do, and looks for the checker in it. */

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

interface Output { output: Array<{ fileName: string; code?: string; source?: string | Uint8Array }> }

async function bundle(source: string, mode: string) {
  const { build } = await import(createRequire(require.resolve('vitest/package.json')).resolve('vite'));
  const before = process.env.NODE_ENV;
  process.env.NODE_ENV = mode;
  try {
    const result = (await build({
      configFile: false,
      root,
      mode,
      logLevel: 'silent',
      build: { write: false, minify: false, rollupOptions: { input: 'virtual:app' } },
      plugins: [{
        name: 'app',
        resolveId: (id: string) => (id === 'virtual:app' ? resolve(root, 'app.virtual.js') : undefined),
        load: (id: string) => (id.endsWith('app.virtual.js') ? source : undefined),
      }],
    })) as Output;
    return result.output.map(({ fileName, code, source: asset }) => `${fileName}\n${code ?? asset}`).join('\n');
  } finally {
    process.env.NODE_ENV = before;
  }
}

const render = (name: string) => `
  import { createElement } from 'react';
  import { createRoot } from 'react-dom/client';
  import { ${name} } from './index.ts';
  createRoot(document.body).render(createElement(${name}));
`;
/* A message of axe-core, a class of the checker, and one of its texts. */
/* A failed match would print the whole bundle, so this gives only what it found. */
const find = (code: string) => TRACES.flatMap((trace) => code.match(trace)?.[0] ?? []);
const TRACES = [/Axe is already running/, /superui-checker/, /A button has no name/];

describe('The checker in a bundle', { timeout: 120_000 }, () => {
  it('is gone from a production build that renders it', async () => {
    const code = await bundle(render('AccessibilityChecker'), 'production');
    expect(find(code)).toEqual([]);
  });

  it('is gone from a production build that uses another component', async () => {
    const code = await bundle(render('Button'), 'production');
    expect(code.includes('superui-button')).toBe(true);
    expect(find(code)).toEqual([]);
    expect(code.includes('AccessibilityChecker')).toBe(false);
  });

  it('is there in development, so this test would notice', async () => {
    const code = await bundle(render('AccessibilityChecker'), 'development');
    expect(find(code)).toHaveLength(TRACES.length);
  });
});
