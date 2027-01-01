import React, { type ReactElement, useRef } from 'react';
import { useLocation } from '@docusaurus/router';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import TOCItems from '@theme/TOCItems';
import { useOpenTabToc } from '@site/src/components/useOpenTabToc';
import { useReadingPosition } from '@site/src/components/useReadingPosition';

/**
 * "On this page". The list itself stays in view while the page scrolls, so nothing may stand between
 * it and the column: a box around it would be only as tall as the list, and take it along.
 */
export default function DocItemTOCDesktop(): ReactElement {
  const { frontMatter } = useDoc();
  const { hash } = useLocation();
  const toc = useOpenTabToc();
  const listRef = useRef<HTMLElement>(null);
  useReadingPosition(listRef, toc.map(({ id }) => id).join(' '), hash);
  if (!toc.length) return <></>;
  return (
    <nav
      ref={listRef}
      aria-label="On this page"
      className={`docs-toc thin-scrollbar ${ThemeClassNames.docs.docTocDesktop}`}
    >
      <TOCItems
        toc={toc}
        minHeadingLevel={frontMatter.toc_min_heading_level}
        maxHeadingLevel={frontMatter.toc_max_heading_level}
      />
    </nav>
  );
}
