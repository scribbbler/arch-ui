import React from 'react';
import Drawing from './Drawing';
import PartsTable from './PartsTable';
import type { Measure, MeasureDrawing } from './types';
import './look.css';
import './Anatomy.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/** What the CSS says about one size: `48px`, from `button-height-medium`. */
export interface MeasuredValue {
  text: string;
  tokens: string[];
}

const listTokens = (tokens: string[]) =>
  tokens.map((token, index) => (
    <React.Fragment key={token}>
      {index > 0 && ' '}
      <code>{token}</code>
    </React.Fragment>
  ));

/**
 * The real component with its sizes marked, and the same sizes in a table with their tokens. The
 * build puts it on a page, and fills in `values` from the CSS (see site/measurements.js).
 */
export default function Measurements({
  title,
  drawing: { measures, ...drawing },
  values,
}: {
  title: string;
  drawing: MeasureDrawing;
  /** In the order of the measures. */
  values: MeasuredValue[];
}): React.ReactElement {
  const parts = measures.map(({ name, find, area, side, narrowSide }: Measure, index) => ({
    name,
    find,
    area,
    side,
    narrowSide,
    detail: values[index].text.replace(/px$/, ''),
  }));
  return (
    <div className="docs-anatomy docs-anatomy--sizes">
      <div className="docs-anatomy__section">
        <div
          className="docs-anatomy__panel"
          role="img"
          aria-label={`${title} with its sizes marked. The table below has the same sizes.`}
        >
          <div className="docs-anatomy__drawings" aria-hidden="true" {...LOCKED}>
            <div className="docs-anatomy__figure">
              <Drawing
                drawing={{ ...drawing, parts }}
                numbers={new Map(parts.map(({ name }, index) => [name, index + 1]))}
              />
            </div>
          </div>
        </div>
        <PartsTable
          columns={['Part', 'Size', 'Token']}
          rows={measures.map(({ name }, index) => ({
            name,
            number: index + 1,
            cells: [values[index].text, listTokens(values[index].tokens)],
          }))}
        />
      </div>
    </div>
  );
}
