import React from 'react';
import { NamedSamples, Sample } from '../Samples';
import Drawing, { type DrawnPart } from './Drawing';
import { numberParts } from './listParts';
import type { MeasuredValue } from './Measurements';
import NumberKey from './NumberKey';
import type { SizeDrawing, SizeMeasure } from './types';
import './look.css';
import './Anatomy.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/* The CSS has the same ratios: the first is for a wide page, the second for a phone. */
const SCALE_WORDS: Record<SizeDrawing['scale'], [string, string]> = {
  medium: ['one and a half times', 'one and a half times'],
  large: ['twice', 'one and a half times'],
  xlarge: ['three times', 'one and a half times'],
};

/** All sizes in one row, and how much larger the pictures below it are. */
function SizeOverview({ drawing }: { drawing: SizeDrawing }): React.ReactElement {
  const { sizes, sample, hasNames, scale } = drawing;
  const [wide, narrow] = SCALE_WORDS[scale];
  const samples = sizes.map((size) => ({ name: size.name, sample: sample(size) }));
  return (
    <div className="docs-flow docs-sizes">
      {hasNames ? (
        <NamedSamples items={samples} />
      ) : (
        <Sample isRow>
          {samples.map(({ name, sample: one }) => (
            <React.Fragment key={name}>{one}</React.Fragment>
          ))}
        </Sample>
      )}
      <p>
        Each picture below shows one size, drawn <span className="docs-sizes__wide">{wide}</span>
        <span className="docs-sizes__narrow">{narrow}</span> as large as on a real page. The scale is the same in all of
        them, so you can compare.
      </p>
    </div>
  );
}

interface Label extends DrawnPart {
  /** In words, such as "Text size 16px, Line height 20px". */
  text: string;
}

/** One label for each measure. Two that belong together share a label. */
function createLabels(measures: SizeMeasure[], values: MeasuredValue[], size: string): Label[] {
  return measures.flatMap((measure, index) => {
    if ('under' in measure) return [];
    const { name, find, area, side } = measure;
    const under = measures.findIndex((other) => 'under' in other && other.under === name);
    const own = `${name} ${values[index].text}`;
    const other = under < 0 ? undefined : `${measures[under].name} ${values[under].text}`;
    return {
      name,
      find: find.replaceAll('{size}', size),
      area,
      side,
      lines: other ? [own, other] : [name, values[index].text],
      text: other ? `${own}, ${other}` : own,
    };
  });
}

/**
 * The component in one size with its numbers. The build puts one on the page for each size, and
 * fills in `values` from the CSS (see site/measurements.js).
 */
function SizePicture({
  title,
  drawing: { sizes, show, measures, width, scale },
  size,
  values,
}: {
  title: string;
  drawing: SizeDrawing;
  /** The place of the size in the list. */
  size: number;
  /** In the order of the measures. */
  values: MeasuredValue[];
}): React.ReactElement {
  const { name, value } = sizes[size];
  const labels = createLabels(measures, values, value);
  /* A number that is there twice, such as the padding on both sides, is one line in the key. */
  const key = Array.from(new Map(labels.map(({ name: label, text }) => [label, text])));
  const numbers = numberParts(labels);
  return (
    <div className="docs-anatomy docs-anatomy--sizes">
      <div
        className="docs-anatomy__panel"
        role="img"
        aria-label={`${title} in the size ${name}. ${key.map(([, text]) => text).join(', ')}.`}
      >
        <div className="docs-anatomy__figure docs-anatomy__figure--size" aria-hidden="true" {...LOCKED}>
          <Drawing drawing={{ width, scale, show: () => show(value), parts: labels }} numbers={numbers} />
          <NumberKey items={key.map(([label, text]) => ({ number: numbers.get(label) ?? 0, words: text }))} />
        </div>
      </div>
    </div>
  );
}

/* One import for the page (see site/measurements.js). */
export default { SizeOverview, SizePicture };
