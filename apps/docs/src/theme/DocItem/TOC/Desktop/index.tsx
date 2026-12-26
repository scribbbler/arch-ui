import React, { type ReactElement } from 'react';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import TOC from '@theme/TOC';
import { useOpenTabToc } from '@site/src/components/useOpenTabToc';

export default function DocItemTOCDesktop(): ReactElement {
  const { frontMatter } = useDoc();
  const toc = useOpenTabToc();
  if (!toc.length) return <></>;
  return (
    <nav aria-label="On this page">
      <TOC
        toc={toc}
        minHeadingLevel={frontMatter.toc_min_heading_level}
        maxHeadingLevel={frontMatter.toc_max_heading_level}
        className={ThemeClassNames.docs.docTocDesktop}
      />
    </nav>
  );
}
