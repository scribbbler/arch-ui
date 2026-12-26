import React from 'react';
import Drawing, { NEED_WORDS } from './Drawing';
import type { AnatomyData, AnatomyPart } from './types';
import './Anatomy.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/** Every part once, in the order of the drawings. */
export function listParts(drawings: AnatomyData): AnatomyPart[] {
  const parts = new Map<string, AnatomyPart>();
  for (const part of drawings.flatMap((drawing) => drawing.parts))
    if (!parts.has(part.name)) parts.set(part.name, part);
  return Array.from(parts.values());
}

/** "In “Icon only” it is required.", when a part counts for more or less in another drawing. */
function getExceptions(drawings: AnatomyData, { name, need }: AnatomyPart): string {
  return drawings
    .flatMap(({ caption, parts }) =>
      parts.filter((part) => part.name === name && part.need !== need).map((part) => ({ caption, part })),
    )
    .map(({ caption, part }) => ` In “${caption}” it is ${part.need}.`)
    .join('');
}

/**
 * The real component with its parts outlined and named, and the same parts as a list. On a narrow
 * screen numbers stand for the names. A page gets it from its file in src/anatomy.
 */
export default function Anatomy({ title, drawings }: { title: string; drawings: AnatomyData }): React.ReactElement {
  const parts = listParts(drawings);
  const names = parts.map(({ name }) => name);
  return (
    <div className="docs-anatomy">
      <div
        className="docs-anatomy__panel"
        role="img"
        aria-label={`${title} with its parts outlined and named. The list below has the same parts.`}
      >
        <div className="docs-anatomy__drawings" aria-hidden="true" {...LOCKED}>
          {drawings.map((drawing, index) => (
            <div key={index} className="docs-anatomy__figure">
              <Drawing drawing={drawing} numbers={drawing.parts.map(({ name }) => names.indexOf(name) + 1)} />
              {drawing.caption && <div className="docs-anatomy__caption">{drawing.caption}</div>}
            </div>
          ))}
        </div>
      </div>
      <ol
        className={`docs-anatomy__parts${parts.some(({ need, detail }) => need || detail) ? '' : ' docs-anatomy__parts--plain'}`}
      >
        {parts.map((part) => (
          <li key={part.name}>
            <strong>{part.name}</strong>{' '}
            {part.detail && (
              <>
                <span className="docs-anatomy__word">{part.detail}</span>{' '}
              </>
            )}
            {part.need && (
              <>
                <span className={`docs-anatomy__word docs-anatomy__word--${part.need}`}>
                  {NEED_WORDS[part.need]}
                </span>{' '}
              </>
            )}
            <span className="docs-anatomy__use">
              {part.use}
              {getExceptions(drawings, part)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
