import React, { type ReactElement } from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';
import type { Props } from '@theme/TabItem';

/** The last line of the Code tab on a component page. */
function StorybookLink() {
  const { frontMatter } = useDoc();
  const { story } = frontMatter as { story?: string };
  const storybook = useBaseUrl('/storybook/');
  if (!story) return null;
  return (
    <p className="docs-storybook-link">
      <a href={`${storybook}?path=/story/${story}`}>Try every option in Storybook</a>
    </p>
  );
}

/** What is in a tab. The panel around it comes from Tabs. */
export default function TabItem({ children, value }: Props): ReactElement {
  return (
    <>
      {children}
      {value === 'code' && <StorybookLink />}
    </>
  );
}
