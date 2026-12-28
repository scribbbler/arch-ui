import React from 'react';

interface Row {
  name: string;
  /** Its number in the picture. A part that isn't marked there has none. */
  number?: number;
  /** One of the things that the part above can be. */
  isOption?: boolean;
  cells: React.ReactNode[];
}

/** The parts of a picture in words, for everyone who can't see the picture or wants to know more. */
export default function PartsTable({ columns, rows }: { columns: React.ReactNode[]; rows: Row[] }): React.ReactElement {
  return (
    <table className="docs-anatomy__parts">
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, number, isOption, cells }) => (
          <tr key={name} className={isOption ? 'docs-anatomy__option' : undefined}>
            <th scope="row">
              {number && <span className="docs-anatomy__number">{number}. </span>}
              <strong>{name}</strong>
            </th>
            {cells.map((cell, index) => (
              <td key={index}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
