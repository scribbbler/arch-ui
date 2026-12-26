import React from 'react';
import './Figures.css';

/* React 18 only knows `inert` as text. */
export const LOCKED = { inert: '' } as Record<string, string>;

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

/** One picture of several, with a line under it. */
export function Panel({ caption, children }: { caption: string; children: React.ReactNode }): React.ReactElement {
  return (
    <div className="docs-figure__panel">
      {children}
      <div className="docs-figure__caption">{caption}</div>
    </div>
  );
}
