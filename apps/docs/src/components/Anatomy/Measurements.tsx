import React from 'react';
import Drawing from './Drawing';
import type { Measure, MeasureDrawing } from './types';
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
 * The real component with its sizes marked, and the same sizes as a list with their tokens. The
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
    detail: values[index].text,
  }));
  return (
    <div className="docs-anatomy">
      <div
        className="docs-anatomy__panel"
        role="img"
        aria-label={`${title} with its sizes marked. The list below has the same sizes.`}
      >
        <div className="docs-anatomy__drawings" aria-hidden="true" {...LOCKED}>
          <div className="docs-anatomy__figure">
            <Drawing drawing={{ ...drawing, parts }} numbers={parts.map((_, index) => index + 1)} />
          </div>
        </div>
      </div>
      <ol className="docs-anatomy__parts">
        {measures.map(({ name }, index) => (
          <li key={name}>
            <strong>{name}</strong> <span>{values[index].text}</span>{' '}
            <span className="docs-anatomy__use">{listTokens(values[index].tokens)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
