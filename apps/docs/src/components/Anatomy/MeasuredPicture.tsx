import React from 'react';
import Drawing, { type DrawnPart } from './Drawing';
import { numberParts } from './listParts';
import NumberKey from './NumberKey';
import type { Measure, MeasureDrawing, MeasuredValue } from './types';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

interface Label extends DrawnPart {
  /** In words, such as "Text size 16px, Line height 20px". */
  text: string;
}

/** One label for each measure. Two that belong together share a label. */
function createLabels(measures: Measure[], values: MeasuredValue[]): Label[] {
  return measures.flatMap((measure, index) => {
    if ('under' in measure) return [];
    const { name, find, area, side } = measure;
    const under = measures.findIndex((other) => 'under' in other && other.under === name);
    const own = `${name} ${values[index].text}`;
    const other = under < 0 ? undefined : `${measures[under].name} ${values[under].text}`;
    return {
      name,
      find,
      area,
      side,
      lines: other ? [own, other] : [name, values[index].text],
      text: other ? `${own}, ${other}` : own,
    };
  });
}

/**
 * The real component with a name and a value at every number. On a phone the numbers are in a list
 * below it. The build fills in `values` from the CSS (see site/measurements.js).
 */
export default function MeasuredPicture({
  title,
  measures,
  values,
  ...drawing
}: MeasureDrawing & {
  /** What the picture shows, in words. */
  title: string;
  /** In the order of the measures. */
  values: MeasuredValue[];
}): React.ReactElement {
  const labels = createLabels(measures, values);
  /* A number that is there twice, such as the padding on both sides, is one line in the key. */
  const key = Array.from(new Map(labels.map(({ name, text }) => [name, text])));
  const numbers = numberParts(labels);
  return (
    <div className="docs-anatomy__panel" role="img" aria-label={`${title}. ${key.map(([, text]) => text).join(', ')}.`}>
      <div className="docs-anatomy__figure docs-anatomy__figure--size" aria-hidden="true" {...LOCKED}>
        <Drawing drawing={{ ...drawing, parts: labels }} numbers={numbers} />
        <NumberKey items={key.map(([name, text]) => ({ number: numbers.get(name) ?? 0, words: text }))} />
      </div>
    </div>
  );
}
