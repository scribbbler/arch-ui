import React from 'react';
import { NamedSamples, Sample } from '../Samples';
import { fillSize } from './findPart';
import MeasuredPicture from './MeasuredPicture';
import type { MeasuredValue, SizeDrawing } from './types';
import './look.css';
import './Anatomy.css';

/* The CSS has the same ratios: for a wide page, for a phone, and for the smallest phones or a zoomed page. */
const SCALE_WORDS: Record<SizeDrawing['scale'], [string, string, string]> = {
  half: ['half', 'a quarter', 'a quarter'],
  real: ['just', 'just', 'just'],
  medium: ['one and a half times', 'one and a half times', 'just'],
  large: ['twice', 'one and a half times', 'just'],
  xlarge: ['three times', 'one and a half times', 'just'],
};

/** All sizes in one row, and how much larger the pictures below it are. */
function SizeOverview({ drawing }: { drawing: SizeDrawing }): React.ReactElement {
  const { sizes, sample, hasNames, isWide, scale } = drawing;
  const [wide, narrow, narrowest] = SCALE_WORDS[scale];
  const samples = sizes.map((size) => ({ name: size.name, sample: sample(size) }));
  return (
    <div className="docs-flow docs-sizes">
      {hasNames ? (
        <NamedSamples items={samples} columns={isWide ? 2 : 4} />
      ) : (
        <Sample isRow>
          {samples.map(({ name, sample: one }) => (
            <React.Fragment key={name}>{one}</React.Fragment>
          ))}
        </Sample>
      )}
      <p>
        Each picture below shows one size, drawn <span className="docs-sizes__wide">{wide}</span>
        <span className="docs-sizes__narrow">{narrow}</span>
        <span className="docs-sizes__narrowest">{narrowest}</span> as large as on a real page. The scale is the same in
        all of them, so you can compare.
      </p>
    </div>
  );
}

/** The component in one size with its numbers. The build puts one on the page for each size. */
function SizePicture({
  title,
  drawing: { sizes, show, measures, ...drawing },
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
  return (
    <div className="docs-anatomy docs-anatomy--sizes">
      <MeasuredPicture
        title={`${title} in the size ${name}`}
        {...drawing}
        show={() => show(value)}
        measures={measures.map((measure) => ({ ...measure, find: fillSize(measure.find, sizes[size]) }))}
        values={values}
      />
    </div>
  );
}

/* One import for the page (see site/measurements.js). */
export default { SizeOverview, SizePicture };
