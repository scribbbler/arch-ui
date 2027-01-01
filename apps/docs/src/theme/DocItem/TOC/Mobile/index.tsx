import React, { type ReactElement } from 'react';
import clsx from 'clsx';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import TOCCollapsible from '@theme/TOCCollapsible';
import { useOpenTabToc } from '@site/src/components/useOpenTabToc';

export default function DocItemTOCMobile(): ReactElement {
  const { frontMatter } = useDoc();
  const toc = useOpenTabToc();
  if (!toc.length) return <></>;
  return (
    <TOCCollapsible
      toc={toc}
      minHeadingLevel={frontMatter.toc_min_heading_level}
      maxHeadingLevel={frontMatter.toc_max_heading_level}
      className={clsx(ThemeClassNames.docs.docTocMobile, 'docs-toc-mobile')}
    />
  );
}
