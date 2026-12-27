import type { AnatomyPart } from './types';

/** The elements of a part. Array.from, because the site's own compiler can only spread arrays. */
export function findPart(root: ParentNode, { find, isEvery }: Pick<AnatomyPart, 'find' | 'isEvery'>): Element[] {
  const found = Array.from(root.querySelectorAll(find));
  return isEvery ? found : found.slice(0, 1);
}
