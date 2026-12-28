import React from 'react';
import Drawing from './Drawing';
import { type AnyPart, listRows, numberParts } from './listParts';
import NumberKey, { NEED_WORDS, NeedWord } from './NumberKey';
import PartsTable from './PartsTable';
import type { AnatomyData, FigureData } from './types';
import './look.css';
import './Anatomy.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/** "Optional. Required in Icon only.", when a part counts for more or less in another drawing. */
function PartNeed({ part: { name, need }, drawings }: { part: AnyPart; drawings: AnatomyData | FigureData }) {
  const others = drawings.flatMap(({ caption, parts }) =>
    parts.flatMap((part) =>
      part.name === name && part.need && part.need !== need ? { caption, need: part.need } : [],
    ),
  );
  if (!need) return null;
  return (
    <>
      <NeedWord need={need} />
      {others.map(({ caption, need: other }) => (
        <React.Fragment key={caption}>
          . <NeedWord need={other} /> in {caption}.
        </React.Fragment>
      ))}
    </>
  );
}

function Figure({
  drawing,
  isShared,
}: {
  drawing: (AnatomyData | FigureData)[number];
  isShared: boolean;
}): React.ReactElement {
  const numbers = numberParts(drawing.parts);
  return (
    <div className={`docs-anatomy__figure${isShared ? ' docs-anatomy__figure--shared' : ''}`}>
      <Drawing drawing={drawing} numbers={numbers} />
      {drawing.caption && <div className="docs-anatomy__caption">{drawing.caption}</div>}
      <NumberKey
        items={drawing.parts
          .filter(({ side }) => side)
          .map(({ name, need, ...part }) => ({
            number: numbers.get(name) ?? 0,
            need,
            words: (
              <>
                <strong>{name}</strong> {need ? NEED_WORDS[need] : 'detail' in part && part.detail}
              </>
            ),
          }))}
      />
    </div>
  );
}

/**
 * The real component with its parts outlined and named, and a table that says what each is for. A
 * page gets it from its file in src/anatomy. The look is in look.css.
 */
export default function Anatomy({
  title,
  drawings,
}: {
  title: string;
  drawings: AnatomyData | FigureData;
}): React.ReactElement {
  const rows = listRows(drawings);
  const hasNeed = rows.some(({ part }) => part.need);
  /* A picture of spaces looks like the pictures of the sizes. */
  const hasSpaces = drawings.some(({ parts }) => parts.some((part) => 'area' in part));
  const hasDetail = rows.some(({ part }) => 'detail' in part);
  return (
    <div className={`docs-anatomy${hasSpaces ? ' docs-anatomy--sizes' : ''}`}>
      <div
        className="docs-anatomy__panel"
        role="img"
        aria-label={`${title} with its parts named. The table below has the same parts.`}
      >
        <div className="docs-anatomy__drawings" aria-hidden="true" {...LOCKED}>
          {drawings.map((drawing, index) => (
            <Figure key={index} drawing={drawing} isShared={drawings.length > 1} />
          ))}
        </div>
      </div>
      <PartsTable
        columns={[
          'Part',
          hasNeed && (
            <React.Fragment key="need">
              <span className="docs-anatomy__wide-word">Required or optional</span>
              <span className="docs-anatomy__narrow-word">Need</span>
            </React.Fragment>
          ),
          hasDetail && 'Size',
          'What it is for',
        ].filter(Boolean)}
        rows={rows.map(({ part, isOption }) => ({
          name: part.name,
          isOption,
          cells: [
            hasNeed && <PartNeed key="need" part={part} drawings={drawings} />,
            hasDetail && 'detail' in part && part.detail,
            part.use,
          ].filter(Boolean),
        }))}
      />
    </div>
  );
}
