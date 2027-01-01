import React from 'react';
import Link from '@docusaurus/Link';

/** A line of text with links in the Markdown way: "Use a [link](/components/link)." */
export default function InlineText({ children }: { children: string }): React.ReactElement {
  const parts = children.split(/(\[[^\]]+\]\([^)]+\))/);
  return (
    <>
      {parts.map((part, index) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return link ? (
          <Link key={index} to={link[2]}>
            {link[1]}
          </Link>
        ) : (
          part
        );
      })}
    </>
  );
}
