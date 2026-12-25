import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readSource } from './test-utils/cascade';

const tokens = JSON.parse(readSource('../../tokens/build/json/tokens.json'));

/* Skips the "._" files that macOS adds on some disks. */
const manifests = readdirSync(resolve(import.meta.dirname), { recursive: true })
  .map(String)
  .filter((path) => /(^|\/)[^./][^/]*\.manifest\.json$/.test(path));

/** Most manifests list their tokens. A few group them by purpose. */
const getNames = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(getNames);

describe('Manifests', () => {
  it('are found', () => {
    expect(manifests.length).toBeGreaterThan(80);
  });

  it.each(manifests)('%s lists only tokens that exist', (path) => {
    const names = getNames(JSON.parse(readSource(path)).tokens);
    expect(names.filter((name) => !(name in tokens))).toEqual([]);
  });
});
