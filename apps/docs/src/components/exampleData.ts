import examples from '@generated/super-ui-site/default/examples.json';

export type ExampleId = 'website' | 'mobile-app' | 'dashboard';

/** One example. The build reads it from the code of the example itself (see site/examples.js). */
export interface Example {
  id: ExampleId;
  title: string;
  description: string;
  url: string;
  /** What its AppProvider sets on the page. */
  look: { accent: string; density?: string };
  /** Every component it uses, with its page. One without a page has a `file` for AI agents. */
  components: { name: string; url?: string; file?: string }[];
  fileCount: number;
}

export const exampleList = examples as Example[];
export const getExample = (id: ExampleId) => exampleList.find((example) => example.id === id) as Example;

/** The code is large, so it comes only when someone asks for it. */
export const loadCode: Record<ExampleId, () => Promise<{ default: unknown }>> = {
  website: () => import('@generated/super-ui-site/default/example-website.json'),
  'mobile-app': () => import('@generated/super-ui-site/default/example-mobile-app.json'),
  dashboard: () => import('@generated/super-ui-site/default/example-dashboard.json'),
};
