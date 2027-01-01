import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

/** A link to the test that checks a component for accessibility problems. Only use it when there is one. */
export default function AccessibilityTest({ file, label }: { file: string; label?: string }): React.ReactElement {
  const { siteConfig } = useDocusaurusContext();
  return (
    <a className="docs-accessibility-test" href={`${siteConfig.customFields?.github}/blob/main/${file}`}>
      {label ?? 'Accessibility test'}
    </a>
  );
}
