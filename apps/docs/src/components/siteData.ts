import components from '@generated/super-ui-site/default/components.json';

/** One component page. The build makes the list from the pages and the manifests (see site/plugin.js). */
export interface ComponentEntry {
  /** The name of the page in its address, such as `date-picker`. */
  page: string;
  url: string;
  title: string;
  description: string;
  group: string;
  /** The group that holds `group`, when it is a smaller one. */
  parent?: string;
  status: string;
  accessibilityTest?: string;
  words: string;
}

/** Every component page, in the order of the menu. */
export const componentPages = components as ComponentEntry[];

export interface ComponentGroup {
  label: string;
  parent?: string;
  pages: ComponentEntry[];
}

/** The same pages, by group. A smaller group comes after the one that holds it. */
export function groupPages(pages: ComponentEntry[]): ComponentGroup[] {
  const groups = new Map<string, ComponentGroup>();
  for (const page of pages) {
    const { group: label, parent } = page;
    const group = groups.get(label) ?? { label, parent, pages: [] };
    group.pages.push(page);
    groups.set(label, group);
  }
  /* Not `[...groups]`: Docusaurus builds that for arrays only. */
  return Array.from(groups.values());
}
