import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

/** The end of every page. It sits under the text, and the side menu runs the full height next to it. */
export default function SiteFooter(): React.ReactElement {
  const { siteConfig } = useDocusaurusContext();
  return (
    <footer className="docs-footer">
      <nav aria-label="Footer">
        <ul className="docs-footer__links">
          <li>
            <Link to="/get-started/whats-new">What’s new</Link>
          </li>
          <li>
            <Link to="/get-started/how-ready">How ready is it?</Link>
          </li>
          <li>
            <Link to="/foundations/accessibility">Accessibility</Link>
          </li>
          <li>
            {/* Published next to the docs, but not a page of this site. */}
            <a href={useBaseUrl('/storybook/')}>Storybook</a>
          </li>
          <li>
            <a href={siteConfig.customFields?.github as string}>GitHub</a>
          </li>
        </ul>
      </nav>
      <p className="docs-footer__note">Super UI is open source under the MIT license.</p>
    </footer>
  );
}
