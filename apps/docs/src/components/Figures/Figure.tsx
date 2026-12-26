import React from 'react';
import './Figures.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/** A picture on a gray panel. Screen readers hear `label` instead, and nothing in it can be used. */
export default function Figure({ label, children }: { label: string; children: React.ReactNode }): React.ReactElement {
  return (
    <div className="docs-figure" role="img" aria-label={label}>
      <div className="docs-figure__content" aria-hidden="true" {...LOCKED}>
        {children}
      </div>
    </div>
  );
}

/** One picture of several, with its name and a detail under it. They look like the names in an anatomy drawing. */
export function Panel({
  name,
  detail,
  children,
}: {
  name: string;
  detail?: React.ReactNode;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="docs-figure__panel">
      <div className="docs-figure__stage">{children}</div>
      <div className="docs-figure__caption">
        <strong>{name}</strong>
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}

/** A live example: a piece of a white page on the same gray panel. */
export function Example({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="docs-figure">
      <div className="docs-figure__content">
        <div className="docs-figure__page">{children}</div>
      </div>
    </div>
  );
}
