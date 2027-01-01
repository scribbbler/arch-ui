import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/** A link to a file of this site that isn't a page, such as `/llms.txt`. */
export default function SiteFile({ to, children }: { to: string; children: React.ReactNode }): React.ReactElement {
  return <a href={useBaseUrl(to)}>{children}</a>;
}
