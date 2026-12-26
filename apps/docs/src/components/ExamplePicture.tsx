import React from 'react';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/**
 * Shows an example of a whole screen as one picture. Its page title and its main part would
 * otherwise count as a second title and a second main part of this page.
 */
export default function ExamplePicture({
  label,
  children,
}: {
  /** What the picture shows, for people who can't see it. */
  label: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div role="img" aria-label={label}>
      <div aria-hidden="true" {...LOCKED}>
        {children}
      </div>
    </div>
  );
}
