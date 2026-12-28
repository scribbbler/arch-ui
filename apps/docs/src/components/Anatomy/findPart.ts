import type { AnatomyPart, Size } from './types';

/** The elements of a part. Array.from, because the site's own compiler can only spread arrays. */
export function findPart(root: ParentNode, { find, isEvery }: Pick<AnatomyPart, 'find' | 'isEvery'>): Element[] {
  const found = Array.from(root.querySelectorAll(find));
  return isEvery ? found : found.slice(0, 1);
}

/** The selector for the part in one size. site/measurements.js has the same, as the build can't read this file. */
export const fillSize = (find: string, { value, isPlain }: Size) =>
  isPlain ? find.replace(/\.[\w-]+--\{size\}/g, '') : find.replaceAll('{size}', value);
