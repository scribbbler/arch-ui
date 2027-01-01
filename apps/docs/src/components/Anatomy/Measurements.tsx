import React from 'react';
import MeasuredPicture from './MeasuredPicture';
import PartsTable from './PartsTable';
import type { MeasureDrawing, MeasuredValue } from './types';
import './look.css';
import './Anatomy.css';

const listTokens = (tokens: string[]) =>
  tokens.map((token, index) => (
    <React.Fragment key={token}>
      {index > 0 && ' '}
      <code>{token}</code>
    </React.Fragment>
  ));

/**
 * A component that has only one size: its picture with all numbers, and a table that also has their
 * tokens. The build puts it on the page (see site/measurements.js).
 */
export default function Measurements({
  title,
  drawing,
  values,
}: {
  title: string;
  drawing: MeasureDrawing;
  /** In the order of the measures. */
  values: MeasuredValue[];
}): React.ReactElement {
  const names = drawing.measures.map(({ name }) => name);
  /* The padding on both sides has one name, so it is one row. */
  const rows = names.flatMap((name, index) =>
    names.indexOf(name) === index ? [{ name, cells: [values[index].text, listTokens(values[index].tokens)] }] : [],
  );
  return (
    <div className="docs-anatomy docs-anatomy--sizes">
      <MeasuredPicture {...drawing} title={`${title} with its sizes`} values={values} />
      <PartsTable columns={['Part', 'Size', 'Token']} rows={rows} />
    </div>
  );
}
