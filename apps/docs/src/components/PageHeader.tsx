import React from 'react';
import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import AccessibilityTest from './AccessibilityTest';
import InlineText from './InlineText';
import StatusBadge from './StatusBadge';

/**
 * The top of every page: group name, title, status and one sentence. It reads the front matter
 * of the page, so nothing is written twice.
 *
 *   title: "Button"
 *   description: "Use a button when someone is about to do something."
 *   instead: "Looking for one token? Go to [Color](/foundations/color)."
 *   eyebrow, status: on foundation, pattern and Get started pages
 *
 * On a component page the group, the status and the accessibility test come from the code
 * (see site/front-matter.js). Don't write them on the page.
 *
 * `instead` is the line that sends people to another page. It takes links in the Markdown way. A
 * component page has none, because its Usage tab has a table for that.
 * Keep `hide_title: true`, or the page gets two titles.
 */
interface PageHeaderFrontMatter {
  eyebrow?: string;
  title?: string;
  description?: string;
  instead?: string;
  status?: string;
  accessibility_test?: string;
}

export default function PageHeader(): React.ReactElement {
  const { frontMatter, contentTitle } = useDoc();
  const page = frontMatter as PageHeaderFrontMatter;

  return (
    <header className="docs-page-header">
      {page.eyebrow && <p className="docs-page-header__eyebrow">{page.eyebrow}</p>}
      <div className="docs-page-header__title-row">
        <h1 className="docs-page-header__title">{page.title ?? contentTitle}</h1>
        {page.status && (
          <Link className="docs-page-header__status" to="/get-started/how-ready" title="What this means">
            <StatusBadge status={page.status} />
          </Link>
        )}
        {page.accessibility_test && <AccessibilityTest file={page.accessibility_test} />}
      </div>
      {page.description && <p className="docs-page-header__description">{page.description}</p>}
      {page.instead && (
        <p className="docs-page-header__instead">
          <InlineText>{page.instead}</InlineText>
        </p>
      )}
    </header>
  );
}
