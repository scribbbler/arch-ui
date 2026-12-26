import components from '@generated/super-ui-site/default/components.json';

/** One component page. The build makes the list from the pages and the manifests (see site/plugin.js). */
export interface ComponentEntry {
  /** The name of the page in its address, such as `date-picker`. */
  page: string;
  url: string;
  title: string;
  description: string;
  group: string;
  status: string;
  accessibilityTest?: string;
  words: string;
}

/** Every component page, in the order of the menu. */
export const componentPages = components as ComponentEntry[];

/** The same pages, by group. */
export function groupPages(pages: ComponentEntry[]): [string, ComponentEntry[]][] {
  const groups = new Map<string, ComponentEntry[]>();
  for (const page of pages) groups.set(page.group, [...(groups.get(page.group) ?? []), page]);
  /* Not `[...groups]`: Docusaurus builds that for arrays only. */
  return Array.from(groups);
}
